import { z } from "zod";

export const SeedCategorySchema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2),
  description: z.string().min(5),
  courseType: z.enum(["SOFT", "HARD"]),
  displayOrder: z.number().int().min(0),
  defaultPriceRule: z
    .object({
      minPriceKobo: z.number().int().nonnegative(),
      maxPriceKobo: z.number().int().positive(),
    })
    .refine((r) => r.minPriceKobo <= r.maxPriceKobo, {
      message: "minPriceKobo must be <= maxPriceKobo",
    })
    .optional(),
});

export const SeedCourseLevelSchema = z
  .object({
    level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
    title: z.string().min(2),
    description: z.string().min(5),
    priceKobo: z.number().int().nonnegative(),
    isFree: z.boolean(),
    isActive: z.boolean(),
    startWeek: z.number().int().min(1),
    endWeek: z.number().int().min(1),
    requirePreviousLevel: z.boolean(),
  })
  .refine((l) => l.startWeek <= l.endWeek, {
    message: "startWeek must be <= endWeek",
  })
  .refine((l) => !l.isFree || l.priceKobo === 0, {
    message: "Free levels must have priceKobo === 0",
  });

export const SeedCourseSchema = z
  .object({
    slug: z.string().min(2),
    categorySlug: z.string().min(2),
    title: z.string().min(2),
    subtitle: z.string().min(5),
    overview: z.string().min(10),
    type: z.enum(["SOFT", "HARD"]),
    durationWeeks: z.number().int().min(1).max(24),
    levels: z.array(SeedCourseLevelSchema).min(1),
  })
  .refine(
    (c) => {
      if (c.type === "SOFT") {
        return c.durationWeeks <= 2 && c.levels.every((l) => l.isFree && l.priceKobo === 0);
      }
      const tiers = new Set(c.levels.map((l) => l.level));
      return (
        c.durationWeeks === 12 &&
        tiers.has("BEGINNER") &&
        tiers.has("INTERMEDIATE") &&
        tiers.has("ADVANCED")
      );
    },
    {
      message:
        "SOFT courses must be 1-2 weeks and free; HARD courses must be 12 weeks with BEGINNER, INTERMEDIATE, and ADVANCED levels",
    }
  );

export type SeedCategory = z.infer<typeof SeedCategorySchema>;
export type SeedCourse = z.infer<typeof SeedCourseSchema>;

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    slug: "soft-skills",
    name: "Soft Skills",
    description:
      "Free, self-paced 1–2 week courses for personal growth, career clarity, leadership, and financial literacy.",
    courseType: "SOFT",
    displayOrder: 1,
  },
  {
    slug: "web-development",
    name: "Web Development",
    description:
      "Build responsive websites and interactive applications with HTML/CSS, JavaScript, and React.",
    courseType: "HARD",
    displayOrder: 2,
    defaultPriceRule: { minPriceKobo: 1500000, maxPriceKobo: 10000000 },
  },
  {
    slug: "data-and-databases",
    name: "Data and Databases",
    description:
      "Query databases, clean spreadsheets, and analyse datasets using SQL, Excel, and Python.",
    courseType: "HARD",
    displayOrder: 3,
    defaultPriceRule: { minPriceKobo: 1500000, maxPriceKobo: 10000000 },
  },
  {
    slug: "cloud",
    name: "Cloud",
    description:
      "Understand modern cloud infrastructure, deployment, and security across AWS and Azure.",
    courseType: "HARD",
    displayOrder: 4,
    defaultPriceRule: { minPriceKobo: 2000000, maxPriceKobo: 12000000 },
  },
  {
    slug: "ai",
    name: "AI",
    description:
      "Master structured prompt engineering and build practical software with modern AI tools.",
    courseType: "HARD",
    displayOrder: 5,
    defaultPriceRule: { minPriceKobo: 1500000, maxPriceKobo: 10000000 },
  },
];

function createHardSkillLevels(
  courseTitle: string,
  beginnerKobo = 3500000,
  intermediateKobo = 4500000
): SeedCourse["levels"] {
  return [
    {
      level: "BEGINNER",
      title: `${courseTitle} — Beginner (Weeks 1–6)`,
      description: `Foundational 6-week track assuming zero prior experience in ${courseTitle}.`,
      priceKobo: beginnerKobo,
      isFree: false,
      isActive: true,
      startWeek: 1,
      endWeek: 6,
      requirePreviousLevel: false,
    },
    {
      level: "INTERMEDIATE",
      title: `${courseTitle} — Intermediate (Weeks 7–12)`,
      description: `Applied 6-week track culminating in a Week 12 portfolio capstone project.`,
      priceKobo: intermediateKobo,
      isFree: false,
      isActive: true,
      startWeek: 7,
      endWeek: 12,
      requirePreviousLevel: true,
    },
    {
      level: "ADVANCED",
      title: `${courseTitle} — Advanced (Coming Soon)`,
      description: `Reserved for future advanced specialization.`,
      priceKobo: 0,
      isFree: false,
      isActive: false,
      startWeek: 13,
      endWeek: 18,
      requirePreviousLevel: true,
    },
  ];
}

function createSoftSkillLevel(courseTitle: string, durationWeeks: 1 | 2): SeedCourse["levels"] {
  return [
    {
      level: "BEGINNER",
      title: `${courseTitle} — Self-Paced (${durationWeeks} ${durationWeeks === 1 ? "Week" : "Weeks"})`,
      description: `Free, open-access self-paced short course.`,
      priceKobo: 0,
      isFree: true,
      isActive: true,
      startWeek: 1,
      endWeek: durationWeeks,
      requirePreviousLevel: false,
    },
  ];
}

export const SEED_COURSES: SeedCourse[] = [
  // Hard Skills — Web Development
  {
    slug: "html-css",
    categorySlug: "web-development",
    title: "HTML & CSS",
    subtitle: "Build clean, responsive web pages from scratch.",
    overview:
      "Learn semantic HTML5, modern CSS layout (Flexbox & Grid), accessibility, and responsive mobile-first design across 12 practical weeks.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("HTML & CSS", 3000000, 4000000),
  },
  {
    slug: "javascript",
    categorySlug: "web-development",
    title: "JavaScript",
    subtitle: "Master core programming logic and browser interactivity.",
    overview:
      "Go from zero coding experience to building interactive, API-driven web apps using modern ES6+ JavaScript.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("JavaScript", 3500000, 4500000),
  },
  {
    slug: "react",
    categorySlug: "web-development",
    title: "React",
    subtitle: "Build component-driven front-end applications.",
    overview:
      "Learn React components, state, hooks, routing, forms, and API integration through weekly hands-on builds.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("React", 4000000, 5000000),
  },
  // Hard Skills — Data and Databases
  {
    slug: "sql",
    categorySlug: "data-and-databases",
    title: "SQL",
    subtitle: "Query, aggregate, and model relational data confidently.",
    overview:
      "Learn SELECT queries, joins, aggregations, window functions, and schema design using browser-based SQL tools.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("SQL", 3000000, 4000000),
  },
  {
    slug: "excel",
    categorySlug: "data-and-databases",
    title: "Excel",
    subtitle: "From formulas and lookup tables to business dashboards.",
    overview:
      "Master practical spreadsheet modelling, PivotTables, data cleaning, and reporting dashboards used in Nigerian and global workplaces.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Excel", 2500000, 3500000),
  },
  {
    slug: "python-for-data",
    categorySlug: "data-and-databases",
    title: "Python for Data",
    subtitle: "Automate analysis with Python, pandas, and notebooks.",
    overview:
      "Learn Python fundamentals, pandas DataFrames, data cleaning, and visual storytelling using free Google Colab notebooks.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Python for Data", 3500000, 4500000),
  },
  {
    slug: "data-analysis",
    categorySlug: "data-and-databases",
    title: "Data Analysis",
    subtitle: "Turn raw datasets into clear business recommendations.",
    overview:
      "Combine spreadsheets, SQL, statistics, and Tableau Public dashboards to answer real business questions end to end.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Data Analysis", 3500000, 4500000),
  },
  // Hard Skills — Cloud
  {
    slug: "cloud-computing",
    categorySlug: "cloud",
    title: "Cloud Computing (AWS & Azure Fundamentals)",
    subtitle: "Core cloud architecture, storage, networking, and security.",
    overview:
      "Build practical cloud fluency across AWS and Microsoft Azure fundamentals, IAM, compute, storage, and cost management.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Cloud Computing", 4000000, 5000000),
  },
  // Hard Skills — AI
  {
    slug: "prompt-engineering",
    categorySlug: "ai",
    title: "Prompt Engineering",
    subtitle: "Design reliable, repeatable AI workflows for real work.",
    overview:
      "Learn structured prompting, evaluation, context design, and domain workflows for writing, research, data, and operations.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Prompt Engineering", 3000000, 4000000),
  },
  {
    slug: "building-with-ai-tools",
    categorySlug: "ai",
    title: "Building with AI Tools",
    subtitle: "Ship functional web apps and automations with Lovable and AI builders.",
    overview:
      "Plan, prompt, iterate, test, and deploy real software products using modern AI coding and no-code/low-code platforms.",
    type: "HARD",
    durationWeeks: 12,
    levels: createHardSkillLevels("Building with AI Tools", 3500000, 4500000),
  },
  // Soft Skills (FREE, 1–2 weeks)
  {
    slug: "personal-development",
    categorySlug: "soft-skills",
    title: "Personal Development",
    subtitle: "Build sustainable habits, self-awareness, and lifelong learning systems.",
    overview: "Practical frameworks for habit building, mindset, and continuous personal growth.",
    type: "SOFT",
    durationWeeks: 2,
    levels: createSoftSkillLevel("Personal Development", 2),
  },
  {
    slug: "goal-setting-academic-excellence",
    categorySlug: "soft-skills",
    title: "Goal Setting & Academic Excellence",
    subtitle: "Turn long-term ambitions into weekly study and execution plans.",
    overview: "Learn active recall, structured goal tracking, and exam/project execution systems.",
    type: "SOFT",
    durationWeeks: 1,
    levels: createSoftSkillLevel("Goal Setting & Academic Excellence", 1),
  },
  {
    slug: "career-planning",
    categorySlug: "soft-skills",
    title: "Career Planning",
    subtitle: "Map your target role, skill gaps, and 90-day job search strategy.",
    overview:
      "Practical career mapping for students, career switchers, and early-career professionals.",
    type: "SOFT",
    durationWeeks: 2,
    levels: createSoftSkillLevel("Career Planning", 2),
  },
  {
    slug: "leadership-social-development",
    categorySlug: "soft-skills",
    title: "Leadership & Social Development",
    subtitle: "Communicate clearly, collaborate well, and lead with accountability.",
    overview:
      "Develop workplace communication, conflict resolution, and everyday leadership habits.",
    type: "SOFT",
    durationWeeks: 2,
    levels: createSoftSkillLevel("Leadership & Social Development", 2),
  },
  {
    slug: "time-management",
    categorySlug: "soft-skills",
    title: "Time Management",
    subtitle: "Protect deep work and balance learning with work or school.",
    overview: "Simple prioritization, weekly planning, and anti-procrastination techniques.",
    type: "SOFT",
    durationWeeks: 1,
    levels: createSoftSkillLevel("Time Management", 1),
  },
  {
    slug: "financial-literacy-budgeting",
    categorySlug: "soft-skills",
    title: "Financial Literacy & Budgeting",
    subtitle: "Manage Naira cash flow, emergency savings, and smart financial habits.",
    overview: "Practical budgeting, saving, debt avoidance, and personal finance fundamentals.",
    type: "SOFT",
    durationWeeks: 2,
    levels: createSoftSkillLevel("Financial Literacy & Budgeting", 2),
  },
  {
    slug: "entrepreneurship-basics",
    categorySlug: "soft-skills",
    title: "Entrepreneurship Basics",
    subtitle: "Validate a customer problem, price sustainably, and launch lean.",
    overview: "Foundational business model validation, unit economics, and customer discovery.",
    type: "SOFT",
    durationWeeks: 2,
    levels: createSoftSkillLevel("Entrepreneurship Basics", 2),
  },
  {
    slug: "personal-branding",
    categorySlug: "soft-skills",
    title: "Personal Branding",
    subtitle: "Build a clear LinkedIn profile, sharp CV, and proof-of-work portfolio.",
    overview: "Position your projects and skills credibly for local and remote opportunities.",
    type: "SOFT",
    durationWeeks: 1,
    levels: createSoftSkillLevel("Personal Branding", 1),
  },
];

export function validateSeedCatalog(): { categories: SeedCategory[]; courses: SeedCourse[] } {
  const categories = SEED_CATEGORIES.map((c) => SeedCategorySchema.parse(c));
  const categorySlugs = new Set(categories.map((c) => c.slug));
  const courses = SEED_COURSES.map((course) => {
    const parsed = SeedCourseSchema.parse(course);
    if (!categorySlugs.has(parsed.categorySlug)) {
      throw new Error(
        `Course "${parsed.slug}" references unknown category "${parsed.categorySlug}"`
      );
    }
    return parsed;
  });

  return { categories, courses };
}
