import type { Metadata } from "next";
import Link from "next/link";
import { FadeIn } from "@summation/shared";
import { getAllPosts, getCategories, type Category } from "@/lib/blog";
import { type Locale, localePath, alternatesFor, ui3, formatDate } from "@/lib/i18n";
import { LocaleSwitch } from "@/components/LocaleSwitch";

export function buildMetadata(locale: Locale): Metadata {
  const u = ui3(locale);
  return {
    alternates: alternatesFor(locale, "/blogs"),
    title: u("blogMetaTitle"),
    description: u("blogDescription"),
    openGraph: {
      title: `${u("blogMetaTitle")} | Masumi`,
      description: u("blogDescription"),
      locale: locale === "de" ? "de_DE" : "en_US",
      images: [{ url: "https://c-ipfs-gw.nmkr.io/ipfs/QmYuqD4ZxtqydTNvh6kxPSub5hzEH2Y21ahr3YpohR9rMt", width: 1920, height: 1080 }],
    },
  };
}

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

export async function BlogIndexView({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: activeCategory } = await searchParams;
  const u = ui3(locale);
  const label = (c: Category) => u(CATEGORY_KEY[c]);
  const allPosts = await getAllPosts(locale);
  const categories = await getCategories(locale);
  const posts = activeCategory
    ? allPosts.filter((p) => p.category === activeCategory)
    : allPosts;

  return (
    <>
      <main className="pt-10 md:pt-14 pb-24">
        <div className="wrap">
          <FadeIn>
            <h1 className="text-center mb-4">
              {u("blogTitle")}
            </h1>
            <p className="text-(length:--text-sm) md:text-(length:--text-lead) text-(--color-ink-3) text-center max-w-[500px] mx-auto mb-12 leading-[1.5]">
              {u("blogLede")}
            </p>
            <div className="text-center mb-12 -mt-6">
              <LocaleSwitch locale={locale} path="/blogs" />
            </div>
          </FadeIn>

          {/* Category tabs */}
          <FadeIn delay={100}>
            <div className="flex items-center justify-center gap-2 mb-12">
              <Link
                href={localePath(locale, "/blogs")}
                className={`text-(length:--text-sm) font-medium px-4 py-2 rounded-full transition-colors ${
                  !activeCategory
                    ? "bg-black text-white"
                    : "bg-white shadow-(--shadow-panel) text-(--color-ink-3) hover:border-black/20"
                }`}
              >
                {u("all")} ({allPosts.length})
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`${localePath(locale, "/blogs")}?category=${cat.name}`}
                  className={`text-(length:--text-sm) font-medium px-4 py-2 rounded-full transition-colors ${
                    activeCategory === cat.name
                      ? "text-white"
                      : "bg-white shadow-(--shadow-panel) text-(--color-ink-3) hover:border-black/20"
                  }`}
                  style={
                    activeCategory === cat.name
                      ? { backgroundColor: categoryColors[cat.name] }
                      : undefined
                  }
                >
                  {label(cat.name)} ({cat.count})
                </Link>
              ))}
            </div>
          </FadeIn>

          {/* Post grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post, i) => (
              <FadeIn key={post.slug} delay={i * 80}>
                <Link
                  href={localePath(locale, `/blogs/${post.slug}`)}
                  className="bg-white shadow-(--shadow-panel) p-6 flex flex-col transition-colors h-full group rounded-(--radius-xl)"
                >
                  <span
                    className="text-(length:--text-xs) font-medium px-2.5 py-1 rounded-full w-fit mb-4"
                    style={{
                      backgroundColor: `${categoryColors[post.category]}15`,
                      color: categoryColors[post.category],
                    }}
                  >
                    {label(post.category)}
                  </span>
                  <h2 className="text-(length:--text-lead) mb-2 group-hover:opacity-70 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-(length:--text-sm) text-(--color-ink-3) leading-[1.5] mb-4 flex-1">
                    {post.description}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-(--color-rule)">
                    <span className="text-(length:--text-xs) text-(--color-ink-3)">
                      {post.author}
                    </span>
                    <span className="text-(length:--text-xs) text-(--color-ink-3)">
                      {formatDate(locale, post.date)}
                    </span>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>

          {posts.length === 0 && (
            <p className="text-center text-(length:--text-sm) text-(--color-ink-3) mt-12">
              {u("noPosts")}
            </p>
          )}
        </div>
      </main>
    </>
  );
}
