// src/vidzbyali.jsx

/** === Admin API adresi ===
 * (dev) Site 5173'te, panel 3000'deyse otomatik 3000'e gider.
 * (prod) Aksi halde bulunduğun origin kullanılır.
 * İstersen .env.local → VITE_API_ORIGIN=http://localhost:3000 ile override edebilirsin.
 */
// Admin API base (her zaman /api ile biter)
const API = ((import.meta.env?.VITE_API_ORIGIN || "").replace(/\/$/, "")) + "/api";

const CMS =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_ORIGIN) ||
  (typeof window !== "undefined" && window.location.port === "5173"
    ? "http://localhost:3000"
    : (typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:3000"));

import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";

// Modal root (body'ye 1 kere eklenir)
const MODAL_ROOT =
  typeof document !== "undefined"
    ? (document.getElementById("modal-root") ||
        (() => {
          const d = document.createElement("div");
          d.id = "modal-root";
          document.body.appendChild(d);
          return d;
        })())
    : null;

/* =====================
   Helpers
   ===================== */

// İLETİŞİM numaraları (gerekirse değiştir)
const CONTACT = {
  phone: "+905317944069",
  whatsapp: "905317944069",
};

// === Ayarlanabilir boşluklar ===
// === Ayarlanabilir boşluklar ===
const HERO_TOP_EXTRA =
  typeof window !== "undefined" && window.innerWidth < 768 ? 30 : 65; 
// mobilde 30px, masaüstünde 65px
const ANCHOR_GAP = 12; // px

// PÜRÜZSÜZ KAYDIRMA (rAF)
const smoothScrollTo = (hash, duration = 600) => {
  const id = (hash || "").replace(/^#/, "");
  const el = document.getElementById(id);
  if (!el) return;
  const header = document.querySelector("header");
  const startY = window.pageYOffset;
  const targetY =
    el.getBoundingClientRect().top +
    startY -
    ((header?.offsetHeight || 0) + ANCHOR_GAP);
  const start = performance.now();
  const ease = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, startY + (targetY - startY) * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// YouTube ID çıkarma
const extractYTId = (input = "") => {
  try {
    if (/^[a-zA-Z0-9_-]{11}$/.test(input)) return input;
    let m = input.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    m = input.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    m = input.match(/shorts\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
    m = input.match(/embed\/([a-zA-Z0-9_-]{11})/);
    if (m) return m[1];
  } catch {}
  return "";
};

// Basit 16:9 embed
const YT = ({ video, title }) => {
  const id = extractYTId(video);
  const src = id
    ? `https://www.youtube.com/embed/${id}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1`
    : "";
  return (
    <div className="relative w-full aspect-video overflow-hidden rounded-2xl bg-zinc-800 shadow-lg">
      {id ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={src}
          title={title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="text-zinc-300 text-sm">
            Video yüklenemedi. Lütfen bağlantıyı kontrol edin.
          </p>
        </div>
      )}
    </div>
  );
};

const SectionTitle = ({ k, sub }) => (
  <div className="mb-8 text-center">
    <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-50">
      {k}
    </h2>
    {sub && <p className="mt-2 text-zinc-400 max-w-2xl mx-auto">{sub}</p>}
  </div>
);

// ---- Stars ----
const Star = ({ filled }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    className={filled ? "fill-yellow-400" : "fill-transparent stroke-yellow-400"}
    strokeWidth="1.5"
  >
    <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const Stars = ({ value = 5 }) => {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <div
      className="relative inline-flex items-center select-none"
      aria-label={`${value.toFixed(1)} / 5`}
    >
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star key={`e${i}`} filled={false} />
        ))}
      </div>
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${pct}%` }}>
        <div className="flex text-yellow-400">
          {[...Array(5)].map((_, i) => (
            <Star key={`f${i}`} filled={true} />
          ))}
        </div>
      </div>
      <span className="ml-2 text-sm text-zinc-400">{value.toFixed(1)}</span>
    </div>
  );
};

/* =====================
   Varsayılan Data (fallback)
   ===================== */
const services = [
  { name: "Video Çekim", desc: "Kurumsal, mekan, etkinlik, klip, ürün ve duygu odaklı çekimler.", icon: "🎥" },
  { name: "Editing", desc: "Kurgu, renk, ses ve altyazı ile yayına hazır teslim.", icon: "✂️" },
  { name: "Fotoğraf", desc: "Özel günler, konsept, ürün alanlarında markanızı ve anılarınızı öne çıkarıyorum.", icon: "📷" },
  { name: "Sosyal Medya İçerikleri", desc: "Dikey format, kısa ve etkili içerik planlama.", icon: "📱" },
  { name: "Web Tasarım", desc: "Hızlı, modern, içerik odaklı site sayfaları.", icon: "🖥️" },
  { name: "Grafik Tasarım", desc: "Kapak görselleri, posterler ve sosyal setler.", icon: "🎨" },
];

const defaultHero = [
  "https://www.youtube.com/embed/S5Y8vBmoqZ0?si=LHVgqnR4BEqN7fva",
  "https://www.youtube.com/shorts/HoRDahdcNC4",
  "https://www.youtube.com/shorts/fM9cqDUjeoo",
];

const defaultProjects = [
  { url: "https://www.youtube.com/shorts/S5Y8vBmoqZ0?feature=share", title: "Deneme Short", tag: "Sosyal" },
];

const testimonials = [
  { q: "İşinde profesyonel çekimler tam istediğimiz gibiydi.", a: "Mekan İşletmesi", rating: 4.9 },
  { q: "Güler yüzlü, şeffaf ve çözüm odaklı.", a: "Etkinlik Organizasyonu", rating: 5.0 },
  { q: "Düzenli çalışıyoruz. Videolarımı istediğim kalitede editliyor.", a: "YouTuber", rating: 4.8 },
  { q: "Sosyal medyadaki tüm medya işlerimizle ilgileniyor, başarılar diliyoruz.", a: "Mekan İşletmesi", rating: 4.6 },
  { q: "Televizyon reklamlarını aratmayan reklamlarımız oldu, teşekkürler.", a: "Aksesuar Markası", rating: 5.0 },
  { q: "Video işlerinde çok iyi iş çıkarttı tebrikler.", a: "Giyim Markası", rating: 4.4 },
  { q: "Kliniğimizin çekim işleri için çalışıyoruz memnunuz.", a: "Estetik Kliniği", rating: 4.4 },
];

/* ===== Robust İletişim Gönderimi (2xx → başarı; JSON olmasa da) ===== */
async function submitContact(payload, { timeoutMs = 10000 } = {}) {
  const controller = new AbortController();
  const to = setTimeout(() => controller.abort(), timeoutMs);

  let res;
  try {
    res = await fetch(`${API}/public/contact`, {
      method: "POST",
      mode: "cors",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(to);
  }

  // Yanıtı güvenli oku (JSON olmayabilir)
  let text = "";
  try { text = await res.text(); } catch {}

  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch {}

  // Başarı kriterleri:
  if (res.status >= 200 && res.status < 300) return { ok: true, json, text, status: res.status };
  if (json && (json.ok === true || json.ok === "true")) return { ok: true, json, text, status: res.status };

  // Hata – ama THROW ETMİYORUZ; mesajı döndürüyoruz
  const reason = json?.error || json?.message || text || `HTTP ${res.status}`;
  return { ok: false, error: reason, status: res.status };
}

/* =====================
   Policy Modal (PORTAL ile)
   ===================== */
function PolicyModal({ type, onClose }) {
  React.useEffect(() => {
    if (!type) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [type, onClose]);

  if (!type) return null;

  const content = {
    gizlilik: {
      title: "Gizlilik Politikası",
      body: (
        <>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            VidzByAli olarak kişisel verilerinizi yalnızca iletişim kurmak, teklif
            hazırlamak, sözleşme ve hizmet süreçlerini yürütmek ile site deneyimini
            geliştirmek amaçlarıyla işleriz. Toplanan başlıca veriler; ad-soyad,
            iletişim bilgileri (e-posta/telefon) ve proje/istek detaylarıdır.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Verileriniz üçüncü kişilerle izniniz olmaksızın paylaşılmaz; hukuki
            yükümlülükler veya açık rızanız kapsamı dışında aktarım yapılmaz.
            Veriler, yasal saklama süreleriyle sınırlı olarak güvenli ortamlarda
            muhafaza edilir. KVKK kapsamındaki haklarınız için
            <a
              href="mailto:ulucalikarasu@gmail.com"
              className="text-zinc-100 hover:underline"
            >
              {" "}
              ulucalikarasu@gmail.com
            </a>{" "}
            adresine başvurabilirsiniz.
          </p>
        </>
      ),
    },
    kvkk: {
      title: "KVKK Aydınlatma Metni",
      body: (
        <>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca,
            kişisel verileriniz veri sorumlusu VidzByAli tarafından; hizmet süreçleri,
            müşteri ilişkileri yönetimi, tekliflendirme, finans-muhasebe işlemleri ve
            hukuki yükümlülüklerin yerine getirilmesi amaçlarıyla KVKK m.5 ve m.6’da
            belirtilen hukuki sebeplere dayanılarak işlenmektedir.
          </p>
          <ul className="mt-3 text-sm leading-relaxed text-zinc-400 list-disc pl-5 space-y-1">
            <li>
              <strong>İşlenen veriler:</strong> Kimlik ve iletişim bilgileri,
              talep/proje bilgileri, işlem güvenliği verileri.
            </li>
            <li>
              <strong>Aktarım:</strong> Yalnızca zorunlu hallerde ve mevzuata uygun şekilde.
            </li>
            <li>
              <strong>Saklama:</strong> Amaçla sınırlı ve mevzuata uygun sürelerde.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            KVKK m.11 kapsamındaki haklarınız (bilgi talebi, düzeltme, silme, itiraz vb.)
            için{" "}
            <a
              href="mailto:ulucalikarasu@gmail.com"
              className="text-zinc-100 hover:underline"
            >
              ulucalikarasu@gmail.com
            </a>{" "}
            adresinden bize ulaşabilirsiniz.
          </p>
        </>
      ),
    },
    cerez: {
      title: "Çerez (Cookie) Politikası",
      body: (
        <>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Bu sitede kullanıcı deneyimini geliştirmek, performans ölçmek ve (ileride)
            analitik/optimizasyon çalışmaları yapmak amacıyla çerezler kullanılabilir.
            Çerezler, tarayıcınıza kaydedilen küçük metin dosyalarıdır.
          </p>
          <ul className="mt-3 text-sm leading-relaxed text-zinc-400 list-disc pl-5 space-y-1">
            <li>
              <strong>Zorunlu:</strong> Temel site işlevleri için gereklidir.
            </li>
            <li>
              <strong>Performans/Analitik:</strong> Trafiği ve etkileşimi anlamamıza yardım eder.
            </li>
            <li>
              <strong>İşlevsellik:</strong> Tercihlerinizi hatırlar.
            </li>
            <li>
              <strong>Hedefleme/Reklam:</strong> (Kullanılırsa) kişiselleştirilmiş içerik sunar.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            Çerezleri tarayıcı ayarlarınızdan yönetebilir veya silebilirsiniz; bazı
            işlevler çerezleri devre dışı bıraktığınızda sınırlanabilir.
          </p>
        </>
      ),
    },
  };

  const c = content[type];

  const onBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  // Modal'ı body'ye portal ile basıyoruz ki tüm katmanların üstünde olsun
  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={c.title}
      onMouseDown={onBackdrop}
      style={{ pointerEvents: "auto" }}
    >
      <div className="bg-zinc-950 text-zinc-200 rounded-2xl w-full max-w-2xl shadow-xl ring-1 ring-white/10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="text-base md:text-lg font-semibold tracking-tight">{c.title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-100 p-1 rounded-md"
            aria-label="Kapat"
            title="Kapat"
          >
            ✕
          </button>
        </div>
        <div className="px-5 py-5">{c.body}</div>
        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-xl px-3 py-2 text-xs font-semibold
                      text-zinc-900 bg-zinc-100 hover:bg-white"
          >
            Anlaşıldı
          </button>
        </div>
      </div>
    </div>,
    MODAL_ROOT || document.body
  );
}

/* =====================
   Page Component
   ===================== */
export default function VidzByAli() {
  const location = useLocation?.() || { pathname: window.location?.pathname || "/" };
  /** ====== TEMA/HEADER/SCROLL STATE ====== */
  useEffect(() => {
    const setOffset = () => {
      const h = document.querySelector("header")?.offsetHeight || 0;
      document.documentElement.style.setProperty("--header-h", `${h}px`);
      document.documentElement.style.setProperty("--nav-offset", `${h + ANCHOR_GAP}px`);
    };
    setOffset();
    window.addEventListener("resize", setOffset);
    window.addEventListener("orientationchange", setOffset);
    return () => {
      window.removeEventListener("resize", setOffset);
      window.removeEventListener("orientationchange", setOffset);
    };
  }, []);

  const [navScrolled, setNavScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menü açıkken body scroll kilidi
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  const navLink =
    "relative text-[15px] md:text-[15.5px] font-medium px-1.5 py-2 text-zinc-300 hover:text-white transition " +
    "after:content-[''] after:absolute after:left-1/2 after:-translate-x-1/2 after:-bottom-1 after:h-[2px] " +
    "after:w-0 after:bg-white/80 after:rounded-full after:transition-all hover:after:w-4";

  /** ====== İÇERİK STATE’leri ====== */
  const [showUp, setShowUp] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowUp(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Form banner/flags
  const [submitting, setSubmitting] = useState(false);
  const [showThanks, setShowThanks] = useState(false);
  const [showFormErr, setShowFormErr] = useState(false);
  const [formErrMsg, setFormErrMsg] = useState("");

  // Hero carousel
  const [heroIndex, setHeroIndex] = useState(0);
  const heroIframesRef = useRef([]);

  // === Portföy carousel referansı (AUTOPLAY, kategorisiz) ===
  const portScrollRef = useRef(null);

  // API verileri
  const [apiHero, setApiHero] = useState([]); // string[] (youtubeId veya url)
  const [apiProjects, setApiProjects] = useState([]); // {url,title,tag}[]
  const [apiBlog, setApiBlog] = useState([]); // {title, slug, summary, date}[]
  const [siteMeta, setSiteMeta] = useState(null);
  const [loadingData, setLoadingData] = useState(false);

  const heroList = apiHero.length ? apiHero : defaultHero;
  const projects = apiProjects.length ? apiProjects : defaultProjects;

  const blogList = apiBlog; // varsa API'den gelen özetli liste

  useEffect(() => {
    heroIframesRef.current = new Array(heroList.length).fill(null);
  }, [heroList.length]);

  const sendYT = (el, func) => {
    try {
      el?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*"
      );
    } catch {}
  };
  const stopCenter = () => {
    const el = heroIframesRef.current[heroIndex];
    if (!el) return;
    sendYT(el, "pauseVideo");
    try {
      el.src = el.src;
    } catch {}
  };

  /** ====== Admin API'den VERİ ÇEK (hero, portföy, blog, ayarlar) ====== */
  useEffect(() => {
    let alive = true;
    const toJson = async (res) => (res && res.ok ? res.json() : null);

    (async () => {
      try {
        setLoadingData(true);

        const [heroRes, portRes, blogRes, setRes] = await Promise.all([
          fetch(`${API}/public/hero`).catch(() => null),
          fetch(`${API}/public/portfolio`).catch(() => null),
          fetch(`${API}/public/blog`).catch(() => null),
          fetch(`${API}/public/settings`).catch(() => null),
        ]);

        // HERO
        const heroJson = await toJson(heroRes);
        if (alive && heroJson) {
          const arr = (heroJson.items || heroJson.data || heroJson || [])
            .map((x) => x?.youtubeId || x?.url || x?.id)
            .filter(Boolean);
          if (arr.length) setApiHero(arr);
        }

        // PORTFÖY (kategorisiz, düz listeye aç)
        const portJson = await toJson(portRes);
        if (alive && portJson?.categories) {
          const flat = portJson.categories.flatMap((c) =>
            (c.items || []).map((it) => ({
              url: it.youtubeId || it.url || it.id,
              title: it.title || "",
              tag: c.name || "Diğer",
            }))
          );
          if (flat.length) setApiProjects(flat);
        }

        // BLOG
        const blogJson = await toJson(blogRes);
        if (alive && blogJson?.items?.length) {
          const list = blogJson.items.slice(0, 6).map((b) => ({
            title: b.title || "Başlık",
            slug: b.slug,
            summary: b.summary,
            date: b.createdAt || b.created_at || b.date || new Date().toISOString(),
          }));
          setApiBlog(list);
        }

        // SETTINGS
        const setJson = await toJson(setRes);
        if (alive && setJson) setSiteMeta(setJson.settings || setJson);
      } catch {
        // sessiz geç
      } finally {
        if (alive) setLoadingData(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  /* ===== SEO: siteMeta değişince <head> güncelle ===== */
  useEffect(() => {
    if (!siteMeta) return;

    const title =
      siteMeta.defaultMetaTitle ||
      siteMeta.siteTitle ||
      "VidzByAli";

    const desc =
      siteMeta.defaultMetaDescription ||
      siteMeta.siteDescription ||
      "";

    const og = (siteMeta.ogImageUrl || "").toString().trim();
    const url = typeof window !== "undefined" ? window.location.href : "";

    document.title = title;

    const ensure = (selector, create) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = create();
        document.head.appendChild(el);
      }
      return el;
    };

    // Basic
    ensure('meta[name="description"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "description");
      return m;
    }).setAttribute("content", desc);

    // Open Graph
    ensure('meta[property="og:type"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("property", "og:type");
      return m;
    }).setAttribute("content", "website");

    ensure('meta[property="og:site_name"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("property", "og:site_name");
      return m;
    }).setAttribute("content", siteMeta.siteTitle || "VidzByAli");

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

    if (url) {
      ensure('meta[property="og:url"]', () => {
        const m = document.createElement("meta");
        m.setAttribute("property", "og:url");
        return m;
      }).setAttribute("content", url);
    }

    if (og) {
      ensure('meta[property="og:image"]', () => {
        const m = document.createElement("meta");
        m.setAttribute("property", "og:image");
        return m;
      }).setAttribute("content", og);
    }

    // Twitter
    ensure('meta[name="twitter:card"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "twitter:card");
      return m;
    }).setAttribute("content", og ? "summary_large_image" : "summary");

    ensure('meta[name="twitter:title"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "twitter:title");
      return m;
    }).setAttribute("content", title);

    ensure('meta[name="twitter:description"]', () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "twitter:description");
      return m;
    }).setAttribute("content", desc);

    if (og) {
      ensure('meta[name="twitter:image"]', () => {
        const m = document.createElement("meta");
        m.setAttribute("name", "twitter:image");
        return m;
      }).setAttribute("content", og);
    }

    // Canonical
    ensure('link[rel="canonical"]', () => {
      const l = document.createElement("link");
      l.setAttribute("rel", "canonical");
      return l;
    }).setAttribute("href", url || "/");
  }, [siteMeta, location.pathname]);

  // İLETİŞİM FORMU handler
  async function handleContact(e) {
    e.preventDefault();

    const form = e.currentTarget;

    setShowFormErr(false);
    setFormErrMsg("");
    setShowThanks(false);
    setSubmitting(true);

    try {
      const fd = new FormData(form);
      // Honeypot
      if (fd.get("_hp")) { setSubmitting(false); return; }

      const name = String(fd.get("name") || "").trim();
      const email = String(fd.get("email") || "").trim();
      const phone = String(fd.get("phone") || "").trim();
      const message = String(fd.get("message") || "").trim();

      if (!name || !message) {
        setShowFormErr(true);
        setFormErrMsg("Zorunlu alanlar eksik.");
        setSubmitting(false);
        return;
      }

      const out = await submitContact({ name, email, phone, message });

      if (out.ok) {
        try { form.reset(); } catch {}
        setShowThanks(true);
      } else {
        console.error("[CONTACT FAIL]", out.status, out.error);
        setFormErrMsg(String(out.error || `HTTP ${out.status || ""}`).trim());
        setShowFormErr(true);
      }
    } catch (err) {
      console.error("[CONTACT ERROR]", err);
      setFormErrMsg(err?.message || "Ağ hatası");
      setShowFormErr(true);
    } finally {
      setSubmitting(false);
    }
  }

/** ====== Portföy CAROUSEL: yumuşak, sürekli (marquee) kaydırma ====== */
/** ====== Portföy CAROUSEL: yumuşak, sürekli (marquee) kaydırma ====== */
const PORTF_SPEED_PX_PER_MS = 0.05; // 0.05 çok yavaş — 0.3 hızlı

useEffect(() => {
  const el = portScrollRef.current;
  if (!el) return;

  let paused = false;

  // --- Duraklatma tetikleyicileri (mouse + touch + görünürlük) ---
  const onEnter = () => (paused = true);
  const onLeave = () => (paused = false);
  const onTouchStart = () => (paused = true);
  const onTouchEnd = () => (paused = false);
  const onVisibility = () => { paused = document.hidden; };

  el.addEventListener("mouseenter", onEnter);
  el.addEventListener("mouseleave", onLeave);
  el.addEventListener("touchstart", onTouchStart, { passive: true });
  el.addEventListener("touchend", onTouchEnd, { passive: true });
  el.addEventListener("touchcancel", onTouchEnd, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  let raf = 0;
  let last = performance.now();

  // Mobile’da biraz daha hızlı akıt
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const SPEED = (isMobile ? 1.4 : 1) * PORTF_SPEED_PX_PER_MS; // kat sayı ile hızlandır

  const loop = (t) => {
    const dt = t - last;
    last = t;

    if (!paused) {
      el.scrollLeft += SPEED * dt;

      // İçeriği iki kez render ettiğimiz için yarı genişlikte sar
      const half = el.scrollWidth / 2;
      if (el.scrollLeft >= half) el.scrollLeft -= half;
    }

    raf = requestAnimationFrame(loop);
  };

  raf = requestAnimationFrame(loop);

  // Boyut / yön değişiminde sıfırlama
  const onResize = () => {
    el.scrollLeft = 0;
    last = performance.now();
  };
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", onResize);

  return () => {
    cancelAnimationFrame(raf);
    el.removeEventListener("mouseenter", onEnter);
    el.removeEventListener("mouseleave", onLeave);
    el.removeEventListener("touchstart", onTouchStart);
    el.removeEventListener("touchend", onTouchEnd);
    el.removeEventListener("touchcancel", onTouchEnd);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("orientationchange", onResize);
  };
}, [projects]);


  /** ====== Politikalar için modal state ====== */
  const [policyType, setPolicyType] = useState(null); // 'gizlilik' | 'kvkk' | 'cerez' | null

  /* ========= RENDER ========= */
  return (
    <main className="min-h-[100svh] bg-zinc-950 text-zinc-200 selection:bg-zinc-700/60 overflow-x-hidden">
      {/* NAV */}
      <header
        className={`fixed inset-x-0 top-0 z-[60] 
              bg-zinc-950/85 backdrop-blur-md border-b border-white/10 
              transition-all duration-300
              ${navScrolled ? "shadow-[0_8px_30px_rgba(0,0,0,0.25)]" : "shadow-none"}`}
      >
        {/* OUTER WRAPPER */}
        <div className="relative mx-auto max-w-7xl px-4 py-2 md:py-2.5">
          {/* YEŞİL BLUR BACKGROUND */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-full z-0" aria-hidden>
            <div className="absolute left-2 top-1/2 -translate-y-1/2 h-24 w-24 md:h-28 md:w-28 rounded-full bg-emerald-400/25 blur-2xl" />
            <div className="absolute right-12 top-1/2 -translate-y-1/2 h-20 w-20 md:h-24 md:w-24 rounded-full bg-teal-400/25 blur-2xl" />
          </div>

          {/* ASIL İÇERİK */}
          <div className="relative z-10 flex items-center justify-between">
            {/* Logo */}
            <a
              href="#top"
              onClick={(e) => { e.preventDefault(); smoothScrollTo("#top"); }}
              className="flex items-center gap-3"
            >
              <img
                src="/logos/vba_logo.png"
                alt="VidzByAli logo"
                className="h-12 md:h-16 lg:h-20 w-auto shrink-0 drop-shadow-[0_0_10px_rgba(16,185,129,0.08)]"
              />
            </a>

            {/* Masaüstü menü */}
            <nav className="hidden md:flex items-center gap-4 lg:gap-2 ml-auto mr-8">
              <a href="#services"     onClick={(e)=>{e.preventDefault(); smoothScrollTo("#services");}}     className={navLink}>Hizmetler</a>
              <a href="#portfolio"    onClick={(e)=>{e.preventDefault(); smoothScrollTo("#portfolio");}}    className={navLink}>Portföy</a>
              <a href="#brands"       onClick={(e)=>{e.preventDefault(); smoothScrollTo("#brands");}}       className={navLink}>Markalar</a>
              <a href="#testimonials" onClick={(e)=>{e.preventDefault(); smoothScrollTo("#testimonials");}} className={navLink}>Müşteri Yorumları</a>
              <a href="#about"        onClick={(e)=>{e.preventDefault(); smoothScrollTo("#about");}}        className={navLink}>Hakkımda</a>
              <a href="#contact"      onClick={(e)=>{e.preventDefault(); smoothScrollTo("#contact");}}      className={navLink}>İletişim</a>
            </nav>

            {/* Sağ: CTA + Hamburger */}
            <div className="flex items-center gap-2">
              <a
                href="#contact"
                onClick={(e)=>{e.preventDefault(); smoothScrollTo("#contact");}}
                className="hidden sm:inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold
                     text-zinc-900 bg-gradient-to-r from-emerald-400 to-sky-400 hover:opacity-90
                     shadow-[0_6px_20px_rgba(16,185,129,.25)] transition"
              >
                Teklif Al
              </a>

              {/* Hamburger */}
              <button
                type="button"
                aria-label={navOpen ? "Menüyü kapat" : "Menüyü aç"}
                onClick={() => setNavOpen((v) => !v)}
                className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-xl
                     border border-zinc-700/60 bg-zinc-900/60 text-white hover:bg-zinc-900"
              >
                {navOpen ? (
                  <span aria-hidden className="relative block w-5 h-5">
                    <span className="absolute left=0 top-1/2 h-0.5 w-5 -translate-y-1/2 rotate-45 bg-current rounded"></span>
                    <span className="absolute left=0 top-1/2 h-0.5 w-5 -translate-y-1/2 -rotate-45 bg-current rounded"></span>
                  </span>
                ) : (
                  <span aria-hidden className="flex flex-col items-center justify-center gap-[3px]">
                    <span className="block h-0.5 w-5 bg-current rounded"></span>
                    <span className="block h-0.5 w-5 bg-current rounded"></span>
                    <span className="block h-0.5 w-5 bg-current rounded"></span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobil menü (drawer) */}
      <div
        className={`md:hidden fixed inset-0 z-[60] transition-opacity duration-200 ${navOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
      >
        <button
          type="button"
          aria-label="Kapat"
          onClick={() => setNavOpen(false)}
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        />
        <aside
          className={`relative ml-auto h-full w-[78vw] max-w-[360px]
                bg-zinc-950/95 backdrop-blur border-l border-zinc-800 p-4
                transform transition-transform duration-250 ease-out ${navOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Menüyü kapat"
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center
                 rounded-lg text-white/90 hover:text-white focus:outline-none
                 focus:ring-2 focus:ring-white/30 p-0"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 block" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>

          <nav className="mt-14 flex flex-col">
            {[
              ["#services", "Hizmetler"],
              ["#portfolio", "Portföy"],
              ["#brands", "Markalar"],
              ["#testimonials", "Müşteri Yorumları"],
              ["#about", "Hakkımda"],
              ["#contact", "İletişim"],
            ].map(([href, label]) =>
              href.startsWith("#") ? (
                <a
                  key={href}
                  href={href}
                  onClick={(e) => { e.preventDefault(); setNavOpen(false); smoothScrollTo(href); }}
                  className="block px-2 py-3 rounded-lg text-zinc-200 hover:bg-zinc-900"
                >
                  {label}
                </a>
              ) : (
                <Link
                  key={href}
                  to={href}
                  onClick={() => setNavOpen(false)}
                  className="block px-2 py-3 rounded-lg text-zinc-200 hover:bg-zinc-900"
                >
                  {label}
                </Link>
              )
            )}

            <a
              href="#contact"
              onClick={(e) => { e.preventDefault(); setNavOpen(false); smoothScrollTo("#contact"); }}
              className="mt-2 inline-flex w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold
                   text-zinc-900 bg-gradient-to-r from-emerald-400 to-sky-400 hover:opacity-90
                   shadow-[0_6px_20px_rgba(16,185,129,.25)] transition"
            >
              Teklif Al
            </a>
          </nav>
        </aside>
      </div>

      {/* HERO */}
      <section
        id="top"
        className="relative overflow-hidden border-b border-zinc-900 -mt-px"
        style={{ paddingTop: `calc(var(--header-h) + ${HERO_TOP_EXTRA}px)` }}
      >
        <div className="mx-auto max-w-7xl px-4 pt-0 md:pt-0 pb-16 md:pb-24 grid md:grid-cols-2 gap-10 items-center">
          {/* Sol taraf */}
          <div className="relative">
            <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -right-20 bottom-10 h-48 w-48 rounded-full bg-teal-400/10 blur-3xl" />
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-emerald-300 text-xs font-medium">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              İlk Video Ücretsiz — çekim + kurgu dahil!
            </div>
            <h1 className="mt-3 text-4xl md:text-5xl font-bold leading-tight text-white">
              <span className="text-zinc-300 block">İlk Videonuz Benden.</span>
              <span className="block">Karar Sizden!</span>
            </h1>
            <p className="mt-4 text-zinc-400 max-w-prose">
              İlk videonuzu ücretsiz çekip teslim ediyorum. Detayları memnuniyetinize bırakıyorum😉
            </p>
            <ul className="mt-5 flex flex-wrap gap-2 text-xs text-zinc-400">
              <li className="rounded-full border border-zinc-800 px-3 py-1">Taahhütsüz başlangıç</li>
              <li className="rounded-full border border-zinc-800 px-3 py-1">Hızlı teslim</li>
              <li className="rounded-full border border-zinc-800 px-3 py-1">Dikey/Yatay format</li>
              <li className="rounded-full border border-zinc-800 px-3 py-1">KVKK & telif güvencesi</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#contact"
                onClick={(e) => { e.preventDefault(); smoothScrollTo("#contact"); }}
                className="rounded-xl bg-emerald-400 text-zinc-900 px-5 py-3 font-medium hover:bg-emerald-300 transition"
              >
                Ücretsiz Deneme Başlat
              </a>
              <a
                href="#portfolio"
                onClick={(e)=>{e.preventDefault(); smoothScrollTo("#portfolio");}}
                className="rounded-xl border border-zinc-700 px-5 py-3 font-medium text-zinc-200 hover:border-zinc-500 transition"
              >
                Portföyü Gör
              </a>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3 max-w-md text-sm">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="text-2xl font-bold text-white">24 saat</div>
                <div className="text-zinc-500 text-xs">Ortalama teslim</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="text-2xl font-bold text-white">100+</div>
                <div className="text-zinc-500 text-xs">Tamamlanan iş</div>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
                <div className="text-2xl font-bold text-white">14+</div>
                <div className="text-zinc-500 text-xs">Yıl deneyim</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-6 opacity-80">
              <span className="text-xs text-zinc-500">Güvenilen iş ortakları:</span>
              <img src="/logos/marka1.png" alt="Marka 1" className="h-6 w-auto object-contain grayscale" />
              <img src="/logos/marka3.png" alt="Marka 3" className="h-6 w-auto object-contain grayscale" />
              <img src="/logos/marka5.png" alt="Marka 5" className="h-6 w-auto object-contain grayscale" />
            </div>
            <a
              href="#portfolio"
              className="mt-8 inline-flex items-center gap-2 text-zinc-400 hover:text-white transition"
              onClick={(e) => { e.preventDefault(); smoothScrollTo("#portfolio"); }}
            >
              <span className="animate-bounce">↓</span> Portföyü keşfet
            </a>
          </div>

          {/* HERO Carousel */}
          <div className="relative flex items-center justify-center">
            <div className="relative h-[420px] sm:h-[520px] md:h-[600px] w-full overflow-hidden">
              {heroList.map((url, i) => {
                const id = extractYTId(url);
                const n = heroList.length;
                const relRaw = (i - heroIndex + n) % n;
                const rel = relRaw > n / 2 ? relRaw - n : relRaw;
                const isCenter = rel === 0;
                const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

                if (isMobile && !isCenter) return null;

                let x = 0, scale = 1, z = 30, opacity = 1;
                if (!isMobile) {
                  if (rel === 0) { x = 0; scale = 1; z = 50; opacity = 1; }
                  else if (rel === 1) { x = 260; scale = 0.85; z = 10; opacity = 0.6; }
                  else if (rel === -1){ x = -260; scale = 0.85; z = 10; opacity = 0.6; }
                  else { opacity = 0; }
                }

                const style = {
                  left: "50%",
                  top: "50%",
                  transform: `translate(-50%, -50%) translateX(${x}px) scale(${scale})`,
                  zIndex: z,
                  opacity,
                  transition: "transform 0.6s ease, opacity 0.6s ease",
                };

                return (
                  <div
                    key={i}
                    style={style}
                    className="absolute h-full w-[75vw] max-w-[360px] sm:w-[340px] overflow-hidden rounded-2xl shadow-2xl bg-black"
                  >
                    <iframe
                      ref={(el) => { heroIframesRef.current[i] = el; }}
                      className={`h-full w-full ${isCenter ? "" : "pointer-events-none"}`}
                      src={`https://www.youtube.com/embed/${id}?enablejsapi=1&playsinline=1&rel=0&modestbranding=1`}
                      title={`Video ${i + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                );
              })}
            </div>

            {/* Oklar */}
            <button
              onClick={() => { stopCenter(); setHeroIndex((i) => (i - 1 + heroList.length) % heroList.length); }}
              className="flex absolute z-50 left-2 md:left-4 top-1/2 -translate-y-1/2
                         h-10 w-10 md:h-14 md:w-14 rounded-full bg-zinc-900/70 border border-zinc-700/60
                         items-center justify-center text-white"
            >
              ‹
            </button>
            <button
              onClick={() => { stopCenter(); setHeroIndex((i) => (i + 1) % heroList.length); }}
              className="flex absolute z-50 right-2 md:right-4 top-1/2 -translate-y-1/2
                         h-10 w-10 md:h-14 md:w-14 rounded-full bg-zinc-900/70 border border-zinc-700/60
                         items-center justify-center text-white"
            >
              ›
            </button>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16">
        <SectionTitle k="Hizmetler" sub="Marka hikâyenizi ince dokunuşla tasarlarım." />
        <ServicesCarousel />
      </section>

      {/* PORTFOLIO – KATEGORİLER KALDIRILDI */}
      <section id="portfolio" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16 border-t border-zinc-900">
        <SectionTitle k="Portföy" sub="Geçmiş referanslarıma göz atın." />

        {/* Sürekli (marquee) carousel — TÜM PROJELER */}
        {(() => {
          const shown = projects;               // kategorisiz
          const renderList = [...shown, ...shown]; // loop için iki kat

          return (
           <div
  ref={portScrollRef}
  className="relative -mx-4 px-4 overflow-x-auto flex gap-6 no-scrollbar scroll-smooth"
  style={{ WebkitOverflowScrolling: "touch", overscrollBehaviorX: "contain" }}
>

              {renderList.map((p, i) => (
                <div
                  key={(p.url || p.id || "v") + "-" + i}
                  className="shrink-0 w-[85%] sm:w-[60%] md:w-[48%] xl:w-[33%]"
                >
                  <div className="space-y-3">
                    <YT video={p.url || p.id} title={p.title} />
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-medium text-zinc-100">{p.title}</h3>
                      {p.tag && (
                        <span className="text-xs rounded-full border border-zinc-700 px-2 py-0.5 text-zinc-400">
                          {p.tag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Tümünü İncele */}
        <div className="text-center mt-8">
          <Link
            to="/portfolio"
            className="inline-flex items-center rounded-xl bg-zinc-100 text-zinc-900 hover:bg-white px-4 py-2 text-sm font-medium"
          >
            Tümünü İncele →
          </Link>
        </div>
      </section>

      {/* MARKALAR */}
      <CustomerMarquee />

      {/* BLOG */}
      <section id="blog" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16 border-t border-zinc-900">
        <div className="mb-8 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-zinc-50">Blog / İpuçları</h2>
          <p className="mt-2 text-zinc-400 max-w-2xl mx-auto">İçerik üretimi ve içerik üretimine dair makaleler.</p>
        </div>

        {loadingData && (apiBlog?.length ?? 0) === 0 ? (
          <p className="text-sm text-zinc-400">Yükleniyor…</p>
        ) : (
          <>
            <div className="grid md:grid-cols-3 gap-6">
              {apiBlog.slice(0, 3).map((b, idx) => (
                <article
                  key={(b.slug || b.title || "blog") + idx}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
                >
                  <h3 className="text-lg font-semibold text-zinc-50">{b.title}</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    {new Date(b.date).toLocaleDateString("tr-TR")}
                  </p>
                  <p className="mt-3 text-sm text-zinc-400">
                    {b.summary || "Kısa özet metni…"}
                  </p>
                  <div className="mt-4">
                    <Link
                      to={`/blog/${encodeURIComponent(b.slug)}`}
                      className="inline-flex items-center rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
                    >
                      Devamını oku
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link
                to="/blog"
                className="inline-flex items-center rounded-xl bg-zinc-100 text-zinc-900 hover:bg-white px-4 py-2 text-sm font-medium"
              >
                Tüm bloglar
              </Link>
            </div>
          </>
        )}
      </section>

      {/* ABOUT */}
      <section id="about" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16">
        <SectionTitle k="Hakkımda" />
        <div className="mx-auto max-w-3xl text-center">
          <p className="mt-3 text-zinc-400">
           Merhaba, ben Uluç Ali Karasu. Çocukluğumdan beri elim hep kameradaydı;
           merakla başladığım bu yolculuk, zamanla hayatımın en keyifli mesleğine dönüştü.
           Yıllar içinde film, klip ve reklam setlerinde çok şey öğrendim, çok güzel insanlarla tanıştım.
           Şimdi ise markalara, işletmelere ve bireylere; hikayelerini en doğal, en etkili şekilde anlatan modern içerikler üretiyorum.
           İşin mutfağından sahnesine kadar; çekim, kurgu ve paylaşım süreçlerini bizzat yönetiyor, gerektiğinde güvenilir dostlarla ekibimi büyütüyorum.
           Benim için hızlı teslim, net süreçler ve açık iletişim olmazsa olmaz.
           En önemlisi de; ortaya sadece iyi işler çıkarmak değil, aynı zamanda yol boyunca yeni dostluklar edinmek…
           Eğer senin de paylaşmaya değer bir hikayen varsa, onu birlikte en güzel şekilde anlatalım.
          </p>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16 border-t border-zinc-900">
        <SectionTitle k="İletişim" sub="Projeniz için kısa bir not bırakın; aynı iş günü içinde size dönüş yapacağım." />

        <form onSubmit={handleContact} className="mx-auto max-w-3xl grid sm:grid-cols-2 gap-4">
          {/* Honeypot */}
          <input type="text" name="_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

          <div className="sm:col-span-1">
            <label className="block text-sm text-zinc-300" htmlFor="name">İsim Soyisim</label>
            <input
              id="name"
              name="name"
              required
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
              placeholder="Ali Karasu"
            />
          </div>

          <div className="sm:col-span-1">
            <label className="block text-sm text-zinc-300" htmlFor="email">E-posta</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
              placeholder="ornek@mail.com"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm text-zinc-300" htmlFor="phone">Telefon</label>
            <input
              id="phone"
              name="phone"
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
              placeholder="05xx xxx xx xx"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm text-zinc-300" htmlFor="message">Mesaj</label>
            <textarea
              id="message"
              name="message"
              rows={4}
              required
              className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-600"
              placeholder="Projenizi kısaca anlatın..."
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between">
            <p className="text-xs text-zinc-500">KVKK: Bilgileriniz yalnızca geri dönüş için kullanılacaktır.</p>
            <button
              type="submit"
              disabled={submitting}
              className={`rounded-xl px-5 py-3 font-medium ${
                submitting ? "bg-zinc-400/40 text-zinc-200" : "bg-zinc-100 text-zinc-900 hover:bg-white"
              }`}
            >
              {submitting ? "Gönderiliyor..." : "Gönder"}
            </button>
          </div>

          {/* ✅ Başarı banner + konfeti */}
          {showThanks && (
            <div className="sm:col-span-2 relative">
              <div className="rounded-xl border border-emerald-700/50 bg-emerald-600/15 text-emerald-300 px-4 py-3 text-sm font-medium">
                Teşekkürler 🎉 Mesajınızı aldım. En kısa zamanda dönüş yapacağım.
              </div>
              <ConfettiBurst />
            </div>
          )}

          {/* ❌ Hata banner */}
          {showFormErr && (
            <div className="sm:col-span-2">
              <div className="rounded-xl border border-red-700/40 bg-red-500/10 text-red-300 px-4 py-3 text-sm">
                Ağ hatası: Lütfen bağlantınızı kontrol edip tekrar deneyin.
                {formErrMsg && (
                  <div className="mt-1 text-[11px] text-red-400/80">
                    Detay: {formErrMsg}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>
      </section>

      {/* MÜŞTERİ YORUMLARI */}
      <section id="testimonials" className="scroll-mt-[var(--nav-offset)] mx-auto max-w-7xl px-4 py-16">
        <SectionTitle k="Müşteri Yorumları" sub="Gerçek iş ortaklarından kısa notlar." />

        {/* Viewport */}
        <div className="relative overflow-hidden group fade-mask">
          {/* Kenar overlay'leri */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 md:w-24 bg-gradient-to-r from-zinc-950 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 md:w-24 bg-gradient-to-l from-zinc-950 to-transparent" />

          {/* Track */}
          <div className="tmarquee-viewport">
            <div className="tmarquee-track flex items-stretch w-max gap-2 md:gap-5">
              {[...testimonials, ...testimonials].map((t, i) => (
                <figure
                  key={i}
                  className="min-w-[78vw] sm:min-w-[500px] md:min-w-[600px] lg:min-w-[680px]
                   shrink-0 rounded-2xl border border-zinc-800/60 bg-zinc-900/40
                   p-5 md:p-6 shadow-sm text-[15px] md:text-[15.5px]"
                >
                  <div className="flex items-center gap-2">
                    <Stars value={t.rating ?? 5} />
                    <span className="ml-auto text-zinc-500">”</span>
                  </div>

                  <blockquote className="mt-3 leading-snug text-zinc-200">“{t.q}”</blockquote>
                  <figcaption className="mt-2 text-sm text-zinc-400">— {t.a}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>

        {/* Stil */}
        <style>{`
          :root { --fadeW: 8%; }
          @keyframes tmarq { 0% { transform: translate3d(0,0,0); } 100% { transform: translate3d(-50%,0,0); } }
          .tmarquee-track { animation: tmarq 45s linear infinite; }
          .group:hover .tmarquee-track { animation-play-state: paused; }
          .fade-mask{
            -webkit-mask-image: linear-gradient(to right, transparent 0, black var(--fadeW), black calc(100% - var(--fadeW)), transparent 100%);
                    mask-image: linear-gradient(to right, transparent 0, black var(--fadeW), black calc(100% - var(--fadeW)), transparent 100%);
          }
        `}</style>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="relative border-t border-zinc-900 pb-24 md:pb-0">
        {/* Subtle radial glow */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[60%] rounded-full bg-emerald-400/5 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10">
          {/* Üst satır: mini logo + sosyal ikonlar */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold tracking-wide text-zinc-200">
                VidzByAli
              </span>
              <span className="text-xs text-zinc-500">• Video | Editing | Fotoğraf | Web | Sosyal Medya  </span>
            </div>

            {/* Sosyal medya ikonları */}
            <div className="flex items-center gap-3 md:gap-4">
              <a
                href="https://instagram.com/vidzbyali"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="text-zinc-400 hover:text-zinc-100 transition"
                title="Instagram"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5A5.5 5.5 0 1 1 6.5 13 5.5 5.5 0 0 1 12 7.5zm0 2A3.5 3.5 0 1 0 15.5 13 3.5 3.5 0 0 0 12 9.5zM18 6.75a1 1 0 1 1-1 1 1 1 0 0 1 1-1z" />
                </svg>
              </a>
              <a
                href="https://youtube.com/vidzbyalicom"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="text-zinc-400 hover:text-zinc-100 transition"
                title="YouTube"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M23.5 6.2a3.1 3.1 0 0 0-2.2-2.2C19.3 3.5 12 3.5 12 3.5s-7.3 0-9.3.5A3.1 3.1 0 0 0 .5 6.2 32.2 32.2 0  0 0 0 12a32.2 32.2 0 0 0 .5 5.8 3.1 3.1 0 0 0 2.2 2.2c2 .5 9.3.5 9.3.5s7.3 0 9.3-.5a3.1 3.1 0 0 0 2.2-2.2A32.2 32.2 0 0 0 24 12a32.2 32.2 0 0 0-.5-5.8zM9.75 15.02V8.98L15.5 12z" />
                </svg>
              </a>
             

              {/* WhatsApp hızlı iletişim */}
              <a
                href={`https://wa.me/${CONTACT.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ile iletişim"
                className="inline-flex items-center gap-2 text-xs font-medium rounded-lg px-3 py-1.5
                           bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 transition"
                title="WhatsApp'tan mesaj gönder"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  <path d="M20 3.9A10 10 0 0 0 3.3 18.7L2 22l3.4-1.2A10 10 0 1 0 20 3.9zM12 20a8 8 0 0 1-4.1-1.1l-.3-.2-3.73.97.99-3.64-.24-.37A9.8 9.8 0 1 1 12 20zm5.39-7.34c-.29-.15-1.71-.84-1.98-.93-.26-.1-.45-.15-.63.15-.18.29-.73.93-.9 1.12-.17.19-.33.21-.62.07-.29-.15-1.22-.45-2.33-1.44-.86-.75-1.44-1.68-1.61-1.97-.17-.29-.02-.45.13-.6.13-.13.29-.33.43-.5.15-.17.19-.29.29-.48.1-.19.05-.36-.03-.51-.08-.15-.63-1.52-.86-2.08-.22-.53-.45-.46-.63-.47h-.54c-.19 0 -.5.07 -.76.36 -.26.29 -1 1 -1 2.43 0 1.43 1.03 2.81 1.17 3 .15 .19 2.02 3.08 4.89 4.33 .68 .29 1.21 .46 1.62 .58 .68 .22 1.29 .19 1.78 .12 .54 -.08 1.71 -.7 1.95 -1.39 .24 -.68 .24 -1.26 .17 -1.39 -.07 -.13 -.27 -.21 -.56 -.36z"/>
                </svg>
                WhatsApp
              </a>
            </div>
          </div>

          {/* Site haritası */}
          <nav aria-label="Site haritası" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <a href="#services" onClick={(e) => { e.preventDefault(); smoothScrollTo("#services"); }} className="text-zinc-400 hover:text-zinc-200">Hizmetler</a>
            <a href="#portfolio" onClick={(e) => { e.preventDefault(); smoothScrollTo("#portfolio"); }} className="text-zinc-400 hover:text-zinc-200">Portföy</a>
            <a href="#brands" onClick={(e) => { e.preventDefault(); smoothScrollTo("#brands"); }} className="text-zinc-400 hover:text-zinc-200">Markalar</a>
            <a href="#testimonials" onClick={(e) => { e.preventDefault(); smoothScrollTo("#testimonials"); }} className="text-zinc-400 hover:text-zinc-200">Müşteri Yorumları</a>
            <a href="#about" onClick={(e) => { e.preventDefault(); smoothScrollTo("#about"); }} className="text-zinc-400 hover:text-zinc-200">Hakkımda</a>
            <a href="#contact" onClick={(e) => { e.preventDefault(); smoothScrollTo("#contact"); }} className="text-zinc-400 hover:text-zinc-200">İletişim</a>

            <Link to="/blog" className="text-zinc-500 hover:text-zinc-200 border border-white/10 px-2.5 py-1 rounded-lg" title="Blog yazıları — meraklısı için :)">
              Blog
            </Link>
          </nav>

          {/* Orta satır: konum & iletişim & yasal */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="space-y-1">
              <div className="text-zinc-300 font-medium">
                Ofis: Akçaburgaz Mah. Alkop San Sit. A11 Blok No:20, 34522, Esenyurt • İstanbul
              </div>
            </div>

            <div className="space-y-1">
              <a href="mailto:ulucalikarasu@gmail.com" className="text-zinc-400 hover:text-zinc-200">ulucalikarasu@gmail.com</a><br />
              <a href="tel:+905317944069" className="text-zinc-400 hover:text-zinc-200">+90 531 739 40 69</a>
            </div>

            {/* Yasal / politikalar – ayrı sayfa */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link to="/policy/gizlilik" className="text-zinc-500 hover:text-zinc-200" title="Gizlilik Politikası">Gizlilik Politikası</Link>
              <Link to="/policy/kvkk" className="text-zinc-500 hover:text-zinc-200" title="KVKK Aydınlatma">KVKK Aydınlatma</Link>
              <Link to="/policy/cerez" className="text-zinc-500 hover:text-zinc-200" title="Çerez Politikası">Çerez Politikası</Link>
            </div>
          </div>

          {/* Alt satır */}
          <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-zinc-500">© {new Date().getFullYear()} VidzByAli • Tüm hakları saklıdır.</p>

            {/* Yukarı dön */}
            <button
              type="button"
              onClick={() => smoothScrollTo("#top")}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold
                         text-zinc-900 bg-zinc-100 hover:bg-white"
              aria-label="Sayfanın en üstüne dön"
              title="Yukarı dön"
            >
              <span aria-hidden>↑</span> Yukarı Dön
            </button>
          </div>
        </div>
      </footer>

      {/* Sticky Alt CTA */}
      <div className="fixed z-[40] bottom-3 right-6 md:right-7 md:bottom-4 pointer-events-none">
        <a
          href={`https://wa.me/${CONTACT.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto inline-flex items-center justify-center gap-2 rounded-xl bg-green-500/90 hover:bg-green-500 px-4 py-3 text-white shadow-lg"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" className="fill-white">
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0a11.94 11.94 0 0 0-10.4 17.9L0 24l6.28-1.64A11.94 11.94 0 0 0 12.06 24h.01a11.94 11.94 0 0 0 8.45-20.52zM12.07 21.8h-.01a9.77 9.77 0 0 1-4.98-1.36l-.36-.21-3.73.97.99-3.64-.24-.37A9.8 9.8 0 1 1 12.07 21.8zm5.39-7.34c-.29-.15-1.71-.84-1.98-.93-.26-.1-.45-.15-.63.15-.18.29-.73.93-.9 1.12-.17.19-.33.21-.62.07-.29-.15-1.22-.45-2.33-1.44-.86-.75-1.44-1.68-1.61-1.97-.17-.29-.02-.45.13-.6.13-.13.29-.33.43-.5.15-.17.19-.29.29-.48.1-.19.05-.36-.03-.51-.08-.15-.63-1.52-.86-2.08-.22-.53-.45-.46-.63-.47h-.54c-.19 0 -.5.07 -.76.36 -.26.29 -1 1 -1 2.43 0 1.43 1.03 2.81 1.17 3 .15 .19 2.02 3.08 4.89 4.33 .68 .29 1.21 .46 1.62 .58 .68 .22 1.29 .19 1.78 .12 .54 -.08 1.71 -.7 1.95 -1.39 .24 -.68 .24 -1.26 .17 -1.39 -.07 -.13 -.27 -.21 -.56 -.36z"/>
          </svg>
          WhatsApp
        </a>
      </div>

      {/* Yukarı Çık */}
      {showUp && (
        <button
          onClick={() => smoothScrollTo("#top", 650)}
          className="fixed z-[61] bottom-20 right-4 h-12 w-12 rounded-full bg-zinc-900/90 border border-zinc-700 text-white shadow-lg hover:bg-zinc-900"
          aria-label="Yukarı çık"
          title="Yukarı çık"
        >
          ↑
        </button>
      )}

      {/* küçük keyframes + konfeti CSS */}
      <style>{`
        @keyframes pop { 0% { transform: scale(.95); opacity: 0 } 100% { transform: scale(1); opacity:1 } }
        .no-scrollbar::-webkit-scrollbar{ display:none }
        .no-scrollbar{ -ms-overflow-style:none; scrollbar-width:none }

        /* Konfeti */
        .confetti-piece{
          position: absolute;
          top: -10vh;
          border-radius: 2px;
          animation-name: confetti-fall;
          animation-timing-function: ease-out;
          animation-fill-mode: forwards;
          will-change: transform, opacity;
        }
        @keyframes confetti-fall{
          0%   { transform: translate3d(0,-10vh,0) rotate(0deg);   opacity: 0; }
          10%  { opacity: 1; }
          100% { transform: translate3d(var(--drift, 0px), 110vh, 0) rotate(720deg); opacity: 0; }
        }
      `}</style>

      {/* 🔔 Politikalar Modali mount */}
      <PolicyModal type={policyType} onClose={() => setPolicyType(null)} />
    </main>
  );
}

/* =====================
   Services Carousel Component
   ===================== */
function ServicesCarousel() {
  const AUTO_MS = 3500;
  const TRANS_MS = 650;

  const [idx, setIdx] = useState(0);
  const n = services.length;

  useEffect(() => {
    const timer = setInterval(() => setIdx((i) => (i + 1) % n), AUTO_MS);
    return () => clearInterval(timer);
  }, [n]);

  const prev = () => setIdx((i) => (i - 1 + n) % n);
  const next = () => setIdx((i) => (i + 1) % n);

  return (
    <div className="relative mx-auto max-w-5xl h-[320px] sm:h-[340px] overflow-hidden">
      {services.map((s, i) => {
        let rel = (i - idx + n) % n;
        if (rel > n / 2) rel -= n;

        let x = 0, scale = 1, opacity = 1, z = 30, blur = 0;
        if (rel === 0) { x = 0; scale = 1; opacity = 1; z = 50; blur = 0; }
        else if (rel === -1) { x = -240; scale = 0.9; opacity = 0.50; z = 10; blur = 1; }
        else if (rel === 1)  { x =  240; scale = 0.9; opacity = 0.50; z = 10; blur = 1; }
        else { opacity = 0; }

        const style = {
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) translateX(${x}px) scale(${scale})`,
          zIndex: z,
          opacity,
          filter: blur ? `blur(${blur}px)` : "none",
          transition: `transform ${TRANS_MS}ms ease, opacity ${TRANS_MS}ms ease, filter ${TRANS_MS}ms ease`,
        };

        return (
          <div key={s.name} style={style}
            className="absolute w-[280px] sm:w-[300px] rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900/60 to-zinc-900/30 p-6 shadow-sm hover:shadow-xl">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-800/70 ring-1 ring-zinc-700/70 text-xl">
              <span aria-hidden>{s.icon}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-50">{s.name}</h3>
            <p className="mt-2 text-zinc-400 text-sm leading-relaxed">{s.desc}</p>
          </div>
        );
      })}

      {/* Oklar */}
      <button
        type="button"
        onClick={prev}
        aria-label="Önceki hizmet"
        className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-zinc-900/70 border border-zinc-700 text-white"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Sonraki hizmet"
        className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full bg-zinc-900/70 border border-zinc-700 text-white"
      >
        ›
      </button>

      {/* Noktalar */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
        {services.map((_, i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === idx ? "bg-zinc-200" : "bg-zinc-700"}`} />
        ))}
      </div>
    </div>
  );
}

/* =====================
   Konfeti Bileşeni
   ===================== */
function ConfettiBurst({ pieces = 22, duration = 2200 }) {
  const [items, setItems] = React.useState([]);

  React.useEffect(() => {
    const arr = Array.from({ length: pieces }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 6 + Math.random() * 8,
      delay: Math.random() * 0.25,
      dur: duration + Math.random() * 600,
      drift: (Math.random() - 0.5) * 120,
      color: `hsl(${Math.floor(Math.random() * 360)},80%,60%)`,
      rotate: Math.floor(Math.random() * 360),
    }));
    setItems(arr);

    const t = setTimeout(() => setItems([]), duration + 800);
    return () => clearTimeout(t);
  }, [pieces, duration]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-visible">
      {items.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}ms`,
            transform: `rotate(${p.rotate}deg)`,
            ["--drift"]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/* =====================
   Customer Logos Marquee
   ===================== */
function CustomerMarquee() {
  const logos = [
    { src: "/logos/marka1.png", alt: "Marka 1" },
    { src: "/logos/marka 2.png", alt: "Marka 2" },
    { src: "/logos/marka3.png", alt: "Marka 3" },
    { src: "/logos/marka4.png", alt: "Marka 4" },
    { src: "/logos/marka5.png", alt: "Marka 5" },
    { src: "/logos/marka6.png", alt: "Marka 6" },
  ];

  const hasEnough = logos.length >= 4;
  const row = hasEnough ? logos.concat(logos) : logos;

  return (
    <section id="brands" className="scroll-mt-[var(--nav-offset)] border-t border-zinc-900">
      <div className="mx-auto max-w-7xl px-4 py-16">
        <SectionTitle k="Çalıştığım Markalar" />
        <div className={`relative overflow-hidden ${hasEnough ? "group" : ""}`}>
          {hasEnough && (
            <>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-zinc-950 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-zinc-950 to-transparent" />
            </>
          )}

          {hasEnough ? (
            <div className="overflow-hidden">
              <div className="marquee-track flex items-center w-max animate-[marq_30s_linear_infinite]">
                {row.map((l, i) => (
                  <div
                    key={i}
                    className="mx-8 inline-flex items-center justify-center h-44 sm:h-52 md:h-60 px-10 rounded-2xl border border-zinc-800 bg-zinc-900/40"
                  >
                    <img
                      src={l.src}
                      alt={l.alt}
                      className="h-28 sm:h-36 md:h-44 lg:h-48 w-auto max-w-[340px] object-contain opacity-90 hover:opacity-100 grayscale hover:grayscale-0 transition"
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.parentElement.style.display = "none";
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-8">
              {row.map((l, i) => (
                <div
                  key={`solo-${i}`}
                  className="inline-flex items-center justify-center h-44 sm:h-52 md:h-60 px-10 rounded-2xl border border-zinc-800 bg-zinc-900/40"
                >
                  <img
                    src={l.src}
                    alt={l.alt}
                    className="h-28 sm:h-36 md:h-44 lg:h-48 w-auto max-w-[340px] object-contain opacity-90 hover:opacity-100 grayscale hover:grayscale-0 transition"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          )}

          <style>{`
            @keyframes marq {
              0% { transform: translate3d(0,0,0); }
              100% { transform: translate3d(-50%,0,0); }
            }
            .group:hover .marquee-track { animation-play-state: paused; }
          `}</style>
        </div>
      </div>
    </section>
  );
}


