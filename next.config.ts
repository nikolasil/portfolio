import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  },
];

const currentResume = "/resume/Nikolas%20Iliopoulos.pdf";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // The standalone build (made on x86) has no arm64 sharp binary.
  images: { unoptimized: true },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },

  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.iliopoulos.work" }],
        destination: "https://iliopoulos.work/:path*",
        permanent: true,
      },
      // Outdated CVs. Paths are matched percent-encoded, hence "%20".
      { source: "/resume/old/:path*", destination: currentResume, permanent: false },
      { source: "/resume/old%201/:path*", destination: currentResume, permanent: false },
    ];
  },
};

export default nextConfig;
