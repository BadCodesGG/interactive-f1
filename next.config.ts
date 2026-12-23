import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Checked after static routes, so /llms.txt, /llms-full.txt and /robots.txt still win.
  async rewrites() {
    return [
      // The IndexNow key file: an IndexNow key is 8 to 128 letters, digits or dashes.
      { source: "/:key([A-Za-z0-9-]{8,128}).txt", destination: "/indexnow/:key" },
    ];
  },

  // Model files carry a content hash in their name (npm run fixture writes fixture.<hash>.glb), so a
  // changed model is a new URL and the old one can be cached forever.
  async headers() {
    return [
      {
        // No sniffing, no full URLs to other sites, and only the portfolio (badcodes.dev) and its subdomains may frame the pages.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://badcodes.dev https://*.badcodes.dev" },
        ],
      },
      {
        source: "/models/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
