"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const BATAS_SKS = 29; // 20 + B (NIM 124140190 -> B = 9)
const JUMLAH_TAMPIL = 5; // 3 + (A mod 3) (A = 5 -> 3 + 2 = 5)

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [diambil, setDiambil] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const [pesanBatas, setPesanBatas] = useState(false);

  // TODO 3: ambil data dari /matkul.json dengan keadaan memuat dan gagal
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

  // TODO 2: hitung total SKS & tangani tombol Ambil mata kuliah (batas 29 SKS)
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
      <p>
        Total SKS: <strong>{totalSks}</strong> / {BATAS_SKS} SKS
      </p>

      {(pesanBatas || totalSks >= BATAS_SKS) && (
        <p role="alert">Batas SKS tercapai</p>
      )}

      {/* TODO 1.2: tampilkan 5 KartuMatkul dengan map dan key */}
      {matkul.slice(0, JUMLAH_TAMPIL).map((m) => {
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
