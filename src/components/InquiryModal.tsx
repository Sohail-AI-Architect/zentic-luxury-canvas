import { Check } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import Modal from "@/components/Modal";
import { useAuth } from "@/context/AuthContext";
import { ApiError, api } from "@/lib/api";
import { validateEmail, validateFullName, validateMessage } from "@/lib/validation";

type InquiryModalProps = {
  open: boolean;
  onClose: () => void;
};

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

const inputClass =
  "w-full border border-foreground bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground";

export default function InquiryModal({ open, onClose }: InquiryModalProps) {
  const { user, token } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setFormError(null);
    setFieldErrors({});
    if (user) {
      setName((previous) => previous || user.full_name);
      setEmail((previous) => previous || user.email);
    }
  }, [open, user]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: FieldErrors = {};
    const nameError = validateFullName(name);
    const emailError = validateEmail(email);
    const messageError = validateMessage(message);
    if (nameError) errors.name = nameError;
    if (emailError) errors.email = emailError;
    if (messageError) errors.message = messageError;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setFormError(null);
    try {
      await api.createInquiry(
        { name: name.trim(), email: email.trim(), message: message.trim() },
        token,
      );
      setSent(true);
      setMessage("");
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Your note could not be sent. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Write to the Atelier">
      {sent ? (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-foreground">
            <Check className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <p className="mt-5 font-serif text-2xl italic">Your note is with us.</p>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            A client advisor will reply within one atelier business day.
          </p>
          <button type="button" className="btn-fill-ink mt-7" onClick={onClose}>
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Private appointments, sizing, or made-to-measure questions — share a note and our
            atelier will respond personally.
          </p>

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
              htmlFor="inquiry-name"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Full name
            </label>
            <input
              id="inquiry-name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "inquiry-name-error" : undefined}
              className={inputClass}
              placeholder="Amina Noor"
            />
            {fieldErrors.name && (
              <p id="inquiry-name-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inquiry-email"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Email address
            </label>
            <input
              id="inquiry-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "inquiry-email-error" : undefined}
              className={inputClass}
              placeholder="you@example.com"
            />
            {fieldErrors.email && (
              <p id="inquiry-email-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inquiry-message"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Your message
            </label>
            <textarea
              id="inquiry-message"
              name="message"
              rows={4}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? "inquiry-message-error" : undefined}
              className={`${inputClass} resize-none`}
              placeholder="Tell us how we may assist…"
            />
            {fieldErrors.message && (
              <p id="inquiry-message-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.message}
              </p>
            )}
          </div>

          <button type="submit" className="btn-fill-ink w-full" disabled={submitting}>
            {submitting ? "Sending…" : "Send inquiry"}
          </button>
        </form>
      )}
    </Modal>
  );
}
