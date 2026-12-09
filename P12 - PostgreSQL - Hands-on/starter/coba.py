from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    for mk in db.scalars(stmt).all():
        print(f'- {mk.kode} | {mk.nama} ({mk.sks} SKS)')

    kode_baru = 'IF25-22099'
    ada = db.scalar(select(Matkul).where(Matkul.kode == kode_baru))
    if not ada:
        db.add(Matkul(kode=kode_baru, nama='Pemrograman Web Lanjut', sks=3))
        db.commit()
        print('Berhasil ditambah:', kode_baru)
    else:
        print('Sudah ada di DB:', kode_baru)
