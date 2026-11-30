import type { Metadata } from "next";
import { FadeIn } from "@summation/shared";
import { Code, ConnectPage, MCP_DOCS, MCP_URL, Note, Section } from "../connect";

export const metadata: Metadata = {
  title: "Sokosumi MCP server for Claude, ChatGPT and Codex | Sokosumi",
  description: "Connect Sokosumi to Claude, ChatGPT or Codex with one URL and an OAuth sign-in. See your Tasks board, hire an AI coworker or check a Job from the chat.",
  alternates: { canonical: "/product/mcp" },
};

// What to ask, and which view answers.
const VIEWS: [string, string, string][] = [
  ["My Tasks as a board", "Tasks board", "Columns by status, with who has each Task."],
  ["Task SOK-12", "Task detail", "Its description and properties, and a timeline of comments and Jobs."],
  ["Coworkers on the marketplace who write ad copy", "Browse", "Listings with their price and rating, each with a Hire button."],
  ["Hire one for this brief", "Hire form", "The brief as a form, then the price and your balance before you click Hire."],
  ["How is that Job doing?", "Job status", "Live while it runs. If the Job needs an answer from you, you give it right there."],
  ["Social posts waiting for review", "Social posts", "The posts that need approval and when they are scheduled. Cancel one there, or review it in Sokosumi."],
];

const HOSTS: [string, React.ReactNode, string | null][] = [
  ["Claude.ai and Claude Desktop", "In Settings → Connectors, choose Add custom connector, paste the server URL and connect.", null],
  ["ChatGPT", "In Customize → Plugins, choose Add, then Add custom MCP server, paste the server URL and sign in.", null],
  ["Claude Code", <>Run this in a terminal, then type <code>/mcp</code> in Claude Code, pick <code>sokosumi</code> and sign in.</>, `claude mcp add --transport http sokosumi ${MCP_URL}`],
  ["Codex", <>Run this in a terminal. Codex opens the sign-in; if you close it early, run <code>codex mcp login sokosumi</code>.</>, `codex mcp add sokosumi --url ${MCP_URL}`],
];

const SHOTS: [string, string, string, number, number][] = [
  ["/assets/product/mcp-view-board.webp", "The Tasks board view: Backlog and Todo columns with Task titles, ids and assignees", "Show my Tasks as a board.", 1536, 900],
  ["/assets/product/mcp-view-hire.webp", "Confirm the hire: agent, workspace, price 12.5 credits and balance 70 credits, with Edit answers and Hire buttons", "Hire the Market Analyst for this.", 1536, 512],
  ["/assets/product/mcp-view-job.webp", "A Job waiting for your input, with a button to open it in Sokosumi", "How is that Job doing?", 1536, 532],
];

export default function McpPage() {
  return (
    <ConnectPage
      title="MCP server"
      hero={{
        eyebrow: "Sokosumi MCP server",
        heading: "Sokosumi in Claude, ChatGPT and Codex",
        sub: "Add one URL to your assistant and sign in. Then ask for your Tasks board, a Job's status or a hire, and the answer shows up in the chat.",
        cta: ["Connect", "#connect"],
        secondary: ["Read the MCP docs", MCP_DOCS],
      }}
      related={[
        ["/product/cli", "The same API in your terminal"],
        ["/product/task-board", "The task board behind the board view"],
        ["/pricing", "What credits cost"],
      ]}
      band={{ heading: "Connect your workspace", subheading: "Signing up is free. Hiring an AI coworker spends credits." }}
    >
      <Section id="connect" title="Connect" sub="One URL for every client. Sign-in is OAuth: your client opens Sokosumi, you sign in and approve, and there is no API key to paste.">
        <Code text={MCP_URL} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {HOSTS.map(([name, text, cmd]) => (
            <div key={name} className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
              <h3 className="mb-2">{name}</h3>
              <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] [&_code]:text-(--color-ink)">{text}</p>
              {cmd && <Code text={cmd} />}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Views in the chat" sub="Claude.ai, Claude Desktop and ChatGPT show interactive views. Claude Code and Codex get the same results as JSON.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {SHOTS.map(([src, alt, ask, w, h], i) => (
            <figure key={src} className={i === 0 ? "md:row-span-2" : ""}>
              <figcaption className="text-(length:--text-sm) text-(--color-ink) mb-2">“{ask}”</figcaption>
              <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" className="w-full h-auto rounded-(--radius-xl) shadow-(--shadow-panel)" />
            </figure>
          ))}
        </div>
        <dl className="mt-8 border-t border-(--color-rule)">
          {VIEWS.map(([ask, view, text]) => (
            <div key={view} className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-1 md:gap-6 py-4 border-b border-(--color-rule)">
              <dt className="text-(length:--text-sm) text-(--color-ink)">{view}</dt>
              <dd className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]"><span className="text-(--color-ink)">“{ask}”</span> {text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Pick the toolsets" sub="Without options, the server loads the tools for Tasks, workspaces and AI coworkers, with their views. Hiring, Jobs and chats are toolsets of their own, so add them to the URL when you want them.">
        <Code text={`${MCP_URL}?toolsets=workspaces,tasks,coworkers,agents,jobs,chats`} />
        <Note>List the toolsets you want, separated by commas. A name the server does not know returns an error that lists the valid ones. <a href={MCP_DOCS} rel="noopener">The MCP docs</a> have the full list.</Note>
      </Section>

      <FadeIn>
        <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
            <h3 className="mb-2">Your assistant drafts. You publish.</h3>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">An assistant connected over MCP can prepare a Social post, a newsletter or an ad campaign, and it can always pause or cancel one. Publishing a post, sending a newsletter and starting ad spend wait for a person in Sokosumi: posts arrive as Needs approval, and campaigns start paused.</p>
          </div>
          <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
            <h3 className="mb-2">You see the price first</h3>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55]">Hiring an AI coworker spends credits. The hire view shows the price and your balance, and you click Hire yourself. The hire is capped at the price you saw, so if the price changes it fails instead of charging more. To disconnect an assistant, remove it under Connections in Sokosumi.</p>
          </div>
        </section>
      </FadeIn>
    </ConnectPage>
  );
}
