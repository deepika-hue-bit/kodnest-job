import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import {
  getTestChecklistState,
  toggleTest,
  resetTestChecklist,
} from "../../utils/testChecklistStorage";
import { ChevronRight, ChevronDown, CheckCircle } from "lucide-react";

const TESTS = [
  { id: "jd-required", label: "JD required validation works" },
  { id: "short-jd-warning", label: "Short JD warning shows for <200 chars" },
  { id: "skills-extraction", label: "Skills extraction groups correctly" },
  { id: "round-mapping", label: "Round mapping changes based on company + skills" },
  { id: "score-calculation", label: "Score calculation is deterministic" },
  { id: "skill-toggles", label: "Skill toggles update score live" },
  { id: "persist-refresh", label: "Changes persist after refresh" },
  { id: "history-saves", label: "History saves and loads correctly" },
  { id: "export-buttons", label: "Export buttons copy correct content" },
  { id: "no-console-errors", label: "No console errors on core pages" },
];

export function TestChecklistPage() {
  const [state, setState] = useState(getTestChecklistState());
  const [openId, setOpenId] = useState<string | null>(null);

  const completedCount = state.completedTests.length;

  const handleToggle = (id: string) => {
    toggleTest(id);
    setState(getTestChecklistState());
  };

  const handleReset = () => {
    resetTestChecklist();
    setState(getTestChecklistState());
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">
            Placement Readiness Tests
          </h1>
          <Link
            to="/prp/08-ship"
            className="text-sm font-medium text-primary hover:opacity-90"
          >
            Go to Ship →
          </Link>
        </div>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Progress</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-lg font-medium text-gray-900">
              Tests Passed: {completedCount} / 10
            </p>

            {completedCount < 10 ? (
              <p className="mt-2 text-sm text-gray-600">
                Fix issues before shipping.
              </p>
            ) : (
              <div className="flex items-center mt-2 text-primary">
                <CheckCircle className="h-5 w-5 mr-2" />
                <span className="text-sm font-medium">
                  All tests passed. Ready to ship.
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Checklist */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Test Checklist</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {TESTS.map((test) => {
              const checked = state.completedTests.includes(test.id);

              return (
                <div
                  key={test.id}
                  className="border rounded-lg p-3 bg-white"
                >
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 text-sm font-medium text-gray-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggle(test.id)}
                        className="h-4 w-4"
                      />
                      {test.label}
                    </label>

                    <button
                      onClick={() =>
                        setOpenId(openId === test.id ? null : test.id)
                      }
                      className="text-gray-500"
                    >
                      {openId === test.id ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {openId === test.id && (
                    <p className="mt-2 text-xs text-gray-500">
                      Manually verify this feature works correctly in the app.
                    </p>
                  )}
                </div>
              );
            })}

            <div className="pt-4">
              <button
                onClick={handleReset}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Reset checklist
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
