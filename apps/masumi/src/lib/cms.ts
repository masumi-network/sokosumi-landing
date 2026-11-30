// Content client. The site used to read a Payload CMS; it now reads the
// committed export under content/cms through cms-files.ts. The call sites
// still pass Payload-style paths, so this stays a thin adapter.
import type { Locale } from "./i18n";
import { getRequestLocale } from "./request-locale";
import { queryFiles } from "./cms-files";

/** Kept for callers; there is no draft mode without a CMS. */
export async function isDraftModeEnabled(): Promise<boolean> {
  return false;
}

export async function cmsFetch<T>(
  apiPath: string,
  opts?: { draft?: boolean; locale?: Locale },
): Promise<T | null> {
  try {
    return queryFiles<unknown>(apiPath, opts?.locale ?? getRequestLocale()) as unknown as T;
  } catch {
    return null;
  }
}

/** Media lives in public/cms-media; the export already rewrote every url. */
export function cmsFileUrl(url: string | undefined | null): string {
  return url ?? "";
}
