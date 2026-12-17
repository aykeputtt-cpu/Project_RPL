-- Jalankan sekali pada database pengaduan_kampus.
-- Perubahan ini mempertahankan data dan tabel yang sudah ada.
ALTER TABLE complaints
MODIFY status ENUM('menunggu','diproses','ditindaklanjuti','selesai','ditolak')
NOT NULL DEFAULT 'menunggu';

ALTER TABLE complaint_updates
MODIFY status ENUM('menunggu','diproses','ditindaklanjuti','selesai','ditolak')
NOT NULL;
