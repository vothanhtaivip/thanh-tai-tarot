import * as Astronomy from 'astronomy-engine';
import {
  ASPECT_RULES,
  HOUSES_INFO,
  PLANETS_INFO,
  ZODIAC_SIGNS,
  type AspectRule,
  type PlanetInfo,
  type ZodiacElement,
  type ZodiacModality,
  type ZodiacSignInfo,
} from '../data/astrology/knowledge';

export type HouseSystem = 'placidus' | 'whole-sign' | 'equal';

export interface BirthInput {
  name: string;
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:mm
  utcOffset: number; // hours, e.g. 7
  lat: number;
  lon: number;
  cityLabel: string;
  houseSystem: HouseSystem;
}

export type DignityStatus = 'Chủ tinh (Domicile)' | 'Vượng (Exaltation)' | 'Hãm (Detriment)' | 'Suy (Fall)' | 'Bình thường';

export interface PlanetPlacement {
  id: string;
  info: PlanetInfo;
  longitude: number; // 0..360
  sign: ZodiacSignInfo;
  degreeInSign: number; // 0..30
  degFormatted: string; // e.g. 14°22'
  house: number; // 1..12
  isRetrograde: boolean;
  speedDegPerDay: number;
  dignity: DignityStatus;
  interpretation: string;
  trapNote: string;
}

export interface ChartAspect {
  p1Id: string;
  p1Name: string;
  p1Glyph: string;
  p2Id: string;
  p2Name: string;
  p2Glyph: string;
  rule: AspectRule;
  exactAngle: number;
  orb: number;
  orbFormatted: string;
  interpretation: string;
}

export interface NatalChartResult {
  input: BirthInput;
  utcDate: Date;
  ascendant: number;
  midheaven: number;
  descendant: number;
  ic: number;
  ascSign: ZodiacSignInfo;
  mcSign: ZodiacSignInfo;
  houseCusps: number[]; // length 12, index 0 = House 1 cusp
  planets: PlanetPlacement[];
  aspects: ChartAspect[];
  elements: Record<ZodiacElement, number>;
  modalities: Record<ZodiacModality, number>;
  stelliums: string[];
  big3Synthesis: {
    headline: string;
    coreDynamic: string;
    blindSpot: string;
    practicalAdvice: string;
  };
  elementAdvice: string;
}

export interface TransitAspect {
  transitPlanet: PlanetPlacement;
  natalPlanet: PlanetPlacement;
  rule: AspectRule;
  orb: number;
  orbFormatted: string;
  severity: 'Cao' | 'Trung bình' | 'Nhẹ';
  advice: string;
}

export interface TransitReport {
  targetDate: Date;
  currentPlanets: PlanetPlacement[];
  moonPhaseName: string;
  moonIlluminationPct: number;
  mercuryRetrograde: boolean;
  activeAspects: TransitAspect[];
  summaryHeadline: string;
  practicalGuidance: string[];
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function normDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function formatDegMin(degInSign: number): string {
  const totalMin = Math.round(degInSign * 60);
  const d = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${d}°${String(m).padStart(2, '0')}'`;
}

export function getSignFromLon(lon: number): ZodiacSignInfo {
  const idx = Math.floor(normDeg(lon) / 30) % 12;
  return ZODIAC_SIGNS[idx];
}

function getTrueObliquityRad(time: Astronomy.AstroTime): number {
  return Astronomy.e_tilt(time).tobl * DEG2RAD;
}

function getLocalSiderealRad(time: Astronomy.AstroTime, lonDeg: number): number {
  const gastHours = Astronomy.SiderealTime(time);
  const lstDeg = normDeg(gastHours * 15 + lonDeg);
  return lstDeg * DEG2RAD;
}

function calculateMidheaven(ramcRad: number, epsRad: number): number {
  const mcRad = Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(epsRad));
  return normDeg(mcRad * RAD2DEG);
}

function calculateAscendant(ramcRad: number, latRad: number, epsRad: number): number {
  const ascRad = Math.atan2(
    Math.cos(ramcRad),
    -(Math.sin(ramcRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
  );
  return normDeg(ascRad * RAD2DEG);
}

/**
 * Iterative Placidus intermediate cusp solver (for houses 11, 12, 2, 3)
 * Standard astronomical semi-arc method.
 */
function solvePlacidusCusp(
  ramcRad: number,
  latRad: number,
  epsRad: number,
  fraction: number, // 1/3 or 2/3
  isUpper: boolean // true for 11,12 (above horizon); false for 2,3 (below horizon)
): number {
  const ramcDeg = normDeg(ramcRad * RAD2DEG);
  // Initial guess in Right Ascension
  const offset = isUpper ? fraction * 90 : (1 + fraction) * 90;
  let raDeg = normDeg(ramcDeg + offset);

  for (let i = 0; i < 12; i++) {
    const raRad = raDeg * DEG2RAD;
    // Declination from ecliptic point with this RA: tan(dec) = sin(ra) * tan(eps)
    // Wait: on ecliptic, tan(dec) = sin(lon)*sin(eps)/... simpler: compute lon from ra first:
    const lonRad = Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(epsRad));
    const sinDec = Math.sin(lonRad) * Math.sin(epsRad);
    const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));
    const tanTerm = Math.tan(latRad) * Math.tan(decRad);
    if (Math.abs(tanTerm) >= 0.9999) {
      // Polar fallback
      return normDeg(lonRad * RAD2DEG);
    }
    const adRad = Math.asin(tanTerm); // Ascensional difference
    const adDeg = adRad * RAD2DEG;
    const semiArc = isUpper ? 90 + adDeg : 90 - adDeg;
    const newRa = isUpper
      ? normDeg(ramcDeg + fraction * semiArc)
      : normDeg(ramcDeg + 180 - fraction * semiArc);
    if (Math.abs(newRa - raDeg) < 0.0005) {
      raDeg = newRa;
      break;
    }
    raDeg = newRa;
  }

  const finalRaRad = raDeg * DEG2RAD;
  const cuspLonRad = Math.atan2(Math.sin(finalRaRad), Math.cos(finalRaRad) * Math.cos(epsRad));
  return normDeg(cuspLonRad * RAD2DEG);
}

function calculateHouseCusps(
  ramcRad: number,
  latDeg: number,
  epsRad: number,
  asc: number,
  mc: number,
  system: HouseSystem
): number[] {
  if (system === 'whole-sign') {
    const startSign = Math.floor(asc / 30) * 30;
    return Array.from({ length: 12 }, (_, i) => normDeg(startSign + i * 30));
  }
  if (system === 'equal' || Math.abs(latDeg) >= 66) {
    return Array.from({ length: 12 }, (_, i) => normDeg(asc + i * 30));
  }

  // Placidus
  const latRad = latDeg * DEG2RAD;
  const h1 = asc;
  const h10 = mc;
  const h7 = normDeg(asc + 180);
  const h4 = normDeg(mc + 180);

  const h11 = solvePlacidusCusp(ramcRad, latRad, epsRad, 1 / 3, true);
  const h12 = solvePlacidusCusp(ramcRad, latRad, epsRad, 2 / 3, true);
  const h2 = solvePlacidusCusp(ramcRad, latRad, epsRad, 2 / 3, false);
  const h3 = solvePlacidusCusp(ramcRad, latRad, epsRad, 1 / 3, false);

  const h5 = normDeg(h11 + 180);
  const h6 = normDeg(h12 + 180);
  const h8 = normDeg(h2 + 180);
  const h9 = normDeg(h3 + 180);

  return [h1, h2, h3, h4, h5, h6, h7, h8, h9, h10, h11, h12];
}

function findHouseForLongitude(lon: number, cusps: number[]): number {
  const l = normDeg(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    if (start < end) {
      if (l >= start && l < end) return i + 1;
    } else {
      // wraps around 360 -> 0
      if (l >= start || l < end) return i + 1;
    }
  }
  return 1;
}

/**
 * Exact Tropical Ecliptic Longitude of Date for any body
 */
function getTropicalLongitude(planetId: string, time: Astronomy.AstroTime): number {
  if (planetId === 'Sun') {
    return normDeg(Astronomy.SunPosition(time).elon);
  }
  if (planetId === 'Moon') {
    return normDeg(Astronomy.EclipticGeoMoon(time).lon);
  }
  if (planetId === 'NorthNode' || planetId === 'SouthNode') {
    // Meeus Mean Lunar Ascending Node (accurate to <0.01 deg)
    const jd = time.ut + 2451545.0;
    const T = (jd - 2451545.0) / 36525.0;
    const omega = normDeg(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
    return planetId === 'NorthNode' ? omega : normDeg(omega + 180);
  }

  const bodyMap: Record<string, Astronomy.Body> = {
    Mercury: Astronomy.Body.Mercury,
    Venus: Astronomy.Body.Venus,
    Mars: Astronomy.Body.Mars,
    Jupiter: Astronomy.Body.Jupiter,
    Saturn: Astronomy.Body.Saturn,
    Uranus: Astronomy.Body.Uranus,
    Neptune: Astronomy.Body.Neptune,
    Pluto: Astronomy.Body.Pluto,
  };

  const body = bodyMap[planetId];
  const vec = Astronomy.GeoVector(body, time, true);
  const rot = Astronomy.Rotation_EQJ_ECT(time);
  const ect = Astronomy.RotateVector(rot, vec);
  return normDeg(Math.atan2(ect.y, ect.x) * RAD2DEG);
}

function getDignity(info: PlanetInfo, signIndex: number): DignityStatus {
  if (info.domicile.includes(signIndex)) return 'Chủ tinh (Domicile)';
  if (info.exaltation.includes(signIndex)) return 'Vượng (Exaltation)';
  if (info.detriment.includes(signIndex)) return 'Hãm (Detriment)';
  if (info.fall.includes(signIndex)) return 'Suy (Fall)';
  return 'Bình thường';
}

function buildPlanetInterpretation(
  id: string,
  sign: ZodiacSignInfo,
  house: number,
  dignity: DignityStatus,
  isRx: boolean
): { interpretation: string; trapNote: string } {
  const houseInfo = HOUSES_INFO[house - 1];
  const rxNote =
    isRx && id !== 'NorthNode' && id !== 'SouthNode'
      ? ' (Nghịch hành Rx: năng lượng hướng vào nội tâm, cần kiểm tra kỹ và đi chậm hơn người khác ở mảng này nhưng chiều sâu tự soi chiếu lại cao hơn).'
      : '';
  const dignityNote =
    dignity === 'Chủ tinh (Domicile)' || dignity === 'Vượng (Exaltation)'
      ? ` Trạng thái ${dignity}: hành tinh hoạt động cực kỳ tự nhiên và phát huy đúng sở trường.`
      : dignity === 'Hãm (Detriment)' || dignity === 'Suy (Fall)'
      ? ` Trạng thái ${dignity}: năng lượng hành tinh không ở vùng thoải mái, đòi hỏi bạn phải rèn luyện có ý thức mới tránh phản tác dụng.`
      : '';

  switch (id) {
    case 'Sun':
      return {
        interpretation: `${sign.sunCore} Đặt tại ${houseInfo.name}: động lực sống và sự công nhận của bạn gắn chặt với mảng ${houseInfo.domain.toLowerCase()}.${dignityNote}`,
        trapNote: sign.sunTrap,
      };
    case 'Moon':
      return {
        interpretation: `${sign.moonCore} Đặt tại ${houseInfo.name}: cảm giác an toàn tâm lý chịu tác động trực tiếp từ ${houseInfo.domain.toLowerCase()}.${dignityNote}`,
        trapNote: sign.moonTrap,
      };
    case 'Mercury':
      return {
        interpretation: `${sign.mercuryStyle} Tại ${houseInfo.name}: tư duy của bạn thường xoay quanh ${houseInfo.domain.toLowerCase()}.${dignityNote}${rxNote}`,
        trapNote: isRx
          ? 'Thủy Tinh nghịch hành: dễ nghĩ nhiều hơn nói hoặc hay hiểu nhầm trong giao tiếp vội vàng — hãy viết ra rõ ràng.'
          : 'Đừng để cách suy nghĩ quen thuộc biến thành định kiến đóng khung.',
      };
    case 'Venus':
      return {
        interpretation: `${sign.venusStyle} Tại ${houseInfo.name}: bạn tìm thấy sự hài lòng, tình cảm và cơ hội thu hút giá trị qua ${houseInfo.domain.toLowerCase()}.${dignityNote}${rxNote}`,
        trapNote: isRx
          ? 'Kim Tinh nghịch hành: hay đánh giá lại giá trị bản thân và tiêu chuẩn yêu; đừng hạ giá trị mình chỉ để được công nhận.'
          : 'Tỉnh táo phân biệt giữa thứ thực sự có giá trị lâu dài và thứ chỉ đẹp mắt nhất thời.',
      };
    case 'Mars':
      return {
        interpretation: `${sign.marsStyle} Tại ${houseInfo.name}: bạn dồn nhiều năng lượng chiến đấu và tham vọng nhất vào ${houseInfo.domain.toLowerCase()}.${dignityNote}${rxNote}`,
        trapNote: isRx
          ? 'Hỏa Tinh nghịch hành: hay kìm nén cơn giận bên trong rồi bùng phát bất ngờ hoặc trì hoãn hành động trực diện.'
          : 'Kiểm soát sự nóng nảy ở khu vực Nhà này để không tự tạo xung đột không cần thiết.',
      };
    case 'Jupiter':
      return {
        interpretation: `Sao Mộc tại ${sign.nameVi} (${houseInfo.name}): cơ hội mở rộng và may mắn thực tế đến khi bạn phát huy chất ${sign.element.toLowerCase()} trong mảng ${houseInfo.domain.toLowerCase()}.${dignityNote}${rxNote}`,
        trapNote: 'Điểm mù của Sao Mộc là sự chủ quan, hứa quá đà hoặc tiêu xài/kỳ vọng phình to quá năng lực thật.',
      };
    case 'Saturn':
      return {
        interpretation: `${sign.saturnLesson} Tại ${houseInfo.name}: mảng ${houseInfo.domain.toLowerCase()} sẽ có thử thách và tiến độ chậm ở nửa đầu đời, nhưng nếu chịu kỷ luật thì đây lại là chỗ vững chắc nhất.${dignityNote}${rxNote}`,
        trapNote: 'Đừng né tránh trách nhiệm ở Nhà này — càng trốn thì bài kiểm tra càng khó hơn.',
      };
    case 'NorthNode':
      return {
        interpretation: `${sign.northNodePath} Tại ${houseInfo.name}: cuộc đời thúc đẩy bạn phát triển mạnh ở mảng ${houseInfo.domain.toLowerCase()}.`,
        trapNote: 'Ban đầu bước về hướng Bắc Giao sẽ thấy gượng gạo và sợ sai — đó là dấu hiệu bạn đang đi đúng hướng trưởng thành.',
      };
    case 'SouthNode':
      return {
        interpretation: `Nam Giao tại ${sign.nameVi} (${houseInfo.name}): kỹ năng và phản xạ quen thuộc từ sớm nằm ở ${houseInfo.domain.toLowerCase()}. Bạn làm khá mượt nhưng bám mãi sẽ thấy cạn năng lượng.`,
        trapNote: 'Dùng kỹ năng Nam Giao làm bàn đạp, không phải làm vùng trú ẩn cả đời.',
      };
    default:
      return {
        interpretation: `${PLANETS_INFO[id].nameVi} tại ${sign.nameVi} (${houseInfo.name}): tác động sâu sắc và dài hạn lên mảng ${houseInfo.domain.toLowerCase()}.${rxNote}`,
        trapNote: 'Các hành tinh vòng ngoài vận hành chậm nhưng tạo chuyển biến rất sâu — cần thích nghi linh hoạt thay vì chống đối.',
      };
  }
}

function buildAspectMeaning(p1: PlanetPlacement, p2: PlanetPlacement, rule: AspectRule): string {
  const pairKey = [p1.id, p2.id].sort().join('-');
  const hard = rule.type === 'Square' || rule.type === 'Opposition';

  const specific: Record<string, { hard: string; soft: string; conj: string }> = {
    'Moon-Sun': {
      hard: 'Nội tâm (Mặt Trăng) và mục tiêu lý trí (Mặt Trời) thường xuyên kéo ngược nhau: thứ bạn muốn đạt được lại dễ làm bạn kiệt quệ cảm xúc nếu không cân bằng.',
      soft: 'Lý trí và cảm xúc khá đồng nhất — bạn ít bị giằng xé nội tâm hơn đa số mọi người, dễ giữ phong độ ổn định.',
      conj: 'Cái tôi và cảm xúc hòa làm một: bạn sống rất thẳng với cảm nhận thật, nhưng đôi khi hơi khó tách mình ra để nhìn khách quan.',
    },
    'Mercury-Sun': {
      hard: 'Dễ có xu hướng bảo vệ quan điểm cá nhân quá gắt hoặc khó tách cái tôi khỏi ý kiến.',
      soft: 'Tư duy và mục tiêu sống đồng bộ tốt, giao tiếp rõ ràng.',
      conj: 'Tư duy sắc bén và gắn chặt bản sắc cá nhân — cẩn thận thói quen tự cho mình luôn đúng khi tranh luận.',
    },
    'Mars-Sun': {
      hard: 'Năng lượng hành động và cái tôi cực mạnh nhưng dễ bốc đồng, nóng tính, hay va chạm với cấp trên/quyền lực nếu thiếu kỷ luật.',
      soft: 'Ý chí thực thi tốt, nói là làm, có sức bền cạnh tranh lành mạnh.',
      conj: 'Động lực cá nhân rất mạnh và trực diện — cực hợp làm người tiên phong nhưng cần học cách hãm phanh.',
    },
    'Saturn-Sun': {
      hard: 'Tự đặt tiêu chuẩn cực kỳ khắt khe với bản thân, hay lo sợ thất bại hoặc cảm thấy phải chứng minh giá trị liên tục. Bù lại, càng lớn tuổi càng bản lĩnh.',
      soft: 'Kỷ luật tự giác rất tốt, biết lập kế hoạch dài hạn và giữ chữ tín.',
      conj: 'Tinh thần trách nhiệm rất cao, trưởng thành sớm nhưng dễ tự tạo áp lực nặng nề quá mức.',
    },
    'Moon-Venus': {
      hard: 'Nhu cầu cảm xúc và gu yêu/tiêu tiền dễ lệch pha — đôi khi chọn người yêu hoặc chi tiền để lấp khoảng trống tâm lý.',
      soft: 'Duyên dáng, dễ tạo thiện cảm, biết cách chăm sóc bản thân và duy trì quan hệ êm đẹp.',
      conj: 'Trái tim ấm áp, yêu cái đẹp và sự gắn kết, nhưng cần giữ ranh giới kẻo quá chiều lòng người khác.',
    },
    'Mars-Moon': {
      hard: 'Phản ứng cảm xúc cực nhanh và gắt — dễ nổi nóng, mất bình tĩnh khi bị chạm tự ái hoặc thiếu kiên nhẫn với người thân.',
      soft: 'Cảm xúc tiếp thêm động lực hành động quyết đoán, bảo vệ tốt những người quan trọng.',
      conj: 'Cảm xúc mãnh liệt đi thẳng ra hành động; cần kênh xả năng lượng (thể thao/công việc) để không trút lên người gần.',
    },
    'Moon-Saturn': {
      hard: 'Kìm nén cảm xúc, khó tin tưởng hoàn toàn và hay tự gồng mình tỏ ra ổn dù bên trong rất mệt. Cần học cách chia sẻ đúng người.',
      soft: 'Cảm xúc ổn định, điềm đạm, đáng tin cậy trong khủng hoảng.',
      conj: 'Trưởng thành cảm xúc sớm, thực tế nhưng dễ có xu hướng bi quan hoặc quá nghiêm khắc với chính mình.',
    },
    'Mars-Venus': {
      hard: 'Sức hút tình cảm mạnh nhưng dễ xảy ra căng thẳng giữa nhu cầu lãng mạn và sự bốc đồng/cái tôi trong yêu đương.',
      soft: 'Cân bằng tốt giữa sự mềm mại và chủ động, sức hút cá nhân tự nhiên rất tốt.',
      conj: 'Đam mê cao, sáng tạo mạnh, yêu rõ ràng và giàu năng lượng.',
    },
    'Saturn-Venus': {
      hard: 'Thận trọng, thậm chí hơi tự ti trong tình yêu và tài chính; yêu muộn hoặc kỹ tính nhưng một khi đã chọn thì rất bền.',
      soft: 'Chung thủy, thực tế trong tình cảm và quản lý tiền bạc cực kỳ kỷ luật.',
      conj: 'Rất nghiêm túc trong cam kết và tiền bạc; tránh quá khô khan hoặc sợ tổn thương mà đóng lòng.',
    },
    'Mars-Saturn': {
      hard: 'Cảm giác vừa đạp ga vừa đạp phanh: muốn bứt phá nhanh nhưng hay gặp lực cản hoặc tự nghi ngờ. Rèn được sự kiên nhẫn thì sức công phá cực lớn.',
      soft: 'Sức bền tuyệt vời, làm việc có chiến lược và chịu áp lực cực tốt.',
      conj: 'Ý chí thép, kỷ luật hành động gắt — cẩn thận dồn nén ức chế quá lâu.',
    },
  };

  if (specific[pairKey]) {
    if (rule.type === 'Conjunction') return specific[pairKey].conj;
    return hard ? specific[pairKey].hard : specific[pairKey].soft;
  }

  return `${p1.info.nameVi} ${rule.nameVi.toLowerCase()} ${p2.info.nameVi}: ${rule.generalMeaning}`;
}

export function calculateNatalChart(input: BirthInput): NatalChartResult {
  // Parse local birth date/time into exact UTC Date
  const [year, month, day] = input.dateStr.split('-').map(Number);
  const [hour, minute] = input.timeStr.split(':').map(Number);
  const utcMs = Date.UTC(year, month - 1, day, hour, minute) - input.utcOffset * 3600 * 1000;
  const utcDate = new Date(utcMs);

  const time = Astronomy.MakeTime(utcDate);
  const timeNext = Astronomy.MakeTime(new Date(utcMs + 2 * 3600 * 1000)); // +2 hours for speed/Rx check

  const epsRad = getTrueObliquityRad(time);
  const ramcRad = getLocalSiderealRad(time, input.lon);
  const latRad = input.lat * DEG2RAD;

  const midheaven = calculateMidheaven(ramcRad, epsRad);
  const ascendant = calculateAscendant(ramcRad, latRad, epsRad);
  const descendant = normDeg(ascendant + 180);
  const ic = normDeg(midheaven + 180);

  const houseCusps = calculateHouseCusps(
    ramcRad,
    input.lat,
    epsRad,
    ascendant,
    midheaven,
    input.houseSystem
  );

  const planetOrder = [
    'Sun', 'Moon', 'Mercury', 'Venus', 'Mars',
    'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto',
    'NorthNode', 'SouthNode',
  ];

  const planets: PlanetPlacement[] = planetOrder.map((id) => {
    const lon = getTropicalLongitude(id, time);
    const lonNext = getTropicalLongitude(id, timeNext);
    let diff = lonNext - lon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const speedDegPerDay = diff * 12;
    const isRetrograde = id !== 'Sun' && id !== 'Moon' && speedDegPerDay < 0;

    const sign = getSignFromLon(lon);
    const degreeInSign = lon % 30;
    const house = findHouseForLongitude(lon, houseCusps);
    const info = PLANETS_INFO[id];
    const dignity = getDignity(info, sign.index);
    const { interpretation, trapNote } = buildPlanetInterpretation(id, sign, house, dignity, isRetrograde);

    return {
      id,
      info,
      longitude: lon,
      sign,
      degreeInSign,
      degFormatted: formatDegMin(degreeInSign),
      house,
      isRetrograde,
      speedDegPerDay,
      dignity,
      interpretation,
      trapNote,
    };
  });

  // Calculate Aspects (between main 10 planets + NorthNode)
  const aspectCandidates = planets.filter((p) => p.id !== 'SouthNode');
  const aspects: ChartAspect[] = [];

  for (let i = 0; i < aspectCandidates.length; i++) {
    for (let j = i + 1; j < aspectCandidates.length; j++) {
      const p1 = aspectCandidates[i];
      const p2 = aspectCandidates[j];
      let delta = Math.abs(p1.longitude - p2.longitude);
      if (delta > 180) delta = 360 - delta;

      for (const rule of ASPECT_RULES) {
        // Slightly tighter orb for outer-to-outer planets
        const isBothOuter = p1.info.category === 'outer' && p2.info.category === 'outer';
        const maxOrb = isBothOuter ? Math.max(4, rule.orb - 2) : rule.orb;
        const orb = Math.abs(delta - rule.angle);
        if (orb <= maxOrb) {
          aspects.push({
            p1Id: p1.id,
            p1Name: p1.info.nameVi,
            p1Glyph: p1.info.glyph,
            p2Id: p2.id,
            p2Name: p2.info.nameVi,
            p2Glyph: p2.info.glyph,
            rule,
            exactAngle: delta,
            orb,
            orbFormatted: formatDegMin(orb),
            interpretation: buildAspectMeaning(p1, p2, rule),
          });
          break;
        }
      }
    }
  }

  // Sort aspects by tightest orb (most powerful first)
  aspects.sort((a, b) => a.orb - b.orb);

  // Elements & Modalities (10 main planets + Ascendant)
  const elements: Record<ZodiacElement, number> = { Lửa: 0, Đất: 0, Khí: 0, Nước: 0 };
  const modalities: Record<ZodiacModality, number> = { 'Tiên phong': 0, 'Cố định': 0, 'Linh hoạt': 0 };
  const signCounts: Record<string, number> = {};
  const houseCounts: Record<number, number> = {};

  const ascSign = getSignFromLon(ascendant);
  const mcSign = getSignFromLon(midheaven);

  const main10 = planets.slice(0, 10);
  for (const p of main10) {
    elements[p.sign.element]++;
    modalities[p.sign.modality]++;
    signCounts[p.sign.nameVi] = (signCounts[p.sign.nameVi] || 0) + 1;
    houseCounts[p.house] = (houseCounts[p.house] || 0) + 1;
  }
  elements[ascSign.element]++;
  modalities[ascSign.modality]++;

  // Detect Stelliums (3+ main planets in same sign or house)
  const stelliums: string[] = [];
  for (const [sName, cnt] of Object.entries(signCounts)) {
    if (cnt >= 3) stelliums.push(`Tụ tinh (Stellium) ${cnt} hành tinh tại cung ${sName} — năng lượng cung này chi phối cực mạnh bản đồ sao của bạn.`);
  }
  for (const [hNum, cnt] of Object.entries(houseCounts)) {
    if (cnt >= 3) {
      const hInfo = HOUSES_INFO[Number(hNum) - 1];
      stelliums.push(`Tụ tinh ${cnt} hành tinh tại ${hInfo.name} — trọng tâm cuộc đời dồn rất nặng vào mảng ${hInfo.domain.toLowerCase()}.`);
    }
  }

  // Element balance blunt advice
  const elEntries = (Object.entries(elements) as [ZodiacElement, number][]).sort((a, b) => b[1] - a[1]);
  const topEl = elEntries[0];
  const zeroEls = elEntries.filter(([, c]) => c === 0).map(([e]) => e);
  const elSummaryMap: Record<ZodiacElement, string> = {
    Lửa: 'Trội Lửa: mạnh về khởi xướng, tự tin và hành động nhanh, nhưng cần học cách hạ nhiệt và giữ kỷ luật đường dài.',
    Đất: 'Trội Đất: thực tế, bền bỉ, coi trọng kết quả đo được, nhưng dễ bảo thủ và ngại rủi ro đổi mới.',
    Khí: 'Trội Khí: tư duy sắc, giao tiếp nhanh và khách quan, nhưng dễ overthinking hoặc tách rời cảm xúc thật.',
    Nước: 'Trội Nước: trực giác và chiều sâu cảm xúc rất mạnh, nhưng dễ bị tâm trạng và môi trường xung quanh cuốn đi.',
  };
  const lackMap: Record<ZodiacElement, string> = {
    Lửa: 'Khuyết Lửa (dễ thiếu bứt phá ban đầu, cần rèn thói quen hành động trước khi quá hoàn hảo).',
    Đất: 'Khuyết Đất (dễ thiếu kế hoạch tài chính/sinh hoạt thực tế — bắt buộc dùng checklist và ngân sách cụ thể).',
    Khí: 'Khuyết Khí (dễ quyết định theo cảm tính/thói quen mà ít lùi lại phân tích khách quan).',
    Nước: 'Khuyết Nước (dễ ngại chạm vào cảm xúc yếu mềm hoặc thiếu kiên nhẫn với người nhạy cảm).',
  };
  let elementAdvice = elSummaryMap[topEl[0]];
  if (zeroEls.length > 0) {
    elementAdvice += ' ' + zeroEls.map((e) => lackMap[e]).join(' ');
  }

  // Big 3 Candid Synthesis
  const sun = planets[0];
  const moon = planets[1];
  const sunMoonSameEl = sun.sign.element === moon.sign.element;
  const lcFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const big3Synthesis = {
    headline: `Mặt Trời ${sun.sign.nameVi} • Mặt Trăng ${moon.sign.nameVi} • Cung Mọc ${ascSign.nameVi}`,
    coreDynamic: sunMoonSameEl
      ? `Mặt Trời (${sun.sign.nameVi}) và Mặt Trăng (${moon.sign.nameVi}) cùng nguyên tố ${sun.sign.element}, tạo ra sự nhất quán khá cao giữa điều bạn muốn trở thành và nhu cầu cảm xúc bên trong. Bên ngoài, Cung Mọc ${ascSign.nameVi} tạo lớp giao diện: ${lcFirst(ascSign.risingCore)}`
      : `Cấu trúc nội tâm có độ lệch thú vị: Mặt Trời ${sun.sign.nameVi} (${sun.sign.element}) kéo bạn đi theo hướng ${lcFirst(sun.sign.sunCore)} Trong khi đó, Mặt Trăng ${moon.sign.nameVi} (${moon.sign.element}) lại vận hành theo nhu cầu: ${lcFirst(moon.sign.moonCore)} Còn người ngoài lần đầu gặp sẽ thấy lớp vỏ Cung Mọc ${ascSign.nameVi}: ${ascSign.risingCore}`,
    blindSpot: `Bẫy lớn nhất của bộ ba này: ${sun.sign.sunTrap} Đồng thời khi áp lực lên cao, Mặt Trăng ${moon.sign.nameVi} dễ kích hoạt phản xạ: ${moon.sign.moonTrap}`,
    practicalAdvice: `Đừng chỉ sống theo lớp vỏ Cung Mọc ${ascSign.nameVi} để làm vừa lòng xã hội. Hãy dùng kỷ luật ở ${HOUSES_INFO[planets[6].house - 1].name} (Sao Thổ ${planets[6].sign.nameVi}) làm khung xương và chủ động chăm sóc nhu cầu thật của Mặt Trăng ${moon.sign.nameVi} để giữ hiệu suất bền vững.`,
  };

  return {
    input,
    utcDate,
    ascendant,
    midheaven,
    descendant,
    ic,
    ascSign,
    mcSign,
    houseCusps,
    planets,
    aspects,
    elements,
    modalities,
    stelliums,
    big3Synthesis,
    elementAdvice,
  };
}

/**
 * Live Transit Calculator: compares sky at targetDate against a user's Natal Chart
 */
export function calculateTransits(natal: NatalChartResult, targetDate: Date = new Date()): TransitReport {
  const time = Astronomy.MakeTime(targetDate);
  const timeNext = Astronomy.MakeTime(new Date(targetDate.getTime() + 2 * 3600 * 1000));

  const ids = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];
  const currentPlanets: PlanetPlacement[] = ids.map((id) => {
    const lon = getTropicalLongitude(id, time);
    const lonNext = getTropicalLongitude(id, timeNext);
    let diff = lonNext - lon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const speed = diff * 12;
    const isRx = id !== 'Sun' && id !== 'Moon' && speed < 0;
    const sign = getSignFromLon(lon);
    const houseInNatal = findHouseForLongitude(lon, natal.houseCusps);
    const info = PLANETS_INFO[id];
    const dignity = getDignity(info, sign.index);
    return {
      id,
      info,
      longitude: lon,
      sign,
      degreeInSign: lon % 30,
      degFormatted: formatDegMin(lon % 30),
      house: houseInNatal,
      isRetrograde: isRx,
      speedDegPerDay: speed,
      dignity,
      interpretation: `Đang đi qua ${HOUSES_INFO[houseInNatal - 1].name} của bạn.`,
      trapNote: '',
    };
  });

  // Moon phase
  const phaseDeg = Astronomy.MoonPhase(time); // 0..360
  const illum = Astronomy.Illumination(Astronomy.Body.Moon, time);
  const moonIlluminationPct = Math.round(illum.phase_fraction * 100);
  let moonPhaseName = 'Trăng Non (New Moon)';
  if (phaseDeg >= 22.5 && phaseDeg < 67.5) moonPhaseName = 'Trăng Lưỡi Liềm Đầu Tháng (Waxing Crescent)';
  else if (phaseDeg >= 67.5 && phaseDeg < 112.5) moonPhaseName = 'Trăng Bán Nguyệt Đầu (First Quarter)';
  else if (phaseDeg >= 112.5 && phaseDeg < 157.5) moonPhaseName = 'Trăng Khuyết Đang Lớn (Waxing Gibbous)';
  else if (phaseDeg >= 157.5 && phaseDeg < 202.5) moonPhaseName = 'Trăng Tròn (Full Moon)';
  else if (phaseDeg >= 202.5 && phaseDeg < 247.5) moonPhaseName = 'Trăng Khuyết Sau Rằm (Waning Gibbous)';
  else if (phaseDeg >= 247.5 && phaseDeg < 292.5) moonPhaseName = 'Trăng Bán Nguyệt Cuối (Last Quarter)';
  else if (phaseDeg >= 292.5 && phaseDeg < 337.5) moonPhaseName = 'Trăng Tàn (Waning Crescent)';

  const mercuryRetrograde = currentPlanets.find((p) => p.id === 'Mercury')?.isRetrograde ?? false;

  // Compute tight Transit-to-Natal Aspects (orb <= 3.0° for real impact, <= 2.0° for Moon)
  const natalTargets = natal.planets.slice(0, 7); // Sun..Saturn
  const activeAspects: TransitAspect[] = [];

  for (const tp of currentPlanets) {
    const maxOrb = tp.id === 'Moon' ? 2.0 : 3.0;
    for (const np of natalTargets) {
      let delta = Math.abs(tp.longitude - np.longitude);
      if (delta > 180) delta = 360 - delta;

      for (const rule of ASPECT_RULES) {
        const orb = Math.abs(delta - rule.angle);
        if (orb <= maxOrb) {
          const isHeavyTransit = ['Saturn', 'Uranus', 'Neptune', 'Pluto', 'Jupiter'].includes(tp.id);
          const isHard = rule.type === 'Square' || rule.type === 'Opposition';
          const severity: TransitAspect['severity'] =
            isHeavyTransit && orb <= 2.0 ? 'Cao' : isHard || orb <= 1.2 ? 'Trung bình' : 'Nhẹ';

          const advice = isHard
            ? `Quá cảnh ${tp.info.nameVi} tạo góc căng (${rule.nameVi}) tới ${np.info.nameVi} gốc của bạn: áp lực thực tế ở mảng ${HOUSES_INFO[np.house - 1].domain.toLowerCase()}. Đừng phản ứng bốc đồng — đây là bài kiểm tra sự tỉnh táo.`
            : rule.type === 'Conjunction'
            ? `Quá cảnh ${tp.info.nameVi} trùng tụ ${np.info.nameVi} gốc: kích hoạt mạnh chủ đề ${HOUSES_INFO[np.house - 1].domain.toLowerCase()}. Tận dụng cao điểm năng lượng này để xử lý dứt điểm việc quan trọng.`
            : `Quá cảnh ${tp.info.nameVi} tạo góc thuận (${rule.nameVi}) tới ${np.info.nameVi} gốc: dòng chảy thuận lợi cho ${HOUSES_INFO[np.house - 1].domain.toLowerCase()}. Chủ động tận dụng thay vì ngồi chờ.`;

          activeAspects.push({
            transitPlanet: tp,
            natalPlanet: np,
            rule,
            orb,
            orbFormatted: formatDegMin(orb),
            severity,
            advice,
          });
          break;
        }
      }
    }
  }

  activeAspects.sort((a, b) => a.orb - b.orb);

  const hardCount = activeAspects.filter(
    (a) => a.rule.type === 'Square' || a.rule.type === 'Opposition'
  ).length;
  const softCount = activeAspects.filter(
    (a) => a.rule.type === 'Trine' || a.rule.type === 'Sextile'
  ).length;

  const summaryHeadline =
    hardCount > softCount
      ? 'Nhịp vận hôm nay có ma sát cao — ưu tiên kỷ luật và phòng thủ'
      : softCount > hardCount
      ? 'Nhịp vận hôm nay hanh thông — nên chủ động đẩy việc quan trọng'
      : 'Nhịp vận cân bằng — thích hợp duy trì tiến độ và rà soát chi tiết';

  const practicalGuidance: string[] = [];
  if (mercuryRetrograde) {
    practicalGuidance.push(
      'Sao Thủy đang Nghịch Hành (Mercury Rx): đọc kỹ hợp đồng, sao lưu dữ liệu, xác nhận lại lịch hẹn/tin nhắn quan trọng để tránh hiểu nhầm.'
    );
  }
  const transitMoon = currentPlanets[1];
  practicalGuidance.push(
    `Mặt Trăng hôm nay ở ${transitMoon.sign.nameVi} (đi qua Nhà ${transitMoon.house} của bạn) — ${moonPhaseName} (${moonIlluminationPct}%). Trọng tâm cảm xúc trong ngày nghiêng về: ${HOUSES_INFO[transitMoon.house - 1].domain.toLowerCase()}.`
  );
  if (activeAspects.length === 0) {
    practicalGuidance.push(
      'Không có góc chiếu quá cảnh gắt nào chạm trực tiếp hành tinh gốc hôm nay — một ngày khá yên để tập trung vào kế hoạch thường nhật mà không bị ngoại cảnh quấy nhiễu.'
    );
  } else {
    practicalGuidance.push(
      `Góc chiếu tác động sát nhất: ${activeAspects[0].transitPlanet.info.nameVi} ${activeAspects[0].rule.glyph} ${activeAspects[0].natalPlanet.info.nameVi} gốc (sai số ${activeAspects[0].orbFormatted}).`
    );
  }

  return {
    targetDate,
    currentPlanets,
    moonPhaseName,
    moonIlluminationPct,
    mercuryRetrograde,
    activeAspects: activeAspects.slice(0, 12),
    summaryHeadline,
    practicalGuidance,
  };
}
