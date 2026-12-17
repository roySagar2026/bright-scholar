import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="space-y-4">
        <p className="font-display text-7xl font-extrabold text-gold">404</p>
        <h1 className="font-display text-3xl font-extrabold text-primary">Page not found</h1>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-semibold text-primary underline"
        >
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
