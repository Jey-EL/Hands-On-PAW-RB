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


# Bagian 3 No. 1: Model MatkulIn dan MatkulOut
class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=4, max_length=15, examples=["IF25-21008"])
    nama: str = Field(..., min_length=3, examples=["Jaringan Komputer"])
    sks: int = Field(..., ge=1, le=6, examples=[3])


class MatkulOut(BaseModel):
    kode: str
    nama: str
    sks: int


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


# TODO 1: GET /matkul dengan query sks (opsional) dan batas (bawaan 5 + A = 10)
@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(sks: int | None = None, batas: int = 10):
    hasil = DATA if sks is None else [m for m in DATA if m["sks"] == sks]
    return hasil[:batas]


# TODO 2: GET /matkul/{kode}, 404 bila tidak ada
@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str):
    for m in DATA:
        if m["kode"] == kode:
            return m
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")


# Tambahan Bagian 2 No. 4: GET /halo/{nama}
@app.get("/halo/{nama}")
def sapa_nama(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}


# TODO 3 & Bagian 3 No. 2: POST /matkul (201 Created, 409 Conflict bila kode sudah ada)
@app.post("/matkul", status_code=201, response_model=MatkulOut)
def tambah_matkul(matkul: MatkulIn):
    if any(m["kode"] == matkul.kode for m in DATA):
        raise HTTPException(status_code=409, detail=f"Kode {matkul.kode} sudah terdaftar")
    data_baru = matkul.model_dump()
    DATA.append(data_baru)
    return data_baru


# TODO 4 & Bagian 3 No. 4: PUT /matkul/{kode} (404 bila kode tidak ada)
@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, matkul: MatkulIn):
    for i, m in enumerate(DATA):
        if m["kode"] == kode:
            data_terbarui = matkul.model_dump()
            DATA[i] = data_terbarui
            return data_terbarui
    raise HTTPException(status_code=404, detail=f"Mata kuliah {kode} tidak ditemukan")
