/**
 * Vietnamese Traditional Calendar Constants:
 * Can Chi, Ngũ Hành Nạp Âm, Ngày Hoàng Đạo, Giờ Hoàng Đạo, 12 Trực, 24 Tiết Khí, Lễ Tết & Ca Dao.
 */

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const CON_GIAP_EMOJI = [
  '🐭', '🐃', '🐯', '🐱', '🐉', '🐍', '🐴', '🐐', '🐵', '🐓', '🐶', '🐷',
] as const;

export const THU_TRONG_TUAN = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export const THU_NGAN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

export const THANG_AM_TEN = [
  '',
  'Tháng Giêng',
  'Tháng Hai',
  'Tháng Ba',
  'Tháng Tư',
  'Tháng Năm',
  'Tháng Sáu',
  'Tháng Bảy',
  'Tháng Tám',
  'Tháng Chín',
  'Tháng Mười',
  'Tháng Một',
  'Tháng Chạp',
] as const;

/**
 * 30 pairs of 60 Hoa Giáp -> Ngũ Hành Nạp Âm (index 0..29, where index = Math.floor(sexagenaryIndex / 2))
 */
export const NGU_HANH_NAP_AM: ReadonlyArray<{ name: string; element: 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ' }> = [
  { name: 'Hải Trung Kim', element: 'Kim' },     // Giáp Tý, Ất Sửu
  { name: 'Lư Trung Hỏa', element: 'Hỏa' },      // Bính Dần, Đinh Mão
  { name: 'Đại Lâm Mộc', element: 'Mộc' },       // Mậu Thìn, Kỷ Tỵ
  { name: 'Lộ Bàng Thổ', element: 'Thổ' },       // Canh Ngọ, Tân Mùi
  { name: 'Kiếm Phong Kim', element: 'Kim' },    // Nhâm Thân, Quý Dậu
  { name: 'Sơn Đầu Hỏa', element: 'Hỏa' },       // Giáp Tuất, Ất Hợi
  { name: 'Giản Hạ Thủy', element: 'Thủy' },     // Bính Tý, Đinh Sửu
  { name: 'Thành Đầu Thổ', element: 'Thổ' },     // Mậu Dần, Kỷ Mão
  { name: 'Bạch Lạp Kim', element: 'Kim' },      // Canh Thìn, Tân Tỵ
  { name: 'Dương Liễu Mộc', element: 'Mộc' },    // Nhâm Ngọ, Quý Mùi
  { name: 'Tuyền Trung Thủy', element: 'Thủy' }, // Giáp Thân, Ất Dậu
  { name: 'Ốc Thượng Thổ', element: 'Thổ' },     // Bính Tuất, Đinh Hợi
  { name: 'Tích Lịch Hỏa', element: 'Hỏa' },     // Mậu Tý, Kỷ Sửu
  { name: 'Tùng Bách Mộc', element: 'Mộc' },     // Canh Dần, Tân Mão
  { name: 'Trường Lưu Thủy', element: 'Thủy' },  // Nhâm Thìn, Quý Tỵ
  { name: 'Sa Trung Kim', element: 'Kim' },      // Giáp Ngọ, Ất Mùi
  { name: 'Sơn Hạ Hỏa', element: 'Hỏa' },        // Bính Thân, Đinh Dậu
  { name: 'Bình Địa Mộc', element: 'Mộc' },      // Mậu Tuất, Kỷ Hợi
  { name: 'Bích Thượng Thổ', element: 'Thổ' },   // Canh Tý, Tân Sửu
  { name: 'Kim Bạch Kim', element: 'Kim' },      // Nhâm Dần, Quý Mão
  { name: 'Phúc Đăng Hỏa', element: 'Hỏa' },     // Giáp Thìn, Ất Tỵ
  { name: 'Thiên Hà Thủy', element: 'Thủy' },    // Bính Ngọ, Đinh Mùi
  { name: 'Đại Trạch Thổ', element: 'Thổ' },     // Mậu Thân, Kỷ Dậu
  { name: 'Thoa Xuyến Kim', element: 'Kim' },    // Canh Tuất, Tân Hợi
  { name: 'Tang Đố Mộc', element: 'Mộc' },       // Nhâm Tý, Quý Sửu
  { name: 'Đại Khê Thủy', element: 'Thủy' },     // Giáp Dần, Ất Mão
  { name: 'Sa Trung Thổ', element: 'Thổ' },      // Bính Thìn, Đinh Tỵ
  { name: 'Thiên Thượng Hỏa', element: 'Hỏa' },  // Mậu Ngọ, Kỷ Mùi
  { name: 'Thạch Lựu Mộc', element: 'Mộc' },     // Canh Thân, Tân Dậu
  { name: 'Đại Hải Thủy', element: 'Thủy' },     // Nhâm Tuất, Quý Hợi
];

/**
 * 12 Thần Sát (Hoàng Đạo / Hắc Đạo stars) in fixed order.
 */
export interface ThanSatInfo {
  name: string;
  isHoangDao: boolean;
  meaning: string;
}

export const THAN_SAT_12: ReadonlyArray<ThanSatInfo> = [
  { name: 'Thanh Long', isHoangDao: true, meaning: 'Ngày Hoàng Đạo tốt mọi việc, đặc biệt xuất hành, khai trương, cưới hỏi.' },
  { name: 'Minh Đường', isHoangDao: true, meaning: 'Ngày Hoàng Đạo cát lợi, thuận lợi gặp gỡ quý nhân, nhậm chức, ký kết.' },
  { name: 'Thiên Hình', isHoangDao: false, meaning: 'Ngày Hắc Đạo, nên thận trọng trong kiện tụng, tranh chấp, đi xa.' },
  { name: 'Chu Tước', isHoangDao: false, meaning: 'Ngày Hắc Đạo, dễ phát sinh thị phi lời ăn tiếng nói, tránh khởi sự lớn.' },
  { name: 'Kim Quỹ', isHoangDao: true, meaning: 'Ngày Hoàng Đạo tốt cho cưới hỏi, giao dịch tài chính, động thổ.' },
  { name: 'Kim Đường', isHoangDao: true, meaning: 'Ngày Hoàng Đạo (Bảo Quang), rất tốt cho ký kết, học hành, cầu phúc.' },
  { name: 'Bạch Hổ', isHoangDao: false, meaning: 'Ngày Hắc Đạo, nên kiêng kỵ động thổ, cưới hỏi, xuất hành xa.' },
  { name: 'Ngọc Đường', isHoangDao: true, meaning: 'Ngày Hoàng Đạo hanh thông, tốt cho sửa chữa, khai trương, hội họp.' },
  { name: 'Thiên Lao', isHoangDao: false, meaning: 'Ngày Hắc Đạo, mọi việc dễ trì trệ, không thuận cho việc đại sự.' },
  { name: 'Nguyên Vũ', isHoangDao: false, meaning: 'Ngày Hắc Đạo, đề phòng mất mát, tránh đầu tư lớn hoặc xuất hành.' },
  { name: 'Tư Mệnh', isHoangDao: true, meaning: 'Ngày Hoàng Đạo cát tường, tốt cho cúng tế, sửa nhà, họp mặt gia đình.' },
  { name: 'Câu Trần', isHoangDao: false, meaning: 'Ngày Hắc Đạo, dễ vướng mắc giấy tờ, không nên khởi công làm nhà.' },
];

/**
 * 12 Gio ranges
 */
export const GIO_RANGES = [
  '23:00 - 01:00',
  '01:00 - 03:00',
  '03:00 - 05:00',
  '05:00 - 07:00',
  '07:00 - 09:00',
  '09:00 - 11:00',
  '11:00 - 13:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
  '21:00 - 23:00',
] as const;

/**
 * Giờ Hoàng Đạo indices (Chi 0..11) keyed by dayChi % 6.
 */
export const GIO_HOANG_DAO_MAP: ReadonlyArray<ReadonlyArray<number>> = [
  [0, 1, 3, 6, 8, 9],    // Tý, Ngọ
  [2, 3, 5, 8, 10, 11],  // Sửu, Mùi
  [0, 1, 4, 5, 7, 10],   // Dần, Thân
  [0, 2, 3, 6, 7, 9],    // Mão, Dậu
  [2, 4, 5, 8, 9, 11],   // Thìn, Tuất
  [1, 4, 6, 7, 10, 11],  // Tỵ, Hợi
];

/**
 * 12 Trực (Kiến Trừ Thập Nhị Khách)
 */
export interface TrucInfo {
  name: string;
  rating: 'Tốt' | 'Trung bình' | 'Xấu';
  goodFor: string;
  avoidFor: string;
}

export const TRUC_12: ReadonlyArray<TrucInfo> = [
  { name: 'Trực Kiến', rating: 'Tốt', goodFor: 'Xuất hành, nhậm chức, cầu phúc, khởi đầu kế hoạch mới', avoidFor: 'Động thổ, đào giếng, an táng' },
  { name: 'Trực Trừ', rating: 'Tốt', goodFor: 'Tẩy uế, chữa bệnh, dọn dẹp, cắt bỏ điều cũ', avoidFor: 'Cưới hỏi, ký hợp đồng lớn' },
  { name: 'Trực Mãn', rating: 'Tốt', goodFor: 'Khai trương, tế tự, cưới hỏi, cầu tài lộc', avoidFor: 'Kiện tụng, trồng cây' },
  { name: 'Trực Bình', rating: 'Trung bình', goodFor: 'Sửa đường, san nền, việc thường ngày ổn định', avoidFor: 'Khởi công lớn, cưới hỏi' },
  { name: 'Trực Định', rating: 'Tốt', goodFor: 'Cưới hỏi, giao dịch, ký kết, nhập học, hội họp', avoidFor: 'Kiện tụng, xuất hành xa' },
  { name: 'Trực Chấp', rating: 'Trung bình', goodFor: 'Khởi công xây dựng, lập khế ước, tuyển dụng', avoidFor: 'Xuất tiền lớn, chuyển nhà' },
  { name: 'Trực Phá', rating: 'Xấu', goodFor: 'Phá dỡ nhà cũ, chữa bệnh, giải trừ việc xấu', avoidFor: 'Cưới hỏi, khai trương, xuất hành, ký kết' },
  { name: 'Trực Nguy', rating: 'Xấu', goodFor: 'Cúng tế, cầu bình an, an sàng', avoidFor: 'Leo cao, đi sông nước, khởi công, cưới hỏi' },
  { name: 'Trực Thành', rating: 'Tốt', goodFor: 'Khai trương, cưới hỏi, nhập trạch, ký kết, xuất hành', avoidFor: 'Kiện tụng, tranh chấp' },
  { name: 'Trực Thu', rating: 'Trung bình', goodFor: 'Thu hoạch, thu nợ, cất giữ tài sản, học tập', avoidFor: 'Khởi công, mai táng, xuất hành xa' },
  { name: 'Trực Khai', rating: 'Tốt', goodFor: 'Khai trương, động thổ, xuất hành, cưới hỏi, nhậm chức', avoidFor: 'Động thổ nơi âm trạch, an táng' },
  { name: 'Trực Bế', rating: 'Xấu', goodFor: 'Đắp đê, lấp hố, sửa tường rào, cất giữ', avoidFor: 'Khai trương, xuất hành, cưới hỏi, chữa mắt' },
];

/**
 * Hướng xuất hành (Hỷ Thần & Tài Thần) indexed by dayCan (0..9)
 */
export const HUONG_XUAT_HANH: ReadonlyArray<{ hyThan: string; taiThan: string }> = [
  { hyThan: 'Đông Bắc', taiThan: 'Đông Nam' }, // Giáp
  { hyThan: 'Tây Bắc', taiThan: 'Đông Nam' },  // Ất
  { hyThan: 'Tây Nam', taiThan: 'Đông' },      // Bính
  { hyThan: 'Chính Nam', taiThan: 'Đông' },    // Đinh
  { hyThan: 'Đông Nam', taiThan: 'Bắc' },      // Mậu
  { hyThan: 'Đông Bắc', taiThan: 'Nam' },      // Kỷ
  { hyThan: 'Tây Bắc', taiThan: 'Tây Nam' },   // Canh
  { hyThan: 'Tây Nam', taiThan: 'Tây Nam' },   // Tân
  { hyThan: 'Chính Nam', taiThan: 'Tây' },     // Nhâm
  { hyThan: 'Đông Nam', taiThan: 'Tây Bắc' },  // Quý
];

/**
 * 24 Solar Terms (Tiết Khí), indexed by getSolarTermSector (0..23 starting at 0° Xuân Phân)
 */
export interface SolarTermInfo {
  index: number;
  longitude: number;
  name: string;
  season: 'Xuân' | 'Hạ' | 'Thu' | 'Đông';
  shortDesc: string;
  description: string;
}

export const TIET_KHI_24: ReadonlyArray<SolarTermInfo> = [
  { index: 0, longitude: 0, name: 'Xuân Phân', season: 'Xuân', shortDesc: 'Giữa mùa xuân, ngày đêm dài bằng nhau', description: 'Mặt Trời chiếu thẳng xích đạo, thời tiết ôn hòa, cây cối đâm chồi nảy lộc.' },
  { index: 1, longitude: 15, name: 'Thanh Minh', season: 'Xuân', shortDesc: 'Trời trong sáng, mùa tảo mộ tri ân', description: 'Khí trời trong trẻo ấm áp; người Việt có tục tảo mộ, tưởng nhớ tổ tiên.' },
  { index: 2, longitude: 30, name: 'Cốc Vũ', season: 'Xuân', shortDesc: 'Mưa rào nuôi dưỡng ngũ cốc', description: 'Tiết khí cuối xuân, mưa xuân dồi dào giúp lúa mạ và hoa màu sinh trưởng mạnh.' },
  { index: 3, longitude: 45, name: 'Lập Hạ', season: 'Hạ', shortDesc: 'Bắt đầu mùa hạ', description: 'Nền nhiệt tăng rõ rệt, nắng nhiều hơn, vạn vật bước vào giai đoạn phát triển rực rỡ.' },
  { index: 4, longitude: 60, name: 'Tiểu Mãn', season: 'Hạ', shortDesc: 'Hạt lúa bắt đầu chắc mẩy', description: 'Mưa đầu mùa nhiều hơn, sông ngòi dâng nước, mùa màng bắt đầu căng tròn.' },
  { index: 5, longitude: 75, name: 'Mang Chủng', season: 'Hạ', shortDesc: 'Mùa gieo cấy lúa hè thu', description: 'Thời tiết nóng ẩm, nhà nông tất bật thu hoạch vụ chiêm và gieo cấy vụ mùa.' },
  { index: 6, longitude: 90, name: 'Hạ Chí', season: 'Hạ', shortDesc: 'Ngày dài nhất, đêm ngắn nhất năm', description: 'Mặt Trời đạt điểm cực Bắc, ánh sáng ban ngày dài nhất trong năm ở Bắc bán cầu.' },
  { index: 7, longitude: 105, name: 'Tiểu Thử', season: 'Hạ', shortDesc: 'Nắng nóng bắt đầu gay gắt', description: 'Khí hậu oi bức tăng dần, thường xuất hiện những cơn mưa rào giải nhiệt chiều tối.' },
  { index: 8, longitude: 120, name: 'Đại Thử', season: 'Hạ', shortDesc: 'Đỉnh điểm nắng nóng mùa hè', description: 'Khoảng thời gian nóng bức nhất trong năm, cần chú ý giữ gìn sức khỏe và bổ sung nước.' },
  { index: 9, longitude: 135, name: 'Lập Thu', season: 'Thu', shortDesc: 'Bắt đầu mùa thu', description: 'Dù ban ngày còn nắng nhưng gió nhẹ và đêm bắt đầu dịu mát hơn.' },
  { index: 10, longitude: 150, name: 'Xử Thử', season: 'Thu', shortDesc: 'Cái nóng mùa hè dần rút lui', description: 'Mưa ngâu thưa dần, tiết trời chuyển sang hanh mát dễ chịu.' },
  { index: 11, longitude: 165, name: 'Bạch Lộ', season: 'Thu', shortDesc: 'Sương trắng đọng trên lá sớm mai', description: 'Chênh lệch nhiệt độ ngày và đêm lớn, sương sớm kết tụ trắng trên cỏ cây.' },
  { index: 12, longitude: 180, name: 'Thu Phân', season: 'Thu', shortDesc: 'Giữa mùa thu, ngày đêm cân bằng', description: 'Thời tiết mát mẻ, dễ chịu nhất trong năm; bầu trời thu cao và trong xanh.' },
  { index: 13, longitude: 195, name: 'Hàn Lộ', season: 'Thu', shortDesc: 'Sương thu bắt đầu lạnh hơn', description: 'Khí lạnh phương Bắc bắt đầu tràn về nhẹ, sương sớm lạnh hơn rõ rệt.' },
  { index: 14, longitude: 210, name: 'Sương Giáng', season: 'Thu', shortDesc: 'Tiết khí cuối thu, trời se lạnh', description: 'Hơi nước gặp lạnh dễ kết sương, lá cây chuyển màu, chuẩn bị sang đông.' },
  { index: 15, longitude: 225, name: 'Lập Đông', season: 'Đông', shortDesc: 'Bắt đầu mùa đông', description: 'Gió mùa Đông Bắc tăng cường, vạn vật thu liễm năng lượng chuẩn bị qua đông.' },
  { index: 16, longitude: 240, name: 'Tiểu Tuyết', season: 'Đông', shortDesc: 'Trời chuyển rét đậm dần', description: 'Không khí lạnh về đều đặn hơn, thời tiết hanh khô và se lạnh rõ rệt.' },
  { index: 17, longitude: 255, name: 'Đại Tuyết', season: 'Đông', shortDesc: 'Khí đông sâu và lạnh hơn', description: 'Nhiệt độ giảm sâu ở vùng núi phía Bắc, ban ngày ngắn dần.' },
  { index: 18, longitude: 270, name: 'Đông Chí', season: 'Đông', shortDesc: 'Đêm dài nhất, ngày ngắn nhất năm', description: 'Mặt Trời ở điểm cực Nam; từ sau Đông Chí dương khí bắt đầu hồi sinh.' },
  { index: 19, longitude: 285, name: 'Tiểu Hàn', season: 'Đông', shortDesc: 'Giai đoạn rét nhẹ sang rét đậm', description: 'Thời tiết lạnh sâu của cuối đông, không khí Tết Nguyên Đán đã cận kề.' },
  { index: 20, longitude: 300, name: 'Đại Hàn', season: 'Đông', shortDesc: 'Tiết khí lạnh nhất cuối năm', description: 'Tiết khí cuối cùng trong vòng 24 tiết khí, khép lại mùa đông chuẩn bị đón xuân mới.' },
  { index: 21, longitude: 315, name: 'Lập Xuân', season: 'Xuân', shortDesc: 'Khởi đầu mùa xuân mới', description: 'Vạn vật bừng tỉnh sau mùa đông, khí xuân lan tỏa mở đầu chu kỳ nông lịch mới.' },
  { index: 22, longitude: 330, name: 'Vũ Thủy', season: 'Xuân', shortDesc: 'Mưa xuân ấm áp bắt đầu rơi', description: 'Mưa phùn nhẹ mang hơi ẩm cho đất đai, thời tiết dần ấm áp.' },
  { index: 23, longitude: 345, name: 'Kinh Trập', season: 'Xuân', shortDesc: 'Sấm xuân đánh thức vạn vật', description: 'Những tiếng sấm đầu xuân vang lên, cây cối và muôn loài sinh sôi mạnh mẽ.' },
];

/**
 * Vietnamese Public & Traditional Holidays
 */
export interface HolidayItem {
  name: string;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  isMajor: boolean;
  description?: string;
}

export const SOLAR_HOLIDAYS: ReadonlyArray<HolidayItem> = [
  { name: 'Tết Dương Lịch', calendar: 'solar', day: 1, month: 1, isMajor: true, description: 'Chào đón năm mới Dương lịch' },
  { name: 'Ngày thành lập Đảng CSVN', calendar: 'solar', day: 3, month: 2, isMajor: false },
  { name: 'Lễ Tình Nhân (Valentine)', calendar: 'solar', day: 14, month: 2, isMajor: false },
  { name: 'Ngày Thầy thuốc Việt Nam', calendar: 'solar', day: 27, month: 2, isMajor: false },
  { name: 'Ngày Quốc tế Phụ nữ', calendar: 'solar', day: 8, month: 3, isMajor: true },
  { name: 'Ngày thành lập Đoàn TNCS HCM', calendar: 'solar', day: 26, month: 3, isMajor: false },
  { name: 'Ngày Giải phóng miền Nam', calendar: 'solar', day: 30, month: 4, isMajor: true, description: 'Thống nhất đất nước' },
  { name: 'Ngày Quốc tế Lao động', calendar: 'solar', day: 1, month: 5, isMajor: true },
  { name: 'Chiến thắng Điện Biên Phủ', calendar: 'solar', day: 7, month: 5, isMajor: false },
  { name: 'Ngày sinh Chủ tịch Hồ Chí Minh', calendar: 'solar', day: 19, month: 5, isMajor: false },
  { name: 'Ngày Quốc tế Thiếu nhi', calendar: 'solar', day: 1, month: 6, isMajor: false },
  { name: 'Ngày Gia đình Việt Nam', calendar: 'solar', day: 28, month: 6, isMajor: false },
  { name: 'Ngày Thương binh Liệt sĩ', calendar: 'solar', day: 27, month: 7, isMajor: false },
  { name: 'Cách mạng Tháng Tám thành công', calendar: 'solar', day: 19, month: 8, isMajor: false },
  { name: 'Ngày Quốc khánh Việt Nam', calendar: 'solar', day: 2, month: 9, isMajor: true, description: 'Quốc khánh nước CHXHCN Việt Nam' },
  { name: 'Ngày Giải phóng Thủ đô', calendar: 'solar', day: 10, month: 10, isMajor: false },
  { name: 'Ngày Doanh nhân Việt Nam', calendar: 'solar', day: 13, month: 10, isMajor: false },
  { name: 'Ngày Phụ nữ Việt Nam', calendar: 'solar', day: 20, month: 10, isMajor: true },
  { name: 'Ngày Nhà giáo Việt Nam', calendar: 'solar', day: 20, month: 11, isMajor: true },
  { name: 'Ngày thành lập QĐND Việt Nam', calendar: 'solar', day: 22, month: 12, isMajor: false },
  { name: 'Lễ Giáng Sinh', calendar: 'solar', day: 25, month: 12, isMajor: false },
];

export const LUNAR_HOLIDAYS: ReadonlyArray<HolidayItem> = [
  { name: 'Mùng 1 Tết Nguyên Đán', calendar: 'lunar', day: 1, month: 1, isMajor: true, description: 'Chúc Mừng Năm Mới — An Khang Thịnh Vượng' },
  { name: 'Mùng 2 Tết Nguyên Đán', calendar: 'lunar', day: 2, month: 1, isMajor: true, description: 'Tết nhà ngoại, thăm hỏi họ hàng' },
  { name: 'Mùng 3 Tết Nguyên Đán', calendar: 'lunar', day: 3, month: 1, isMajor: true, description: 'Tết thầy cô, hóa vàng tiễn tổ tiên' },
  { name: 'Ngày Vía Thần Tài', calendar: 'lunar', day: 10, month: 1, isMajor: false, description: 'Cầu tài lộc, may mắn đầu năm' },
  { name: 'Rằm Tháng Giêng (Tết Nguyên Tiêu)', calendar: 'lunar', day: 15, month: 1, isMajor: true, description: 'Lễ cúng rằm đầu năm cầu bình an' },
  { name: 'Tết Hàn Thực', calendar: 'lunar', day: 3, month: 3, isMajor: false, description: 'Làm bánh trôi, bánh chay dâng tổ tiên' },
  { name: 'Giỗ Tổ Hùng Vương', calendar: 'lunar', day: 10, month: 3, isMajor: true, description: 'Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng mười tháng ba' },
  { name: 'Lễ Phật Đản', calendar: 'lunar', day: 15, month: 4, isMajor: true, description: 'Kỷ niệm ngày đản sinh Đức Phật Thích Ca' },
  { name: 'Tết Đoan Ngọ', calendar: 'lunar', day: 5, month: 5, isMajor: true, description: 'Tết diệt sâu bọ, ăn cơm rượu nếp và trái cây' },
  { name: 'Lễ Thất Tịch', calendar: 'lunar', day: 7, month: 7, isMajor: false },
  { name: 'Lễ Vu Lan (Rằm Tháng Bảy)', calendar: 'lunar', day: 15, month: 7, isMajor: true, description: 'Mùa báo hiếu cha mẹ và tưởng nhớ tổ tiên' },
  { name: 'Tết Trung Thu', calendar: 'lunar', day: 15, month: 8, isMajor: true, description: 'Tết đoàn viên, rước đèn phá cỗ trông trăng' },
  { name: 'Tết Trùng Cửu', calendar: 'lunar', day: 9, month: 9, isMajor: false },
  { name: 'Tết Cơm Mới (Trùng Thập)', calendar: 'lunar', day: 10, month: 10, isMajor: false },
  { name: 'Rằm Tháng Mười (Tết Hạ Nguyên)', calendar: 'lunar', day: 15, month: 10, isMajor: false },
  { name: 'Tiễn Ông Công Ông Táo', calendar: 'lunar', day: 23, month: 12, isMajor: true, description: 'Cúng Táo Quân chầu trời, thả cá chép' },
];

/**
 * Vietnamese proverbs & folk poetry for the daily tear-off calendar.
 */
export const CA_DAO_VIET_NAM: ReadonlyArray<{ text: string; source: string }> = [
  { text: 'Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.', source: 'Tục ngữ Việt Nam' },
  { text: 'Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.', source: 'Ca dao Việt Nam' },
  { text: 'Có công mài sắt, có ngày nên kim.', source: 'Tục ngữ Việt Nam' },
  { text: 'Lá lành đùm lá rách, lá rách ít đùm lá rách nhiều.', source: 'Tục ngữ Việt Nam' },
  { text: 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.', source: 'Ca dao Việt Nam' },
  { text: 'Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.', source: 'Ca dao Việt Nam' },
  { text: 'Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.', source: 'Ca dao Việt Nam' },
  { text: 'Tiên học lễ, hậu học văn.', source: 'Tục ngữ Việt Nam' },
  { text: 'Đêm tháng Năm chưa nằm đã sáng, ngày tháng Mười chưa cười đã tối.', source: 'Tục ngữ Việt Nam' },
  { text: 'Nhất nước, nhì phân, tam cần, tứ giống.', source: 'Tục ngữ nông nghiệp' },
  { text: 'Đi một ngày đàng, học một sàng khôn.', source: 'Tục ngữ Việt Nam' },
  { text: 'Dù ai đi ngược về xuôi, nhớ ngày Giỗ Tổ mùng mười tháng ba.', source: 'Ca dao Việt Nam' },
  { text: 'Cây có cội mới trổ cành xanh ngọn, nước có nguồn mới bể rộng sông sâu.', source: 'Ca dao Việt Nam' },
  { text: 'Chớ thấy sóng cả mà ngã tay chèo.', source: 'Tục ngữ Việt Nam' },
  { text: 'Học ăn, học nói, học gói, học mở.', source: 'Tục ngữ Việt Nam' },
  { text: 'Anh em như thể tay chân, rách lành đùm bọc dở hay đỡ đần.', source: 'Ca dao Việt Nam' },
  { text: 'Tốt gỗ hơn tốt nước sơn, xấu người đẹp nết còn hơn đẹp người.', source: 'Tục ngữ Việt Nam' },
  { text: 'Gần mực thì đen, gần đèn thì rạng.', source: 'Tục ngữ Việt Nam' },
  { text: 'Thất bại là mẹ thành công.', source: 'Tục ngữ Việt Nam' },
  { text: 'Ở hiền gặp lành, ở ác gặp dữ.', source: 'Tục ngữ Việt Nam' },
  { text: 'Tháng Giêng là tháng ăn chơi, tháng Hai trồng đậu, tháng Ba trồng cà.', source: 'Ca dao Việt Nam' },
  { text: 'Mỗi ngày thêm một niềm vui, sống trọn khoảnh khắc an nhiên bên gia đình.', source: 'Lịch Việt Nam' },
  { text: 'Kiến tha lâu cũng đầy tổ.', source: 'Tục ngữ Việt Nam' },
  { text: 'Đoàn kết là sức mạnh, yêu thương là cội nguồn bình an.', source: 'Lịch Việt Nam' },
];
