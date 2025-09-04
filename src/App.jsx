// src/App.jsx
import { Routes, Route } from "react-router-dom";
import VidzByAli from "./vidzbyali";
import Policy from "./pages/Policy"; // ✅ eklendi
import Portfolio from "./pages/Portfolio.jsx";



export default function App() {
  return (
    <Routes>
      <Route path="/" element={<VidzByAli />} />
      <Route path="/blog" element={<VidzByAli />} />
      <Route path="/portfolio" element={<Portfolio />} />

      {/* ✅ YENİ: politika sayfaları */}
      <Route path="/policy/:kind" element={<Policy />} />
      <Route path="*" element={<VidzByAli />} />
    </Routes>
  );
}
