import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("App routes", () => {
  test("sends the home page to log in", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });

  test("shows the sign up page", () => {
    renderAt("/signup");
    expect(screen.getByRole("heading", { name: "Sign up" })).toBeInTheDocument();
  });

  test("sends unknown pages to log in", () => {
    renderAt("/something-else");
    expect(screen.getByRole("heading", { name: "Log in" })).toBeInTheDocument();
  });
});
