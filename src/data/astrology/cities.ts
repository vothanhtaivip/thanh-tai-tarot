export interface CityOption {
  name: string;
  country: string;
  lat: number;
  lon: number;
  utcOffset: number; // standard hours offset (e.g. +7 for Vietnam)
}

export const CITIES: CityOption[] = [
  // Việt Nam
  { name: 'TP. Hồ Chí Minh', country: 'Việt Nam', lat: 10.8231, lon: 106.6297, utcOffset: 7 },
  { name: 'Hà Nội', country: 'Việt Nam', lat: 21.0285, lon: 105.8542, utcOffset: 7 },
  { name: 'Đà Nẵng', country: 'Việt Nam', lat: 16.0544, lon: 108.2022, utcOffset: 7 },
  { name: 'Hải Phòng', country: 'Việt Nam', lat: 20.8449, lon: 106.6881, utcOffset: 7 },
  { name: 'Cần Thơ', country: 'Việt Nam', lat: 10.0452, lon: 105.7469, utcOffset: 7 },
  { name: 'Huế', country: 'Việt Nam', lat: 16.4637, lon: 107.5909, utcOffset: 7 },
  { name: 'Nha Trang', country: 'Việt Nam', lat: 12.2388, lon: 109.1967, utcOffset: 7 },
  { name: 'Đà Lạt', country: 'Việt Nam', lat: 11.9404, lon: 108.4583, utcOffset: 7 },
  { name: 'Vũng Tàu', country: 'Việt Nam', lat: 10.346, lon: 107.0843, utcOffset: 7 },
  { name: 'Biên Hòa (Đồng Nai)', country: 'Việt Nam', lat: 10.9447, lon: 106.8243, utcOffset: 7 },
  { name: 'Thủ Dầu Một (Bình Dương)', country: 'Việt Nam', lat: 10.9804, lon: 106.6519, utcOffset: 7 },
  { name: 'Buôn Ma Thuột (Đắk Lắk)', country: 'Việt Nam', lat: 12.6667, lon: 108.05, utcOffset: 7 },
  { name: 'Quy Nhơn (Bình Định)', country: 'Việt Nam', lat: 13.7829, lon: 109.2197, utcOffset: 7 },
  { name: 'Vinh (Nghệ An)', country: 'Việt Nam', lat: 18.6796, lon: 105.6813, utcOffset: 7 },
  { name: 'Thanh Hóa', country: 'Việt Nam', lat: 19.8067, lon: 105.7852, utcOffset: 7 },
  { name: 'Hạ Long (Quảng Ninh)', country: 'Việt Nam', lat: 20.9599, lon: 107.0425, utcOffset: 7 },
  { name: 'Bắc Ninh', country: 'Việt Nam', lat: 21.1861, lon: 106.0763, utcOffset: 7 },
  { name: 'Thái Nguyên', country: 'Việt Nam', lat: 21.5672, lon: 105.8252, utcOffset: 7 },
  { name: 'Nam Định', country: 'Việt Nam', lat: 20.4388, lon: 106.1621, utcOffset: 7 },
  { name: 'Hải Dương', country: 'Việt Nam', lat: 20.9373, lon: 106.3146, utcOffset: 7 },
  { name: 'Ninh Bình', country: 'Việt Nam', lat: 20.2506, lon: 105.9745, utcOffset: 7 },
  { name: 'Quảng Ngãi', country: 'Việt Nam', lat: 15.1214, lon: 108.8044, utcOffset: 7 },
  { name: 'Phan Thiết (Bình Thuận)', country: 'Việt Nam', lat: 10.9289, lon: 108.1021, utcOffset: 7 },
  { name: 'Pleiku (Gia Lai)', country: 'Việt Nam', lat: 13.9833, lon: 108.0, utcOffset: 7 },
  { name: 'Mỹ Tho (Tiền Giang)', country: 'Việt Nam', lat: 10.36, lon: 106.36, utcOffset: 7 },
  { name: 'Long Xuyên (An Giang)', country: 'Việt Nam', lat: 10.3864, lon: 105.4352, utcOffset: 7 },
  { name: 'Rạch Giá (Kiên Giang)', country: 'Việt Nam', lat: 10.0125, lon: 105.0809, utcOffset: 7 },
  { name: 'Cà Mau', country: 'Việt Nam', lat: 9.1768, lon: 105.1524, utcOffset: 7 },
  { name: 'Lào Cai', country: 'Việt Nam', lat: 22.4856, lon: 103.9707, utcOffset: 7 },
  { name: 'Lạng Sơn', country: 'Việt Nam', lat: 21.8537, lon: 106.7615, utcOffset: 7 },
  // Quốc tế phổ biến
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, utcOffset: 8 },
  { name: 'Bangkok', country: 'Thái Lan', lat: 13.7563, lon: 100.5018, utcOffset: 7 },
  { name: 'Tokyo', country: 'Nhật Bản', lat: 35.6762, lon: 139.6503, utcOffset: 9 },
  { name: 'Seoul', country: 'Hàn Quốc', lat: 37.5665, lon: 126.978, utcOffset: 9 },
  { name: 'Taipei', country: 'Đài Loan', lat: 25.033, lon: 121.5654, utcOffset: 8 },
  { name: 'Sydney', country: 'Úc', lat: -33.8688, lon: 151.2093, utcOffset: 10 },
  { name: 'Melbourne', country: 'Úc', lat: -37.8136, lon: 144.9631, utcOffset: 10 },
  { name: 'London', country: 'Anh', lat: 51.5072, lon: -0.1276, utcOffset: 0 },
  { name: 'Paris', country: 'Pháp', lat: 48.8566, lon: 2.3522, utcOffset: 1 },
  { name: 'Berlin', country: 'Đức', lat: 52.52, lon: 13.405, utcOffset: 1 },
  { name: 'New York', country: 'Mỹ', lat: 40.7128, lon: -74.006, utcOffset: -5 },
  { name: 'Los Angeles', country: 'Mỹ', lat: 34.0522, lon: -118.2437, utcOffset: -8 },
  { name: 'San Francisco', country: 'Mỹ', lat: 37.7749, lon: -122.4194, utcOffset: -8 },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832, utcOffset: -5 },
];
