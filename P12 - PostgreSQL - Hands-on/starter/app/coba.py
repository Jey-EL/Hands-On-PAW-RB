@'
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    daftar_sks_3 = db.scalars(stmt).all()
    print("=== Mata Kuliah ber-SKS 3 (Urut Nama) ===")
    for mk in daftar_sks_3:
        print(f"- {mk.kode} | {mk.nama} ({mk.sks} SKS)")

    kode_baru = "IF25-22099"
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
    if not sudah_ada:
        mk_baru = Matkul(kode=kode_baru, nama="Pemrograman Web Lanjut", sks=3)
        db.add(mk_baru)
        db.commit()
        print(f"\nBerhasil menambahkan: {kode_baru} - Pemrograman Web Lanjut")
    else:
        print(f"\nData {kode_baru} sudah ada di database (persisten): {sudah_ada.nama}")
'@ | Set-Content -Path coba.py -Encoding UTF8

python coba.py
python coba.py
