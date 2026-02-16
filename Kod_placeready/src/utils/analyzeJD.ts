/**
 * Offline JD analysis engine. Heuristic keyword detection only.
 * No external APIs. No NLP. Case-insensitive matching.
 */

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface RoundChecklist {
  round: string;
  items: string[];
}

export interface DayPlan {
  day: number;
  focus: string;
  tasks: string[];
}

export interface AnalysisResult {
  extractedSkills: SkillCategory[];
  checklist: RoundChecklist[];
  plan: DayPlan[];
  questions: string[];
  readinessScore: number;
}

/** Keywords to search in JD (case-insensitive). Map to display label. */
const SKILL_MATCHES: { category: string; pattern: string; label: string }[] = [
  { category: "Core CS", pattern: "dsa|data structures|algorithms", label: "DSA" },
  { category: "Core CS", pattern: "oop|object oriented", label: "OOP" },
  { category: "Core CS", pattern: "dbms|database management", label: "DBMS" },
  { category: "Core CS", pattern: "\\bos\\b|operating system", label: "OS" },
  { category: "Core CS", pattern: "networks|computer networks", label: "Networks" },
  { category: "Languages", pattern: "\\bjava\\b", label: "Java" },
  { category: "Languages", pattern: "\\bpython\\b", label: "Python" },
  { category: "Languages", pattern: "javascript|\\bjs\\b", label: "JavaScript" },
  { category: "Languages", pattern: "typescript|\\bts\\b", label: "TypeScript" },
  { category: "Languages", pattern: "\\bc\\b|\\bc\\+\\+|c\\+\\+", label: "C++" },
  { category: "Languages", pattern: "c#|csharp", label: "C#" },
  { category: "Languages", pattern: "\\bgo\\b|golang", label: "Go" },
  { category: "Web", pattern: "react", label: "React" },
  { category: "Web", pattern: "next\\.js|nextjs", label: "Next.js" },
  { category: "Web", pattern: "node\\.js|nodejs", label: "Node.js" },
  { category: "Web", pattern: "express", label: "Express" },
  { category: "Web", pattern: "rest|restful", label: "REST" },
  { category: "Web", pattern: "graphql", label: "GraphQL" },
  { category: "Data", pattern: "\\bsql\\b", label: "SQL" },
  { category: "Data", pattern: "mongodb", label: "MongoDB" },
  { category: "Data", pattern: "postgresql|postgres", label: "PostgreSQL" },
  { category: "Data", pattern: "mysql", label: "MySQL" },
  { category: "Data", pattern: "redis", label: "Redis" },
  { category: "Cloud/DevOps", pattern: "\\baws\\b", label: "AWS" },
  { category: "Cloud/DevOps", pattern: "azure", label: "Azure" },
  { category: "Cloud/DevOps", pattern: "\\bgcp\\b|google cloud", label: "GCP" },
  { category: "Cloud/DevOps", pattern: "docker", label: "Docker" },
  { category: "Cloud/DevOps", pattern: "kubernetes|k8s", label: "Kubernetes" },
  { category: "Cloud/DevOps", pattern: "ci/cd|cicd", label: "CI/CD" },
  { category: "Cloud/DevOps", pattern: "linux", label: "Linux" },
  { category: "Testing", pattern: "selenium", label: "Selenium" },
  { category: "Testing", pattern: "cypress", label: "Cypress" },
  { category: "Testing", pattern: "playwright", label: "Playwright" },
  { category: "Testing", pattern: "junit", label: "JUnit" },
  { category: "Testing", pattern: "pytest", label: "PyTest" },
];

function normalize(text: string): string {
  return text.toLowerCase().trim();
}

function extractSkills(jdText: string): SkillCategory[] {
  const normalized = normalize(jdText);
  const byCategory = new Map<string, Set<string>>();

  for (const { category, pattern, label } of SKILL_MATCHES) {
    const regex = new RegExp(pattern, "gi");
    if (regex.test(normalized)) {
      if (!byCategory.has(category)) byCategory.set(category, new Set());
      byCategory.get(category)!.add(label);
    }
  }

  const result: SkillCategory[] = [];
  byCategory.forEach((skills, category) => {
    result.push({ category, skills: Array.from(skills) });
  });

  if (result.length === 0) {
    result.push({ category: "General fresher stack", skills: ["Basics", "Aptitude", "Communication"] });
  }
  return result;
}

function hasSkill(extracted: SkillCategory[], ...names: string[]): boolean {
  const all = extracted.flatMap((c) => c.skills.map((s) => normalize(s)));
  return names.some((n) => all.some((s) => s.includes(normalize(n)) || normalize(n).includes(s)));
}

function buildChecklist(extracted: SkillCategory[]): RoundChecklist[] {
  const round1: string[] = [
    "Revise quantitative aptitude: ratios, percentages, time-speed-distance",
    "Practice logical reasoning and verbal ability",
    "Review basic CS fundamentals: OS, DBMS, Networks",
    "Brush up grammar and comprehension",
    "Practice numerical problem sets",
    "Review company background and role expectations",
  ];

  const round2: string[] = [
    "Practice array and string problems",
    "Revise recursion and backtracking",
    "Review OOP concepts: encapsulation, inheritance, polymorphism",
    "Practice tree and graph traversals",
    "Revise complexity analysis (time and space)",
    "Solve 2–3 medium DSA problems daily",
  ];
  if (hasSkill(extracted, "react", "frontend")) {
    round2.push("Review React lifecycle and hooks", "Prepare project architecture explanation");
  }
  if (hasSkill(extracted, "sql", "database")) {
    round2.push("Practice joins and indexing", "Explain normalization levels");
  }
  if (hasSkill(extracted, "dsa", "algorithms")) {
    round2.push("Practice array and recursion problems", "Revise sorting and searching");
  }

  const round3: string[] = [
    "Prepare 2–3 project deep-dives with STAR format",
    "Align resume points with JD requirements",
    "Prepare system design basics (if applicable)",
    "Practice explaining trade-offs and design choices",
    "Review your tech stack and version control experience",
  ];
  if (hasSkill(extracted, "react")) round3.push("Prepare React project walkthrough");
  if (hasSkill(extracted, "aws", "cloud")) round3.push("Revise cloud services used in projects");

  const round4: string[] = [
    "Prepare self-introduction (1–2 min)",
    "List 3 strengths and 2 improvements with examples",
    "Prepare questions to ask the interviewer",
    "Review behavioral STAR examples",
    "Practice confidence and clarity in communication",
    "Prepare salary and role expectations (if applicable)",
  ];

  return [
    { round: "Round 1 — Aptitude / Basics", items: round1.slice(0, 7) },
    { round: "Round 2 — DSA + Core CS", items: round2.slice(0, 8) },
    { round: "Round 3 — Technical (Projects + Stack)", items: round3.slice(0, 8) },
    { round: "Round 4 — Managerial / HR", items: round4.slice(0, 8) },
  ];
}

function buildPlan(extracted: SkillCategory[]): DayPlan[] {
  const day1Tasks = ["Revise OS: process, memory, scheduling", "Revise DBMS: ACID, normalization", "Revise Networks: TCP/IP, HTTP"];
  if (hasSkill(extracted, "sql")) day1Tasks.push("Database revision: joins, indexing");
  const day2Tasks = ["Revise OOP and DSA basics", "Practice 2–3 array/string problems", "Complexity analysis review"];
  if (hasSkill(extracted, "react")) day2Tasks.push("Frontend fundamentals revision");
  if (hasSkill(extracted, "aws")) day2Tasks.push("Cloud fundamentals revision");

  const day3Tasks = ["DSA: trees and graphs", "Solve 3 coding problems", "Recursion and DP basics"];
  const day4Tasks = ["DSA: dynamic programming", "Practice 2–3 medium problems", "Code on whiteboard/paper"];
  const day5Tasks = ["Align resume with JD", "Prepare project stories (STAR)", "List stack-specific talking points"];
  if (hasSkill(extracted, "react")) day5Tasks.push("Frontend project revision");
  if (hasSkill(extracted, "testing")) day5Tasks.push("Automation concepts revision");
  const day6Tasks = ["Mock technical round", "Mock HR round", "Time yourself for answers"];
  const day7Tasks = ["Revision of weak areas", "Relax and stay confident", "Review key definitions"];

  return [
    { day: 1, focus: "Basics + Core CS", tasks: day1Tasks },
    { day: 2, focus: "Core CS + DSA intro", tasks: day2Tasks },
    { day: 3, focus: "DSA + Coding", tasks: day3Tasks },
    { day: 4, focus: "DSA + Coding", tasks: day4Tasks },
    { day: 5, focus: "Project + Resume alignment", tasks: day5Tasks },
    { day: 6, focus: "Mock interview", tasks: day6Tasks },
    { day: 7, focus: "Revision + weak areas", tasks: day7Tasks },
  ];
}

function buildQuestions(extracted: SkillCategory[]): string[] {
  const q: string[] = [];
  if (hasSkill(extracted, "sql")) {
    q.push("Explain indexing and when it improves performance.");
    q.push("What is normalization? Explain 3NF with an example.");
  }
  if (hasSkill(extracted, "react")) {
    q.push("Compare useState and useReducer. When would you use each?");
    q.push("Explain React lifecycle and key hooks (useEffect, useMemo).");
  }
  if (hasSkill(extracted, "dsa", "algorithms")) {
    q.push("How would you optimize search in sorted data?");
    q.push("Explain time complexity of merge sort and when to use it.");
  }
  if (hasSkill(extracted, "aws", "cloud")) {
    q.push("What is the difference between EC2 and Lambda?");
    q.push("When would you use S3 vs EBS?");
  }
  if (hasSkill(extracted, "oop")) {
    q.push("Explain polymorphism with a real-world example.");
  }
  if (hasSkill(extracted, "docker", "kubernetes")) {
    q.push("What is the difference between Docker and Kubernetes?");
  }
  if (hasSkill(extracted, "rest", "api")) {
    q.push("Explain REST principles and idempotency.");
  }
  if (hasSkill(extracted, "testing")) {
    q.push("How would you test a login flow end-to-end?");
  }
  while (q.length < 10) {
    const general = [
      "Tell me about yourself and why you want this role.",
      "Describe a challenging project and how you solved a problem.",
      "What is your approach to learning a new technology?",
      "Explain a technical concept to a non-technical person.",
      "How do you handle deadlines and prioritization?",
      "What are your strengths and one area you are improving?",
      "Where do you see yourself in 2–3 years?",
      "Why do you want to join our company?",
    ];
    const pick = general[(q.length + 7) % general.length];
    if (!q.includes(pick)) q.push(pick);
    if (q.length >= 10) break;
  }
  return q.slice(0, 10);
}

function calcReadinessScore(
  extracted: SkillCategory[],
  company?: string,
  role?: string,
  jdText?: string
): number {
  let score = 35;
  const categoryCount = Math.min(6, extracted.length);
  score += categoryCount * 5;
  if (company?.trim()) score += 10;
  if (role?.trim()) score += 10;
  if (typeof jdText === "string" && jdText.trim().length > 800) score += 10;
  return Math.min(100, score);
}

export function analyzeJD(
  jdText: string,
  company?: string,
  role?: string
): AnalysisResult {
  const extractedSkills = extractSkills(jdText);
  return {
    extractedSkills,
    checklist: buildChecklist(extractedSkills),
    plan: buildPlan(extractedSkills),
    questions: buildQuestions(extractedSkills),
    readinessScore: calcReadinessScore(extractedSkills, company, role, jdText),
  };
}
