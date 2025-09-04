// lib/blog.ts

// Panel API kökü (admin uygulamasının domaini)
// Lokal geliştirirken admin 3000'de ise:
const API_BASE =
  process.env.BLOG_API_URL ||
  process.env.AUTH_URL || // panel ve site aynı app ise iş görür
  "http://localhost:3000";

export type BlogPost = {
  id: number | string;
  title: string;
  slug: string;
  summary?: string | null;       // listede metaDescription -> summary
  content?: string | null;       // panelde HTML string
  coverUrl?: string | null;
  createdAt: string | Date;
  updatedAt?: string | Date | null;
};

// Liste  ->  GET /api/public/blog
export async function getBlogs(): Promise<BlogPost[]> {
  const res = await fetch(`${API_BASE}/api/public/blog`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  // { ok: true, items: [...] }
  return Array.isArray(data?.items) ? data.items : [];
}

// Detay ->  GET /api/public/blog/[slug]
export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(
      `${API_BASE}/api/public/blog/${encodeURIComponent(slug)}`,
      { headers: { accept: "application/json" }, cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = await res.json();
    // { ok: true, item: {...} }
    return data?.item ?? null;
  } catch {
    return null;
  }
}
