from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="API KRS")

# TODO tingkat 3: CORSMiddleware untuk http://localhost:3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA: list[dict] = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A = 10)
@app.get("/matkul")
def daftar_matkul(sks: int | None = None, batas: int = 10):
    hasil = DATA if sks is None else [m for m in DATA if m["sks"] == sks]
    return hasil[:batas]


# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}")
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")


# Tambahan Bagian 2 No. 4: GET /halo/{nama}
@app.get("/halo/{nama}")
def sapa_nama(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}
