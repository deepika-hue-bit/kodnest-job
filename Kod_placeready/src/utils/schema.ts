/**
 * Canonical analysis entry schema and migration.
 * Every saved entry conforms to this shape. Defaults for missing fields.
 */

export type SkillConfidence = "know" | "practice";

export interface ExtractedSkillsSchema {
  coreCS: string[];
  languages: string[];
  web: string[];
  data: string[];
  cloud: string[];
  testing: string[];
  other: string[];
}

export interface RoundMappingSchemaItem {
  roundTitle: string;
  focusAreas: string[];
  whyItMatters: string;
}

export interface ChecklistSchemaItem {
  roundTitle: string;
  items: string[];
}

export interface PlanDaySchema {
  day: number;
  focus: string;
  tasks: string[];
}

export interface HistoryEntrySchema {
  id: string;
  createdAt: string;
  updatedAt: string;
  company: string;
  role: string;
  jdText: string;
  extractedSkills: ExtractedSkillsSchema;
  roundMapping: RoundMappingSchemaItem[];
  checklist: ChecklistSchemaItem[];
  plan7Days: PlanDaySchema[];
  questions: string[];
  baseScore: number;
  finalScore: number;
  skillConfidenceMap: Record<string, SkillConfidence>;
  companyIntel?: {
    industry: string;
    sizeCategory: string;
    hiringFocus: string[];
  };
}

const EMPTY_SKILLS: ExtractedSkillsSchema = {
  coreCS: [],
  languages: [],
  web: [],
  data: [],
  cloud: [],
  testing: [],
  other: [],
};

const DEFAULT_OTHER_SKILLS = [
  "Communication",
  "Problem solving",
  "Basic coding",
  "Projects",
];

const CATEGORY_TO_KEY: Record<string, keyof ExtractedSkillsSchema> = {
  "Core CS": "coreCS",
  Languages: "languages",
  Web: "web",
  Data: "data",
  "Cloud/DevOps": "cloud",
  Testing: "testing",
  "General fresher stack": "other",
};

export function isNoSkillsCase(
  extracted: Array<{ category: string; skills: string[] }>
): boolean {
  if (extracted.length === 0) return true;
  if (extracted.length === 1 && extracted[0].category === "General fresher stack") return true;
  return false;
}

function arrayOrDefault<T>(value: unknown, defaultVal: T[]): T[] {
  if (Array.isArray(value)) return value as T[];
  return defaultVal;
}
/** Convert analysis result categories to ExtractedSkillsSchema */
export function toExtractedSkillsSchema(
  categories: Array<{ category: string; skills: string[] }>
): ExtractedSkillsSchema {
  const out: ExtractedSkillsSchema = { ...EMPTY_SKILLS };
  if (isNoSkillsCase(categories)) {
    out.other = [...DEFAULT_OTHER_SKILLS];
    return out;
  }
  for (const { category, skills } of categories) {
    const key = CATEGORY_TO_KEY[category] ?? "other";
    if (key === "other") {
      out.other.push(...skills);
    } else {
      (out[key] as string[]).push(...skills);
    }
  }
  return out;
}

/** Convert round mapping from engine format to schema */
export function toRoundMappingSchema(
  rounds: Array<{ title: string; focus: string; why: string }>
): RoundMappingSchemaItem[] {
  return rounds.map((r) => ({
    roundTitle: r.title,
    focusAreas: r.focus ? [r.focus] : [],
    whyItMatters: r.why ?? "",
  }));
}

/** Convert checklist from engine format to schema */
export function toChecklistSchema(
  items: Array<{ round: string; items: string[] }>
): ChecklistSchemaItem[] {
  return items.map((c) => ({
    roundTitle: c.round ?? "",
    items: Array.isArray(c.items) ? c.items : [],
  }));
}

/** Convert plan to plan7Days schema */
export function toPlan7DaysSchema(
  plan: Array<{ day: number; focus: string; tasks: string[] }>
): PlanDaySchema[] {
  return (plan ?? []).map((p) => ({
    day: typeof p.day === "number" ? p.day : 0,
    focus: typeof p.focus === "string" ? p.focus : "",
    tasks: Array.isArray(p.tasks) ? p.tasks : [],
  }));
}

/** Build full schema from analysis result (for new saves) */
export function buildEntryFromAnalysis(params: {
  company: string;
  role: string;
  jdText: string;
  extractedSkills: Array<{ category: string; skills: string[] }>;
  checklist: Array<{ round: string; items: string[] }>;
  plan: Array<{ day: number; focus: string; tasks: string[] }>;
  questions: string[];
  readinessScore: number;
  roundMapping: Array<{ title: string; focus: string; why: string }>;
  companyIntel?: { industry: string; sizeCategory: string; hiringFocus: string[] };
}): Omit<HistoryEntrySchema, "id" | "createdAt" | "updatedAt"> {
  const extractedSkills = toExtractedSkillsSchema(params.extractedSkills);
  const allSkills = [
    ...extractedSkills.coreCS,
    ...extractedSkills.languages,
    ...extractedSkills.web,
    ...extractedSkills.data,
    ...extractedSkills.cloud,
    ...extractedSkills.testing,
    ...extractedSkills.other,
  ];
  const skillConfidenceMap: Record<string, SkillConfidence> = {};
  for (const s of allSkills) {
    skillConfidenceMap[s] = "practice";
  }
  const baseScore = Math.max(0, Math.min(100, params.readinessScore));
  return {
    company: params.company ?? "",
    role: params.role ?? "",
    jdText: params.jdText,
    extractedSkills,
    roundMapping: toRoundMappingSchema(params.roundMapping),
    checklist: toChecklistSchema(params.checklist),
    plan7Days: toPlan7DaysSchema(params.plan),
    questions: arrayOrDefault(params.questions, []).slice(0, 10),
    baseScore,
    finalScore: baseScore,
    skillConfidenceMap,
    companyIntel: params.companyIntel,
  };
}

/** Default full entry for missing fields */
function defaultEntry(partial: Partial<HistoryEntrySchema>): HistoryEntrySchema {
  const now = new Date().toISOString();
  return {
    id: "",
    createdAt: now,
    updatedAt: now,
    company: "",
    role: "",
    jdText: "",
    extractedSkills: { ...EMPTY_SKILLS },
    roundMapping: [],
    checklist: [],
    plan7Days: [],
    questions: [],
    baseScore: 0,
    finalScore: 0,
    skillConfidenceMap: {},
    ...partial,
  };
}

/** Migrate raw stored value to full schema; return null if corrupted */
export function migrateToSchema(raw: unknown): HistoryEntrySchema | null {
  try {
    if (raw == null || typeof raw !== "object") return null;
    const o = raw as Record<string, unknown>;

    const id = typeof o.id === "string" ? o.id : "";
    const createdAt = typeof o.createdAt === "string" ? o.createdAt : new Date().toISOString();
    const updatedAt = typeof o.updatedAt === "string" ? o.updatedAt : createdAt;

    const company = typeof o.company === "string" ? o.company : "";
    const role = typeof o.role === "string" ? o.role : "";
    const jdText = typeof o.jdText === "string" ? o.jdText : "";

    let extractedSkills: ExtractedSkillsSchema = { ...EMPTY_SKILLS };
    if (o.extractedSkills != null) {
      if (Array.isArray(o.extractedSkills)) {
        extractedSkills = toExtractedSkillsSchema(
          (o.extractedSkills as Array<{ category: string; skills: string[] }>).map((c) => ({
            category: typeof c.category === "string" ? c.category : "",
            skills: Array.isArray(c.skills) ? c.skills : [],
          }))
        );
      } else if (typeof o.extractedSkills === "object") {
        const es = o.extractedSkills as Record<string, unknown>;
        extractedSkills = {
          coreCS: arrayOrDefault(es.coreCS, []),
          languages: arrayOrDefault(es.languages, []),
          web: arrayOrDefault(es.web, []),
          data: arrayOrDefault(es.data, []),
          cloud: arrayOrDefault(es.cloud, []),
          testing: arrayOrDefault(es.testing, []),
          other: arrayOrDefault(es.other, DEFAULT_OTHER_SKILLS),
        };
      }
    }

    let roundMapping: RoundMappingSchemaItem[] = [];
    if (Array.isArray(o.roundMapping)) {
      roundMapping = (o.roundMapping as unknown[]).map((r) => {
        const item = r as Record<string, unknown>;
        return {
          roundTitle: typeof item.roundTitle === "string" ? item.roundTitle : (item.title as string) ?? "",
          focusAreas: arrayOrDefault(item.focusAreas, typeof item.focus === "string" ? [item.focus] : []),
          whyItMatters: typeof item.whyItMatters === "string" ? item.whyItMatters : (item.why as string) ?? "",
        };
      });
    }

    let checklist: ChecklistSchemaItem[] = [];
    if (Array.isArray(o.checklist)) {
      checklist = (o.checklist as unknown[]).map((c) => {
        const item = c as Record<string, unknown>;
        return {
          roundTitle: typeof item.roundTitle === "string" ? item.roundTitle : (item.round as string) ?? "",
          items: arrayOrDefault(item.items, []),
        };
      });
    }

    let plan7Days: PlanDaySchema[] = [];
    if (Array.isArray(o.plan7Days)) {
      plan7Days = toPlan7DaysSchema(o.plan7Days as PlanDaySchema[]);
    } else if (Array.isArray(o.plan)) {
      plan7Days = toPlan7DaysSchema(o.plan as PlanDaySchema[]);
    }

    const questions = arrayOrDefault(o.questions, []);

    const baseScore = typeof o.baseScore === "number" ? Math.max(0, Math.min(100, o.baseScore))
      : typeof o.baseReadinessScore === "number" ? Math.max(0, Math.min(100, o.baseReadinessScore))
      : typeof o.readinessScore === "number" ? Math.max(0, Math.min(100, o.readinessScore))
      : 0;
    const finalScore = typeof o.finalScore === "number" ? Math.max(0, Math.min(100, o.finalScore))
      : typeof o.readinessScore === "number" ? Math.max(0, Math.min(100, o.readinessScore))
      : baseScore;

    let skillConfidenceMap: Record<string, SkillConfidence> = {};
    if (o.skillConfidenceMap != null && typeof o.skillConfidenceMap === "object") {
      const m = o.skillConfidenceMap as Record<string, unknown>;
      for (const [k, v] of Object.entries(m)) {
        if (v === "know" || v === "practice") skillConfidenceMap[k] = v;
      }
    }
    if (Object.keys(skillConfidenceMap).length === 0) {
      const allSkills = [
        ...extractedSkills.coreCS,
        ...extractedSkills.languages,
        ...extractedSkills.web,
        ...extractedSkills.data,
        ...extractedSkills.cloud,
        ...extractedSkills.testing,
        ...extractedSkills.other,
      ];
      for (const s of allSkills) skillConfidenceMap[s] = "practice";
    }

    const companyIntel =
      o.companyIntel != null && typeof o.companyIntel === "object"
        ? (o.companyIntel as HistoryEntrySchema["companyIntel"])
        : undefined;

    return defaultEntry({
      id,
      createdAt,
      updatedAt,
      company,
      role,
      jdText,
      extractedSkills,
      roundMapping,
      checklist,
      plan7Days,
      questions,
      baseScore,
      finalScore,
      skillConfidenceMap,
      companyIntel,
    });
  } catch {
    return null;
  }
}
