
import { useState } from "react";
import {
  Bot,
  Sparkles,
  Brain,
  ClipboardCheck,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  MessageSquareText,
  FileSearch,
  Copy,
  Check,
  ShieldAlert,
  Headset,
  Gauge,
  Award,
  Activity,
  FileText,
} from "lucide-react";

import { apiRequest } from "../../services/api";

const agentCards = [
  {
    name: "Classification Agent",
    description: "Categorizes customer issues",
    icon: Brain,
    color: "bg-[#D5EEE3]",
    iconColor: "text-[#087C72]",
  },
  {
    name: "Escalation Agent",
    description: "Identifies cases needing human support",
    icon: Headset,
    color: "bg-[#FCE8D9]",
    iconColor: "text-orange-700",
  },
  {
    name: "Response Generation Agent",
    description: "Generates policy-based support replies",
    icon: MessageSquareText,
    color: "bg-[#D5EEE3]",
    iconColor: "text-[#087C72]",
  },
  {
    name: "Quality Evaluation Agent",
    description: "Evaluates generated response quality",
    icon: ClipboardCheck,
    color: "bg-purple-100",
    iconColor: "text-purple-700",
  },
];

const qualityDimensions = [
  {
    key: "policy_accuracy",
    label: "Policy Accuracy",
    description: "Does the response follow company policies?",
    icon: ShieldCheck,
  },
  {
    key: "relevance",
    label: "Relevance",
    description: "Does it answer the customer's question?",
    icon: MessageSquareText,
  },
  {
    key: "groundedness",
    label: "Groundedness",
    description: "Are claims supported by policy context?",
    icon: FileSearch,
  },
  {
    key: "professionalism",
    label: "Professionalism",
    description: "Is the response clear and professional?",
    icon: Award,
  },
  {
    key: "hallucination_risk",
    label: "Hallucination Risk",
    description: "Does it contain unsupported information?",
    icon: ShieldAlert,
    inverse: true,
  },
];

const priorityColor = {
  Critical: "bg-red-100 text-red-700",
  High: "bg-orange-100 text-orange-700",
  Medium: "bg-yellow-100 text-yellow-700",
  Low: "bg-green-100 text-green-700",
};

const sentimentColor = {
  Frustrated: "bg-red-100 text-red-700",
  Negative: "bg-orange-100 text-orange-700",
  Neutral: "bg-gray-100 text-gray-700",
  Positive: "bg-green-100 text-green-700",
};

const decisionStyle = {
  PASS: "bg-green-100 text-green-800",
  REVIEW: "bg-yellow-100 text-yellow-800",
  FAIL: "bg-red-100 text-red-800",
};

function StatusBadge({ children, color = "green" }) {
  const styles = {
    green: "bg-green-100 text-green-800",
    orange: "bg-orange-100 text-orange-800",
    yellow: "bg-yellow-100 text-yellow-800",
    red: "bg-red-100 text-red-800",
    gray: "bg-gray-100 text-gray-700",
  };

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[color]}`}>
      {children}
    </span>
  );
}

function ResultSection({ title, icon: Icon, children }) {
  return (
    <section className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-lg bg-[#E8F4EF] p-2.5">
          <Icon size={19} className="text-[#087C72]" />
        </div>
        <h3 className="font-semibold text-[#073D38]">{title}</h3>
      </div>
      {children}
    </section>
  );
}

export default function AIWorkspace() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    const trimmedMessage = message.trim();

    if (trimmedMessage.length < 10) {
      setError("Please enter at least 10 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const data = await apiRequest("/api/ai/analyze-workflow", {
        method: "POST",
        body: JSON.stringify({
          customer_message: trimmedMessage,
        }),
      });

      if (!data || !data.success) {
        throw new Error("The ResolveX AI workflow could not complete.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetWorkspace = () => {
    setMessage("");
    setResult(null);
    setError("");
    setCopied(false);
  };

  const copyResponse = async () => {
    if (!result?.generated_response) return;

    try {
      await navigator.clipboard.writeText(
        result.generated_response
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Unable to copy the response.");
    }
  };

  const getPriorityColor = (priority) =>
    priorityColor[priority] || "bg-gray-100 text-gray-700";

  const getSentimentColor = (sentiment) =>
    sentimentColor[sentiment] || "bg-gray-100 text-gray-700";

  const getFinalStatusColor = (status) => {
    if (status === "COMPLETED") return "green";
    if (status === "AWAITING_HUMAN_REVIEW") return "orange";
    if (status === "QUALITY_FAILED") return "red";
    return "gray";
  };

  const getFinalStatusLabel = (status) => {
    if (status === "COMPLETED") return "Workflow Completed";
    if (status === "AWAITING_HUMAN_REVIEW") return "Awaiting Human Review";
    if (status === "QUALITY_FAILED") return "Quality Check Failed";
    return status || "Unknown";
  };

  const quality = result?.quality_evaluation || {};
  const escalation = result?.escalation || {};
  const classification = result?.classification || {};

  const qualityScore = Number(quality.quality_score);
  const hasQualityScore =
    Number.isFinite(qualityScore) &&
    quality.quality_score !== null &&
    quality.quality_score !== "";

  const qualityDecision = quality.decision || "UNSPECIFIED";

  const scoreColor = (score) => {
    if (score >= 80) return "text-green-700";
    if (score >= 60) return "text-yellow-700";
    return "text-red-700";
  };

  const escalationRequired =
    escalation.requires_escalation === true;

  const issues = Array.isArray(quality.issues)
    ? quality.issues
    : [];

  return (
    <div className="min-h-screen bg-[#F4F7F5] p-5 md:p-8">
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-8">
          <p className="text-sm font-semibold tracking-widest text-[#087C72]">
            INTELLIGENT OPERATIONS
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#073D38]">
            AI Workspace
          </h1>

          <p className="mt-2 max-w-3xl text-gray-500">
            Analyze customer issues through an automated AI workflow.
            Classification, escalation, policy-based response generation
            and quality evaluation are orchestrated using LangGraph.
          </p>
        </div>

        {/* AGENT OVERVIEW */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {agentCards.map((agent) => {
            const Icon = agent.icon;

            return (
              <div
                key={agent.name}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-3 ${agent.color}`}>
                    <Icon size={23} className={agent.iconColor} />
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#073D38]">
                      {agent.name}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      {agent.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MAIN WORKSPACE */}
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_0.9fr]">

          {/* INPUT PANEL */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-lg bg-[#E8F4EF] p-3">
                <Brain className="text-[#087C72]" />
              </div>

              <div>
                <h2 className="font-semibold text-[#073D38]">
                  Customer Issue Analysis
                </h2>
                <p className="text-xs text-gray-500">
                  Powered by ResolveX AI and LangGraph
                </p>
              </div>
            </div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Customer message
            </label>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              rows={9}
              maxLength={8000}
              placeholder="Example: My order has not arrived and the expected delivery date has passed. Please help me resolve this issue..."
              className="w-full resize-none rounded-xl border border-gray-200 p-4 text-sm outline-none transition focus:border-[#087C72] focus:ring-2 focus:ring-[#087C72]/10 disabled:bg-gray-50"
            />

            <div className="mt-2 flex justify-between text-xs text-gray-400">
              <span>Minimum 10 characters</span>
              <span>{message.length}/8000</span>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <AlertTriangle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading || message.trim().length < 10}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087C72] px-5 py-3 font-semibold text-white transition hover:bg-[#06675F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Running AI Workflow...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Analyze Customer Issue
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            <div className="mt-5 flex items-start gap-2 rounded-lg bg-[#F0F7F3] p-3 text-xs leading-5 text-gray-600">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-[#087C72]"
              />
              One submission automatically invokes all connected agents.
              AI-generated responses should be reviewed before being sent
              to customers.
            </div>

            {/* WORKFLOW PROCESSING INDICATOR */}
            {loading && (
              <div className="mt-6 rounded-xl border border-[#B9DCCB] bg-[#F0F7F3] p-4">
                <div className="flex items-center gap-3">
                  <RefreshCw
                    size={19}
                    className="animate-spin text-[#087C72]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#073D38]">
                      ResolveX AI is processing your request
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      LangGraph is executing the connected agents.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RESULTS PANEL */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-lg bg-[#E8F4EF] p-3">
                <Bot className="text-[#087C72]" />
              </div>

              <div>
                <h2 className="font-semibold text-[#073D38]">
                  Agent Results
                </h2>
                <p className="text-xs text-gray-500">
                  Complete AI workflow output
                </p>
              </div>
            </div>

            {!result && !loading && (
              <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                <div className="mb-4 rounded-full bg-[#F0F7F3] p-5">
                  <Sparkles size={30} className="text-[#087C72]" />
                </div>

                <h3 className="font-semibold text-[#073D38]">
                  Waiting for analysis
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-6 text-gray-400">
                  Enter a customer issue and click Analyze Customer Issue.
                  All connected agents will run automatically.
                </p>
              </div>
            )}

            {loading && (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <RefreshCw
                  size={34}
                  className="animate-spin text-[#087C72]"
                />
                <h3 className="mt-4 font-semibold text-[#073D38]">
                  Running AI agents...
                </h3>
                <p className="mt-2 text-sm text-gray-400">
                  Please wait while the complete workflow executes.
                </p>
              </div>
            )}

            {result && (
              <div className="space-y-6">

                {/* FINAL WORKFLOW STATUS */}
                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                        Workflow status
                      </p>
                      <h3 className="mt-1 font-semibold text-[#073D38]">
                        {getFinalStatusLabel(result.final_status)}
                      </h3>
                    </div>

                    <StatusBadge color={getFinalStatusColor(result.final_status)}>
                      {result.final_status || "UNKNOWN"}
                    </StatusBadge>
                  </div>
                </div>

                {/* CLASSIFICATION */}
                <ResultSection
                  title="Classification Agent"
                  icon={Brain}
                >
                  <div className="grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Issue category
                      </p>
                      <p className="mt-2 font-semibold text-[#073D38]">
                        {classification.category || "Not available"}
                      </p>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Priority
                      </p>
                      <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityColor(classification.priority)}`}>
                        {classification.priority || "Not available"}
                      </span>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                      <p className="text-xs text-gray-500">
                        Sentiment
                      </p>
                      <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getSentimentColor(classification.sentiment)}`}>
                        {classification.sentiment || "Not available"}
                      </span>
                    </div>

                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Issue summary
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {classification.summary || "No summary returned."}
                    </p>
                  </div>

                  <div className="mt-4 rounded-xl bg-[#E8F4EF] p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#073D38]">
                      <ClipboardCheck size={17} />
                      Recommended action
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {classification.recommended_action || "No recommendation returned."}
                    </p>
                  </div>
                </ResultSection>

                {/* ESCALATION */}
                <ResultSection
                  title="Escalation Agent"
                  icon={Headset}
                >
                  <div className={`rounded-xl p-4 ${
                    escalationRequired ? "bg-orange-50" : "bg-green-50"
                  }`}>
                    <div className="flex items-center gap-2">
                      {escalationRequired ? (
                        <AlertTriangle size={20} className="text-orange-600" />
                      ) : (
                        <ShieldCheck size={20} className="text-green-600" />
                      )}

                      <p className={`font-semibold ${
                        escalationRequired ? "text-orange-800" : "text-green-800"
                      }`}>
                        {escalationRequired
                          ? "Human Support Required"
                          : "Escalation Not Required"}
                      </p>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {escalation.reason || "No escalation reason returned."}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Escalation priority</p>
                      <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityColor(escalation.priority)}`}>
                        {escalation.priority || "Not specified"}
                      </span>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Decision</p>
                      <p className="mt-2 text-sm font-semibold text-[#073D38]">
                        {escalationRequired ? "Escalate" : "Continue"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Recommended action
                    </p>
                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {escalation.recommended_action || "No action returned."}
                    </p>
                  </div>
                </ResultSection>

                {/* RESPONSE GENERATION */}
                <ResultSection
                  title="Response Generation Agent"
                  icon={MessageSquareText}
                >
                  <div className="rounded-xl bg-[#E8F4EF] p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#073D38]">
                      <Sparkles size={17} />
                      Generated customer response
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-700">
                      {result.generated_response || "No response was generated."}
                    </p>

                    {result.generated_response && (
                      <button
                        onClick={copyResponse}
                        className="mt-4 flex items-center gap-2 rounded-lg border border-[#B9DCCB] bg-white px-3 py-2 text-xs font-semibold text-[#087C72] hover:bg-[#F5FBF7]"
                      >
                        {copied ? <Check size={15} /> : <Copy size={15} />}
                        {copied ? "Copied" : "Copy response"}
                      </button>
                    )}
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Knowledge Base sources
                    </p>

                    {result.sources?.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {result.sources.map((source, index) => (
                          <div
                            key={`${source}-${index}`}
                            className="flex items-center gap-2 rounded-lg border border-gray-100 p-3 text-sm text-gray-600"
                          >
                            <FileText size={16} className="text-[#087C72]" />
                            {source}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-gray-500">
                        No policy sources were retrieved.
                      </p>
                    )}
                  </div>
                </ResultSection>

                {/* QUALITY EVALUATION */}
                <ResultSection
                  title="Quality Evaluation Agent"
                  icon={ClipboardCheck}
                >
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-5 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm font-semibold text-gray-600">
                      <Gauge size={18} />
                      Overall Quality Score
                    </div>

                    <div className={`mt-3 text-5xl font-bold ${
                      hasQualityScore ? scoreColor(qualityScore) : "text-gray-400"
                    }`}>
                      {hasQualityScore ? qualityScore : "--"}
                      <span className="text-xl text-gray-400">/100</span>
                    </div>

                    <span className={`mt-4 inline-block rounded-full px-4 py-2 text-sm font-bold ${
                      decisionStyle[qualityDecision] || "bg-gray-200 text-gray-700"
                    }`}>
                      {qualityDecision}
                    </span>
                  </div>

                  <div className="mt-5">
                    <h3 className="mb-3 text-sm font-semibold text-[#073D38]">
                      Evaluation Breakdown
                    </h3>

                    <div className="space-y-3">
                      {qualityDimensions.map((dimension) => {
                        const Icon = dimension.icon;
                        const rawScore = quality[dimension.key];
                        const score = Number(rawScore);
                        const validScore =
                          rawScore !== null &&
                          rawScore !== undefined &&
                          rawScore !== "" &&
                          Number.isFinite(score);

                        return (
                          <div
                            key={dimension.key}
                            className="rounded-xl border border-gray-100 p-3"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
                                <Icon size={17} className="text-[#087C72]" />
                                <span className="text-sm font-semibold text-gray-700">
                                  {dimension.label}
                                </span>
                              </div>

                              <span className={`text-sm font-bold ${
                                validScore
                                  ? scoreColor(dimension.inverse ? 100 - score : score)
                                  : "text-gray-400"
                              }`}>
                                {validScore ? `${score}/100` : "N/A"}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-gray-400">
                              {dimension.description}
                            </p>

                            {validScore && (
                              <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                                <div
                                  className={`h-full rounded-full ${
                                    dimension.inverse
                                      ? "bg-orange-500"
                                      : "bg-[#087C72]"
                                  }`}
                                  style={{
                                    width: `${Math.min(100, Math.max(0, score))}%`,
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="mb-3 text-sm font-semibold text-[#073D38]">
                      Identified Issues
                    </h3>

                    {issues.length > 0 ? (
                      <div className="space-y-2">
                        {issues.map((issue, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800"
                          >
                            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                            <span>
                              {typeof issue === "string"
                                ? issue
                                : JSON.stringify(issue)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                        No specific issues were reported by the evaluator.
                      </p>
                    )}
                  </div>

                  <div className="mt-4 rounded-xl bg-[#E8F4EF] p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#073D38]">
                      <ClipboardCheck size={17} />
                      Recommended next action
                    </p>

                    <p className="mt-2 text-sm leading-6 text-gray-700">
                      {quality.recommendation || "Review the evaluation before approving the response."}
                    </p>
                  </div>
                </ResultSection>

                {/* WORKFLOW SUMMARY */}
                <div className="rounded-xl bg-[#073D38] p-4 text-white">
                  <div className="flex items-center gap-2">
                    <Activity size={19} className="text-[#B9EBD3]" />
                    <h3 className="font-semibold">
                      ResolveX AI Workflow Summary
                    </h3>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-gray-200">
                    All connected workflow nodes have returned their results.
                    The final status is {result.final_status || "not available"}.
                  </p>
                </div>

                <button
                  onClick={resetWorkspace}
                  className="flex items-center gap-2 text-sm font-semibold text-[#087C72] hover:text-[#073D38]"
                >
                  <RefreshCw size={15} />
                  Start another analysis
                </button>

              </div>
            )}
          </div>
        </div>

        {/* INFORMATION PANEL */}
        <div className="mt-7 rounded-2xl bg-[#073D38] p-6 text-white">
          <div className="flex items-center gap-3">
            <Bot size={24} className="text-[#B9EBD3]" />
            <h2 className="font-semibold">
              ResolveX AI Intelligence
            </h2>
          </div>

          <p className="mt-3 max-w-3xl text-sm leading-7 text-gray-200">
            ResolveX AI combines customer issue classification,
            knowledge retrieval, policy-based response generation,
            escalation analysis and AI response quality evaluation.
            LangGraph orchestrates these components through a unified
            workflow to help support teams understand issues faster,
            prepare consistent responses and identify cases requiring
            human intervention.
          </p>
        </div>

      </div>
    </div>
  );
}
