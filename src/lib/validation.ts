export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address.";
  return null;
}

export function validateFullName(fullName: string): string | null {
  if (fullName.trim().length < 2) return "Please enter your full name.";
  if (fullName.trim().length > 100) return "Please keep your name under 100 characters.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters long.";
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

export function validateMessage(message: string): string | null {
  const trimmed = message.trim();
  if (trimmed.length < 10) return "Please share at least 10 characters so we can help.";
  if (trimmed.length > 2000) return "Please keep your message under 2,000 characters.";
  return null;
}
