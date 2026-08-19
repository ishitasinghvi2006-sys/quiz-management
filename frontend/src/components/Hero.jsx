import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import QuizCardDemo from "./QuizCardDemo";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-paper">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">
            Assessment platform for classrooms &amp; cohorts
          </p>
          <h1 className="mt-4 font-display text-[2.75rem] font-700 leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Every question,
            <br />
            <span className="text-amber">timed and scored</span>
            <br />
            the moment it's answered.
          </h1>
          <p className="mt-6 max-w-md font-body text-lg leading-relaxed text-charcoal-60">
            Build quizzes in minutes, hand out a link, and watch results land
            on your dashboard the second a student submits. No spreadsheets,
            no manual grading, no guesswork.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/register"
              className="group flex items-center gap-2 rounded-md bg-ink px-6 py-3.5 font-body text-sm font-600 text-paper transition-transform hover:-translate-y-0.5"
            >
              Create your first quiz
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="font-body text-sm font-600 text-ink underline decoration-amber decoration-2 underline-offset-4"
            >
              See how it works
            </a>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-ink/10 pt-6">
            <div>
              <dt className="font-mono text-2xl font-600 text-ink">100%</dt>
              <dd className="mt-1 font-body text-xs text-charcoal-60">Backend-verified scoring</dd>
            </div>
            <div>
              <dt className="font-mono text-2xl font-600 text-ink">2</dt>
              <dd className="mt-1 font-body text-xs text-charcoal-60">Roles — Admin &amp; Student</dd>
            </div>
            <div>
              <dt className="font-mono text-2xl font-600 text-ink">0s</dt>
              <dd className="mt-1 font-body text-xs text-charcoal-60">Delay on result delivery</dd>
            </div>
          </dl>
        </div>

        <div className="flex justify-center md:justify-end">
          <QuizCardDemo />
        </div>
      </div>
    </section>
  );
}
