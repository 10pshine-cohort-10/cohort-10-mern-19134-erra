function getText(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim();
}

function isValidEmail(email) {
  if (email.includes(" ")) {
    return false;
  }

  const atIndex = email.indexOf("@");
  if (atIndex < 1 || atIndex !== email.lastIndexOf("@")) {
    return false;
  }

  const domain = email.slice(atIndex + 1);
  const dotIndex = domain.lastIndexOf(".");
  if (dotIndex < 1 || dotIndex === domain.length - 1) {
    return false;
  }

  return true;
}

function validateSignup(name, email, password) {
  if (!name) {
    return "Name is required";
  }
  if (name.length > 100) {
    return "Name must be 100 characters or less";
  }
  if (!email) {
    return "Email is required";
  }
  if (email.length > 255 || !isValidEmail(email)) {
    return "Email is not valid";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  // bcrypt only uses the first 72 bytes
  if (Buffer.byteLength(password) > 72) {
    return "Password is too long";
  }
  return null;
}

function validateLogin(email, password) {
  if (!email) {
    return "Email is required";
  }
  if (typeof password !== "string" || password.length === 0) {
    return "Password is required";
  }
  return null;
}

function validateNote(title, content) {
  if (!title) {
    return "Title is required";
  }
  if (title.length > 200) {
    return "Title must be 200 characters or less";
  }
  if (typeof content !== "string") {
    return "Content must be text";
  }
  if (content.length > 100000) {
    return "Content is too long";
  }
  return null;
}

function getNoteId(value) {
  if (!/^[0-9]+$/.test(value)) {
    return null;
  }
  const id = Number(value);
  if (id < 1 || id > 2147483647) {
    return null;
  }
  return id;
}

module.exports = {
  getText,
  isValidEmail,
  validateSignup,
  validateLogin,
  validateNote,
  getNoteId
};
