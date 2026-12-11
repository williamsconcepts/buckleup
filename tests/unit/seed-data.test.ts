import { describe, expect, it } from "vitest";
import {
  SeedCategorySchema,
  SeedCourseLevelSchema,
  SeedCourseSchema,
  validateSeedCatalog,
} from "@/lib/db/seed-data";

describe("Buckle Up Academy seed catalog invariants", () => {
  it("validates all categories and courses cleanly", () => {
    const { categories, courses } = validateSeedCatalog();
    expect(categories).toHaveLength(5);
    expect(courses).toHaveLength(18);
  });

  it("contains all 10 hard-skill courses with 12 weeks and BEGINNER/INTERMEDIATE/ADVANCED levels", () => {
    const { categories, courses } = validateSeedCatalog();
    const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));
    const hardSkills = courses.filter((c) => c.type === "HARD");

    expect(hardSkills).toHaveLength(10);

    for (const course of hardSkills) {
      expect(course.durationWeeks).toBe(12);

      const beginner = course.levels.find((l) => l.level === "BEGINNER");
      const intermediate = course.levels.find((l) => l.level === "INTERMEDIATE");
      const advanced = course.levels.find((l) => l.level === "ADVANCED");

      expect(beginner).toBeDefined();
      expect(beginner?.startWeek).toBe(1);
      expect(beginner?.endWeek).toBe(6);
      expect(beginner?.isActive).toBe(true);
      expect(beginner?.isFree).toBe(false);

      expect(intermediate).toBeDefined();
      expect(intermediate?.startWeek).toBe(7);
      expect(intermediate?.endWeek).toBe(12);
      expect(intermediate?.isActive).toBe(true);
      expect(intermediate?.isFree).toBe(false);

      expect(advanced).toBeDefined();
      expect(advanced?.isActive).toBe(false);

      const rule = categoryBySlug.get(course.categorySlug)?.defaultPriceRule;
      expect(rule).toBeDefined();
      if (rule && beginner && intermediate) {
        expect(beginner.priceKobo).toBeGreaterThanOrEqual(rule.minPriceKobo);
        expect(beginner.priceKobo).toBeLessThanOrEqual(rule.maxPriceKobo);
        expect(intermediate.priceKobo).toBeGreaterThanOrEqual(rule.minPriceKobo);
        expect(intermediate.priceKobo).toBeLessThanOrEqual(rule.maxPriceKobo);
      }
    }
  });

  it("contains all 8 soft-skill courses, all free (0 kobo) and 1–2 weeks", () => {
    const { courses } = validateSeedCatalog();
    const softSkills = courses.filter((c) => c.type === "SOFT");

    expect(softSkills).toHaveLength(8);
    for (const course of softSkills) {
      expect(course.durationWeeks).toBeGreaterThanOrEqual(1);
      expect(course.durationWeeks).toBeLessThanOrEqual(2);
      expect(course.levels.every((l) => l.isFree && l.priceKobo === 0)).toBe(true);
    }
  });

  it("rejects invalid category price rules, non-zero free levels, and invalid week ranges", () => {
    expect(() =>
      SeedCategorySchema.parse({
        slug: "bad-cat",
        name: "Bad",
        description: "Invalid bounds",
        courseType: "HARD",
        displayOrder: 1,
        defaultPriceRule: { minPriceKobo: 5000000, maxPriceKobo: 1000000 },
      })
    ).toThrow();

    expect(() =>
      SeedCourseLevelSchema.parse({
        level: "BEGINNER",
        title: "Invalid Free",
        description: "Free with price",
        priceKobo: 50000,
        isFree: true,
        isActive: true,
        startWeek: 1,
        endWeek: 2,
        requirePreviousLevel: false,
      })
    ).toThrow();

    expect(() =>
      SeedCourseLevelSchema.parse({
        level: "BEGINNER",
        title: "Reversed Weeks",
        description: "Start after end",
        priceKobo: 0,
        isFree: true,
        isActive: true,
        startWeek: 6,
        endWeek: 1,
        requirePreviousLevel: false,
      })
    ).toThrow();

    expect(() =>
      SeedCourseSchema.parse({
        slug: "bad-soft",
        categorySlug: "soft-skills",
        title: "Too Long Soft Skill",
        subtitle: "Invalid duration",
        overview: "Soft skill cannot be 6 weeks",
        type: "SOFT",
        durationWeeks: 6,
        levels: [
          {
            level: "BEGINNER",
            title: "Too Long",
            description: "Invalid",
            priceKobo: 0,
            isFree: true,
            isActive: true,
            startWeek: 1,
            endWeek: 6,
            requirePreviousLevel: false,
          },
        ],
      })
    ).toThrow();
  });
});
