import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // The content export is read from disk at request time; make sure it ships with every route.
  outputFileTracingIncludes: { "/**": ["./content/cms/**/*.json", "./content/landing/**", "./content/compare-pairs/**", "./content/legal.json"] },
  env: {
    NEXT_PUBLIC_MASUMI_REGISTRY_NETWORK:
      process.env.MASUMI_REGISTRY_NETWORK ??
      process.env.NEXT_PUBLIC_MASUMI_REGISTRY_NETWORK ??
      "Mainnet",
  },
  transpilePackages: ["@summation/shared", "@meshsdk/core", "@meshsdk/common", "@meshsdk/transaction", "@meshsdk/wallet", "@meshsdk/provider", "@meshsdk/core-csl", "@meshsdk/core-cst"],
  turbopack: {
    root: path.resolve(__dirname, "../.."),
  },
  // Mesh's Cardano WASM needs these on the webpack (production) build path.
  webpack: (config) => {
    config.experiments = { ...config.experiments, asyncWebAssembly: true, topLevelAwait: true, layers: true };
    return config;
  },
  serverExternalPackages: ["@emurgo/cardano-serialization-lib-nodejs"],
  // Developer portal (apps/dev) is a separate deployment served under /dev.
  // Set DEV_PORTAL_URL to its origin (e.g. the Railway service URL).
  async rewrites() {
    const devPortalUrl = process.env.DEV_PORTAL_URL;
    if (!devPortalUrl) return [];
    return [
      { source: "/dev", destination: `${devPortalUrl}/dev` },
      { source: "/dev/:path*", destination: `${devPortalUrl}/dev/:path*` },
    ];
  },
  // Legacy Masumi Learn routes moved under /learn/course and /learn/library.
  async redirects() {
    const unitSlugs = ["agentic-economy", "masumi-fundamentals", "blockchain-basics", "trust-and-payments"];
    return [
      // The x402 page originally lived at /x402-cardano on the relaunch branch.
      { source: "/x402-cardano", destination: "/x402", permanent: true },
      // The catalogue moved from /ai-agents and /agents to /ai-coworkers on the Sokosumi site.
      { source: "/ai-agents", destination: "/ai-coworkers", permanent: true },
      { source: "/ai-agents/:slug*", destination: "/ai-coworkers/:slug*", permanent: true },
      { source: "/agents", destination: "/ai-coworkers", permanent: true },
      { source: "/research-agents", destination: "/ai-coworkers", permanent: true },
      // Small Sokosumi tools not ported (about 60 clicks a year combined); their URLs land on the tools index.
      ...["seo-md", "og-checker", "llms-txt", "linkedin-formatter", "meta-description-generator", "calculators", "ai-visibility"].map((slug) => ({ source: `/tools/${slug}`, destination: "/tools", permanent: false })),
      { source: "/tools/calculators/:slug*", destination: "/tools", permanent: false },
      { source: "/tools/:slug(engagement-rate-calculator|cpm-calculator|roas-calculator|cac-calculator|ctr-calculator)", destination: "/tools", permanent: false },
      // Legal URLs the product app and emails link to.
      ...["terms-of-service", "privacy-policy", "cookie-policy", "dpa", "acceptable-use"].map((slug) => ({ source: `/${slug}`, destination: `/legal/${slug}`, permanent: true })),
      // The explorer briefly lived at /agent-explorer (Sept 2026).
      { source: "/agent-explorer", destination: "/explorer", permanent: true },
      // Two copies of the same post went out on 2026-07-31 under different
      // keyword-shaped slugs, with an identical <title>. Both were indexed and
      // competing with each other; the shorter one is unpublished and folds
      // into the fuller one here.
      {
        source: "/blogs/test-http-402-x402-protocol-agentic-payments",
        destination: "/blogs/test-agentic-payments-x402-http-402-cardano",
        permanent: true,
      },
      { source: "/learn/start", destination: "/learn", permanent: true },
      { source: "/learn/completion", destination: "/learn/course", permanent: true },
      { source: "/learn/concepts", destination: "/learn/library#concepts", permanent: true },
      { source: "/learn/glossary", destination: "/learn/library#glossary", permanent: true },
      { source: "/learn/deep-dives", destination: "/learn/library#deep-dives", permanent: true },
      { source: "/learn/patterns", destination: "/learn/library#patterns", permanent: true },
      { source: "/learn/concepts/:slug", destination: "/learn/library/:slug", permanent: true },
      { source: "/learn/dashboard", destination: "/learn/course", permanent: true },
      { source: "/learn/assessment", destination: "/learn/course/assessment", permanent: true },
      { source: "/learn/builder", destination: "/learn/course", permanent: true },
      { source: "/learn/builder/assessment", destination: "/learn/course", permanent: true },
      ...unitSlugs.flatMap((slug) => [
        { source: `/learn/${slug}`, destination: `/learn/course/${slug}`, permanent: true },
        { source: `/learn/${slug}/quiz`, destination: `/learn/course/${slug}/quiz`, permanent: true },
      ]),
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
