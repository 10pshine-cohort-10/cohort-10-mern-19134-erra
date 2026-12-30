import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp, fakeResponse, mockApi, callsTo } from "./testHelpers";

const loggedInUser = { id: 1, name: "Ali", email: "ali@test.com" };

async function fillAndSubmit(email, password) {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Log in" }));
}

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.clear();
    mockApi({});
  });

  test("shows the email and password fields", () => {
    renderApp("/login");

    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });

  test("shows errors when the form is empty and does not call the server", async () => {
    renderApp("/login");

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(screen.getByText("Email is required")).toBeInTheDocument();
    expect(screen.getByText("Password is required")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("shows an error for a bad email and does not call the server", async () => {
    renderApp("/login");

    await fillAndSubmit("bad-email", "password123");

    expect(screen.getByText("Email is not valid")).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("logs in, saves the token and opens the dashboard", async () => {
    mockApi({
      "POST /api/auth/login": fakeResponse(200, { token: "token-123", user: loggedInUser })
    });
    renderApp("/login");

    await fillAndSubmit("  ali@test.com ", "password123");

    expect(await screen.findByRole("heading", { name: "My notes" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("token-123");

    const body = JSON.parse(callsTo("POST /api/auth/login")[0][1].body);
    expect(body).toEqual({ email: "ali@test.com", password: "password123" });
  });

  test("shows the server message when the login is wrong", async () => {
    mockApi({
      "POST /api/auth/login": fakeResponse(401, { message: "Invalid email or password" })
    });
    renderApp("/login");

    await fillAndSubmit("ali@test.com", "wrongpass1");

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(localStorage.getItem("token")).toBe(null);
    expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  });

  test("shows a message when the server is down", async () => {
    global.fetch = jest.fn(async () => {
      throw new Error("network down");
    });
    renderApp("/login");

    await fillAndSubmit("ali@test.com", "password123");

    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
  });

  test("goes to the sign up page from the link", async () => {
    renderApp("/login");

    await userEvent.click(screen.getByRole("link", { name: "Sign up" }));

    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
  });

  test("sends a logged in user to the dashboard", async () => {
    localStorage.setItem("token", "token-123");
    mockApi({ "GET /api/auth/me": fakeResponse(200, { user: loggedInUser }) });
    renderApp("/login");

    expect(await screen.findByRole("heading", { name: "My notes" })).toBeInTheDocument();
    await waitFor(() => expect(callsTo("GET /api/auth/me").length).toBe(1));
  });
});
