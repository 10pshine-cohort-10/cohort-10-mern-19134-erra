import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { AuthProvider } from "../context/AuthContext";

export function renderApp(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

export function fakeResponse(status, data) {
  return {
    ok: status < 400,
    status: status,
    json: async () => data
  };
}

// Gives each url its own answer, like { "POST /api/auth/login": fakeResponse(...) }
export function mockApi(answers) {
  global.fetch = jest.fn(async (url, options) => {
    const key = options.method + " " + url;
    if (answers[key]) {
      return answers[key];
    }
    return fakeResponse(404, { message: "Not mocked: " + key });
  });
}

export function callsTo(key) {
  return global.fetch.mock.calls.filter((call) => call[1].method + " " + call[0] === key);
}
