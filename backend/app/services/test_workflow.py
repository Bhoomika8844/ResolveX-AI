
from app.workflows.support_workflow import support_graph


initial_state = {
    "customer_message": "My laptop arrived damaged. I received it yesterday and want to know the return procedure."
}


print("\nStarting ResolveX AI Workflow...\n")

result = support_graph.invoke(initial_state)


print("\n========== FINAL WORKFLOW RESULT ==========")

print("\nClassification:")
print(result.get("classification"))

print("\nEscalation:")
print(result.get("escalation"))

print("\nGenerated Response:")
print(result.get("generated_response"))

print("\nQuality Evaluation:")
print(result.get("quality_evaluation"))

print("\nFinal Status:")
print(result.get("final_status"))

print("\n===========================================")
