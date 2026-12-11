import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ProgressBar } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StateBlock } from "@/components/ui/state-block";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ModalDemo } from "@/components/design-system/modal-demo";

describe("Button", () => {
  it("renders primary button and handles click", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Enroll Now</Button>);

    const button = screen.getByRole("button", { name: "Enroll Now" });
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("disables button and sets aria-busy when isLoading is true", () => {
    render(<Button isLoading>Verifying</Button>);
    const button = screen.getByRole("button", { name: "Verifying" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("renders child element when asChild is true and preserves both text color and custom font size", () => {
    render(
      <Button asChild variant="secondary" size="sm">
        <a href="https://buckleupacademy.org/catalog">Enroll Free</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: "Enroll Free" });
    expect(link).toHaveAttribute("href", "https://buckleupacademy.org/catalog");
    expect(link.className).toContain("text-white");
    expect(link.className).toContain("text-small");
    expect(link.className).toContain("bg-navy");
  });
});

describe("Form controls", () => {
  it("renders label, helper text, required marker, and error alert", () => {
    const { rerender } = render(
      <FormField id="course-fee" label="Course Fee" helperText="Enter amount in NGN" required>
        <Input id="course-fee" placeholder="35000" />
      </FormField>
    );

    expect(screen.getByLabelText(/Course Fee/)).toBeInTheDocument();
    expect(screen.getByText("Enter amount in NGN")).toBeInTheDocument();

    rerender(
      <FormField id="course-fee" label="Course Fee" error="Amount is below category minimum">
        <Input id="course-fee" hasError />
      </FormField>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Amount is below category minimum");
    expect(screen.getByLabelText("Course Fee")).toHaveAttribute("aria-invalid", "true");
  });

  it("renders Textarea and Select with error styles", () => {
    render(
      <div>
        <Textarea aria-label="Feedback" hasError />
        <Select aria-label="Category" hasError defaultValue="sql">
          <option value="sql">SQL</option>
        </Select>
      </div>
    );

    expect(screen.getByLabelText("Feedback")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Category")).toHaveAttribute("aria-invalid", "true");
  });
});

describe("Badge, Card, Alert, Table, ProgressBar, Skeleton, StateBlock", () => {
  it("renders Badge variants and Card surfaces", () => {
    render(
      <div>
        <Badge variant="orange">Beginner</Badge>
        <Card surface="navy">
          <CardHeader>
            <CardTitle>Certificate</CardTitle>
            <CardDescription>Verified PDF</CardDescription>
          </CardHeader>
          <CardContent>Details</CardContent>
          <CardFooter>Footer</CardFooter>
        </Card>
        <Card surface="tinted">Tinted</Card>
      </div>
    );

    expect(screen.getByText("Beginner")).toBeInTheDocument();
    expect(screen.getByText("Certificate")).toBeInTheDocument();
    expect(screen.getByText("Tinted")).toBeInTheDocument();
  });

  it("renders Alert with appropriate ARIA roles", () => {
    render(
      <div>
        <Alert variant="info" title="Notice">
          Low-data mode on
        </Alert>
        <Alert variant="error" title="Failed">
          Payment error
        </Alert>
      </div>
    );

    expect(screen.getByRole("status")).toHaveTextContent("Low-data mode on");
    expect(screen.getByRole("alert")).toHaveTextContent("Payment error");
  });

  it("renders Table with numeric tabular cell", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead>Fee</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>JavaScript</TableCell>
            <TableCell numeric>₦35,000</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    const feeCell = screen.getByText("₦35,000");
    expect(feeCell.className).toContain("tabular-nums");
  });

  it("renders ProgressBar with clamped ARIA values", () => {
    render(<ProgressBar label="Week 4" value={120} />);
    const bar = screen.getByRole("progressbar", { name: "Week 4" });
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText("100%")).toBeInTheDocument();
  });

  it("renders Skeleton and StateBlock for empty and error states", () => {
    const { container } = render(
      <div>
        <Skeleton className="h-4 w-24" />
        <StateBlock
          variant="empty"
          title="No courses"
          description="Browse catalog"
          action={<Button>Browse</Button>}
        />
        <StateBlock variant="error" title="Network error" description="Retry loading" />
      </div>
    );

    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No courses");
    expect(screen.getByRole("alert")).toHaveTextContent("Network error");
  });
});

describe("Modal & ModalDemo", () => {
  it("opens and closes Modal via trigger and close button", async () => {
    const user = userEvent.setup();
    render(
      <Modal
        trigger={<Button>Open Modal</Button>}
        title="Confirm Action"
        description="Check details"
        footer={<Button>Done</Button>}
      >
        <p>Modal body content</p>
      </Modal>
    );

    await user.click(screen.getByRole("button", { name: "Open Modal" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Modal body content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close modal" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens and cancels ModalDemo", async () => {
    const user = userEvent.setup();
    render(<ModalDemo />);

    await user.click(screen.getByRole("button", { name: "Preview Enrollment Modal" }));
    expect(screen.getByText("Confirm Level Enrollment")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Confirm Level Enrollment")).not.toBeInTheDocument();
  });
});
