"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const BATAS_SKS = 29; // 20 + B (NIM 124140190 -> B = 9)

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [diambil, setDiambil] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const [pesanBatas, setPesanBatas] = useState(false);

  // State untuk form tambah mata kuliah & pesan error 422 per kolom
  const [kodeInput, setKodeInput] = useState("");
  const [namaInput, setNamaInput] = useState("");
  const [sksInput, setSksInput] = useState(3);
  const [galatField, setGalatField] = useState({});
  const [galatForm, setGalatForm] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => setMatkul(data))
      .catch((err) => setGalat(err.message))
      .finally(() => setMemuat(false));
  }, []);

  const totalSks = diambil.reduce((jumlah, m) => jumlah + m.sks, 0);

  function handleAmbil(m) {
    if (totalSks + m.sks > BATAS_SKS) {
      setPesanBatas(true);
      return;
    }
    if (!diambil.some((item) => item.kode === m.kode)) {
      setPesanBatas(false);
      setDiambil([...diambil, m]);
    }
  }

  async function handleTambahMatkul(e) {
    e.preventDefault();
    setGalatField({});
    setGalatForm(null);

    try {
      const res = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: kodeInput,
          nama: namaInput,
          sks: Number(sksInput),
        }),
      });

      if (res.status === 422) {
        const errData = await res.json();
        const petaGalat = {};
        for (const item of errData.detail) {
          const namaKolom = item.loc[item.loc.length - 1];
          petaGalat[namaKolom] = item.msg;
        }
        setGalatField(petaGalat);
        return;
      }

      if (!res.ok) {
        const errData = await res.json();
        setGalatForm(errData.detail || `HTTP ${res.status}`);
        return;
      }

      const matkulBaru = await res.json();
      setMatkul((prev) => [...prev, matkulBaru]);
      setKodeInput("");
      setNamaInput("");
      setSksInput(3);
    } catch (err) {
      setGalatForm(err.message);
    }
  }

  if (memuat) {
    return (
      <main>
        <p>Memuat mata kuliah...</p>
      </main>
    );
  }

  if (galat) {
    return (
      <main>
        <p role="alert">Gagal memuat data mata kuliah ({galat}).</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      <form onSubmit={handleTambahMatkul} style={{ marginBottom: "1.5rem" }}>
        <h2>Tambah Mata Kuliah</h2>
        {galatForm && <p role="alert" style={{ color: "red" }}>{galatForm}</p>}

        <div style={{ marginBottom: "0.5rem" }}>
          <input
            type="text"
            placeholder="Kode (contoh: IF25-21008)"
            value={kodeInput}
            onChange={(e) => setKodeInput(e.target.value)}
          />
          {galatField.kode && (
            <p role="alert" style={{ color: "red", fontSize: "0.85rem", margin: "2px 0" }}>
              {galatField.kode}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "0.5rem" }}>
          <input
            type="text"
            placeholder="Nama mata kuliah"
            value={namaInput}
            onChange={(e) => setNamaInput(e.target.value)}
          />
          {galatField.nama && (
            <p role="alert" style={{ color: "red", fontSize: "0.85rem", margin: "2px 0" }}>
              {galatField.nama}
            </p>
          )}
        </div>

        <div style={{ marginBottom: "0.5rem" }}>
          <input
            type="number"
            placeholder="SKS (1-6)"
            value={sksInput}
            onChange={(e) => setSksInput(e.target.value)}
          />
          {galatField.sks && (
            <p role="alert" style={{ color: "red", fontSize: "0.85rem", margin: "2px 0" }}>
              {galatField.sks}
            </p>
          )}
        </div>

        <button type="submit">Simpan Mata Kuliah</button>
      </form>

      <p>
        Total SKS: <strong>{totalSks}</strong> / {BATAS_SKS} SKS
      </p>

      {(pesanBatas || totalSks >= BATAS_SKS) && (
        <p role="alert">Batas SKS tercapai</p>
      )}

      {matkul.map((m) => {
        const sudahDiambil = diambil.some((item) => item.kode === m.kode);
        const melebihiBatas = totalSks + m.sks > BATAS_SKS;

        return (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
            sudahDiambil={sudahDiambil}
            batasTercapai={melebihiBatas}
            onAmbil={() => handleAmbil(m)}
          />
        );
      })}
    </main>
  );
}
