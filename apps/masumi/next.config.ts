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
  // Old URLs of both sites (masumi.network and sokosumi.com) keep working.
  async redirects() {
    return [
      // The x402 page originally lived at /x402-cardano on the relaunch branch.
      { source: "/x402-cardano", destination: "/x402", permanent: true },
      // The catalogue moved from /ai-agents and /agents to /ai-coworkers on the Sokosumi site.
      { source: "/ai-agents", destination: "/ai-coworkers", permanent: true },
      { source: "/ai-agents/:slug*", destination: "/ai-coworkers/:slug*", permanent: true },
      { source: "/agents", destination: "/ai-coworkers", permanent: true },
      { source: "/research-agents", destination: "/ai-coworkers", permanent: true },
      // Old sokosumi.com slugs and sections (ported from apps/sokosumi/lib/legacyRedirects.js).
      ...Object.entries({
        "ask-the-crowd": "ask-the-crowd-survey",
        "ask-the-crowd---opinion": "ask-the-crowd-opinion",
        "basic-company-researcher": "company-researcher",
        "basic-news-research": "news-research",
        "deepfake-detector---knight": "deepfake-detector-knight",
        "meme-creator": "meme-creator-agent",
        "product-reality-check": "product-reality-check-bansumi",
        "attention-insight": "attentioninsight-analysis-agent",
        "movie-ideation-helper": "movie-production-agent",
        "statista-single-answer": "statista-key-insight",
      }).flatMap(([from, to]) => [
        { source: `/ai-agents/${from}`, destination: `/ai-coworkers/${to}`, permanent: true },
        { source: `/de/ai-agents/${from}`, destination: `/de/ai-coworkers/${to}`, permanent: true },
        { source: `/ai-coworkers/${from}`, destination: `/ai-coworkers/${to}`, permanent: true },
        { source: `/de/ai-coworkers/${from}`, destination: `/de/ai-coworkers/${to}`, permanent: true },
      ]),
      { source: "/ai-agents/:slug(page-content-identifier-beta|x-analyst-for-businesses)", destination: "/ai-coworkers", permanent: true },
      { source: "/de/ai-agents", destination: "/de/ai-coworkers", permanent: true },
      { source: "/de/ai-agents/:slug*", destination: "/de/ai-coworkers/:slug*", permanent: true },
      { source: "/category/:slug*", destination: "/ai-coworkers", permanent: true },
      { source: "/de/category/:slug*", destination: "/de/ai-coworkers", permanent: true },
      { source: "/press-coverage/:slug*", destination: "/press", permanent: true },
      { source: "/de/press-coverage/:slug*", destination: "/de/press", permanent: true },
      { source: "/:slug(ai-solutions|agentic-solutions)", destination: "/product", permanent: true },
      { source: "/de/:slug(ai-solutions|agentic-solutions)", destination: "/de/product", permanent: true },
      { source: "/:slug(home|Home|home-new|new-lp|webinar|webinar-b|webinar-live|webinar-thank-you|register-for-webinar|faq)", destination: "/", permanent: true },
      { source: "/de/:slug(webinar|register-for-webinar)", destination: "/de", permanent: true },
      { source: "/marketing", destination: "/use-cases", permanent: true },
      { source: "/serviceplan-ai/ai-marketing-agency", destination: "/ai-marketing-agency", permanent: true },
      { source: "/talk-to-sales", destination: "/contact/sales", permanent: true },
      { source: "/support", destination: "/contact/support", permanent: true },
      { source: "/cli", destination: "/product/cli", permanent: true },
      { source: "/coworkers/:slug*", destination: "/ai-coworkers/:slug*", permanent: true },
      { source: "/product-releases", destination: "/releases", permanent: true },
      // sokosumi.com's blog lived at /blog; the merged site keeps masumi.network's /blogs.
      { source: "/blog", destination: "/blogs", permanent: true },
      { source: "/blog/:slug", destination: "/blogs/:slug", permanent: true },
      { source: "/de/blog", destination: "/de/blogs", permanent: true },
      { source: "/de/blog/:slug", destination: "/de/blogs/:slug", permanent: true },
      { source: "/de/releases/:rest*", destination: "/releases/:rest*", permanent: true },
      { source: "/de/serviceplan-ai/ai-marketing-agency", destination: "/de/ai-marketing-agency", permanent: true },
      { source: "/de/marketing", destination: "/de/use-cases", permanent: true },
      { source: "/de/:slug(home-new|old-home|old-home-2|thank-you|webinar-b|webinar-live|landing-page-3)", destination: "/de", permanent: true },
      { source: "/:slug(en|old-home|old-home-2|landing-page-3|thank-you|newsletter)", destination: "/", permanent: true },
      { source: "/:slug(login|signin)", destination: "https://app.sokosumi.com/signin", permanent: false },
      { source: "/:slug(connections|submit-your-project|registration-for-san-francisco|masumi-online-hackathon|ai-agent)", destination: "/network", permanent: true },
      { source: "/:slug(sign-up|signup)", destination: "https://app.sokosumi.com/signup", permanent: false },
      { source: "/de/sign-up", destination: "https://app.sokosumi.com/signup", permanent: false },
      { source: "/forgot-password", destination: "https://app.sokosumi.com/forgot-password", permanent: false },
      { source: "/de/:slug(terms-of-service|privacy-policy|cookie-policy|dpa|acceptable-use|imprint)", destination: "/legal/:slug", permanent: true },
      // Retired masumi.network sections (decision 2026-11-30): community and docs pages land on the network page.
      { source: "/:slug(developers|register|mcp|tum-hackathon|token2049|learn|explorer|agent-explorer)", destination: "/network", permanent: true },
      { source: "/:slug(register|tum-hackathon|token2049|learn|explorer)/:rest*", destination: "/network", permanent: true },
      { source: "/de/explorer", destination: "/de", permanent: true },
      // The AI visibility checker shipped on 2026-09-12 and was pulled the same day.
      { source: "/tools/ai-visibility", destination: "/tools", permanent: false },
      // Legal URLs the product app and emails link to.
      ...["terms-of-service", "privacy-policy", "cookie-policy", "dpa", "acceptable-use"].map((slug) => ({ source: `/${slug}`, destination: `/legal/${slug}`, permanent: true })),
      // Two copies of the same post went out on 2026-07-31 under different
      // keyword-shaped slugs, with an identical <title>. Both were indexed and
      // competing with each other; the shorter one is unpublished and folds
      // into the fuller one here.
      {
        source: "/blogs/test-http-402-x402-protocol-agentic-payments",
        destination: "/blogs/test-agentic-payments-x402-http-402-cardano",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
