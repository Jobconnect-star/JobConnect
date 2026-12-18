# JobConnect

Prototype aplikasi portal kerja yang dibuat dari kebutuhan pada `LAPORAN AKHIR.docx`.

## Menjalankan

Perlu Node.js 18 atau lebih baru. Tidak ada paket tambahan yang perlu dipasang.

1. Buka PowerShell pada folder `JobConnect-app`.
2. Jalankan `npm start`.
3. Buka `http://127.0.0.1:4178`.

Data demo dibuat otomatis di `data/store.json`. CV demo yang diunggah tersimpan di `data/uploads/`.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Pencari kerja | `alya@jobconnect.test` | `kerja123` |
| Perusahaan | `hr@ruangkarya.test` | `kerja123` |
| Admin | `admin@jobconnect.test` | `admin123` |

Tersedia tombol untuk masuk dengan akun demo pada halaman Masuk.

## Fitur yang tersedia

- **Pencari kerja:** cari dan filter lowongan, lihat detail, simpan favorit, kirim lamaran dengan CV PDF/DOC/DOCX, perbarui profil, dan pantau status lamaran.
- **Perusahaan:** kelola profil, tambah dan ubah lowongan, tutup lowongan, lihat lamaran serta unduh CV, dan ubah status seleksi.
- **Admin:** tinjau dan setujui/tolak lowongan, lihat pengguna, hapus akun beserta data terkait, serta kelola kategori.
- API lokal menggunakan prefix `/api/`; rincian endpoint ada di bawah.

## Endpoint API

| Method | Endpoint | Kegunaan |
|---|---|---|
| POST | `/api/auth/login` | Masuk |
| POST | `/api/auth/register` | Daftar pencari kerja/perusahaan |
| POST | `/api/auth/logout` | Keluar |
| GET | `/api/me` | Akun aktif dan profil |
| PUT, PATCH | `/api/profile` | Perbarui profil |
| GET | `/api/jobs` | Daftar dan filter lowongan |
| GET | `/api/jobs/:id` | Detail lowongan tayang |
| POST | `/api/jobs` | Perusahaan membuat lowongan |
| PATCH | `/api/jobs/:id` | Perusahaan mengubah/menutup; admin memoderasi |
| GET, POST | `/api/applications` | Daftar/kirim lamaran |
| PATCH | `/api/applications/:id` | Ubah status lamaran |
| GET | `/api/favorites` | Daftar lowongan tersimpan |
| POST, DELETE | `/api/favorites/:jobId` | Simpan/hapus favorit |
| GET | `/api/dashboard` | Ringkasan sesuai peran |
| GET | `/api/admin/users` | Daftar pengguna (admin) |
| DELETE | `/api/admin/users/:id` | Hapus pengguna (admin) |
| GET, POST | `/api/admin/categories` | Lihat/tambah kategori (admin) |
| DELETE | `/api/admin/categories/:index` | Hapus kategori (admin) |
| GET | `/api/resumes/:filename` | Unduh CV sesuai hak akses |

Pemetaan lengkap setiap menu dan route dashboard ke endpoint tersedia di [`docs/pemetaan-route-api.md`](docs/pemetaan-route-api.md). Daftar foto yang perlu diambil sebagai bukti pengembangan ada di [`docs/foto-pengembangan/README.md`](docs/foto-pengembangan/README.md).

## Batas prototipe

Laporan menjelaskan rancangan PHP API, MySQL, dan WebSocket, tetapi tidak menyertakan source code backend, kredensial basis data, atau daftar endpoint yang sudah ada. Agar aplikasi bisa langsung dicoba, prototipe ini memakai API Node.js tanpa dependensi dan penyimpanan JSON lokal. Autentikasi, data demo, dan penyimpanan berkas belum ditujukan untuk produksi; gunakan backend PHP/MySQL, hash kata sandi, penyimpanan sesi yang aman, validasi unggahan, HTTPS, dan pencadangan sebelum dipakai dengan data nyata. Pembaruan status saat ini dikirim sebagai respons API dan notifikasi antarmuka, belum melalui WebSocket.
