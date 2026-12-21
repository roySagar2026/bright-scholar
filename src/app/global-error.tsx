"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100vh",
          margin: 0,
          padding: "1.5rem",
          textAlign: "center",
        }}
      >
        <div role="alert">
          <h1 style={{ fontSize: "1.75rem", color: "#0f2f66" }}>Sorry, something went wrong</h1>
          <p>Please try again in a moment.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 44,
              padding: "0 1.5rem",
              borderRadius: 999,
              border: 0,
              background: "#0f2f66",
              color: "#fff",
              fontSize: "1rem",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
