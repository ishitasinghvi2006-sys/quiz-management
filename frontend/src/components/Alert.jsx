import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function Alert({ type = "error", children }) {
  if (!children) return null;
  const isError = type === "error";
  return (
    <div
      className={`mb-5 flex items-start gap-2.5 rounded-md border px-3.5 py-3 font-body text-sm ${
        isError ? "border-coral/30 bg-coral/10 text-coral" : "border-sage/30 bg-sage/10 text-sage"
      }`}
    >
      {isError ? (
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </div>
  );
}
