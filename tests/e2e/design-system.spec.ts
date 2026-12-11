import { expect, test } from "@playwright/test";

test.describe("Design System page", () => {
  test("renders brand tokens, components, and enrollment modal", async ({ page }) => {
    await page.goto("/design-system");

    await expect(
      page.getByRole("heading", { name: "Buckle Up Academy Design System" })
    ).toBeVisible();
    await expect(page.getByText("Brand Orange")).toBeVisible();
    await expect(page.getByText("Deep Navy")).toBeVisible();

    await page.getByRole("button", { name: "Preview Enrollment Modal" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Confirm Level Enrollment")).toBeVisible();

    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
  });
});

