import { useEffect, useState } from "react";
import { Check } from "lucide-react";

const OPTIONS = [
  { id: "A", text: "var" },
  { id: "B", text: "let" },
  { id: "C", text: "const", correct: true },
  { id: "D", text: "static" },
];

// The hero's signature element: a live, self-playing quiz card.
// It mimics the real attempt interface (timer, question, options,
// progress) so the very first thing a visitor sees is the product
// itself, not an abstract illustration of it.
export default function QuizCardDemo() {
  const [seconds, setSeconds] = useState(14 * 60 + 32);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const tick = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : s));
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    // Auto-select the correct answer after a beat, then reveal —
    // a small orchestrated moment rather than a static screenshot.
    const select = setTimeout(() => setSelected("C"), 1200);
    const reveal = setTimeout(() => setRevealed(true), 2200);
    return () => {
      clearTimeout(select);
      clearTimeout(reveal);
    };
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="w-full max-w-sm rounded-2xl border border-ink/10 bg-ink text-paper shadow-2xl shadow-ink/20">
      <div className="flex items-center justify-between border-b border-paper/10 px-5 py-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-amber">Q05 / 20</p>
          <p className="font-display text-sm font-600">JavaScript Fundamentals</p>
        </div>
        <div className="rounded-md bg-paper/10 px-3 py-1.5 text-center font-mono text-sm tabular-nums">
          {mm}:{ss}
        </div>
      </div>

      <div className="px-5 py-5">
        <p className="font-body text-[15px] leading-snug text-paper/90">
          Which keyword is used to declare a constant?
        </p>

        <div className="mt-4 flex flex-col gap-2">
          {OPTIONS.map((opt) => {
            const isSelected = selected === opt.id;
            const showCorrect = revealed && opt.correct;
            return (
              <div
                key={opt.id}
                className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-body text-sm transition-all duration-300 ${
                  showCorrect
                    ? "border-sage/60 bg-sage/15 text-sage"
                    : isSelected
                    ? "border-amber/60 bg-amber/10 text-amber"
                    : "border-paper/15 text-paper/70"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[11px] ${
                      showCorrect
                        ? "border-sage bg-sage text-ink"
                        : isSelected
                        ? "border-amber bg-amber text-ink"
                        : "border-paper/30"
                    }`}
                  >
                    {showCorrect ? <Check size={12} strokeWidth={3} /> : opt.id}
                  </span>
                  {opt.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-paper/10 px-5 py-3.5">
        <div className="flex gap-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full ${i < 5 ? "bg-amber" : "bg-paper/20"}`}
            />
          ))}
        </div>
        <span className="font-mono text-[11px] text-paper/50">Auto-saved</span>
      </div>
    </div>
  );
}
