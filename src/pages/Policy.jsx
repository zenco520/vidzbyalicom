// src/pages/Policy.jsx
import React from "react";
import { Link, useParams } from "react-router-dom";

const CONTENT = {
  gizlilik: {
    title: "Gizlilik Politikası",
    body: (
      <>
        <p className="mt-2 text-zinc-300">
          VidzByAli olarak kişisel verilerinizi yalnızca iletişim kurmak, teklif
          hazırlamak, sözleşme ve hizmet süreçlerini yürütmek ile site
          deneyimini geliştirmek amaçlarıyla işleriz.
        </p>
        <p className="mt-3 text-zinc-400">
          Verileriniz üçüncü kişilerle izniniz olmaksızın paylaşılmaz; hukuki
          yükümlülükler veya açık rızanız kapsamı dışında aktarım yapılmaz.
        </p>
      </>
    ),
  },
  kvkk: {
    title: "KVKK Aydınlatma Metni",
    body: (
      <>
        <p className="mt-2 text-zinc-300">
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca
          kişisel verileriniz, VidzByAli tarafından işlenmektedir.
        </p>
        <ul className="mt-3 text-zinc-400 list-disc pl-5 space-y-1">
          <li>Kimlik ve iletişim bilgileri</li>
          <li>Proje/talep bilgileri</li>
          <li>İşlem güvenliği verileri</li>
        </ul>
      </>
    ),
  },
  cerez: {
    title: "Çerez (Cookie) Politikası",
    body: (
      <>
        <p className="mt-2 text-zinc-300">
          Bu sitede kullanıcı deneyimini geliştirmek ve performansı ölçmek için
          çerezler kullanılabilir.
        </p>
        <p className="mt-3 text-zinc-400">
          Çerezleri tarayıcı ayarlarınızdan yönetebilir veya silebilirsiniz;
          bazı işlevler devre dışı kalabilir.
        </p>
      </>
    ),
  },
};

export default function Policy() {
  const { kind } = useParams();
  const c = CONTENT[kind] || CONTENT.gizlilik;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-200">
      {/* Üst bar */}
      <header className="p-4 border-b border-zinc-800 flex justify-between items-center">
        <Link
          to="/"
          className="text-sm bg-zinc-100 text-zinc-900 px-3 py-1 rounded hover:bg-white"
        >
          ← Ana sayfaya dön
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link to="/policy/gizlilik" className="hover:text-white">Gizlilik</Link>
          <Link to="/policy/kvkk" className="hover:text-white">KVKK</Link>
          <Link to="/policy/cerez" className="hover:text-white">Çerez</Link>
        </nav>
      </header>

      {/* İçerik */}
      <section className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-semibold text-white">{c.title}</h1>
        <div className="mt-4 text-zinc-300 leading-relaxed">{c.body}</div>

        {/* Alt butonlar */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="bg-zinc-100 text-zinc-900 px-4 py-2 rounded-lg hover:bg-white"
          >
            Ana sayfaya dön
          </Link>
          <Link
            to="/policy/gizlilik"
            className="px-4 py-2 rounded-lg border border-zinc-700 hover:border-zinc-500"
          >
            Gizlilik
          </Link>
          <Link
            to="/policy/kvkk"
            className="px-4 py-2 rounded-lg border border-zinc-700 hover:border-zinc-500"
          >
            KVKK
          </Link>
          <Link
            to="/policy/cerez"
            className="px-4 py-2 rounded-lg border border-zinc-700 hover:border-zinc-500"
          >
            Çerez
          </Link>
        </div>
      </section>
    </main>
  );
}
