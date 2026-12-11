import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { generateStrongPassword, PasswordInput } from "@/components/ui/password-input";
import { validatePasswordStrength } from "@/lib/auth/password";
import {
  InteractiveCourseExplorer,
  InteractiveFaq,
  InteractiveJourneyAndEstimator,
} from "@/components/home/interactive-home";
import { MobileNavMenu } from "@/components/layout/mobile-nav";

function ControlledPasswordHarness({
  allowSuggest = true,
  showStrength = true,
}: {
  allowSuggest?: boolean;
  showStrength?: boolean;
}) {
  const [value, setValue] = React.useState("");
  return (
    <PasswordInput
      id="test-pw"
      aria-label="Password"
      value={value}
      onChange={setValue}
      allowSuggest={allowSuggest}
      showStrength={showStrength}
    />
  );
}

describe("PasswordInput & generateStrongPassword", () => {
  it("always generates passwords passing OWASP ASVS L2 strength policy", () => {
    for (let i = 0; i < 10; i++) {
      const pw = generateStrongPassword(14);
      expect(pw).toHaveLength(14);
      expect(validatePasswordStrength(pw).valid).toBe(true);
    }
  });

  it("toggles password visibility, suggests a strong password, and shows live strength checks", async () => {
    const user = userEvent.setup();
    render(<ControlledPasswordHarness />);

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");

    // Toggle visibility on
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    // Toggle visibility off
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");

    // Suggest strong password reveals it and satisfies strength checks
    await user.click(screen.getByRole("button", { name: /Suggest strong password/i }));
    expect(input).toHaveAttribute("type", "text");
    expect((input as HTMLInputElement).value.length).toBe(14);
    expect(screen.getByText("10+ characters")).toBeInTheDocument();
  });
});

describe("Dynamic Interactive Home Page & Mobile Nav", () => {
  it("filters courses live by category tab, search query, and Beginner/Intermediate toggle", async () => {
    const user = userEvent.setup();
    render(<InteractiveCourseExplorer />);

    expect(screen.getByText("JavaScript")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /Soft Skills/i }));
    expect(screen.queryByText("JavaScript")).not.toBeInTheDocument();
    expect(screen.getByText("Time Management")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /All \(18\)/i }));
    await user.type(screen.getByLabelText("Filter courses by keyword"), "nonexistent-xyz");
    expect(screen.getByText("No matching courses found")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset Filter" }));
    expect(screen.getByText("JavaScript")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Intermediate \(W7–12\)/i }));
    expect(screen.getAllByText("Intermediate (W7–12)").length).toBeGreaterThan(1);
  });

  it("switches learning journey stages and updates NGN tuition estimator", async () => {
    const user = userEvent.setup();
    render(<InteractiveJourneyAndEstimator />);

    await user.click(screen.getByRole("tab", { name: /1\. Free Soft Skills/i }));
    expect(screen.getByText(/Build career habits immediately/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Full 12 Weeks/i }));
    expect(screen.getByText("12 PDFs")).toBeInTheDocument();
    expect(screen.getByText("12 Decks")).toBeInTheDocument();
  });

  it("toggles FAQ accordion items and MobileNavMenu", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <InteractiveFaq />
        <MobileNavMenu />
      </div>
    );

    const secondFaq = screen.getByRole("button", { name: /Do I have to pay for all 12 weeks/i });
    await user.click(secondFaq);
    expect(secondFaq).toHaveAttribute("aria-expanded", "true");

    const menuBtn = screen.getByRole("button", { name: "Open navigation menu" });
    await user.click(menuBtn);
    expect(screen.getByRole("navigation", { name: "Mobile navigation" })).toBeInTheDocument();
  });
});
