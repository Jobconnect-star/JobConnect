# Pemetaan Menu, Route, dan Endpoint API

Halaman yang menampilkan data dinamis mengambilnya dari API lokal berawalan `/api/`. Formulir mengirim perubahan ke endpoint API terkait. Route login/daftar menampilkan formulir; endpoint dipanggil saat formulir dikirim.

## Route umum

| Halaman/aksi | Route aplikasi | Endpoint API |
|---|---|---|
| Cari lowongan (termasuk filter kata kunci, kategori, lokasi, dan jenis kerja) | `#/jobs` | `GET /api/jobs`, `GET /api/categories`; akun pencari kerja juga `GET /api/favorites` |
| Detail lowongan | `#/jobs/:id` | `GET /api/jobs/:id` |
| Masuk | `#/login` | `POST /api/auth/login`; setelah berhasil, `GET /api/me` |
| Daftar akun | `#/register` | `POST /api/auth/register`; setelah berhasil, `GET /api/me` |
| Keluar | tombol Keluar | `POST /api/auth/logout` |

## Dashboard pencari kerja

| Menu/route | Endpoint API |
|---|---|
| Ringkasan — `#/dashboard` | `GET /api/dashboard`, `/api/jobs`, `/api/applications`, `/api/favorites` |
| Cari Lowongan — `#/jobs` | `GET /api/jobs`, `/api/categories`, `/api/favorites` |
| Detail lowongan — `#/jobs/:id` | `GET /api/jobs/:id`; aksi simpan: `GET /api/favorites`, lalu `POST` atau `DELETE /api/favorites/:jobId` |
| Lamaran Saya — `#/applications` | `GET /api/applications`; tombol CV memanggil `GET /api/resumes/:filename` |
| Lowongan Tersimpan — `#/favorites` | `GET /api/favorites`; aksi hapus favorit memakai `DELETE /api/favorites/:jobId` |
| Profil Saya — `#/profile` | Data akun/profil dimuat melalui `GET /api/me`; simpan perubahan dengan `PUT /api/profile` |
| Kirim lamaran | tombol pada detail lowongan | `POST /api/applications` (termasuk CV yang diunggah) |

## Dashboard perusahaan

| Menu/route | Endpoint API |
|---|---|
| Ringkasan — `#/dashboard` | `GET /api/dashboard`, `/api/jobs`, `/api/applications` |
| Lowongan Saya — `#/company/jobs` | `GET /api/jobs` |
| Buat lowongan — `#/company/jobs/new` | `GET /api/categories`; simpan dengan `POST /api/jobs` |
| Ubah lowongan — `#/company/jobs/:id/edit` | `GET /api/categories`, `GET /api/jobs`; simpan dengan `PATCH /api/jobs/:id` |
| Tutup lowongan | tombol pada menu Lowongan Saya | `PATCH /api/jobs/:id` |
| Daftar Pelamar — `#/applications` | `GET /api/applications`; perubahan status menggunakan `PATCH /api/applications/:id`; unduh CV memakai `GET /api/resumes/:filename` |
| Profil Perusahaan — `#/profile` | Data awal dari `GET /api/me`; simpan dengan `PUT /api/profile` |

## Dashboard admin

| Menu/route | Endpoint API |
|---|---|
| Ringkasan — `#/dashboard` | `GET /api/dashboard`, `/api/jobs` |
| Moderasi Lowongan — `#/admin/jobs` | `GET /api/jobs`; setujui/tolak dengan `PATCH /api/jobs/:id` |
| Kelola Pengguna — `#/admin/users` | `GET /api/admin/users`; hapus akun dengan `DELETE /api/admin/users/:id` |
| Kategori Pekerjaan — `#/admin/categories` | `GET /api/admin/categories`; tambah dengan `POST /api/admin/categories`; hapus dengan `DELETE /api/admin/categories/:index` |

## Batas teknis

Endpoint ini adalah API prototipe Node.js dengan penyimpanan JSON lokal, bukan endpoint PHP/MySQL dari server produksi. Route formulir login/daftar tidak melakukan permintaan baca ketika sekadar dibuka; permintaan API terjadi setelah pengguna mengirim formulir. Panel seperti tips pencarian dan alur moderasi adalah teks panduan statis, sementara data utama dashboard dan tindakan pengguna/admin memakai endpoint yang tercantum di atas.
