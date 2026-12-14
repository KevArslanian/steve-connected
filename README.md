# Steve Connected

## Membuka aplikasi

Buka `Start.command` di Mac. Biarkan jendela Terminal tetap terbuka selama aplikasi dipakai. Anda juga dapat menjalankan `node server.mjs` dari folder ini dengan Node.js 24. Aplikasi memakai modul bawaan Node dan tidak perlu mengunduh paket.

- [Admin v2](http://127.0.0.1:4378/maujadikaya/) menampilkan **Welcome back** bila akun pemilik sudah tersedia. Gunakan email dan kata sandi yang dibuat untuk instalasi tersebut. Saat membuka salinan baru dari ZIP, pilih email dan kata sandi sepanjang 12 hingga 160 karakter untuk membuat akun pemilik. Aplikasi lokal ini tidak mengirim email pemulihan.
- [Portofolio formal v2](http://127.0.0.1:4378/) dan [Steve Quest Bugwood](http://127.0.0.1:4378/game/) memakai versi terbit yang sama.
- [Pelacak klien v2](http://127.0.0.1:4378/track/) menerima tautan privat yang dibuat admin. Tautan lokal hanya berlaku di komputer tempat aplikasi berjalan.

Di portofolio formal, pilih **Play game** di bagian atas untuk membuka Bugwood. Pilih **Formal portfolio** di layar awal game untuk kembali. Tombol jeda di sebelah **Play game** mematikan animasi saat menggulir. Pilihan ini disimpan di browser. Animasi juga mengikuti pengaturan kurangi gerakan pada perangkat. GSAP dan ScrollTrigger versi 3.15.1 tersedia di folder `public/vendor` dan dimuat secara lokal.

## Bit dan Halaman Kesalahan

Bit berjalan sendiri di portofolio formal dan di panel admin setelah Anda masuk. Ketuk Bit untuk mengelusnya, lalu pilih **Stay here** agar ia diam di tempat atau **Let Bit roam** agar ia kembali berjalan. Seret Bit atau gunakan tombol panah untuk memindahkannya. Tekan ikon jejak kaki di tempat semula atau tombol Home saat Bit dipilih untuk memanggilnya kembali.

Di halaman masuk, Bit tetap dekat formulir dan menutup mata saat Anda mengetik kata sandi. Saat pengaturan kurangi gerakan aktif, Bit tidak berjalan sendiri. **Move Bit** langsung memindahkannya tanpa animasi.

Buka [pratinjau halaman kesalahan](http://127.0.0.1:4378/errors/) untuk melihat ekspresi Bit saat terjadi kesalahan 401, 403, 404, 405, 500, 503, dan saat koneksi terputus. Alamat seperti `/404` mengirim status HTTP yang sesuai. Pratinjau di `/errors/404` dapat dibuka tanpa menyebabkan kesalahan. Tampilan tanpa koneksi tersedia sesudah peramban menyimpan aset publik pada kunjungan pertama. Halaman admin dan data klien tidak disimpan untuk penggunaan luring.

Pengunjung tidak melihat tautan ke admin, termasuk ketika pemilik sudah masuk. Buka alamat admin pada bagian pertama secara langsung. Alamat lama `/admin` menampilkan 404.

## Mencoba Steve Quest

Pilih **Settings** lalu **Replay cutscenes** pada layar awal atau dari menu jeda saat bermain. Di ponsel, ikon roda gigi membuka **Settings**. Di **Scene album**, pilih **Cutscenes** untuk menonton adegan atau **Memories** untuk membaca ingatan Steve. Semua adegan tersedia sejak awal, termasuk akhir cerita. Tombol panah kiri dan kanan berpindah antaradegan. Tekan Esc untuk kembali ke album. Menonton ulang tidak mengubah posisi Steve atau progres misi.

Pilih **Story mission** untuk memainkan cerita fiksi tentang Steve dan jadwal feri. **Skip intro** melewati adegan pembuka. Tombol tujuan atau **Quests** membuka jurnal. Pilih **Go to objective** untuk berjalan ke tujuan berikutnya. Setiap kenaikan level selama cerita mengembalikan satu dari lima ingatan. Setelah adegan penutup, enam penduduk yang memegang isi portofolio kembali ke kota.

Setelah ingatan ketiga, periksa buku catatan dan radio di ruang sinyal, lalu gunakan terminal. Pilihan penerima panggilan menentukan bantuan untuk Steve. Saat menghadapi Hush, dekati pusat lingkaran. Saat menghadapi Veyr, keluar dari lingkaran merah. Di ruang sinyal, Anda dapat memilih benda langsung atau mengikuti tombol di bawah.

Browser menyimpan progres misi dan letak terakhir di kota atau pulau pada perangkat tersebut. **Continue story** melanjutkan misi dari tempat masuk kawasan. Pertarungan yang belum selesai dimulai ulang saat Anda memuat ulang halaman. Menghapus data situs di browser juga menghapus progres. **Replay story** memulai cerita dari awal setelah tamat.

Pilih **Game portfolio** untuk langsung menemui keenam penduduk, atau **Read portfolio** untuk membaca seluruh isi tanpa menjelajahi kota. Selama permainan, tekan Esc atau buka menu lalu pilih **Title screen** untuk berganti mode.

## Mengelola isi di admin

- Di **Certificates**, gunakan kolom pencarian atau filter untuk memilih sertifikat. Pilih **Edit certificate** untuk memperbarui penerbit, tanggal, nomor, tautan verifikasi, atau bukti. Anda dapat menyertakan satu berkas PDF, PNG, JPG, atau WebP hingga 5 MB. Periksa isi berkas sebelum menerbitkan karena seluruh isinya akan tersedia bagi pengunjung kedua portofolio. Status **Published** menunjukkan bahwa entri sudah tayang. Penerbit sertifikat yang dapat memastikan keasliannya.
- Di **Skills**, pilih **Add group** untuk membuat kelompok keahlian. Mengganti nama kelompok juga memindahkan keahlian di dalamnya. Pindahkan keahlian sebelum menghapus kelompok. Hanya kelompok yang berisi keahlian yang tampil di portofolio.
- Di **Projects** dan **Experience**, pilih atau tarik gambar PNG, JPG, atau WebP berukuran hingga 5 MB ke kolom **Cover image**. Menu **Edit** menampilkan pratinjau. Tombol hapus meminta konfirmasi dan mengubah draf. Terbitkan perubahan untuk menghapus entri publik.
- Di **Profile & settings**, periksa perubahan langsung pada **Formal preview**. Pilih tampilan desktop atau ponsel dan bagian Intro, Experience, atau Contact. Pratinjau tidak menerbitkan perubahan.
- Kalender aktivitas di admin dan portofolio formal menampilkan data contoh yang sama.

## Menerbitkan perubahan

1. Di admin, pilih Projects, Certificates, Experience, Skills, atau Profile & settings.
2. Simpan perubahan dengan Save draft. Anda dapat meninjau perubahan melalui Publish to site.
3. Pilih Publish both portfolios untuk memperbarui kedua tampilan. Halaman yang sudah terbuka menawarkan tombol muat ulang. Setelah memuat ulang permainan, pilih Continue story untuk melanjutkan misi yang tersimpan.
4. Perbarui berkas CV secara terpisah di Profile & settings. Kedua portofolio mengunduh PDF yang sama. Email masuk pemilik terpisah dari alamat publik.

## Memberi akses kepada klien

Buka Freelance tracker dan pilih Manage. Gambar sampul tetap privat dan terpisah dari gambar perbandingan. Penghapusan pelacak setelah konfirmasi langsung mencabut akses dan menghapus riwayat, pesan serta permintaan dari daftar aktif. Salinan gambar yang pernah diunggah dapat tetap tersimpan di basis data lokal. Anda dapat mencoba proyek contoh Booking portal yang terhubung ke Slot. Untuk klien baru, pilih Add client project.

- Pilih Related project untuk menyediakan pintasan ke proyek yang sudah diterbitkan di kedua portofolio. Kolom ini boleh kosong. Admin tetap perlu menulis sendiri isi portofolio publik.
- Atur persentase keseluruhan dan progres tiap pekerjaan secara terpisah. Gunakan Launch untuk proyek yang mencapai 100%. Simpan melalui Save tracker. Perubahan pelacak terlihat langsung oleh klien tanpa menerbitkan portofolio.
- Pilih View tracker atau Copy link. Siapa pun dengan tautan yang masih aktif dapat membaca dan menanggapi proyek itu. Tetapkan tanggal kedaluwarsa, gunakan Revoke untuk mencabut akses, atau Replace link untuk mengganti tautan. Tanggal kedaluwarsa berlaku hingga akhir hari di Jakarta.
- Klien dapat menandai permintaan selesai, menanyakan pembaruan, dan menyampaikan tanggapan. Buka Client responses di Manage untuk membacanya. Admin dapat membalas lewat Post an update.
- Time machine menampilkan riwayat persentase serta pembaruan hingga hari yang dipilih. Permintaan dan tanggapan selalu menunjukkan keadaan terkini.

## Data lokal

Data awal Steve, proyek klien, dan kalender GitHub merupakan contoh. Admin menulis pembaruan secara manual. Aplikasi menyimpan pilihan pemberitahuan tanpa mengirim email. Aplikasi tidak terhubung ke GitHub atau layanan hosting.

Folder `data` berisi basis data, akun, tautan privat, unggahan, serta perubahan. Hentikan aplikasi dengan Control+C sebelum menyalin folder tersebut untuk cadangan. Jangan membagikan folder itu atau mengunggahnya ke repositori. Arsip sumber tidak menyertakan data lokal.

Aplikasi hanya mendengarkan alamat lokal 127.0.0.1. Agar klien bisa mengaksesnya dari perangkat lain, siapkan layanan daring dengan HTTPS, pengaturan sesi untuk domain tujuan, penyimpanan persisten, dan cadangan terlebih dahulu.
