import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // lets a second signed-in user be tested on 127.0.0.1 next to localhost
  allowedDevOrigins: ["127.0.0.1"],
  // Tesseract starts its own worker thread from a file path, which only exists
  // when the package stays outside the bundle and is shipped with the route
  serverExternalPackages: ["tesseract.js"],
  outputFileTracingIncludes: {
    "/api/scan-receipt": [
      "tesseract.js",
      "tesseract.js-core",
      "bmp-js",
      "is-url",
      "node-fetch",
      "whatwg-url",
      "tr46",
      "webidl-conversions",
      "regenerator-runtime",
      "wasm-feature-detect",
      "zlibjs",
    ].map((name) => `./node_modules/${name}/**/*`),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
