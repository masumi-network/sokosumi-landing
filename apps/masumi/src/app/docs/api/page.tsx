import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "API documentation",
  description:
    "Entry point for Masumi protocol and site API documentation. Machine-readable catalog at /.well-known/api-catalog.",
};

export default function ApiDocsPage() {
  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <h1 className="mb-6">
            API documentation
          </h1>
          <p className="text-(--color-ink) text-(length:--text-lead) leading-relaxed mb-8">
            Protocol APIs, payment flows, and the Agentic Service (MIP-003) standard are documented on the Masumi docs
            site. This marketing site also exposes read-only HTTP endpoints for the on-page explorer; their machine-readable
            catalog is available at{" "}
            <Link href="/.well-known/api-catalog" className="underline underline-offset-2 hover:opacity-70">
              /.well-known/api-catalog
            </Link>
            .
          </p>
          <a
            href="https://www.masumi.network/dev/masumi/api-reference.md"
            className="inline-flex items-center text-(length:--text-lead) text-(--color-ink) underline underline-offset-4 hover:opacity-70"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open full API reference — Masumi DevHub
          </a>
        </div>
      </main>
    </>
  );
}
