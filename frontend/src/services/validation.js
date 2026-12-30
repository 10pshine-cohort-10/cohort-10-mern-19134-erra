export function isValidEmail(email) {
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

function checkEmail(email) {
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    return "Email is required";
  }
  if (!isValidEmail(cleanEmail)) {
    return "Email is not valid";
  }
  return "";
}

export function validateLoginForm(values) {
  const errors = {};

  const emailError = checkEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = "Password is required";
  }

  return errors;
}

export function validateSignupForm(values) {
  const errors = {};
  const name = values.name.trim();

  if (!name) {
    errors.name = "Name is required";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or less";
  }

  const emailError = checkEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  }

  if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match";
  }

  return errors;
}
