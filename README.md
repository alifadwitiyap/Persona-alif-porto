# 4 LIFE — Persona Alif Porto

Portofolio statis Alif Adwitiya Pratama. Proyek ini memakai Vite + TypeScript dan menghasilkan berkas statis untuk GitHub Pages pada `/Persona-alif-porto/`.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Pemeriksaan sebelum commit:

```bash
npm run typecheck
npm run build
```

## Mengedit konten

Semua copy yang dipakai arsitektur CMS baru berada di `src/content/`. Setelah mengubah JSON, jalankan `npm run build` agar validasi tipe dan bundel diperiksa.

| Berkas | Isi yang bisa diedit |
| --- | --- |
| `site.json` | Judul halaman, deskripsi, URL canonical, locale, gambar OG, dan daftar navigasi. `target` harus sama dengan id section di HTML. |
| `profile.json` | Nama, peran, headline, bio, lokasi, portrait, tautan GitHub/LinkedIn/email, tag fokus, dan quick facts. Gunakan `mailto:` untuk tautan email. |
| `hall-of-fame.json` | Riwayat pendidikan, penghargaan, dan publikasi. Isi tahun sebagai angka dan jangan menambahkan klaim yang tidak memiliki sumber. |
| `skills.json` | Daftar skill. Setiap item memerlukan `id` unik, `label`, dan `group`. |
| `experience.json` | Riwayat peran. Setiap item memerlukan `id` unik, periode, peran, organisasi, ringkasan, dan highlights. |
| `projects.json` | Enam repository pinned yang diverifikasi dari profil GitHub. Pertahankan `repoUrl`, gunakan metrik yang benar-benar tersedia, dan hilangkan field opsional jika datanya tidak diketahui. |
| `section-moods.json` | Tujuh chapter dalam urutan `hero`, `identity-file`, `hall-of-fame`, `skill-arsenal`, `mission-log`, `case-files`, `open-channel`, beserta label, story beat, menu, dan konfigurasi scene. Jangan mengganti id tanpa memperbarui anchor terkait. |

File `src/content/schemas/content.schema.json` berisi kontrak gabungan. Schema tambahan di direktori yang sama membantu editor mengenali bentuk `site` dan `profile`. Loader TypeScript memvalidasi field wajib, array, id unik, urutan chapter, lalu menampilkan path error yang jelas.

`content.json` di root dipertahankan sebagai sumber kompatibilitas untuk modul JavaScript lama selama migrasi lane berjalan. Konten baru harus diedit di tujuh file `src/content/` terlebih dahulu, lalu root dapat disinkronkan bila modul legacy masih digunakan.

## Deploy

Workflow `.github/workflows/deploy.yml` menjalankan `npm ci`, typecheck, build Vite, lalu mengunggah `dist/` ke GitHub Pages. Pastikan Pages memakai **GitHub Actions** sebagai source.

Metadata canonical, Open Graph, Twitter, `robots.txt`, `sitemap.xml`, `.nojekyll`, dan aset lokal dipertahankan untuk URL produksi `https://alifadwitiyap.github.io/Persona-alif-porto/`.
