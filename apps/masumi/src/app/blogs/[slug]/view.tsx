import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, type Category } from "@/lib/blog";
import { type Locale, localePath, alternatesFor, ui3, ui4, formatLongDate } from "@/lib/i18n";
import { LocaleSwitch } from "@/components/LocaleSwitch";

const categoryColors: Record<Category, string> = {
  announcements: "#171717",
  articles: "#460A23",
  "press-releases": "#FF6400",
};

const CATEGORY_KEY = {
  announcements: "catAnnouncements",
  articles: "catArticles",
  "press-releases": "catPressReleases",
} as const;

export async function blogParams() {
  try {
    return (await getAllPosts()).map((post) => ({ slug: post.slug }));
  } catch {
    // CMS unreachable at build time — pages render on demand instead.
    return [];
  }
}

export async function buildPostMetadata(
  locale: Locale,
  params: Promise<{ slug: string }>,
): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug, locale);
  if (!post) return { title: ui4(locale)("postNotFound") };
  return {
    alternates: alternatesFor(locale, `/blogs/${post.slug}`),
    title: post.title,
    description: post.description,
    openGraph: {
      title: `${post.title} - Masumi Blog`,
      description: post.description,
      locale: locale === "de" ? "de_DE" : "en_US",
    },
  };
}

export async function BlogPostView({
  locale,
  params,
}: {
  locale: Locale;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug, locale);
  if (!post) notFound();

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap max-w-[45rem]">
          <Link
            href={localePath(locale, "/blogs")}
            className="inline-flex items-center gap-1.5 text-(length:--text-sm) text-(--color-ink-3) hover:opacity-70 transition-colors mb-8"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            {ui4(locale)("backToBlog")}
          </Link>

          <div>
            <span
              className="text-(length:--text-xs) font-medium px-2.5 py-1 rounded-full inline-block mb-4"
              style={{
                backgroundColor: `${categoryColors[post.category]}15`,
                color: categoryColors[post.category],
              }}
            >
              {ui3(locale)(CATEGORY_KEY[post.category])}
            </span>
            <h1 className="mb-4">
              {post.title}
            </h1>
            <div className="flex items-center gap-3 text-(length:--text-sm) text-(--color-ink-3) mb-12">
              <span>{post.author}</span>
              <span className="w-1 h-1 rounded-full bg-[#ccc]" />
              <span>
                {formatLongDate(locale, post.date)}
              </span>
            </div>
          </div>

          <div
            className="prose"
            dangerouslySetInnerHTML={{ __html: post.htmlContent }}
          />

          <div className="mt-14 pt-8 border-t border-(--color-rule)">
            <LocaleSwitch locale={locale} path={`/blogs/${post.slug}`} />
          </div>
        </div>
      </main>
    </>
  );
}
