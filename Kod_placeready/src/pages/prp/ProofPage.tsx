import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import {
  getBuildStepsState,
  setStepCompleted,
  BUILD_STEP_IDS,
  BUILD_STEP_LABELS,
} from "../../utils/buildStepsStorage";
import {
  getFinalSubmissionState,
  setFinalSubmission,
  isValidUrl,
  areAllLinksValid,
} from "../../utils/finalSubmissionStorage";
import { isShippedStatus } from "../../utils/shippedStatus";
import { CheckCircle } from "lucide-react";

const SUBMISSION_TEMPLATE = (cursor: string, github: string, deployed: string) =>
  `Placement Readiness Platform — Final Submission

Cursor Project: ${cursor}
GitHub Repository: ${github}
Live Deployment: ${deployed}

Core Capabilities:

JD skill extraction (deterministic)
Round mapping engine
7-day prep plan
Interactive readiness scoring
History persistence`;

export function ProofPage() {
  const [stepsState, setStepsState] = useState(getBuildStepsState);
  const [submissionState, setSubmissionState] = useState(getFinalSubmissionState);
  const [shipped, setShipped] = useState(false);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setStepsState(getBuildStepsState());
    setSubmissionState(getFinalSubmissionState());
    setShipped(isShippedStatus());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleStepToggle = useCallback((stepId: string, completed: boolean) => {
    setStepCompleted(stepId, completed);
    setStepsState(getBuildStepsState());
    setShipped(isShippedStatus());
  }, []);

  const handleLinkChange = useCallback(
    (field: "cursorLink" | "githubLink" | "deployedLink", value: string) => {
      setFinalSubmission({ [field]: value });
      setSubmissionState(getFinalSubmissionState());
      setShipped(isShippedStatus());
    },
    []
  );

  const canCopy =
    areAllLinksValid(submissionState) &&
    submissionState.cursorLink.trim() &&
    submissionState.githubLink.trim() &&
    submissionState.deployedLink.trim();

  const handleCopySubmission = useCallback(() => {
    if (!canCopy) return;
    const text = SUBMISSION_TEMPLATE(
      submissionState.cursorLink.trim(),
      submissionState.githubLink.trim(),
      submissionState.deployedLink.trim()
    );
    navigator.clipboard.writeText(text).then(
      () => {
        setCopyMessage("Submission copied.");
        setTimeout(() => setCopyMessage(null), 2500);
      },
      () => {
        setCopyMessage("Copy failed.");
        setTimeout(() => setCopyMessage(null), 2500);
      }
    );
  }, [canCopy, submissionState]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">Proof</h1>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-sm font-medium ${
                shipped
                  ? "border-green-600 bg-green-50 text-green-800"
                  : "border-gray-300 bg-gray-50 text-gray-700"
              }`}
            >
              {shipped ? "Shipped" : "In Progress"}
            </span>
            <Link
              to="/prp/08-ship"
              className="text-sm font-medium text-primary hover:opacity-90"
            >
              Ship →
            </Link>
          </div>
        </div>

        {/* Section A — Step Completion Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Step Completion Overview</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-3">
              {BUILD_STEP_IDS.map((stepId) => {
                const completed = stepsState.completedSteps.includes(stepId);
                return (
                  <li key={stepId} className="flex items-center justify-between gap-4">
                    <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={completed}
                        onChange={(e) => handleStepToggle(stepId, e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        aria-label={BUILD_STEP_LABELS[stepId] ?? stepId}
                      />
                      <span className="text-gray-900">{BUILD_STEP_LABELS[stepId] ?? stepId}</span>
                    </label>
                    <span
                      className={`shrink-0 inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                        completed
                          ? "bg-primary/10 text-primary border border-primary/30"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                    >
                      {completed ? "Completed" : "Pending"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Section B — Artifact Inputs */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Artifact Inputs (Required for Ship Status)</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <LinkInput
              label="Cursor Project Link"
              value={submissionState.cursorLink}
              onChange={(v) => handleLinkChange("cursorLink", v)}
            />
            <LinkInput
              label="GitHub Repository Link"
              value={submissionState.githubLink}
              onChange={(v) => handleLinkChange("githubLink", v)}
            />
            <LinkInput
              label="Deployed URL"
              value={submissionState.deployedLink}
              onChange={(v) => handleLinkChange("deployedLink", v)}
            />
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCopySubmission}
                disabled={!canCopy}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Copy Final Submission
              </button>
              {copyMessage && (
                <span className="ml-3 text-sm text-primary">{copyMessage}</span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Completion message when Shipped */}
        {shipped && (
          <Card>
            <CardContent className="py-6">
              <div className="flex flex-col items-center text-center">
                <CheckCircle className="h-12 w-12 text-primary mb-4" aria-hidden />
                <p className="text-lg font-medium text-gray-900">
                  You built a real product.
                </p>
                <p className="mt-1 text-gray-700">
                  Not a tutorial. Not a clone.
                </p>
                <p className="mt-1 text-gray-700">
                  A structured tool that solves a real problem.
                </p>
                <p className="mt-4 text-gray-900 font-medium">
                  This is your proof of work.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function LinkInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const touched = value.length > 0;
  const valid = !touched || isValidUrl(value);
  const showError = touched && !valid;

  return (
    <div>
      <label htmlFor={label} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        id={label}
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://"
        className={`w-full rounded-lg border px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-1 ${
          showError
            ? "border-red-300 focus:ring-red-500 focus:border-red-500"
            : "border-gray-300 focus:ring-primary focus:border-primary"
        }`}
        aria-invalid={showError}
        aria-describedby={showError ? `${label}-error` : undefined}
      />
      {showError && (
        <p id={`${label}-error`} className="mt-1 text-sm text-red-600" role="alert">
          Please enter a valid URL (e.g. https://...).
        </p>
      )}
    </div>
  );
}
