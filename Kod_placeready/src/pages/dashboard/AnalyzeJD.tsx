import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { analyzeJD } from "../../utils/analyzeJD";
import { inferCompanyIntel } from "../../utils/companyIntel";
import { generateRoundMapping } from "../../utils/roundMapping";
import { saveToHistory } from "../../utils/storage";
import { buildEntryFromAnalysis } from "../../utils/schema";


const JD_MIN_LENGTH = 200;

export function AnalyzeJD() {
  const navigate = useNavigate();
  const [jdText, setJdText] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const trimmedJd = jdText.trim();
  const isShortJd = trimmedJd.length > 0 && trimmedJd.length < JD_MIN_LENGTH;

  const handleAnalyze = () => {
    if (!trimmedJd) return;
    setSubmitting(true);
    const companyTrimmed = company.trim();
    const roleTrimmed = role.trim();
    const result = analyzeJD(trimmedJd, companyTrimmed || undefined, roleTrimmed || undefined);
    const companyIntel = companyTrimmed
      ? inferCompanyIntel(companyTrimmed, trimmedJd, result.extractedSkills)
      : undefined;
    const sizeCategory = companyIntel?.sizeCategory ?? "Startup (<200)";
    const roundMapping = generateRoundMapping({
      companySize: sizeCategory,
      extractedSkills: result.extractedSkills,
    });
    const built = buildEntryFromAnalysis({
      company: companyTrimmed,
      role: roleTrimmed,
      jdText: trimmedJd,
      extractedSkills: result.extractedSkills,
      checklist: result.checklist,
      plan: result.plan,
      questions: result.questions,
      readinessScore: result.readinessScore,
      roundMapping,
      companyIntel: companyIntel ?? undefined,
    });
    const entry = saveToHistory(built);
    setSubmitting(false);
    navigate(`/dashboard/results?id=${entry.id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Analyze Job Description</h2>
        <p className="mt-1 text-gray-600">
          Paste a JD to extract skills, get a checklist, 7-day plan, and sample questions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Description</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="company" className="block text-sm font-medium text-gray-700 mb-1">
              Company (optional)
            </label>
            <input
              id="company"
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Company name"
            />
          </div>
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
              Role (optional)
            </label>
            <input
              id="role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="e.g. Frontend Engineer"
            />
          </div>
          <div>
            <label htmlFor="jd" className="block text-sm font-medium text-gray-700 mb-1">
              Job description text
            </label>
            <textarea
              id="jd"
              rows={12}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Paste the full job description here..."
            />
            {isShortJd && (
              <p className="mt-2 text-sm text-gray-500">
                This JD is too short to analyze deeply. Paste full JD for better output.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!trimmedJd || submitting}
            className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Analyzing…" : "Analyze"}
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
