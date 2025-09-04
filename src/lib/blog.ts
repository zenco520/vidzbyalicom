// src/lib/blog.ts

const API_BASE =
  (import.meta.env.VITE_BLOG_API_URL as string) || "http://localhost:3000";

export type BlogPost = {
  id: number | string;
  title: string;
  slug: string;
  summary?: string | null;
  content?: string | null;    // HTML string
  coverUrl?: string | null;
  createdAt: string | Date;
  updatedAt?: string | Date | null;
};

export async function getBlogs(): Promise<BlogPost[]> {
  const res = await fetch(`${API_BASE}/api/public/blog`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function getBlogBySlug(slug: string): Promise<BlogPost | null> {
  const res = await fetch(`${API_BASE}/api/public/blog/${encodeURIComponent(slug)}`, {
    headers: { accept: "application/json" },
    cache: "no-cache",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.item ?? null;
}
