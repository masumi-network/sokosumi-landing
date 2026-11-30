/** The landing page's plain nav bar, shared by every route. Styles live in content/landing/styles.css (.nav, .btn). */
export function SiteHeader() {
  return (
    <header className="nav">
      <nav className="wrap" aria-label="Main">
        <a className="nav__logo" href="/" aria-label="Masumi home">
          <img src="/landing/assets/masumi-wordmark.webp" alt="Masumi" width={234} height={36} />
        </a>
        <ul className="nav__links">
          <li><a href="/network">Agent Network</a></li>
          <li><a href="/ai-coworkers">AI Coworkers</a></li>
          <li><a href="/guides">Guides</a></li>
          <li><a href="/tools">Tools</a></li>
          <li><a href="/vision">Vision</a></li>
          <li><a href="https://www.sokosumi.com/pricing">Pricing</a></li>
        </ul>
        <a className="nav__login" href="https://app.sokosumi.com/signin">Log in</a>
        <a className="btn btn--dark btn--sm" href="https://app.sokosumi.com/signup">Get started</a>
      </nav>
    </header>
  );
}
