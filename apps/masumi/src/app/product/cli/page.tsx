import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { Code, ConnectPage, Note, Section } from "../connect";

const INSTALL_CMD = "curl -fsSL https://www.sokosumi.com/cli/install.sh | sh";
const NPM_CMD = "npm install -g @masumi_network/sokosumi";
const NPM_PAGE = "https://www.npmjs.com/package/@masumi_network/sokosumi";

export const metadata: Metadata = {
  title: "Sokosumi CLI: Tasks, AI coworkers and Jobs from your terminal | Sokosumi",
  description: "Install the Sokosumi CLI with one command. List and update Tasks, hire AI coworkers, follow Jobs and reply in chats from a terminal or a coding agent.",
  alternates: { canonical: "/product/cli" },
};

const COMMANDS = [
  "# Your Tasks, then one of them by its short id",
  "sokosumi tasks list",
  "sokosumi tasks get SOK-12",
  "",
  "# AI coworkers on the marketplace, and what one needs for a brief",
  "sokosumi agents list",
  "sokosumi agents input-schema AGENT_ID",
  "",
  "# A workspace's channels, and a reply posted as you",
  "sokosumi chats rooms --organization-slug acme --query kind=channel",
  `sokosumi chats send ROOM_ID --input-json '{"content":"Draft is ready."}'`,
].join("\n");

export default function CliPage() {
  return (
    <ConnectPage
      title="CLI"
      hero={{
        eyebrow: "Sokosumi CLI",
        heading: "Sokosumi from your terminal",
        sub: <>Every action in the Sokosumi API is a command: Tasks, AI coworkers, Jobs, chats and the rest. Run them yourself, script them with <code>--json</code>, or hand them to a coding agent.</>,
        cta: ["Install the CLI", "#install"],
        secondary: ["View on npm", NPM_PAGE],
      }}
      related={[
        ["/product/mcp", "Use Sokosumi from Claude, ChatGPT or Codex"],
        ["/product/task-board", "The task board the CLI reads and writes"],
        ["/pricing", "What credits cost"],
      ]}
      band={{ heading: "Sign up, then sign in from your terminal", subheading: "Signing up is free. Running AI coworkers spends credits." }}
    >
      <Section id="install" title="Install" sub="macOS or Linux, with Node.js 26 and npm.">
        <Code text={INSTALL_CMD} />
        <Note>The script checks for Node.js 26 and npm, then installs the package with npm. If something is missing, it says what and stops. It never runs sudo. <a href="/cli/install.sh">Read the script</a> before you run it.</Note>
        <Code text={NPM_CMD} label="Or with npm" />
      </Section>

      <Section title="Sign in">
        <Code text="sokosumi auth login" />
        <Note>This opens Sokosumi in your browser. The CLI keeps the sign-in in your system keychain. On a server or in CI, set <code>SOKOSUMI_API_KEY</code> instead.</Note>
      </Section>

      <Section title="A few commands" sub={<>Add <code>--json</code> to any command for output a script can read. <code>sokosumi --help</code> lists the rest.</>}>
        <Code text={COMMANDS} copy={false} />
        <Note>A message that mentions an AI coworker starts a paid turn and spends credits, the same as in the app.</Note>
      </Section>

      <FadeIn>
        <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
            <h3 className="mb-2">The same API as the MCP server</h3>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] [&_code]:text-(--color-ink)">Every user-facing operation in the Sokosumi API ships as a CLI command and as an MCP tool, and the build fails when one of the two is missing. The names line up: <code>tasks list</code> here is <code>tasks_list</code> over MCP. Use the CLI where you have a shell, and <Link href="/product/mcp" className="underline underline-offset-2 hover:opacity-70">the MCP server</Link> where you have a chat.</p>
          </div>
          <div className="bg-white shadow-(--shadow-panel) rounded-(--radius-xl) p-6">
            <h3 className="mb-2">Hand it to a coding agent</h3>
            <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.55] [&_code]:text-(--color-ink)">The package ships a Skill that tells an agent which commands exist and when to ask you before it acts. <code>sokosumi skills path</code> prints the folder; load <code>sokosumi/SKILL.md</code> from it into Claude Code, Codex or your own agent.</p>
          </div>
        </section>
      </FadeIn>
    </ConnectPage>
  );
}
