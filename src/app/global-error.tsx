"use client";

import React from "react";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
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
          backgroundColor: "#FAF6F0",
          color: "#2C2421",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <main
          style={{
            maxWidth: "520px",
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "1px solid rgba(197, 157, 95, 0.45)",
            borderRadius: "24px",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "24px",
              color: "#6B1D2F",
              fontWeight: 600,
            }}
          >
            SAANJH Matrimony — Temporary Interruption
          </h1>
          <p
            style={{
              marginTop: "12px",
              fontSize: "15px",
              lineHeight: 1.6,
              color: "#574C47",
            }}
          >
            Something interrupted this page from loading. Your data remains
            protected. Please retry below.
          </p>
          <div
            style={{
              marginTop: "24px",
              display: "flex",
              gap: "12px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                backgroundColor: "#6B1D2F",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "9999px",
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
