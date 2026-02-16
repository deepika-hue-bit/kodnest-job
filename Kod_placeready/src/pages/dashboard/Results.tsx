import { useMemo, useCallback, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { CircularProgress } from "../../components/CircularProgress";
import {
  getEntryById,
  getLatestEntry,
  updateEntry,
  type HistoryEntry,
} from "../../utils/storage";

const SKILL_CATEGORY_LABELS: Record<string, string> = {
  coreCS: "Core CS",
  languages: "Languages",
  web: "Web",
  data: "Data",
  cloud: "Cloud/DevOps",
  testing: "Testing",
  other: "Other",
};

function getAllSkills(entry: HistoryEntry): string[] {
  const es = entry.extractedSkills;
  return [
    ...(es.coreCS ?? []),
    ...(es.languages ?? []),
    ...(es.web ?? []),
    ...(es.data ?? []),
    ...(es.cloud ?? []),
    ...(es.testing ?? []),
    ...(es.other ?? []),
  ];
}

// Define SkillConfidence type based on usage if not already defined elsewhere
type SkillConfidence = "know" | "practice";

function getSkillConfidenceMap(entry: HistoryEntry): Record<string, SkillConfidence> {
  const skills = getAllSkills(entry);
  const existing = entry.skillConfidenceMap ?? {};
  const map: Record<string, SkillConfidence> = {};
  for (const s of skills) {
    map[s] = existing[s] ?? "practice";
  }
  return map;
}

function computeDisplayScore(entry: HistoryEntry, map: Record<string, SkillConfidence>): number {
  const base = entry.baseScore;
  let know = 0;
  let practice = 0;
  Object.values(map).forEach((v) => (v === "know" ? know++ : practice++));
  const adjusted = base + 2 * know - 2 * practice;
  return Math.max(0, Math.min(100, adjusted));
}

export function Results() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const entry = useMemo(() => {
    if (id) return getEntryById(id);
    return getLatestEntry();
  }, [id]);

  const [skillMap, setSkillMap] = useState<Record<string, SkillConfidence>>({});

  useEffect(() => {
    if (entry) setSkillMap(getSkillConfidenceMap(entry));
  }, [entry?.id]);

  const displayScore = useMemo(() => {
    if (!entry) return 0;
    const map = Object.keys(skillMap).length > 0 ? skillMap : getSkillConfidenceMap(entry);
    return computeDisplayScore(entry, map);
  }, [entry, skillMap]);

  const handleToggleSkill = useCallback(
    (skill: string) => {
      if (!entry) return;
      const next: SkillConfidence = skillMap[skill] === "know" ? "practice" : "know";
      const newMap = { ...skillMap, [skill]: next };
      setSkillMap(newMap);
      const newScore = computeDisplayScore(entry, newMap);
      updateEntry(entry.id, { skillConfidenceMap: newMap, finalScore: newScore });
    },
    [entry, skillMap]
  );

  if (!entry) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-900">Results</h2>
        <Card>
          <CardContent className="py-8">
            <p className="text-gray-600">
              No analysis found. Run an analysis from the Analyze JD page, or open a past entry from History.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const skillsForDisplay = useMemo(() => {
    const map = Object.keys(skillMap).length > 0 ? skillMap : getSkillConfidenceMap(entry);
    return map;
  }, [entry, skillMap]);

  const weakSkills = useMemo(() => {
    return getAllSkills(entry)
      .filter((s) => skillsForDisplay[s] === "practice")
      .slice(0, 3);
  }, [entry, skillsForDisplay]);

  const allKnow = useMemo(() => {
    const all = getAllSkills(entry);
    return all.length > 0 && all.every((s) => skillsForDisplay[s] === "know");
  }, [entry, skillsForDisplay]);

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback(label);
      setTimeout(() => setCopyFeedback(null), 2000);
    } catch {
      setCopyFeedback("Copy failed");
      setTimeout(() => setCopyFeedback(null), 2000);
    }
  }, []);

  const formatPlanText = useCallback(() => {
    const plan = entry.plan7Days ?? [];
    return plan
      .map(
        (d) =>
          `Day ${d.day}: ${d.focus}\n${(d.tasks ?? []).map((t) => `- ${t}`).join("\n")}`
      )
      .join("\n\n");
  }, [entry]);

  const formatChecklistText = useCallback(() => {
    const list = entry.checklist ?? [];
    return list
      .map(
        (r) =>
          `${r.roundTitle}\n${(r.items ?? []).map((i) => `- ${i}`).join("\n")}`
      )
      .join("\n\n");
  }, [entry]);

  const formatQuestionsText = useCallback(() => {
    return entry.questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
  }, [entry]);

  const downloadTxt = useCallback(() => {
    const score = computeDisplayScore(entry, skillsForDisplay);
    const date = new Date(entry.createdAt).toISOString().slice(0, 10);
    const company = entry.company || "placement";
    const safeName = company.replace(/[^a-z0-9]/gi, "-").slice(0, 30);
    const es = entry.extractedSkills;
    const skillParts: string[] = [];
    if ((es.coreCS ?? []).length) skillParts.push(`Core CS: ${es.coreCS!.join(", ")}`);
    if ((es.languages ?? []).length) skillParts.push(`Languages: ${es.languages!.join(", ")}`);
    if ((es.web ?? []).length) skillParts.push(`Web: ${es.web!.join(", ")}`);
    if ((es.data ?? []).length) skillParts.push(`Data: ${es.data!.join(", ")}`);
    if ((es.cloud ?? []).length) skillParts.push(`Cloud/DevOps: ${es.cloud!.join(", ")}`);
    if ((es.testing ?? []).length) skillParts.push(`Testing: ${es.testing!.join(", ")}`);
    if ((es.other ?? []).length) skillParts.push(`Other: ${es.other!.join(", ")}`);
    const skillsBlob = skillParts.join("\n");
    const body = [
      `Company: ${entry.company || "—"}`,
      `Role: ${entry.role || "—"}`,
      `Readiness Score: ${score}`,
      "",
      "EXTRACTED SKILLS",
      skillsBlob,
      "",
      "7-DAY PLAN",
      formatPlanText(),
      "",
      "ROUND-WISE CHECKLIST",
      formatChecklistText(),
      "",
      "10 LIKELY QUESTIONS",
      formatQuestionsText(),
    ].join("\n\n");
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `placement-plan-${safeName}-${date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [entry, skillsForDisplay, formatPlanText, formatChecklistText, formatQuestionsText]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Analysis Results</h2>
        <p className="mt-1 text-gray-600">
          {entry.company && `${entry.company}${entry.role ? " · " : ""}`}
          {entry.role ?? ""}
          {!entry.company && !entry.role && "Latest analysis"}
        </p>
      </div>

      {/* Readiness Score (live) */}
      <Card>
        <CardHeader>
          <CardTitle>Readiness Score</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center pt-2 pb-8">
          <CircularProgress value={displayScore} max={100} size={140} strokeWidth={10} />
          <p className="mt-4 text-sm text-gray-600">Readiness Score</p>
        </CardContent>
      </Card>

      {/* Company Intel – only when company exists */}
      {entry.company && entry.companyIntel && (
        <Card>
          <CardHeader>
            <CardTitle>Company Intel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-1">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Company</p>
                <p className="mt-0.5 text-gray-900 font-medium">{entry.company}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Industry</p>
                <p className="mt-0.5 text-gray-900">{entry.companyIntel.industry}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Estimated size</p>
                <p className="mt-0.5 text-gray-900">{entry.companyIntel.sizeCategory}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2">Typical hiring focus</p>
              <ul className="list-disc list-inside space-y-1 text-gray-700 text-sm">
                {entry.companyIntel.hiringFocus.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-gray-500 pt-2 border-t border-gray-100">
              Demo Mode: Company intel generated heuristically.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Round Mapping – vertical timeline */}
      {entry.roundMapping && entry.roundMapping.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Round Mapping</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="relative pl-4 border-l-2 border-gray-200 space-y-6">
              {entry.roundMapping.map((round, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[21px] top-0 h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />
                  <p className="font-medium text-gray-900">{round.roundTitle}</p>
                  {(round.focusAreas ?? []).length > 0 && (
                    <p className="text-sm text-primary mt-0.5">{round.focusAreas!.join(" · ")}</p>
                  )}
                  <p className="text-sm text-gray-600 mt-2">{round.whyItMatters}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Skills – interactive toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="space-y-4">
            {Object.entries(entry.extractedSkills).map(([key, skills]) =>
              (skills ?? []).length > 0 ? (
              <div key={key}>
                <p className="text-sm font-medium text-gray-700 mb-2">{SKILL_CATEGORY_LABELS[key] ?? key}:</p>
                <div className="flex flex-wrap gap-2">
                  {skills!.map((skill: string) => {
                    const state = skillsForDisplay[skill] ?? "practice";
                    const isKnow = state === "know";
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => handleToggleSkill(skill)}
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-sm font-medium transition-colors ${
                          isKnow
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-gray-300 bg-gray-50 text-gray-700 hover:border-gray-400"
                        }`}
                      >
                        <span>{skill}</span>
                        <span className="text-xs opacity-80">
                          {isKnow ? "I know this" : "Need practice"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null
            )}
          </div>
        </CardContent>
      </Card>

      {/* Round-wise Checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Round-wise Preparation Checklist</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <ul className="space-y-6">
            {(entry.checklist ?? []).map((round, idx) => (
              <li key={idx}>
                <h4 className="font-medium text-gray-900 mb-2">{round.roundTitle}</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-600 text-sm">
                  {(round.items ?? []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 7-Day Plan */}
      <Card>
        <CardHeader>
          <CardTitle>7-Day Plan</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <ul className="space-y-4">
            {(entry.plan7Days ?? []).map((day) => (
              <li key={day.day} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                <p className="font-medium text-gray-900">Day {day.day} — {day.focus}</p>
                <ul className="mt-2 list-disc list-inside text-sm text-gray-600 space-y-0.5">
                  {(day.tasks ?? []).map((task, i) => (
                    <li key={i}>{task}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 10 Likely Interview Questions */}
      <Card>
        <CardHeader>
          <CardTitle>10 Likely Interview Questions</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <ol className="list-decimal list-inside space-y-2 text-gray-700">
            {(entry.questions ?? []).map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Export */}
      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
        </CardHeader>
        <CardContent className="pt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                "7-DAY PLAN\n\n" + formatPlanText(),
                "Plan copied"
              )
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                "ROUND CHECKLIST\n\n" + formatChecklistText(),
                "Checklist copied"
              )
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={() =>
              copyToClipboard("QUESTIONS\n\n" + formatQuestionsText(), "Questions copied")
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={downloadTxt}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Download as TXT
          </button>
          {copyFeedback && (
            <span className="text-sm text-primary ml-2 self-center">{copyFeedback}</span>
          )}
        </CardContent>
      </Card>

      {/* Action Next */}
      <Card>
        <CardHeader>
          <CardTitle>Action Next</CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          {allKnow ? (
            <p className="text-gray-700">
              You&apos;re in strong shape. Schedule a mock interview.
            </p>
          ) : weakSkills.length > 0 ? (
            <div className="space-y-2">
              <p className="text-gray-700">You should focus on:</p>
              <ul className="list-disc list-inside text-gray-600">
                {weakSkills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p className="text-gray-600 pt-1">Start Day 1 plan now.</p>
            </div>
          ) : (
            <p className="text-gray-600">Mark skills above to see suggested focus areas.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
