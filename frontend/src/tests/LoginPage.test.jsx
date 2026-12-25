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

describe("LoginPage", () => {
  test("shows the email and password fields", () => {
    renderAt("/login");

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  test("shows errors when the form is empty", async () => {
    renderAt("/login");

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
  });

  test("shows an error for a bad email", async () => {
    renderAt("/login");

    await userEvent.type(screen.getByLabelText("Email"), "bad-email");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByText("Email is not valid")).toBeInTheDocument();
    expect(screen.queryByText("Password is required")).not.toBeInTheDocument();
  });

  test("shows no errors for good data", async () => {
    renderAt("/login");

    await userEvent.type(screen.getByLabelText("Email"), "ali@test.com");
    await userEvent.type(screen.getByLabelText("Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.queryByText("Email is required")).not.toBeInTheDocument();
    expect(screen.queryByText("Email is not valid")).not.toBeInTheDocument();
    expect(screen.queryByText("Password is required")).not.toBeInTheDocument();
  });

  test("goes to the sign up page from the link", async () => {
    renderAt("/login");

    await userEvent.click(screen.getByRole("link", { name: "Sign up" }));

    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
  });
});
