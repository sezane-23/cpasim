import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Plain static files: progress lives in the browser, so no server is needed.
  // `npm run build` writes the site to out/, ready to upload to any web host.
  output: "export",
  trailingSlash: true,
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
