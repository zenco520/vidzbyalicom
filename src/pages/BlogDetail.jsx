import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

/** === Admin API base === */
const API = ((import.meta.env?.VITE_API_ORIGIN || "").replace(/\/$/, "")) + "/api";

/** Mutlak URL: /upload/.. gibi yolları tam adrese çevirir */
const abs = (u = "") => {
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  const base = (
    import.meta.env?.VITE_API_ORIGIN ||
    (typeof window !== "undefined"
      ? (window.location.port === "5173" ? "http://localhost:3000" : window.location.origin)
      : "http://localhost:3000")
  ).replace(/\/$/, "");
  return base + (u.startsWith("/") ? u : "/" + u);
};

/** Düz metin özet (meta description için) */
const toSummary = (html = "", max = 180) => {
  const txt = String(html)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!txt) return "";
  return txt.length <= max ? txt : txt.slice(0, max).trim() + "…";
};

export default function BlogDetail() {
  const { slug } = useParams();
  const nav = useNavigate();

  const [post, setPost] = useState(null);
  const [siteMeta, setSiteMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Yazıyı getir
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API}/public/blog/${encodeURIComponent(slug)}`);
        const json = res.ok ? await res.json() : null;
        const b = json?.item || json || null;

        if (alive && b) {
          setPost({
            title: b.title || "Başlık",
            content: b.content || "",
            coverUrl: abs(b.coverUrl || ""),
            date: b.createdAt || b.created_at || b.date || new Date().toISOString(),
            views: b.views ?? b.viewCount ?? null,
          });
        } else if (alive) {
          setPost(null);
        }
      } catch {
        if (alive) setPost(null);
      } finally {
        if (alive) setLoading(false);
        // İstersen burayı kapatabilirsin; detay açılınca başa alıyor:
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    })();
    return () => { alive = false; };
  }, [slug]);

  // Site ayarını çek (SEO için)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const r = await fetch(`${API}/public/settings`).catch(() => null);
        const j = r && r.ok ? await r.json() : null;
        if (alive) setSiteMeta(j?.settings || null);
      } catch {
        if (alive) setSiteMeta(null);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Head/SEO güncelle
  useEffect(() => {
    if (!post) return;

    const siteTitle = siteMeta?.defaultMetaTitle || siteMeta?.siteTitle || "VidzByAli";
    const title = `${post.title} • ${siteTitle}`;
    const desc = toSummary(post.content) || siteMeta?.defaultMetaDescription || siteMeta?.siteDescription || "";
    const og = post.coverUrl || siteMeta?.ogImageUrl || "";

    const ensure = (selector, create) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = create();
        document.head.appendChild(el);
      }
      return el;
    };

    document.title = title;

    ensure('meta[name="description"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "description");
      return m;
    }).setAttribute("content", desc);

    ensure('meta[property="og:title"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("property", "og:title");
      return m;
    }).setAttribute("content", title);

    ensure('meta[property="og:description"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("property", "og:description");
      return m;
    }).setAttribute("content", desc);

    if (og) {
      ensure('meta[property="og:image"]', () => {
        const m = document.createElement("meta");
        m.setAttribute("property", "og:image");
        return m;
      }).setAttribute("content", abs(og));
    }
  }, [post, siteMeta]);

  const share = async () => {
    const url = window.location.href;
    const title = post?.title || "Blog";
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }
    } catch {}
  };

  const goBack = () => {
    // Geçerli geçmiş yoksa /blog'a düş
    if (window.history.length > 1) nav(-1);
    else nav("/blog");
  };

  return (
    <main className="min-h-[100svh] bg-zinc-950 text-zinc-100">
      {/* Üst bar */}
      <header className="sticky top-0 z-50 bg-zinc-950/85 backdrop-blur border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={goBack}
              className="inline-flex items-center gap-2 text-zinc-300 hover:text-white"
              title="Geri"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span className="hidden sm:block text-sm">Geri</span>
            </button>
          </div>

          <Link to="/" className="inline-flex items-center gap-3" title="Ana sayfa">
            <img src="/logos/vba_logo.png" alt="VidzByAli" className="h-10 w-auto" />
          </Link>

          <Link to="/" className="inline-flex items-center gap-2 text-zinc-300 hover:text-white">
            <span className="hidden sm:block text-sm">Ana sayfa</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M3 12l9-9 9 9M4 10v10h6V14h4v6h6V10" />
            </svg>
          </Link>
        </div>
      </header>

      {/* İçerik */}
      <section className="mx-auto max-w-3xl px-4 py-8">
        {loading ? (
          <div className="space-y-4">
            <div className="h-8 w-3/4 bg-zinc-800/60 rounded animate-pulse" />
            <div className="h-5 w-1/3 bg-zinc-800/60 rounded animate-pulse" />
            <div className="aspect-[16/9] bg-zinc-900/60 rounded-xl animate-pulse" />
            <div className="h-20 bg-zinc-900/40 rounded animate-pulse" />
          </div>
        ) : !post ? (
          <p className="text-zinc-400">Yazı bulunamadı.</p>
        ) : (
          <>
            <h1 className="text-2xl md:text-3xl font-bold">{post.title}</h1>

            <div className="mt-2 flex items-center gap-3 text-sm text-zinc-400">
              <time dateTime={new Date(post.date).toISOString()}>
                {new Date(post.date).toLocaleDateString("tr-TR")}
              </time>

              {post.views != null && (
                <span>• {Number(post.views).toLocaleString("tr-TR")} görüntülenme</span>
              )}

              <button
                onClick={share}
                className="ml-auto inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-1.5 hover:bg-white/10"
                title="Paylaş"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14" />
                </svg>
                {copied ? "Kopyalandı!" : "Paylaş"}
              </button>
            </div>

            {post.coverUrl && (
              <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800">
                <div className="w-full aspect-[16/9] bg-zinc-900">
                  <img
                    src={post.coverUrl}
                    alt={post.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholders/cover-16x9.jpg";
                      e.currentTarget.classList.add("opacity-60");
                    }}
                  />
                </div>
              </div>
            )}

            {/* içerik */}
            <article
              className="prose mt-6 prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content || "<p>İçerik yakında.</p>" }}
            />

            {/* alt butonlar */}
            <div className="mt-10 flex items-center justify-between">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-sm hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
                Tüm bloglar
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 text-zinc-900 px-3 py-2 text-sm font-medium hover:bg-white"
              >
                Ana sayfa
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M3 12l9-9 9 9M4 10v10h6V14h4v6h6V10" />
                </svg>
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="mt-6 flex items-center justify-between text-sm text-zinc-500">
            <p>© {new Date().getFullYear()} VidzByAli • Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>

      {/* içerik stilleri */}
      <style>{`
        .prose :where(p){ margin:.8em 0; line-height:1.7; }
        .prose :where(h2){ font-size:1.25rem; margin-top:1.2em; margin-bottom:.6em; font-weight:700 }
        .prose :where(ul){ padding-left:1.1em; list-style:disc; margin:.6em 0 }
        .prose :where(ol){ padding-left:1.1em; list-style:decimal; margin:.6em 0 }
        .prose :where(img){ max-width:100%; height:auto; border-radius:.75rem; }
        .prose :where(a){ color: rgb(110 231 183); text-decoration: underline; }
      `}</style>
    </main>
  );
}
