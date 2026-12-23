"use client"; // replaces the root layout, so it brings its own document and styles

import ErrorPage from "./error";
import "./globals.css";

export default function GlobalError(props: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="ms">
      <title>Dapor</title>
      <body>
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
