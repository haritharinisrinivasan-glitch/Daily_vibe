import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-extrabold text-olive-sage/60">404</p>
      <h1 className="mt-4 text-2xl font-bold text-content-dark">This page took a rest day</h1>
      <p className="mt-2 text-sm text-content-muted max-w-sm">
        The link may be broken, or the page may have moved. Your streak is safe.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-olive-deep px-5 py-2.5 text-sm font-semibold text-cream-ivory shadow-md transition hover:bg-olive"
      >
        Back to your dashboard
      </Link>
    </div>
  );
}
