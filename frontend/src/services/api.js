const TOKEN_KEY = "token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function makeError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function apiRequest(path, method, body) {
  const headers = {};
  const options = { method: method, headers: headers };

  const token = getToken();
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  if (body) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch("/api" + path, options);
  } catch (error) {
    throw makeError("Cannot reach the server", 0);
  }

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  if (!response.ok) {
    throw makeError(data.message || "Something went wrong", response.status);
  }

  return data;
}
