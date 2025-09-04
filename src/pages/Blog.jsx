import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = import.meta.env.VITE_API_ORIGIN || "/api";

function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-[60] bg-zinc-950/85 backdrop-blur-md border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-2.5 flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <img src="/logos/vba_logo.png" alt="VidzByAli" className="h-12 w-auto" />
        </a>
        {/* Üst menü – blog yok */}
        <nav className="hidden md:flex items-center gap-4 mr-8">
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#services">Hizmetler</a>
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#portfolio">Portföy</a>
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#brands">Markalar</a>
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#testimonials">Müşteri Yorumları</a>
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#about">Hakkımda</a>
          <a className="relative text-[15px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white" href="/#contact">İletişim</a>
        </nav>
        <a href="/#contact" className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold text-zinc-900 bg-gradient-to-r from-emerald-400 to-sky-400">Teklif Al</a>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-zinc-900">
      <div className="mx-auto max-w-7xl px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-zinc-500">© {new Date().getFullYear()} VidzByAli</p>
        <nav className="flex items-center gap-4 text-sm">
          <Link to="/blog" className="text-zinc-400 hover:text-white">Blog</Link>
          <a href="/#services" className="text-zinc-400 hover:text-white">Hizmetler</a>
          <a href="/#contact" className="text-zinc-400 hover:text-white">İletişim</a>
        </nav>
      </div>
    </footer>
  );
}

export default function Blog() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`${API}/public/blog`);
        const j = await r.json();
        setItems(j?.items ?? []);
      } catch {}
      setLoading(false);
    })();
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="min-h-[100svh] bg-zinc-950 text-zinc-200">
      <SiteHeader />
      <div style={{ paddingTop: "90px" }} />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-semibold">Blog</h1>
        {loading ? (
          <p className="mt-6 text-zinc-400">Yükleniyor…</p>
        ) : (
          <div className="mt-8 space-y-6">
            {items.map((it) => (
              <article key={it.slug} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
                {it.coverUrl && (
                  <img src={it.coverUrl} alt="" className="mb-4 rounded-lg max-h-52 w-full object-cover opacity-95" />
                )}
                <h2 className="text-xl font-semibold text-zinc-50">{it.title}</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  {it.createdAt ? new Date(it.createdAt).toLocaleDateString("tr-TR") : ""}
                </p>
                {it.summary && <p className="mt-3 text-sm text-zinc-400">{it.summary}</p>}
                <div className="mt-4">
                  <Link to={`/blog/${it.slug}`} className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10">
                    Devamını oku
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}
