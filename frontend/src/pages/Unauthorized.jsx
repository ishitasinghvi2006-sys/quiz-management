import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export default function Unauthorized() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-coral/10 text-coral">
        <ShieldAlert size={26} />
      </span>
      <h1 className="mt-5 font-display text-2xl font-700 text-ink">You don't have access to this page</h1>
      <p className="mt-2 max-w-sm font-body text-sm text-charcoal-60">
        This area is restricted to a different account role. If you think that's
        wrong, log in with the correct account.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-md bg-ink px-5 py-2.5 font-body text-sm font-600 text-paper transition-opacity hover:opacity-90"
      >
        Back to home
      </Link>
    </div>
  );
}
