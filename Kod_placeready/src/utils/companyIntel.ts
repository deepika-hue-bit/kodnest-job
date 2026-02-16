/**
 * Heuristic company intel from company name and JD/skills.
 * No external APIs. Deterministic rules only.
 */

import type { SkillCategory } from "./analyzeJD";

export type SizeCategory = "Enterprise (2000+)" | "Mid-size (200–2000)" | "Startup (<200)";

export interface CompanyIntel {
  industry: string;
  sizeCategory: SizeCategory;
  hiringFocus: string[];
}

const ENTERPRISE_NAMES = [
  "amazon",
  "infosys",
  "tcs",
  "wipro",
  "microsoft",
  "google",
  "accenture",
  "meta",
];

const MID_SIZE_SUBSTRINGS = ["solutions", "technologies", "systems"];



function hasWebSkills(extractedSkills: SkillCategory[]): boolean {
  return extractedSkills.some(
    (c) =>
      c.category === "Web" ||
      c.skills.some((s) => /react|node|next|express|rest|graphql/i.test(s))
  );
}

function hasCloudSkills(extractedSkills: SkillCategory[]): boolean {
  return extractedSkills.some(
    (c) =>
      c.category === "Cloud/DevOps" ||
      c.skills.some((s) => /aws|azure|gcp|cloud|docker|kubernetes/i.test(s))
  );
}

function hasDataSkills(extractedSkills: SkillCategory[]): boolean {
  return extractedSkills.some(
    (c) =>
      c.category === "Data" ||
      c.skills.some((s) => /sql|mongo|data/i.test(s))
  );
}



export function inferIndustry(jdText: string, extractedSkills: SkillCategory[]): string {
  const lower = jdText.toLowerCase();
  const hasWeb = hasWebSkills(extractedSkills) || /react|node|web|frontend|backend/i.test(lower);
  const hasCloud = hasCloudSkills(extractedSkills) || /aws|cloud|azure|gcp/i.test(lower);
  const hasData = hasDataSkills(extractedSkills) || /sql|data|database/i.test(lower);

  if (hasWeb) return "Product Technology";
  if (hasCloud) return "Cloud Services";
  if (hasData) return "Data & Technology";
  return "Technology Services";
}

export function inferSizeCategory(company: string): SizeCategory {
  const name = company.trim().toLowerCase();
  if (!name) return "Startup (<200)";

  const isEnterprise = ENTERPRISE_NAMES.some((ent) => name.includes(ent));
  if (isEnterprise) return "Enterprise (2000+)";

  const isMidSize = MID_SIZE_SUBSTRINGS.some((sub) => name.includes(sub));
  if (isMidSize) return "Mid-size (200–2000)";

  return "Startup (<200)";
}

export function getHiringFocus(sizeCategory: SizeCategory): string[] {
  if (sizeCategory === "Enterprise (2000+)") {
    return [
      "Structured DSA evaluation",
      "Core CS fundamentals",
      "Multi-round elimination",
      "Behavioral screening",
    ];
  }
  if (sizeCategory === "Startup (<200)") {
    return [
      "Practical problem solving",
      "Real-world stack depth",
      "Ownership mindset",
      "Culture alignment",
    ];
  }
  return [
    "Balanced technical screening",
    "Core fundamentals",
    "Project and culture fit",
  ];
}

export function inferCompanyIntel(
  company: string,
  jdText: string,
  extractedSkills: SkillCategory[]
): CompanyIntel {
  const industry = inferIndustry(jdText, extractedSkills);
  const sizeCategory = inferSizeCategory(company);
  const hiringFocus = getHiringFocus(sizeCategory);
  return { industry, sizeCategory, hiringFocus };
}
