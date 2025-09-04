import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

/** === Admin API base === */
const API = ((import.meta.env?.VITE_API_ORIGIN || "").replace(/\/$/, "")) + "/api";

/** Mutlak URL yardımcı (panel 3000, site 5173 senaryosunu da çözer) */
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

export default function BlogIndex() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Blog listesini çek
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API}/public/blog`);
        const json = res.ok ? await res.json() : null;
        const arr = json?.items || [];

        const mapped = arr.map((b) => ({
          title: b.title || "Başlık",
          slug: b.slug,
          coverUrl: abs(b.coverUrl || ""),
          date: b.createdAt || b.date || new Date().toISOString(),
          views: typeof b.views === "number" ? b.views : null,
          summary: b.summary || "",
        }));

        if (alive) setItems(mapped);
      } catch {
        if (alive) setItems([]);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Site ayarını çek → title/meta güncelle
  useEffect(() => {
    let alive = true;

    const ensure = (selector, create) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = create();
        document.head.appendChild(el);
      }
      return el;
    };

    (async () => {
      try {
        const r = await fetch(`${API}/public/settings`).catch(() => null);
        const j = r && r.ok ? await r.json() : null;
        const s = j?.settings || null;

        const siteTitle = s?.defaultMetaTitle || s?.siteTitle || "VidzByAli";
        const desc =
          s?.defaultMetaDescription ||
          s?.siteDescription ||
          "İçerik üretimi ve dağıtımına dair blog yazıları ve ipuçları.";

        if (alive) {
          document.title = `Blog • ${siteTitle}`;

          ensure('meta[name="description"]', () => {
            const m = document.createElement("meta");
            m.setAttribute("name", "description");
            return m;
          }).setAttribute("content", desc);

          ensure('meta[property="og:title"]', () => {
            const m = document.createElement("meta");
            m.setAttribute("property", "og:title");
            return m;
          }).setAttribute("content", `Blog • ${siteTitle}`);

          ensure('meta[property="og:description"]', () => {
            const m = document.createElement("meta");
            m.setAttribute("property", "og:description");
            return m;
          }).setAttribute("content", desc);
        }
      } catch {
        // sessiz geç
      }
    })();

    return () => { alive = false; };
  }, []);

  // Scroll-reveal (kartlar görünür olunca yumuşak göster)
  const listRef = useRef(null);
  useEffect(() => {
    const root = listRef.current;
    if (!root) return;

    const els = root.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("show");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  return (
    <main className="min-h-[100svh] bg-zinc-950 text-zinc-100">
      {/* Üst bar (geri/anasayfa + logo) */}
      <header className="sticky top-0 z-50 bg-zinc-950/85 backdrop-blur border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-zinc-300 hover:text-white"
            title="Ana sayfaya dön"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span className="hidden sm:block text-sm">Ana sayfa</span>
          </Link>

          <Link to="/" className="inline-flex items-center gap-3" title="VidzByAli">
            <img src="/logos/vba_logo.png" alt="VidzByAli" className="h-10 w-auto" />
          </Link>

          <span className="inline-flex items-center gap-2 text-sm text-zinc-500">
            Blog / İpuçları
          </span>
        </div>
      </header>

      {/* Başlık */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-4">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-zinc-50 text-center">
          Blog / İpuçları
        </h1>
        <p className="mt-3 text-center text-zinc-400">
          İçerik üretimi ve dağıtımına dair kısa yazılar, ipuçları ve notlar.
        </p>
      </section>

      {/* Liste */}
      <section ref={listRef} className="mx-auto max-w-5xl px-4 pb-16">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-[110px] rounded-2xl border border-zinc-800 bg-zinc-900/40 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-zinc-400">Henüz blog yazısı yok.</p>
        ) : (
          <div className="space-y-4">
            {items.map((b, i) => (
              <article
                key={(b.slug || b.title || "blog") + i}
                data-reveal
                className="reveal opacity-0 translate-y-3 will-change-transform transition-all duration-600
                           rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-4 md:p-5
                           flex items-start gap-4"
              >
                {/* Kapak (yatay küçük, 16:9) */}
                <div className="hidden sm:block shrink-0 w-44 md:w-56 aspect-[16/9] rounded-xl overflow-hidden bg-zinc-800 border border-zinc-800">
                  {b.coverUrl ? (
                    <img
                      src={b.coverUrl}
                      alt={b.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholders/cover-16x9.jpg";
                        e.currentTarget.classList.add("opacity-60");
                      }}
                    />
                  ) : (
                    <img
                      src="/placeholders/cover-16x9.jpg"
                      alt=""
                      className="h-full w-full object-cover opacity-60"
                      loading="lazy"
                    />
                  )}
                </div>

                {/* Metin */}
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg md:text-xl font-semibold text-zinc-50">
                    <Link to={`/blog/${encodeURIComponent(b.slug)}`} className="hover:underline">
                      {b.title}
                    </Link>
                  </h2>

                  <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
                    <time dateTime={new Date(b.date).toISOString()}>
                      {new Date(b.date).toLocaleDateString("tr-TR")}
                    </time>
                    {typeof b.views === "number" && (
                      <span className="inline-flex items-center gap-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" className="fill-current opacity-80">
                          <path d="M12 5c-7.633 0-11 7-11 7s3.367 7 11 7 11-7 11-7-3.367-7-11-7zm0 12a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"></path>
                        </svg>
                        {b.views}
                      </span>
                    )}
                  </div>

                  <p
                    className="mt-2 text-sm text-zinc-400 line-clamp-2"
                    style={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {b.summary || "Özet bulunmuyor."}
                  </p>

                  <div className="mt-3">
                    <Link
                      to={`/blog/${encodeURIComponent(b.slug)}`}
                      className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
                    >
                      Devamını oku
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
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

      {/* Reveal animasyon stili */}
      <style>{`
        .reveal { transition: opacity .6s ease, transform .6s ease; }
        .reveal.show { opacity: 1 !important; transform: translateY(0) !important; }
      `}</style>
    </main>
  );
}
