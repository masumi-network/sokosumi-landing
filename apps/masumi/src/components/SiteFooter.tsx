/** The landing page's footer with the site map, shared by every route. Styles: .foot in styles.css, .foot__cols in footer.css. */
const COLUMNS: [string, [string, string][]][] = [
  ["Product", [["Workspace", "/#workspace"], ["Product", "/product"], ["Pricing", "/pricing"], ["Enterprise", "/enterprise"], ["AI Coworkers", "/ai-coworkers"], ["Tasks", "/tasks"], ["Agent Network", "/network"], ["Log in", "https://app.sokosumi.com/signin"], ["Get started", "https://app.sokosumi.com/signup"]]],
  ["Resources", [["Guides", "/guides"], ["Blog", "/blogs"], ["Use cases", "/use-cases"], ["Compare", "/compare"], ["Glossary", "/glossary"], ["Releases", "/releases"], ["Vendors", "/vendors"], ["List your agent", "/list-your-agent"]]],
  ["Tools & developers", [["Free tools", "/tools"], ["DESIGN.md generator", "/tools/design-md"], ["DESIGN.md gallery", "/tools/design-md/gallery"], ["Marketing calculators", "/tools/calculators"], ["CLI", "/product/cli"], ["MCP", "/product/mcp"], ["API docs", "/docs/api"], ["x402", "/x402"], ["Developers", "https://app.sokosumi.com/developer"], ["GitHub", "https://github.com/masumi-network"]]],
  ["Company", [["Vision", "/vision"], ["About", "/about"], ["Press", "/press"], ["Contact", "/contact"], ["Sales", "/contact/sales"], ["Support", "/contact/support"], ["Legal", "/legal"], ["Imprint", "/imprint"], ["Privacy", "/privacy"]]],
];

export function SiteFooter() {
  return (
    <footer className="foot wrap">
      <div className="foot__top">
        <a href="/"><img src="/landing/assets/masumi-wordmark.webp" alt="Masumi" width={234} height={36} /></a>
      </div>
      <div className="foot__cols">
        {COLUMNS.map(([title, links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>{links.map(([text, href]) => <li key={href}><a href={href}>{text}</a></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="foot__base">
        <span>Sokosumi is a product of Sumico, Inc.</span>
        <span>© Sumico, Inc. 2026<a href="/privacy">Privacy</a><a href="/legal/terms-of-service">Terms</a><a href="/imprint">Imprint</a></span>
      </div>
    </footer>
  );
}
