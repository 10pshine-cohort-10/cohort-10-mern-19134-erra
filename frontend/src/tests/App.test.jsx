import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderApp, fakeResponse, mockApi, callsTo } from "./testHelpers";

const loggedInUser = { id: 1, name: "Ali", email: "ali@test.com" };

describe("App routes", () => {
  beforeEach(() => {
    localStorage.clear();
    mockApi({});
  });

  test("sends the home page to log in when logged out", async () => {
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  test("shows the sign up page", () => {
    renderApp("/signup");
    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
  });

  test("sends unknown pages to log in when logged out", async () => {
    renderApp("/something-else");
    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  test("does not show the dashboard without a login", async () => {
    renderApp("/dashboard");

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "My notes" })).not.toBeInTheDocument();
  });
});

describe("protected pages", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("shows the dashboard and the user name for a valid token", async () => {
    localStorage.setItem("token", "token-123");
    mockApi({ "GET /api/auth/me": fakeResponse(200, { user: loggedInUser }) });

    renderApp("/dashboard");

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "My notes" })).toBeInTheDocument();
    expect(screen.getByText("Ali")).toBeInTheDocument();
  });

  test("removes an expired token and shows the log in page", async () => {
    localStorage.setItem("token", "old-token");
    mockApi({ "GET /api/auth/me": fakeResponse(401, { message: "Session expired" }) });

    renderApp("/dashboard");

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe(null);
  });

  test("keeps the token when the server cannot be reached", async () => {
    localStorage.setItem("token", "token-123");
    global.fetch = jest.fn(async () => {
      throw new Error("network down");
    });

    renderApp("/dashboard");

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("token-123");
  });

  test("logs out, removes the token and shows the log in page", async () => {
    localStorage.setItem("token", "token-123");
    mockApi({
      "GET /api/auth/me": fakeResponse(200, { user: loggedInUser }),
      "POST /api/auth/logout": fakeResponse(200, { message: "Logged out" })
    });
    renderApp("/dashboard");

    await userEvent.click(await screen.findByRole("button", { name: "Log out" }));

    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe(null);
    expect(callsTo("POST /api/auth/logout").length).toBe(1);
  });

  test("still logs out here when the server fails", async () => {
    localStorage.setItem("token", "token-123");
    mockApi({
      "GET /api/auth/me": fakeResponse(200, { user: loggedInUser }),
      "POST /api/auth/logout": fakeResponse(500, { message: "Something went wrong" })
    });
    renderApp("/dashboard");

    await userEvent.click(await screen.findByRole("button", { name: "Log out" }));

    await waitFor(() => expect(localStorage.getItem("token")).toBe(null));
    expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });
});
