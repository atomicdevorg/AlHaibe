"use client"

// Catches errors thrown by the root layout itself. Must render its own
// <html>/<body> and can't rely on global CSS, so styles are inline.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f9f6f1",
          color: "#1c1917",
          fontFamily: "Georgia, 'Times New Roman', serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div style={{ maxWidth: "28rem" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 500, marginBottom: "1rem" }}>
            Something went wrong.
          </h1>
          <p style={{ color: "#57534e", lineHeight: 1.6, marginBottom: "2rem" }}>
            The gallery hit an unexpected error. Please try again.
            {error.digest ? ` (ref: ${error.digest})` : ""}
          </p>
          <button
            onClick={reset}
            style={{
              height: "3rem",
              padding: "0 2rem",
              background: "#1c1917",
              color: "#f9f6f1",
              border: "none",
              fontSize: "0.875rem",
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  )
}
