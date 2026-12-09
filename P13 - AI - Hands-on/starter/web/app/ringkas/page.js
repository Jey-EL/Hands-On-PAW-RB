"use client";

import { useRef, useState } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const [adaHasil, setAdaHasil] = useState(false);
  const abortRef = useRef(null);

  const handleRingkas = async (e) => {
    e.preventDefault();
    setGalat("");
    setAdaHasil(false);

    if (teks.trim().length < 50) {
      setGalat("Teks pengumuman minimal 50 karakter.");
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setMemuat(true);

    try {
      const res = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (res.status === 502) {
        throw new Error(
          "Layanan AI sedang bermasalah atau gagal menyusun ringkasan (502). Silakan coba lagi."
        );
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail?.[0]?.msg || `Gagal memproses (${res.status})`);
      }

      const data = await res.json();
      setKategori(data.kategori);
      setHasilEdit(data.poin.map((p, idx) => `${idx + 1}. ${p}`).join("\n"));
      setAdaHasil(true);
    } catch (err) {
      if (err.name === "AbortError") {
        setGalat("Permintaan ringkasan dibatalkan oleh pengguna.");
      } else {
        setGalat(err.message);
      }
    } finally {
      setMemuat(false);
      abortRef.current = null;
    }
  };

  const handleBatalkan = () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  };

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks" style={{ display: "block", marginBottom: 8 }}>
          Teks Pengumuman (50 – 4500 karakter):
        </label>
        <textarea
          id="teks"
          rows={7}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel teks pengumuman resmi di sini..."
          style={{ width: "100%", padding: 10, marginBottom: 12 }}
        />

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="submit" disabled={memuat} style={{ padding: "8px 16px" }}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>

          {memuat && (
            <button type="button" onClick={handleBatalkan} style={{ padding: "8px 16px" }}>
              Batalkan
            </button>
          )}
        </div>

        {memuat && (
          <p style={{ marginTop: 10, color: "#555" }}>
            Sedang memproses ringkasan dengan AI... (perkiraan waktu: 3–10 detik)
          </p>
        )}
      </form>

      {galat && (
        <div role="alert" style={{ marginTop: 16, padding: 12, background: "#fee2e2", color: "#991b1b" }}>
          {galat}
        </div>
      )}

      {adaHasil && (
        <section style={{ marginTop: 20, padding: 16, border: "1px solid #ccc", borderRadius: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontWeight: "bold", background: "#dbeafe", color: "#1e40af", padding: "2px 8px", borderRadius: 4 }}>
              Dibuat AI
            </span>
            <span>Kategori: <strong>{kategori}</strong></span>
          </div>

          <label htmlFor="hasil-edit" style={{ display: "block", marginBottom: 6 }}>
            Hasil Ringkasan (dapat Anda sunting langsung sebelum digunakan):
          </label>
          <textarea
            id="hasil-edit"
            rows={5}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
            style={{ width: "100%", padding: 10 }}
          />
        </section>
      )}
    </main>
  );
}
