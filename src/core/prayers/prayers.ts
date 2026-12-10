/**
 * Sổ Văn Khấn Cổ Truyền Việt Nam — tự động điền ngày Âm lịch, Can Chi,
 * tên tín chủ và thông tin người thân cho từng dịp lễ / ngày giỗ.
 */

import type { DayInfo } from '../lunar/calendar';
import type { CalendarEvent } from '../events/types';

export interface PrayerHostProfile {
  hostName: string; // Họ tên tín chủ (gia chủ)
  address: string;  // Địa chỉ ngụ tại
}

export interface PrayerContext {
  dayInfo: DayInfo;
  host: PrayerHostProfile;
  event?: CalendarEvent;
  yearsElapsed?: number;
}

export interface PrayerTemplate {
  id: string;
  title: string;
  occasion: string;
  category: 'gio' | 'hang_thang' | 'le_tet' | 'gia_su';
  render: (ctx: PrayerContext) => string;
}

function formatLunarPhrase(dayInfo: DayInfo): string {
  const dayStr = dayInfo.lunar.day <= 10 ? `mùng ${dayInfo.lunar.day}` : `ngày ${dayInfo.lunar.day}`;
  return `${dayStr} ${dayInfo.lunarMonthName.toLowerCase()} năm ${dayInfo.yearCanChi.label} (ngày ${dayInfo.dayCanChi.label}, tháng ${dayInfo.monthCanChi.label})`;
}

function hostNameOrPlaceholder(host: PrayerHostProfile): string {
  return host.hostName.trim() || '[Họ và tên tín chủ]';
}

function addressOrPlaceholder(host: PrayerHostProfile, fallback?: string): string {
  return host.address.trim() || fallback?.trim() || '[Địa chỉ gia đình]';
}

export const PRAYER_TEMPLATES: ReadonlyArray<PrayerTemplate> = [
  {
    id: 'ngay_gio',
    title: 'Văn khấn Ngày Giỗ (Cúng Giỗ Gia Tiên)',
    occasion: 'Cúng giỗ thường hằng năm tại gia',
    category: 'gio',
    render: ({ dayInfo, host, event, yearsElapsed }) => {
      const lunarPhrase = formatLunarPhrase(dayInfo);
      const relation = event?.honoreeRelation?.trim() || 'Hiển Khảo / Hiển Tỷ';
      const ancestorName = event?.honoreeName?.trim() || event?.title || '[Họ tên người quá cố]';
      const gioLan =
        yearsElapsed && yearsElapsed > 0 ? ` (nhân dịp giỗ lần thứ ${yearsElapsed})` : '';
      const addr = addressOrPlaceholder(host, event?.location);

      return `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương cảnh Thành hoàng chư vị Đại Vương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
Con kính lạy các ngài Thần linh, Thổ địa cai quản trong xứ này.
Con kính lạy Chư gia tiên Tổ khảo, Tổ tỷ nội ngoại hai bên.

Hôm nay là ${lunarPhrase}
(tức ngày ${dayInfo.solar.day} tháng ${dayInfo.solar.month} năm ${dayInfo.solar.year} Dương lịch).
Tại: ${addr}.

Tín chủ con là: ${hostNameOrPlaceholder(host)}, cùng toàn thể gia quyến con cháu.

Nhân ngày Chính Kỵ${gioLan} của ${relation}: ${ancestorName}.
Chúng con thành tâm sửa biện hương hoa, lễ vật, trầu cau, trà quả, mâm cơm canh thanh khiết thắp nén tâm hương dâng lên trước án.

Cúi xin hương linh ${relation} ${ancestorName} cùng liệt vị Tổ tiên nội ngoại hai bên rủ lòng thương xót, giáng phó linh sàng, chứng giám lòng thành, thụ hưởng lễ vật.

Nguyện cầu hương linh siêu sinh tịnh độ, phù hộ độ trì cho toàn thể con cháu gia quyến luôn được bình an, mạnh khỏe, hòa thuận, công việc hanh thông, vạn sự cát tường.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`;
    },
  },
  {
    id: 'mung1_ram',
    title: 'Văn khấn Mùng 1 & Ngày Rằm',
    occasion: 'Thắp hương gia tiên và Thổ Công hàng tháng',
    category: 'hang_thang',
    render: ({ dayInfo, host }) => {
      const isRam = dayInfo.lunar.day === 15;
      const occasionLabel = isRam ? 'ngày Rằm (Vọng)' : 'ngày Mùng Một (Sóc)';
      return `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
Con kính lạy ngài Bản gia Thổ địa Long Mạch Tôn thần.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, bá thúc huynh đệ, cô di tỷ muội nội ngoại gia tiên.

Hôm nay là ${formatLunarPhrase(dayInfo)}, nhân tiết ${occasionLabel}.
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Ngụ tại: ${addressOrPlaceholder(host)}.

Thành tâm sửa biện hương hoa, trà quả, lễ vật thanh khiết dâng lên trước án.
Kính mời Chư vị Tôn thần và Gia tiên tiền tổ giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật.

Cúi xin phù hộ độ trì cho gia đình chúng con tháng mới bình an, thân tâm an lạc, gia đạo hưng thịnh, tài lộc hanh thông, mọi việc thuận lợi.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.
Nam mô A Di Đà Phật! (3 lần)`;
    },
  },
  {
    id: 'ong_tao',
    title: 'Văn khấn Tiễn Ông Công Ông Táo',
    occasion: 'Ngày 23 tháng Chạp Âm lịch',
    category: 'le_tet',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Hôm nay là ${formatLunarPhrase(dayInfo)}.
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Ngụ tại: ${addressOrPlaceholder(host)}.

Nhân ngày 23 tháng Chạp, Táo Quân chuẩn bị cưỡi cá chép lên chầu Thiên Đình, chúng con thành tâm sắm sửa hương hoa, phẩm vật, mũ áo, cá chép kính dâng trước án.

Cúi xin Tôn thần thương xót, xá bỏ mọi lỗi lầm trong năm qua của gia đình, tấu trình điều lành, ban phúc lành bình an cho toàn gia bước sang năm mới an khang, thịnh vượng, thuận hòa.

Tín chủ chúng con lễ bạc tâm thành, kính cẩn cúi lạy.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'giao_thua',
    title: 'Văn khấn Đêm Giao Thừa (Trừ Tịch)',
    occasion: 'Thời khắc chuyển giao năm mới',
    category: 'le_tet',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.
Kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Kính lạy Ngài Cựu niên Hành khiển, Cựu niên Hành binh chi thần.
Kính lạy Ngài Đương niên Hành khiển, Đương niên Hành binh chi thần.
Kính lạy Ngài Bản cảnh Thành Hoàng, Bản gia Thổ địa, Táo Phủ Thần Quân.

Nay là phút giao thừa thiêng liêng, tiễn năm cũ qua, đón năm mới đến (${formatLunarPhrase(dayInfo)}).
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Ngụ tại: ${addressOrPlaceholder(host)}.

Chúng con thành tâm sửa biện hương hoa, lễ vật, rượu trà dâng lên trước án, kính tiễn vị Tôn thần năm cũ, cung nghênh vị Tôn thần năm mới giáng lâm chứng giám.

Nguyện cầu năm mới quốc thái dân an, gia đình hòa thuận, sức khỏe dồi dào, vạn sự cát tường như ý.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'vu_lan',
    title: 'Văn khấn Lễ Vu Lan (Rằm Tháng Bảy)',
    occasion: 'Mùa báo hiếu & cầu siêu gia tiên',
    category: 'le_tet',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Địa Tạng Vương Bồ Tát, Đức Mục Kiền Liên Tôn Giả.
Con kính lạy các cụ Tổ khảo, Tổ tỷ, cửu huyền thất tổ nội ngoại gia tiên.

Hôm nay là ${formatLunarPhrase(dayInfo)}, nhân mùa Vu Lan báo hiếu.
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Ngụ tại: ${addressOrPlaceholder(host)}.

Nhớ công ơn sinh thành dưỡng dục cao dày của cha mẹ, tổ tiên, chúng con thành tâm sắm sửa lễ chay tịnh, hương hoa đăng trà quả dâng lên trước án.

Cầu nguyện cho cha mẹ hiện tiền tăng long phúc thọ, thân tâm an lạc; cầu nguyện cho cửu huyền thất tổ, ông bà cha mẹ nhiều đời sớm siêu sinh về cõi lành.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'khai_truong',
    title: 'Văn khấn Khai Trương Cửa Hàng / Công Ty',
    occasion: 'Mở hàng đầu năm hoặc khai trương mới',
    category: 'gia_su',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Quan Đương niên Hành khiển, Thần linh Thổ địa, Tài Thần cai quản trong khu vực này.

Hôm nay là ${formatLunarPhrase(dayInfo)}
(ngày ${dayInfo.isHoangDao ? `Hoàng Đạo ${dayInfo.thanSat.name}` : dayInfo.thanSat.name}, ${dayInfo.truc.name}).
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Tại địa chỉ: ${addressOrPlaceholder(host)}.

Chúng con chọn được ngày lành tháng tốt, thành tâm sắm sửa hương hoa, trà quả, lễ vật kính dâng trước án, xin phép được khai trương khởi sự kinh doanh.

Cúi xin Chư vị Tôn thần, Tài Thần chứng giám lòng thành, phù hộ độ trì cho việc làm ăn thuận buồm xuôi gió, khách hàng tin yêu, buôn may bán đắt, tài lộc dồi dào, vạn sự hanh thông.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'nhap_trach',
    title: 'Văn khấn Nhập Trạch (Về Nhà Mới)',
    occasion: 'Chuyển vào nhà mới an cư',
    category: 'gia_su',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy các ngài Thần linh, Thổ địa, Táo Quân cai quản trong khu vực này.

Hôm nay là ${formatLunarPhrase(dayInfo)}.
Tín chủ con là: ${hostNameOrPlaceholder(host)}, cùng toàn thể gia quyến.
Hôm nay chọn được ngày lành tháng tốt, dọn đến cư ngụ tại ngôi nhà mới ở: ${addressOrPlaceholder(host)}.

Chúng con thành tâm sửa biện hương hoa, lễ vật, trầu cau, trà quả dâng lên trước án, kính cáo Chư vị Thần linh xin phép được nhập trạch an cư, đồng thời kính rước chân linh Gia tiên về ngự tại bàn thờ mới.

Cúi xin Chư vị Tôn thần và Gia tiên phù hộ độ trì cho gia đình chúng con vào nhà mới luôn ấm êm, mạnh khỏe, hòa thuận, làm ăn phát đạt, vạn sự bình an.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.
Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'tao_mo',
    title: 'Văn khấn Lễ Tảo Mộ (Thanh Minh / Cuối Năm)',
    occasion: 'Thăm viếng, tu sửa phần mộ tổ tiên',
    category: 'gio',
    render: ({ dayInfo, host }) => `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đương cảnh Thành Hoàng, ngài Sơn Thần, Thổ Địa, Long Mạch cai quản trong khu vực nghĩa trang này.
Con kính lạy hương linh Gia tiên tiền tổ họ nội, họ ngoại.

Hôm nay là ${formatLunarPhrase(dayInfo)}.
Tín chủ con là: ${hostNameOrPlaceholder(host)}
Ngụ tại: ${addressOrPlaceholder(host)}.

Nhân dịp tảo mộ tri ân, chúng con thành tâm sắm sửa hương hoa, trầu cau, trà quả kính dâng trước phần mộ, xin phép Chư vị Thổ Thần được dọn dẹp, phát quang, tu sửa phần mộ cho gia tiên được sạch sẽ, khang trang.

Cúi xin Chư vị Thần linh và hương linh Tổ tiên chứng giám lòng thành, phù hộ cho con cháu muôn đời hiếu nghĩa, bình an, mạnh khỏe.
Nam mô A Di Đà Phật! (3 lần)`,
  },
];
