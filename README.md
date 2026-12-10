# Lịch Việt Nam v3.0 — Ứng dụng Đa Nền Tảng (Web / PWA, Android, iOS)

Ứng dụng **Lịch Việt Nam v3.0** phong cách tối giản cao cấp kiểu iOS / Apple (Sáng & Tối OLED, Chế độ Chữ Lớn cho người lớn tuổi), xây dựng bằng **React + TypeScript + Tailwind CSS + Capacitor**.

## Tính năng nổi bật

### Mới trong Version 3.0
- **Xuất ảnh PNG độ phân giải cao (1080×1350) gửi Zalo / Facebook**:
  - **Thiệp Báo Ngày Giỗ Gia Đình**: Tự điền họ tên người quá cố, lần giỗ thứ mấy, ngày Dương & Âm lịch, địa điểm nhà thờ họ và lời mời gia quyến.
  - **Tờ Lịch Hôm Nay**: Ảnh tờ lịch tối giản kèm ánh sáng 4 mùa, pha Mặt Trăng và câu ca dao Việt Nam.
- **Tìm kiếm nhanh toàn app (Spotlight — `Ctrl+K` / `/`)**: Gõ không dấu *"Tết 2027"*, *"Rằm tháng 7"*, *"Thanh Minh"*, *"Giỗ Ông"*, *"15/8 ÂL"* để nhảy thẳng tới đúng ngày.
- **Đếm ngược Tết Nguyên Đán & Lễ Lớn**: Dải thẻ đếm ngược trực tiếp ngay màn hình Hôm Nay (kèm con giáp năm tới).
- **Cải tiến UI/UX**:
  - **Ánh sáng 4 mùa (Xuân / Hạ / Thu / Đông)** dịu nhẹ trên thẻ Lịch Ngày.
  - **Vuốt ngang chuyển tháng** trên mobile & **phím tắt bàn phím** (`←`/`→`, `T`, `N`, `/` hoặc `Ctrl+K`) trên desktop.
  - **Vòng tròn tiến độ SVG** chấm điểm trực quan trong Tìm Ngày Tốt.
  - **Chế độ Chữ Lớn & Tương phản cao** dành riêng cho bố mẹ / người lớn tuổi.

### Các tính năng cốt lõi (v1.0 – v2.0)
- **Âm Lịch & Dương Lịch chuẩn Việt Nam (UTC+7)** với Pha Mặt Trăng SVG và Timeline 12 Giờ Hoàng Đạo.
- **Tìm Ngày Tốt Thông Minh theo Việc & Tuổi Gia Chủ** (chấm điểm thang 100, lọc Tam Nương, Nguyệt Kỵ, Sát Chủ, Dương Công Kỵ Nhật, Xung tuổi).
- **Sổ Văn Khấn Cổ Truyền (8 bài)** tự điền Can Chi & tên người thân, tùy chọn font rõ nét (`Be Vietnam Pro` / `Noto Serif`) và cỡ chữ.
- **Xuất lịch `.ics` 10 năm tới** (Google Calendar / Apple Calendar), **Checklist mâm cúng tái sử dụng**, **Chia sẻ QR Gia Đình** không cần tài khoản và **Sao lưu JSON**.

## Hướng dẫn chạy & đóng gói

```bash
npm install
npm run dev          # Chạy Web / PWA (http://localhost:5173)
npm test             # Chạy 20 unit tests
npm run cap:android  # Đồng bộ & mở Android Studio
npm run cap:ios      # Đồng bộ & mở Xcode (macOS)
```
