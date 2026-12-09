// TODO 1.1: komponen KartuMatkul({ kode, nama, sks }) berupa <article> bergaya kartu.module.css
import gaya from "./kartu.module.css";

export default function KartuMatkul({
  kode,
  nama,
  sks,
  onAmbil,
  sudahDiambil = false,
  batasTercapai = false,
}) {
  return (
    <article className={gaya.kartu}>
      <h3>{nama}</h3>
      <p>
        {kode} — {sks} SKS
      </p>
      <button
        type="button"
        onClick={onAmbil}
        disabled={sudahDiambil || batasTercapai}
      >
        {sudahDiambil ? "Sudah diambil" : "Ambil mata kuliah"}
      </button>
    </article>
  );
}
