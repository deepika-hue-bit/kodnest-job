/**
 * Dynamic round mapping from company size and extracted skills.
 * Heuristic only. No external APIs.
 */

import type { SkillCategory } from "./analyzeJD";
import type { SizeCategory } from "./companyIntel";

export interface RoundMappingItem {
  title: string;
  focus: string;
  why: string;
}

function hasDSASkills(extractedSkills: SkillCategory[]): boolean {
  return extractedSkills.some(
    (c) =>
      c.category === "Core CS" &&
      c.skills.some((s) => /dsa|algorithms|data structures/i.test(s))
  );
}

function hasWebSkills(extractedSkills: SkillCategory[]): boolean {
  return extractedSkills.some(
    (c) =>
      c.category === "Web" ||
      c.skills.some((s) => /react|node|next|express/i.test(s))
  );
}

export function generateRoundMapping(params: {
  companySize: SizeCategory;
  extractedSkills: SkillCategory[];
}): RoundMappingItem[] {
  const { companySize, extractedSkills } = params;
  const hasDSA = hasDSASkills(extractedSkills);
  const hasWeb = hasWebSkills(extractedSkills);

  if (companySize === "Enterprise (2000+)") {
    if (hasDSA) {
      return [
        {
          title: "Round 1: Online Test",
          focus: "DSA + Aptitude",
          why: "Large enterprises use standardized online tests to filter candidates. Expect timed coding and aptitude sections.",
        },
        {
          title: "Round 2: Technical Interview",
          focus: "DSA + Core CS",
          why: "Deep dive into problem-solving and fundamentals. Be ready for medium-level problems and CS theory.",
        },
        {
          title: "Round 3: Tech + Projects",
          focus: "System design and project discussion",
          why: "Senior engineers assess real-world application of skills and design thinking.",
        },
        {
          title: "Round 4: HR / Managerial",
          focus: "Behavioral and fit",
          why: "Final screening for culture fit, communication, and career alignment.",
        },
      ];
    }
    return [
      {
        title: "Round 1: Screening",
        focus: "Aptitude and basics",
        why: "Structured screening to shortlist candidates before technical rounds.",
      },
      {
        title: "Round 2: Technical Discussion",
        focus: "Domain and fundamentals",
        why: "Assessment of core knowledge and problem-solving approach.",
      },
      {
        title: "Round 3: Projects & Depth",
        focus: "Experience and depth",
        why: "Discussion of projects and how you apply your skills in practice.",
      },
      {
        title: "Round 4: HR / Managerial",
        focus: "Behavioral and fit",
        why: "Final round for fit and expectations alignment.",
      },
    ];
  }

  if (companySize === "Startup (<200)") {
    if (hasWeb) {
      return [
        {
          title: "Round 1: Practical Coding",
          focus: "Build a feature or solve a real task",
          why: "Startups often prefer hands-on assessment. You may be asked to build a small feature or debug code.",
        },
        {
          title: "Round 2: System / Architecture Discussion",
          focus: "Design and trade-offs",
          why: "Expect discussions on scaling, APIs, or how you would structure a product feature.",
        },
        {
          title: "Round 3: Culture Fit + Ownership",
          focus: "Mindset and collaboration",
          why: "Startups value ownership and alignment with their pace and values.",
        },
      ];
    }
    return [
      {
        title: "Round 1: Technical Discussion",
        focus: "Domain and problem solving",
        why: "Focused discussion on your area of expertise and how you approach problems.",
      },
      {
        title: "Round 2: Project Deep Dive",
        focus: "Experience and outcomes",
        why: "Detailed walkthrough of projects and your role in delivering results.",
      },
      {
        title: "Round 3: HR",
        focus: "Fit and expectations",
        why: "Final conversation on culture fit and mutual expectations.",
      },
    ];
  }

  // Mid-size (200–2000)
  return [
    {
      title: "Round 1: Screening / Test",
      focus: "Aptitude and basics",
      why: "Initial filter to assess fundamentals and readiness for technical rounds.",
    },
    {
      title: "Round 2: Technical",
      focus: "Core skills and problem solving",
      why: "Balanced technical round covering your stack and problem-solving ability.",
    },
    {
      title: "Round 3: Projects & Fit",
      focus: "Experience and collaboration",
      why: "Discussion of projects and how you work with teams.",
    },
    {
      title: "Round 4: HR",
      focus: "Behavioral and fit",
      why: "Final round for alignment and expectations.",
    },
  ];
}
