-- =========================================================
-- Bagian 1 No. 2 (dan Hands-on Soal 1.1):
-- Tambahkan diri sendiri ke tabel mahasiswa (id otomatis = 4)
-- dan ambil 3 + (A mod 3) = 5 mata kuliah untuk semester 3
-- =========================================================
INSERT INTO
    mahasiswa (nim, nama)
VALUES ('124140190', 'Jundi Lamtara');

INSERT INTO
    krs (
        mahasiswa_id,
        matkul_id,
        semester
    )
VALUES (4, 1, 3),
    (4, 2, 3),
    (4, 3, 3),
    (4, 4, 3),
    (4, 5, 3);

-- =========================================================
-- Bagian 1 No. 3 (dan Hands-on Soal 2.1):
-- Query KRS lengkap semester 3 dengan JOIN tiga tabel
-- =========================================================
SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    mk.kode,
    mk.nama AS nama_matkul,
    mk.sks
FROM
    krs k
    JOIN mahasiswa m ON m.id = k.mahasiswa_id
    JOIN matkul mk ON mk.id = k.matkul_id
WHERE
    k.semester = 3
ORDER BY m.nim, mk.kode;

-- =========================================================
-- Bagian 1 No. 4:
-- Total SKS per mahasiswa yang di atas 6 (GROUP BY & HAVING)
-- =========================================================
SELECT m.nim, m.nama, SUM(mk.sks) AS total_sks
FROM
    krs k
    JOIN mahasiswa m ON m.id = k.mahasiswa_id
    JOIN matkul mk ON mk.id = k.matkul_id
WHERE
    k.semester = 3
GROUP BY
    m.id,
    m.nim,
    m.nama
HAVING
    SUM(mk.sks) > 6
ORDER BY total_sks DESC;