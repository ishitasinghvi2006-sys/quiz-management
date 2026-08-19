import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { forgotPassword } from "../api/auth";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data } = await forgotPassword(email);
      setSent(true);
      // Only present in development — see auth.controller.js.
      // In production this becomes a real email instead.
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Reset password"
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to reset it."
    >
      <Alert type="error">{error}</Alert>
      {sent && (
        <Alert type="success">
          If an account with that email exists, a reset link has been sent.
        </Alert>
      )}

      {devResetUrl && (
        <div className="mb-5 rounded-md border border-amber/30 bg-amber-soft px-3.5 py-3 font-body text-xs text-ink">
          <p className="font-600">Dev mode — no email service configured yet:</p>
          <Link to={devResetUrl.replace(/^.*\/reset-password/, "/reset-password")} className="mt-1 block break-all text-ink underline">
            {devResetUrl}
          </Link>
        </div>
      )}

      {!sent && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 rounded-md bg-ink px-4 py-3 font-body text-sm font-600 text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center font-body text-sm text-charcoal-60">
        Remembered it?{" "}
        <Link to="/login" className="font-600 text-ink underline decoration-amber decoration-2 underline-offset-2">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  );
}
