import fs from "fs";
import path from "path";
import { importCourseCurriculum } from "../src/services/bulk-import.service";

async function main() {
  const contentRoot = path.join(process.cwd(), "content");
  const groups = ["hard-skills", "soft-skills"] as const;

  let totalCourses = 0;
  let totalWeeks = 0;
  let totalLessons = 0;

  for (const group of groups) {
    const groupDir = path.join(contentRoot, group);
    if (!fs.existsSync(groupDir)) continue;

    for (const slug of fs.readdirSync(groupDir)) {
      const courseJsonPath = path.join(groupDir, slug, "course.json");
      if (!fs.existsSync(courseJsonPath)) continue;

      const raw = JSON.parse(fs.readFileSync(courseJsonPath, "utf8")) as unknown;
      const result = await importCourseCurriculum(raw);
      totalCourses += 1;
      totalWeeks += result.weeksImported;
      totalLessons += result.lessonsImported;
      console.log(
        `Imported ${result.slug}: ${result.weeksImported} weeks, ${result.lessonsImported} lessons`
      );
    }
  }

  console.log(
    `Bulk import finished: ${totalCourses} courses, ${totalWeeks} weeks, ${totalLessons} lessons.`
  );
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
