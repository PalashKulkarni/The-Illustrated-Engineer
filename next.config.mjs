const mockCheck = process.env.JOURNEY_ANALYTICS_TEST_MODE === "1" &&
  process.env.VERCEL !== "1" && !process.env.VERCEL_ENV;

/** @type {import("next").NextConfig} */
const config = {
  agentRules: false,
  experimental: {agentUpgrade: false},
  ...(mockCheck && {
    distDir: "out/analytics-build",
    typescript: {tsconfigPath: "tsconfig.analytics.json"},
  }),
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        {key: "X-Content-Type-Options", value: "nosniff"},
        {key: "Referrer-Policy", value: "strict-origin"},
        {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
      ],
    }, {
      source: "/api/:path*",
      headers: [{key: "X-Robots-Tag", value: "noindex, nofollow"}],
    }];
  },
};

export default config;
