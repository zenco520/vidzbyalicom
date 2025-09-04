// src/pages/Portfolio.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

/** === Admin API adresi (vidzbyali.jsx ile aynı mantık) === */
const API = ((import.meta.env?.VITE_API_ORIGIN || "").replace(/\/$/, "")) + "/api";

const FALLBACK = [
  { url: "https://www.youtube.com/shorts/S5Y8vBmoqZ0", title: "Deneme Short", tag: "Sosyal" },
];

const TagPill = ({ active, children, onClick }) => (
  <button
    onClick={onClick}
    className={`rounded-full px-3 py-1.5 text-sm border transition ${
      active
        ? "bg-zinc-100 text-zinc-900 border-zinc-100"
        : "border-zinc-700 hover:border-zinc-500 text-zinc-200"
    }`}
  >
    {children}
  </button>
);

function YT({ url, title }) {
  const id =
    (url.match(/youtu\.be\/([\w-]{11})/)?.[1]) ||
    (url.match(/[?&]v=([\w-]{11})/)?.[1]) ||
    (url.match(/shorts\/([\w-]{11})/)?.[1]) ||
    (url.match(/embed\/([\w-]{11})/)?.[1]) ||
    (/^[\w-]{11}$/.test(url) ? url : "");
  const src = id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1&playsinline=1` : "";
  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-2xl bg-zinc-800 shadow-lg">
      {id ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title={title || "Video"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-sm text-zinc-300 p-4">
          Video yüklenemedi.
        </div>
      )}
    </div>
  );
}

export default function PortfolioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState(FALLBACK);
  const [loading, setLoading] = useState(false);

  const active = searchParams.get("tag") || "Tümü";

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/public/portfolio`);
        const json = res.ok ? await res.json() : null;
        if (!alive || !json) return;

        if (json?.categories?.length) {
          const flat = json.categories.flatMap((c) =>
            (c.items || []).map((it) => ({
              url: it.youtubeId || it.url || it.id,
              title: it.title || "",
              tag: c.name || "Diğer",
            })),
          );
          if (flat.length) setItems(flat);
        }
      } catch {
        // fallback kalır
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const tags = useMemo(() => {
    const t = new Set(["Tümü"]);
    items.forEach((i) => i.tag && t.add(i.tag));
    return Array.from(t);
  }, [items]);

  const filtered = useMemo(() => {
    if (active === "Tümü") return items;
    return items.filter((x) => x.tag === active);
  }, [items, active]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* Üst bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/85 backdrop-blur border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 text-zinc-900 px-3 py-1.5 text-sm font-medium hover:bg-white"
          >
            ← Ana sayfaya dön
          </Link>
          <nav className="hidden sm:flex items-center gap-5 text-sm">
            <Link to="/policy/gizlilik" className="text-zinc-400 hover:text-zinc-100">Gizlilik</Link>
            <Link to="/policy/kvkk" className="text-zinc-400 hover:text-zinc-100">KVKK</Link>
            <Link to="/policy/cerez" className="text-zinc-400 hover:text-zinc-100">Çerez</Link>
          </nav>
        </div>
      </header>

      {/* Başlık */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Tüm Portföy</h1>
          <p className="mt-2 text-zinc-400">
            Kategorilere göre filtreleyerek tüm işlerime göz atabilirsiniz.
          </p>
        </div>

        {/* Filtreler */}
        <div className="mt-8 flex flex-wrap gap-2 justify-center">
          {tags.map((t) => (
            <TagPill
              key={t}
              active={t === active}
              onClick={() => setSearchParams(t === "Tümü" ? {} : { tag: t })}
            >
              {t}
            </TagPill>
          ))}
        </div>

        {/* Liste */}
        <div className="mt-8">
          {loading && items.length === 0 ? (
            <p className="text-sm text-zinc-400">Yükleniyor…</p>
          ) : filtered.length === 0 ? (
            <p className="text-sm text-zinc-400">Bu kategoride içerik yok.</p>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((p, i) => (
                <article key={(p.url || "") + i} className="space-y-3">
                  <YT url={p.url} title={p.title} />
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-medium text-zinc-100">{p.title || "—"}</h3>
                    <span className="text-xs rounded-full border border-zinc-700 px-2 py-0.5 text-zinc-400">
                      {p.tag || "Diğer"}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Alt butonlar */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-zinc-100 text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-white"
          >
            Ana sayfaya dön
          </Link>
          {active !== "Tümü" && (
            <button
              onClick={() => setSearchParams({})}
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm hover:border-zinc-500"
            >
              Tümü
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
