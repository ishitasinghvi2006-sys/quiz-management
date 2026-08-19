export default function SelectField({ label, error, children, ...selectProps }) {
  return (
    <label className="block">
      <span className="font-body text-sm font-600 text-ink">{label}</span>
      <select
        {...selectProps}
        className={`mt-1.5 w-full rounded-md border bg-paper px-3.5 py-2.5 font-body text-sm text-ink outline-none transition-colors focus:border-ink ${
          error ? "border-coral" : "border-ink/15"
        }`}
      >
        {children}
      </select>
      {error && <span className="mt-1.5 block font-body text-xs text-coral">{error}</span>}
    </label>
  );
}
