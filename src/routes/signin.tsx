import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";

import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { validateEmail } from "@/lib/validation";

export const Route = createFileRoute("/signin")({
  component: SignInPage,
  head: () => ({
    meta: [
      { title: "Sign In — Zyentic" },
      {
        name: "description",
        content:
          "Sign in to your Zyentic account to continue a considered wardrobe and review your orders.",
      },
      { property: "og:title", content: "Sign In — Zyentic" },
      {
        property: "og:description",
        content: "Enter the Zyentic maison and continue your considered wardrobe.",
      },
    ],
  }),
});

const inputClass =
  "w-full border border-foreground bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground";

type FieldErrors = {
  email?: string;
  password?: string;
};

function SignInPage() {
  const { signIn, status } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
    if (!password) errors.password = "Please enter your password.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await signIn({ email: email.trim(), password });
      navigate({ to: "/", replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(
          error.status === 401
            ? "Email or password is incorrect. Please try again."
            : error.message,
        );
      } else {
        setFormError("We could not sign you in. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (status === "authenticated") {
    return (
      <AuthShell
        eyebrow="Welcome Back"
        title="You are signed in."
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
      eyebrow="Private Client"
      title="Welcome back."
      intro="Sign in to continue your considered wardrobe, keep your wishlist close, and see your orders."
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
            htmlFor="signin-email"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Email address
          </label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "signin-email-error" : undefined}
            className={inputClass}
            placeholder="you@example.com"
          />
          {fieldErrors.email && (
            <p id="signin-email-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signin-password"
            className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
          >
            Password
          </label>
          <input
            id="signin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "signin-password-error" : undefined}
            className={inputClass}
            placeholder="Your password"
          />
          {fieldErrors.password && (
            <p id="signin-password-error" className="mt-1.5 text-xs text-destructive">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="btn-fill-ink w-full"
          disabled={submitting || status === "loading"}
        >
          {submitting ? "Signing in…" : status === "loading" ? "Checking session…" : "Sign In"}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          New to the maison?{" "}
          <Link to="/signup" className="underline underline-offset-4 hover:text-foreground">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
