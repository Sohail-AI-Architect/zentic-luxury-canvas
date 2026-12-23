import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { validateEmail, validateFullName, validatePassword } from "@/lib/validation";

export const Route = createFileRoute("/signup")({
  component: SignUpPage,
  head: () => ({
    meta: [
      { title: "Create an Account — Zyentic" },
      {
        name: "description",
        content:
          "Create your Zyentic account for early access to new collections, saved pieces, and considered client care.",
      },
      { property: "og:title", content: "Create an Account — Zyentic" },
      {
        property: "og:description",
        content: "Join the Zyentic maison for private previews and a considered wardrobe.",
      },
    ],
  }),
});

const inputClass =
  "w-full border border-foreground bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground";

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

function SignUpPage() {
  const { signUp, status } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      navigate({ to: "/", replace: true });
    }
  }, [status, navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: FieldErrors = {};
    const nameError = validateFullName(fullName);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (nameError) errors.fullName = nameError;
    if (emailError) errors.email = emailError;
    if (passwordError) errors.password = passwordError;
    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await signUp({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
      });
      navigate({ to: "/", replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setFieldErrors({ email: error.message });
        } else if (error.status === 400 && /password/i.test(error.message)) {
          setFieldErrors({ password: error.message });
        } else if (error.status === 400 && /name/i.test(error.message)) {
          setFieldErrors({ fullName: error.message });
        } else if (error.status === 400 && /email/i.test(error.message)) {
          setFieldErrors({ email: error.message });
        } else {
          setFormError(error.message);
        }
      } else {
        setFormError("We could not create your account. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "authenticated") {
    return (
      <AuthShell
        eyebrow="Welcome to Zyentic"
        title="Your account is ready."
        intro="Returning you to the maison."
      >
        <p role="status" className="text-sm text-muted-foreground">
          Taking you to the collection…
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Join the Maison"
      title="Create your account."
      intro="Private previews, a saved wishlist, and a considered record of every order — all in one place."
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {formError && (
          <div
            role="alert"
            className="border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {formError}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-name"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Full name
          </label>
          <input
            id="signup-name"
            name="full_name"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "signup-name-error" : undefined}
            className={inputClass}
            placeholder="Amina Noor"
          />
          {fieldErrors.fullName && (
            <p id="signup-name-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
            className={inputClass}
            placeholder="you@example.com"
          />
          {fieldErrors.email && (
            <p id="signup-email-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Password
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password
                ? "signup-password-error signup-password-hint"
                : "signup-password-hint"
            }
            className={inputClass}
            placeholder="At least 8 characters"
          />
          <p id="signup-password-hint" className="mt-1.5 text-xs text-muted-foreground">
            At least 8 characters, including one letter and one number.
          </p>
          {fieldErrors.password && (
            <p id="signup-password-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-confirm-password"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? "signup-confirm-password-error" : undefined
            }
            className={inputClass}
            placeholder="Repeat your password"
          />
          {fieldErrors.confirmPassword && (
            <p id="signup-confirm-password-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="btn-fill-ink w-full"
          disabled={submitting || status === "loading"}
        >
          {submitting
            ? "Creating account…"
            : status === "loading"
              ? "Checking session…"
              : "Create Account"}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/signin" className="underline underline-offset-4 hover:text-foreground">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
