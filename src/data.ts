import { NetworkNode, Connection, DeviceInfo } from './types';

export const INITIAL_NODES: NetworkNode[] = [
  {
    id: 'pcA',
    label: 'PC A',
    type: 'pc',
    ip: '192.168.1.10',
    mac: '00:1A:2B:3C:4D:0A',
    x: 120,
    y: 380,
    info: 'Máy tính cá nhân của học sinh A',
    description: 'Thiết bị đầu cuối gửi hoặc nhận dữ liệu trong mạng LAN.'
  },
  {
    id: 'pcB',
    label: 'PC B',
    type: 'pc',
    ip: '192.168.1.11',
    mac: '00:1A:2B:3C:4D:0B',
    x: 120,
    y: 250,
    info: 'Máy tính cá nhân của học sinh B',
    description: 'Thiết bị đầu cuối gửi hoặc nhận dữ liệu trong mạng LAN.'
  },
  {
    id: 'pcC',
    label: 'PC C',
    type: 'pc',
    ip: '192.168.1.12',
    mac: '00:1A:2B:3C:4D:0C',
    x: 120,
    y: 120,
    info: 'Máy tính cá nhân của học sinh C',
    description: 'Thiết bị đầu cuối gửi hoặc nhận dữ liệu trong mạng LAN.'
  },
  {
    id: 'ap',
    label: 'Access Point (AP)',
    type: 'ap',
    ip: 'Không có (Lớp 2)',
    mac: '00:1A:2B:3C:4D:E1',
    x: 280,
    y: 100,
    info: 'Điểm truy cập không dây (AP)',
    description: 'Bộ chuyển đổi tín hiệu mạng dây sang sóng vô tuyến (Wi-Fi) để phát cho thiết bị di động.'
  },
  {
    id: 'smartphone',
    label: 'Điện thoại',
    type: 'smartphone',
    ip: '192.168.1.50',
    mac: '00:1A:2B:3C:4D:50',
    x: 440,
    y: 100,
    info: 'Điện thoại di động kết nối không dây',
    description: 'Thiết bị di động sử dụng sóng Wi-Fi từ Access Point để truy cập mạng.'
  },
  {
    id: 'hub_switch',
    label: 'Thiết bị Trung tâm',
    type: 'switch', // dynamically displayed as Hub or Switch
    ip: 'Không có (Lớp 1/2)',
    mac: 'Không có / Có (Switch)',
    x: 280,
    y: 250,
    info: 'Thiết bị kết nối các máy tính trong mạng LAN',
    description: 'Có thể hoạt động như Hub (phát tán) hoặc Switch (chuyển mạch thông minh).'
  },
  {
    id: 'router',
    label: 'Router (Bộ định tuyến)',
    type: 'router',
    ip: '192.168.1.1 (Cổng LAN)\n10.0.0.1 (Cổng WAN)',
    mac: '00:1A:2B:3C:4D:01',
    x: 540,
    y: 250,
    info: 'Thiết bị định tuyến, kết nối các mạng khác nhau',
    description: 'Kết nối mạng LAN nội bộ với mạng bên ngoài (như Internet).'
  },
  {
    id: 'server',
    label: 'Máy chủ Web',
    type: 'server',
    ip: '8.8.8.8 (Mạng ngoài)',
    mac: '00:E0:4C:53:21:0A',
    x: 740,
    y: 250,
    info: 'Máy chủ chứa trang web học tập bên ngoài',
    description: 'Đại diện cho tài nguyên nằm trên mạng khác hoặc trên Internet toàn cầu.'
  }
];

export const CONNECTIONS: Connection[] = [
  { from: 'pcA', to: 'hub_switch', type: 'wired' },
  { from: 'pcB', to: 'hub_switch', type: 'wired' },
  { from: 'pcC', to: 'hub_switch', type: 'wired' },
  { from: 'ap', to: 'hub_switch', type: 'wired' },
  { from: 'hub_switch', to: 'router', type: 'wired' },
  { from: 'router', to: 'server', type: 'wired' }
];

export const DEVICE_INFOS: Record<string, DeviceInfo> = {
  hub: {
    name: 'Hub (Bộ tập trung)',
    vietnameseName: 'Bộ tập trung dữ liệu (Hub)',
    role: 'Kết nối các thiết bị trong mạng LAN bằng cách phát tán tín hiệu vật lý.',
    analogy: '📣 Loa phát thanh (Megaphone): Khi một người nói, tất cả mọi người xung quanh đều phải nghe thấy, dù thông tin đó chỉ dành riêng cho một người.',
    howItWorks: 'Khi nhận được dữ liệu từ một cổng, Hub đơn giản là sao chép và gửi gói dữ liệu đó ra tất cả các cổng còn lại (phát tán - broadcast). Gói tin không hề được chọn lọc. Thiết bị nhận sẽ tự kiểm tra xem IP/MAC có khớp với mình không, nếu không khớp sẽ tự hủy bỏ gói tin.',
    prosCons: 'Ưu điểm: Cấu tạo rất đơn giản, giá thành rẻ.\nNhược điểm: Gây lãng phí băng thông mạng, dễ xảy ra va chạm dữ liệu (collision), tính bảo mật cực kỳ kém vì máy khác có thể nghe lén gói tin.'
  },
  switch: {
    name: 'Switch (Bộ chuyển mạch)',
    vietnameseName: 'Bộ chuyển mạch thông minh (Switch)',
    role: 'Kết nối các thiết bị trong mạng LAN và chuyển tiếp dữ liệu một cách chọn lọc.',
    analogy: '✉️ Bưu tá gửi thư trực tiếp: Bưu tá xem địa chỉ ghi trên phong bì và chỉ giao thư tới chính xác hòm thư của người nhận.',
    howItWorks: 'Switch sở hữu một bảng địa chỉ MAC (bảng định vị). Khi nhận gói tin, Switch sẽ đọc địa chỉ MAC đích trong khung dữ liệu, tra cứu bảng để biết thiết bị đó đang cắm vào cổng nào, rồi chỉ chuyển dữ liệu duy nhất tới cổng đó. Các cổng khác hoàn toàn không nhận được dữ liệu thừa.',
    prosCons: 'Ưu điểm: Tiết kiệm băng thông, truyền dữ liệu nhanh, tránh va chạm dữ liệu, bảo mật cao.\nNhược điểm: Giá thành đắt hơn Hub, đòi hỏi chip xử lý thông minh hơn.'
  },
  router: {
    name: 'Router (Bộ định tuyến)',
    vietnameseName: 'Bộ định tuyến kết nối mạng (Router)',
    role: 'Kết nối hai hoặc nhiều mạng máy tính khác nhau (ví dụ mạng LAN gia đình với mạng Internet bên ngoài).',
    analogy: '✈️ Sân bay quốc tế / Cửa khẩu: Kiểm tra hộ chiếu (địa chỉ IP) và điều phối hành khách đi đúng tuyến đường hàng không sang các quốc gia khác.',
    howItWorks: 'Router hoạt động ở Lớp Mạng (Layer 3), nó đọc địa chỉ IP đích của gói tin. Nếu IP đích thuộc mạng khác, nó sẽ tìm tuyến đường tối ưu nhất trong "bảng định tuyến" để chuyển tiếp gói tin qua các mạng trung gian cho tới đích.',
    prosCons: 'Đặc trưng: Là cầu nối bắt buộc để truy cập Internet. Router cấp phát địa chỉ IP động (DHCP), bảo vệ mạng nội bộ bằng tường lửa (Firewall) và chuyển đổi địa chỉ mạng (NAT).'
  },
  ap: {
    name: 'Wireless Access Point (Bộ thu phát Wi-Fi)',
    vietnameseName: 'Điểm truy cập không dây (Access Point - AP)',
    role: 'Mở rộng mạng dây LAN thành mạng không dây, cho phép các thiết bị di động kết nối.',
    analogy: '📶 Thiết bị phát sóng loa không dây: Cắm dây nguồn nhạc từ âm ly và phát sóng nhạc ra toàn bộ phòng cho các tai nghe bluetooth nhận sóng.',
    howItWorks: 'AP được cắm dây cáp mạng trực tiếp vào Switch/Router để lấy tín hiệu mạng dây. Sau đó, nó chuyển đổi tín hiệu điện này thành sóng vô tuyến (Wi-Fi) để phát ra môi trường xung quanh. Các thiết bị di động (điện thoại, máy tính bảng, laptop) có card mạng không dây sẽ kết nối vào sóng này để tham gia mạng LAN.',
    prosCons: 'Lưu ý sư phạm: AP đơn thuần chỉ chuyển đổi có dây thành không dây (như một cái Switch không dây kéo dài). Nó không có chức năng cấp IP hay định tuyến Internet như Router Wi-Fi gia đình (thiết bị tích hợp 3-trong-1: Router + Switch + AP).'
  }
};

export const TEACHER_QUESTIONS = [
  {
    q: 'Các em hãy quan sát khi chọn chế độ Hub, dữ liệu gửi từ PC A tới PC C đã đi đến những thiết bị nào?',
    a: 'Dữ liệu đi tới Hub, sau đó lan truyền đồng loạt tới tất cả các máy tính khác trong mạng LAN (PC B, PC C, thậm chí cả Router và Access Point nếu có).'
  },
  {
    q: 'Tại sao PC B nhận được dữ liệu từ Hub nhưng lại hiển thị dấu gạch chéo đỏ (✗)?',
    a: 'Vì PC B kiểm tra thấy địa chỉ nhận của gói tin là của PC C chứ không phải của mình, nên PC B đã hủy bỏ gói tin đó.'
  },
  {
    q: 'Điểm khác biệt lớn nhất giữa Switch và Hub khi truyền dữ liệu là gì?',
    a: 'Hub gửi dữ liệu đến tất cả các cổng (gây lãng phí và mất an toàn), còn Switch thông minh hơn, chỉ gửi dữ liệu đến đúng cổng kết nối với máy nhận (PC C).'
  },
  {
    q: 'Khi PC A muốn truy cập Máy chủ Web ngoài Internet, tại sao dữ liệu bắt buộc phải đi qua Router?',
    a: 'Vì Máy chủ Web nằm ở một mạng khác (IP khác lớp mạng). Hub và Switch không thể chuyển tiếp dữ liệu ra ngoài mạng LAN. Chỉ có Router mới có khả năng định tuyến dữ liệu giữa các mạng khác nhau.'
  },
  {
    q: 'Thiết bị Access Point đóng vai trò gì trong sơ đồ mạng này?',
    a: 'Access Point giúp kết nối các thiết bị không dây (như điện thoại di động) vào mạng LAN có dây thông qua sóng Wi-Fi.'
  }
];
