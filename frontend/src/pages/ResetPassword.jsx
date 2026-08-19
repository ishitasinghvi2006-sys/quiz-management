import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import Alert from "../components/Alert";
import { resetPassword as resetPasswordApi } from "../api/auth";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordApi(token, password);
      // The reset endpoint logs the user in with a fresh token,
      // so a full page load re-checks the session correctly.
      navigate("/login", { state: { justReset: true } });
    } catch (err) {
      setError(err.response?.data?.message || "This reset link is invalid or has expired.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout eyebrow="Reset password" title="Choose a new password">
      <Alert type="error">{error}</Alert>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          label="New password"
          name="password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={6}
          required
        />
        <FormField
          label="Confirm new password"
          name="confirm"
          type="password"
          placeholder="Repeat your new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          minLength={6}
          required
        />
        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-md bg-ink px-4 py-3 font-body text-sm font-600 text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Updating…" : "Update password"}
        </button>
      </form>

      <p className="mt-6 text-center font-body text-sm text-charcoal-60">
        <Link to="/login" className="font-600 text-ink underline decoration-amber decoration-2 underline-offset-2">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  );
}
