
import json
from time import perf_counter
from typing import TypedDict

from langgraph.graph import StateGraph, START, END
from langchain_core.runnables import RunnableConfig

from app.models.agent_activity import AgentActivity

from app.agents.classification_agent import classify_customer_ticket
from app.agents.escalation_agent import analyze_escalation
from app.agents.response_agent import generate_support_response
from app.agents.quality_evaluator_agent import evaluate_support_response


MAX_RETRIES = 2


# ==========================================
# STEP 1: SHARED WORKFLOW STATE
# ==========================================

class SupportState(TypedDict, total=False):

    customer_message: str

    classification: dict
    escalation: dict

    policy_context: str
    sources: list

    generated_response: str

    quality_evaluation: dict

    retry_count: int
    quality_feedback: str

    final_status: str


# ==========================================
# STEP 2: ACTIVITY LOGGING HELPER
# ==========================================

def summarize(value, max_length=2000):

    if isinstance(value, str):
        result = value
    else:
        result = json.dumps(value, default=str)

    return result[:max_length]


def record_agent_activity(
    config,
    agent_name,
    status,
    input_summary,
    output_summary,
    duration_ms
):
    configurable = config.get("configurable", {})

    db = configurable.get("db")
    user_id = configurable.get("user_id")

    if db is None or user_id is None:
        return

    try:
        activity = AgentActivity(
            user_id=user_id,
            agent_name=agent_name,
            status=status,
            input_summary=summarize(input_summary, 1000),
            output_summary=summarize(output_summary, 2000),
            duration_ms=duration_ms
        )

        db.add(activity)
        db.commit()

    except Exception as exc:
        db.rollback()

        # Activity logging should not interrupt the AI workflow.
        print(
            f"Activity logging failed for {agent_name}: "
            f"{type(exc).__name__}"
        )


# ==========================================
# STEP 3: CLASSIFICATION NODE
# ==========================================

def classification_node(
    state: SupportState,
    config: RunnableConfig
):

    print("\n[1] Classification Agent Running...")

    started_at = perf_counter()

    try:
        classification = classify_customer_ticket(
            state["customer_message"]
        )

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config=config,
            agent_name="Classification Agent",
            status="Completed",
            input_summary=state["customer_message"],
            output_summary=classification,
            duration_ms=duration_ms
        )

        print("Classification completed!")

        return {
            "classification": classification
        }

    except Exception as exc:

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config,
            "Classification Agent",
            "Failed",
            state.get("customer_message", ""),
            f"Execution failed: {type(exc).__name__}",
            duration_ms
        )

        raise


# ==========================================
# STEP 4: ESCALATION NODE
# ==========================================

def escalation_node(
    state: SupportState,
    config: RunnableConfig
):

    print("\n[2] Escalation Agent Running...")

    started_at = perf_counter()

    try:
        result = analyze_escalation(
            state["customer_message"]
        )

        escalation = result["decision"]

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config=config,
            agent_name="Escalation Agent",
            status="Completed",
            input_summary=state["customer_message"],
            output_summary=escalation,
            duration_ms=duration_ms
        )

        print("Escalation analysis completed!")

        return {
            "escalation": escalation
        }

    except Exception as exc:

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config,
            "Escalation Agent",
            "Failed",
            state.get("customer_message", ""),
            f"Execution failed: {type(exc).__name__}",
            duration_ms
        )

        raise


# ==========================================
# STEP 5: RESPONSE GENERATION NODE
# ==========================================

def response_generation_node(
    state: SupportState,
    config: RunnableConfig
):

    retry_count = state.get("retry_count", 0)
    attempt = retry_count + 1

    print(
        f"\n[3] Response Generation Agent Running "
        f"(Attempt {attempt})..."
    )

    started_at = perf_counter()

    try:
        result = generate_support_response(
            customer_message=state["customer_message"],
            improvement_feedback=state.get(
                "quality_feedback", ""
            )
        )

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config=config,
            agent_name="Response Generation Agent",
            status="Completed",
            input_summary=(
                f"Attempt: {attempt}\n"
                f"Customer message: {state['customer_message']}"
            ),
            output_summary={
                "attempt": attempt,
                "response": result["response"],
                "sources": result.get("sources", [])
            },
            duration_ms=duration_ms
        )

        print("Response generated successfully!")

        return {
            "generated_response": result["response"],
            "policy_context": result["policy_context"],
            "sources": result["sources"]
        }

    except Exception as exc:

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config,
            "Response Generation Agent",
            "Failed",
            f"Attempt: {attempt}",
            f"Execution failed: {type(exc).__name__}",
            duration_ms
        )

        raise


# ==========================================
# STEP 6: QUALITY EVALUATION NODE
# ==========================================

def quality_evaluation_node(
    state: SupportState,
    config: RunnableConfig
):

    attempt = state.get("retry_count", 0) + 1

    print(
        f"\n[4] Quality Evaluation Agent Running "
        f"(Attempt {attempt})..."
    )

    started_at = perf_counter()

    try:
        result = evaluate_support_response(
            customer_message=state["customer_message"],
            generated_response=state["generated_response"],
            policy_context=state["policy_context"]
        )

        evaluation = result["evaluation"]

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config=config,
            agent_name="Quality Evaluation Agent",
            status="Completed",
            input_summary=f"Evaluation attempt: {attempt}",
            output_summary={
                "attempt": attempt,
                "evaluation": evaluation
            },
            duration_ms=duration_ms
        )

        print(
            f"Quality evaluation completed! "
            f"Decision: {evaluation.get('decision')}"
        )

        return {
            "quality_evaluation": evaluation
        }

    except Exception as exc:

        duration_ms = int(
            (perf_counter() - started_at) * 1000
        )

        record_agent_activity(
            config,
            "Quality Evaluation Agent",
            "Failed",
            f"Evaluation attempt: {attempt}",
            f"Execution failed: {type(exc).__name__}",
            duration_ms
        )

        raise


# ==========================================
# STEP 7: CONDITIONAL ROUTING
# ==========================================

def route_after_quality(state: SupportState):

    escalation = state.get("escalation", {})
    evaluation = state.get("quality_evaluation", {})

    if escalation.get("requires_escalation") is True:
        return "human_review"

    decision = evaluation.get("decision")

    if decision == "PASS":
        return "completed"

    elif decision == "REVIEW":
        return "human_review"

    elif decision == "FAIL":

        retry_count = state.get("retry_count", 0)

        if retry_count < MAX_RETRIES:
            print(
                f"\nQuality check failed. "
                f"Retry {retry_count + 1} of {MAX_RETRIES}."
            )

            return "retry"

        print("\nMaximum retries reached!")
        return "quality_failed"

    return "quality_failed"


# ==========================================
# STEP 8: PREPARE RETRY NODE
# ==========================================

def prepare_retry_node(state: SupportState):

    evaluation = state.get("quality_evaluation", {})

    issues = evaluation.get("issues", [])
    recommendation = evaluation.get("recommendation", "")

    feedback = (
        f"Previous response quality score: "
        f"{evaluation.get('quality_score', 'Not available')}\n\n"
        f"Identified issues: {issues}\n\n"
        f"Evaluator recommendation: {recommendation}\n\n"
        "Please correct these issues while strictly "
        "following the retrieved company policies."
    )

    new_retry_count = state.get("retry_count", 0) + 1

    print(
        f"\nPreparing improved response. "
        f"Retry count: {new_retry_count}"
    )

    return {
        "retry_count": new_retry_count,
        "quality_feedback": feedback
    }


# ==========================================
# STEP 9: WORKFLOW END NODES
# ==========================================

def completed_node(state: SupportState):

    print("\nWorkflow completed successfully!")

    return {
        "final_status": "COMPLETED"
    }


def human_review_node(state: SupportState):

    print("\nTicket requires human review!")

    return {
        "final_status": "AWAITING_HUMAN_REVIEW"
    }


def quality_failed_node(state: SupportState):

    print("\nQuality evaluation failed after retries!")

    return {
        "final_status": "QUALITY_FAILED"
    }


# ==========================================
# STEP 10: BUILD LANGGRAPH
# ==========================================

workflow = StateGraph(SupportState)

workflow.add_node("classification", classification_node)
workflow.add_node("escalation", escalation_node)
workflow.add_node("response_generation", response_generation_node)
workflow.add_node("quality_evaluation", quality_evaluation_node)

workflow.add_node("prepare_retry", prepare_retry_node)

workflow.add_node("completed", completed_node)
workflow.add_node("human_review", human_review_node)
workflow.add_node("quality_failed", quality_failed_node)


workflow.add_edge(START, "classification")
workflow.add_edge("classification", "escalation")
workflow.add_edge("escalation", "response_generation")
workflow.add_edge("response_generation", "quality_evaluation")


workflow.add_conditional_edges(
    "quality_evaluation",
    route_after_quality,
    {
        "completed": "completed",
        "human_review": "human_review",
        "retry": "prepare_retry",
        "quality_failed": "quality_failed"
    }
)


workflow.add_edge("prepare_retry", "response_generation")

workflow.add_edge("completed", END)
workflow.add_edge("human_review", END)
workflow.add_edge("quality_failed", END)


support_graph = workflow.compile()
