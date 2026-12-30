import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp, fakeResponse, mockApi, callsTo } from "./testHelpers";

async function fillForm(name, email, password, confirmPassword) {
  await userEvent.type(screen.getByLabelText("Name"), name);
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.type(screen.getByLabelText("Confirm password"), confirmPassword);
  await userEvent.click(screen.getByRole("button", { name: "Sign up" }));
}

describe("SignupPage", () => {
  beforeEach(() => {
    localStorage.clear();
    mockApi({});
  });

  test("shows all the sign up fields", () => {
    renderApp("/signup");

    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
  });

  test("shows errors when the form is empty and does not call the server", async () => {
    renderApp("/signup");

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("shows an error when passwords do not match", async () => {
    renderApp("/signup");

    await fillForm("Ali", "ali@test.com", "password123", "password456");

    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("marks fields with errors", async () => {
    renderApp("/signup");

    await userEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  test("signs up, logs in and opens the dashboard", async () => {
    const user = { id: 1, name: "Ali", email: "ali@test.com" };
    mockApi({
      "POST /api/auth/signup": fakeResponse(201, { user: user }),
      "POST /api/auth/login": fakeResponse(200, { token: "token-123", user: user })
    });
    renderApp("/signup");

    await fillForm(" Ali ", "ali@test.com", "password123", "password123");

    expect(await screen.findByRole("heading", { name: "My notes" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("token-123");

    const body = JSON.parse(callsTo("POST /api/auth/signup")[0][1].body);
    expect(body).toEqual({ name: "Ali", email: "ali@test.com", password: "password123" });
  });

  test("shows the server message when the email is already used", async () => {
    mockApi({
      "POST /api/auth/signup": fakeResponse(409, { message: "Email is already registered" })
    });
    renderApp("/signup");

    await fillForm("Ali", "ali@test.com", "password123", "password123");

    expect(await screen.findByRole("alert")).toHaveTextContent("Email is already registered");
    expect(callsTo("POST /api/auth/login").length).toBe(0);
    expect(localStorage.getItem("token")).toBe(null);
  });

  test("goes to the log in page from the link", async () => {
    renderApp("/signup");

    await userEvent.click(screen.getByRole("link", { name: "Log in" }));

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });
});
