import { apiRequest, saveToken, removeToken } from "./api";

export async function signup(name, email, password) {
  const data = await apiRequest("/auth/signup", "POST", { name, email, password });
  return data.user;
}

export async function login(email, password) {
  const data = await apiRequest("/auth/login", "POST", { email, password });
  saveToken(data.token);
  return data.user;
}

export async function logout() {
  try {
    await apiRequest("/auth/logout", "POST");
  } catch (error) {
    // Even if the server cannot be reached, log out here
  }
  removeToken();
}

export async function getCurrentUser() {
  const data = await apiRequest("/auth/me", "GET");
  return data.user;
}
