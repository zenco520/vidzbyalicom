// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import BlogIndex from "./pages/BlogIndex.jsx";
import BlogDetail from "./pages/BlogDetail.jsx";
import Policy from "./pages/Policy.jsx";
import Portfolio from "./pages/Portfolio.jsx"; // ✅ eklendi
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogDetail />} />
        {/* ✅ Politika sayfaları */}
        <Route path="/policy/:kind" element={<Policy />} />
        {/* ✅ Portföy sayfası */}
        <Route path="/portfolio" element={<Portfolio />} />
        {/* ✅ Tanımsız yollar ana sayfaya düşsün */}
        <Route path="*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
