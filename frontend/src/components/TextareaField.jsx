export default function TextareaField({ label, error, ...textareaProps }) {
  return (
    <label className="block">
      <span className="font-body text-sm font-600 text-ink">{label}</span>
      <textarea
        {...textareaProps}
        className={`mt-1.5 w-full resize-none rounded-md border bg-paper px-3.5 py-2.5 font-body text-sm text-ink outline-none transition-colors placeholder:text-charcoal-60/50 focus:border-ink ${
          error ? "border-coral" : "border-ink/15"
        }`}
      />
      {error && <span className="mt-1.5 block font-body text-xs text-coral">{error}</span>}
    </label>
  );
}
