// Legal documents (terms, privacy, cookies, DPA, acceptable use, imprint) as
// exported from the Sokosumi site. English only; the product app links here.
import legal from "../../content/legal.json";

export type LegalDoc = { slug: string; title: string; html: string; words: number };
const docs = legal as Record<string, LegalDoc>;
export const LEGAL_ORDER = ["terms-of-service", "privacy-policy", "cookie-policy", "dpa", "acceptable-use", "imprint"] as const;
export const getLegalDocs = (): LegalDoc[] => LEGAL_ORDER.map((s) => docs[s]).filter(Boolean);
export const getLegalDoc = (slug: string): LegalDoc | undefined => docs[slug];
