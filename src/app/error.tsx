"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-content-dark">Something went sideways</h1>
      <p className="mt-2 text-sm text-content-muted max-w-sm">
        Your data is untouched. Try again, and if it keeps happening the link below still works.
      </p>
      <button
        onClick={reset}
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-olive-deep px-5 py-2.5 text-sm font-semibold text-cream-ivory shadow-md transition hover:bg-olive"
      >
        Try again
      </button>
    </div>
  );
}
