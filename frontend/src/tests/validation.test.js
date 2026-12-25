import { isValidEmail, validateLoginForm, validateSignupForm } from "../services/validation";

describe("isValidEmail", () => {
  test("accepts normal emails", () => {
    expect(isValidEmail("ali@test.com")).toBe(true);
    expect(isValidEmail("ali.khan@mail.co.uk")).toBe(true);
  });

  test("rejects bad emails", () => {
    expect(isValidEmail("alitest.com")).toBe(false);
    expect(isValidEmail("@test.com")).toBe(false);
    expect(isValidEmail("ali@test")).toBe(false);
    expect(isValidEmail("ali@@test.com")).toBe(false);
    expect(isValidEmail("ali @test.com")).toBe(false);
  });
});

describe("validateLoginForm", () => {
  test("has no errors for good data", () => {
    expect(validateLoginForm({ email: "ali@test.com", password: "password123" })).toEqual({});
  });

  test("needs email and password", () => {
    const errors = validateLoginForm({ email: "", password: "" });
    expect(errors.email).toBe("Email is required");
    expect(errors.password).toBe("Password is required");
  });

  test("checks the email format", () => {
    const errors = validateLoginForm({ email: "bad-email", password: "password123" });
    expect(errors.email).toBe("Email is not valid");
  });
});

describe("validateSignupForm", () => {
  const goodData = {
    name: "Ali",
    email: "ali@test.com",
    password: "password123",
    confirmPassword: "password123"
  };

  test("has no errors for good data", () => {
    expect(validateSignupForm(goodData)).toEqual({});
  });

  test("needs a name", () => {
    const errors = validateSignupForm({ ...goodData, name: "   " });
    expect(errors.name).toBe("Name is required");
  });

  test("rejects a very long name", () => {
    const errors = validateSignupForm({ ...goodData, name: "a".repeat(101) });
    expect(errors.name).toContain("100");
  });

  test("needs a password of at least 8 characters", () => {
    const errors = validateSignupForm({ ...goodData, password: "short", confirmPassword: "short" });
    expect(errors.password).toBe("Password must be at least 8 characters");
  });

  test("needs both passwords to match", () => {
    const errors = validateSignupForm({ ...goodData, confirmPassword: "different1" });
    expect(errors.confirmPassword).toBe("Passwords do not match");
  });
});
