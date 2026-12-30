import { apiRequest, getToken, saveToken, removeToken } from "../services/api";
import { fakeResponse } from "./testHelpers";

describe("api helper", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("saves, reads and removes the token", () => {
    expect(getToken()).toBe(null);

    saveToken("abc");
    expect(getToken()).toBe("abc");

    removeToken();
    expect(getToken()).toBe(null);
  });

  test("sends the method, path and json body", async () => {
    global.fetch = jest.fn(async () => fakeResponse(200, { ok: true }));

    const data = await apiRequest("/auth/login", "POST", { email: "a@test.com" });

    expect(data).toEqual({ ok: true });
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe("/api/auth/login");
    expect(options.method).toBe("POST");
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(options.body).toBe(JSON.stringify({ email: "a@test.com" }));
  });

  test("adds the token only when there is one", async () => {
    global.fetch = jest.fn(async () => fakeResponse(200, {}));

    await apiRequest("/notes", "GET");
    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();

    saveToken("abc");
    await apiRequest("/notes", "GET");
    expect(global.fetch.mock.calls[1][1].headers.Authorization).toBe("Bearer abc");
  });

  test("throws the server message and status", async () => {
    global.fetch = jest.fn(async () => fakeResponse(401, { message: "Invalid email or password" }));

    await expect(apiRequest("/auth/login", "POST", {})).rejects.toMatchObject({
      message: "Invalid email or password",
      status: 401
    });
  });

  test("uses a plain message when the answer is not json", async () => {
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("not json");
      }
    }));

    await expect(apiRequest("/notes", "GET")).rejects.toMatchObject({
      message: "Something went wrong",
      status: 500
    });
  });

  test("tells the user when the server cannot be reached", async () => {
    global.fetch = jest.fn(async () => {
      throw new Error("network down");
    });

    await expect(apiRequest("/notes", "GET")).rejects.toMatchObject({
      message: "Cannot reach the server",
      status: 0
    });
  });
});
