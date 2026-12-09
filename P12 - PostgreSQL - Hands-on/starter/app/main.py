from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=4, max_length=12, examples=["IF25-21008"])
    nama: str = Field(..., min_length=3, examples=["Rekayasa Perangkat Lunak"])
    sks: int = Field(..., ge=1, le=6, examples=[3])
    deskripsi: str | None = Field(default=None, examples=["Mata kuliah wajib semester 5"])


class MatkulOut(BaseModel):
    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None

    model_config = {"from_attributes": True}


@app.get("/")
def beranda():
    return {"pesan": "API KRS dengan PostgreSQL berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = 10,
    db: Session = Depends(get_db),
):
    stmt = select(Matkul)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    stmt = stmt.order_by(Matkul.id).limit(batas)
    return db.scalars(stmt).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    mk = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not mk:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
    return mk


@app.post("/matkul", status_code=201, response_model=MatkulOut)
def tambah_matkul(data: MatkulIn, db: Session = Depends(get_db)):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == data.kode))
    if sudah_ada:
        raise HTTPException(status_code=409, detail=f"Kode {data.kode} sudah terdaftar")

    mk_baru = Matkul(**data.model_dump())
    db.add(mk_baru)
    db.commit()
    db.refresh(mk_baru)
    return mk_baru


# Pengayaan: PUT /matkul/{kode} dengan 404 bila kode tidak ditemukan
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, data: MatkulIn, db: Session = Depends(get_db)):
    mk = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not mk:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")

    mk.kode = data.kode
    mk.nama = data.nama
    mk.sks = data.sks
    mk.deskripsi = data.deskripsi
    db.commit()
    db.refresh(mk)
    return mk


# Pengayaan: DELETE /matkul/{kode} dengan 404 bila kode tidak ditemukan
@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    mk = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not mk:
        raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")

    db.delete(mk)
    db.commit()
    return None
