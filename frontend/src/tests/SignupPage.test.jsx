import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("SignupPage", () => {
  test("shows all the sign up fields", () => {
    renderAt("/signup");

    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  test("shows errors when the form is empty", async () => {
    renderAt("/signup");

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
  });

  test("shows an error when passwords do not match", async () => {
    renderAt("/signup");

    await userEvent.type(screen.getByLabelText("Name"), "Ali");
    await userEvent.type(screen.getByLabelText("Email"), "ali@test.com");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.type(screen.getByLabelText("Confirm password"), "password456");
    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
  });

  test("marks fields with errors", async () => {
    renderAt("/signup");

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  test("goes to the log in page from the link", async () => {
    renderAt("/signup");

    await userEvent.click(screen.getByRole("link", { name: "Log in" }));

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });
});
