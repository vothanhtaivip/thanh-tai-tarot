import {
  ASTRAL_HOUSE_BY_ID,
  MONTH_CARDS,
  TEA_SYMBOL_DECK,
} from '../data/tealeaf/deck';
import type {
  AstralHouseId,
  DrawnTeaCard,
  ProximityPair,
  TeaReadingSynthesis,
  TeaSpreadId,
  TeaSymbolCard,
} from '../data/tealeaf/types';

export interface TeaSpreadMeta {
  id: TeaSpreadId;
  name: string;
  nameEn: string;
  cardCountLabel: string;
  description: string;
  bestFor: string;
}

export const TEA_SPREADS: TeaSpreadMeta[] = [
  {
    id: 'astral-pyramid',
    name: 'Kim Tự Tháp Astral House (1 + 9 Lá)',
    nameEn: 'Astral House Pyramid',
    cardCountLabel: '1 Chủ đề + 9 Biểu tượng',
    description:
      'Trải bài trứ danh chuẩn Rae Hepburn: đặt 1 trong 6 lá Astral House ở đỉnh, rút 9 lá tròn xếp thành 3 tầng (2 – 3 – 4) soi từ hiện tại tới 6 tháng tới.',
    bestFor: 'Hỏi sâu 1 mảng cụ thể (Tình yêu, Tài chính, Sự nghiệp, Hôn nhân, Hạnh phúc, Thành công).',
  },
  {
    id: 'coming-week',
    name: 'Dự Báo 7 Ngày Tới (Coming Week)',
    nameEn: 'The Coming Week',
    cardCountLabel: '7 Lá (7 ngày)',
    description:
      'Rút 7 lá biểu tượng đại diện từng ngày trong tuần tới để biết ngày nào có lộc/cơ hội chốt việc, ngày nào có bẫy cần né.',
    bestFor: 'Lên lịch hành động thực tế cho tuần mới, tránh rủi ro ngắn hạn.',
  },
  {
    id: 'coming-year',
    name: 'Vòng Tròn 12 Tháng Tới (Coming Year)',
    nameEn: 'The Coming Year Clockwork',
    cardCountLabel: '12 Tháng × 4 Tuần (48 Lá) hoặc 12 Lá',
    description:
      'Xếp 12 lá Tháng theo vòng tròn chiều kim đồng hồ bắt đầu từ tháng hiện tại, mỗi tháng soi diễn biến từng tuần chuẩn tách trà cổ điển.',
    bestFor: 'Hoạch định kế hoạch cả năm, biết rõ tháng nào bứt tốc – tháng nào phòng thủ.',
  },
  {
    id: 'quick-three',
    name: 'Hỏi Nhanh Sự Kiện (3 Lá Trà Lá)',
    nameEn: 'Quick 3-Leaf Event Check',
    cardCountLabel: '3 Lá',
    description:
      'Gọn, sắc và đi thẳng vào sự kiện: Nguyên nhân gốc → Biến cố / Yếu tố xen ngang → Kết quả thực tế.',
    bestFor: 'Câu hỏi nhanh về 1 sự việc, kèo làm ăn, chuyến đi hoặc tin tức sắp tới.',
  },
];

/**
 * Stir the circular Tea Leaf deck in the golden pouch (cryptographically fair Fisher-Yates)
 */
export function stirTeaPouch(deck: TeaSymbolCard[] = TEA_SYMBOL_DECK): TeaSymbolCard[] {
  const arr = [...deck];
  const buf = new Uint32Array(arr.length);
  crypto.getRandomValues(buf);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = buf[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Build ordered 12 months clockwise starting from current month (authentic Coming Year rule)
 */
export function getClockwiseMonthsFromNow(startMonth = new Date().getMonth() + 1) {
  const ordered = [];
  for (let i = 0; i < 12; i++) {
    const m = ((startMonth - 1 + i) % 12) + 1;
    ordered.push(MONTH_CARDS[m - 1]);
  }
  return ordered;
}

/**
 * Deal a complete spread according to authentic Tea Leaf rules
 */
export function dealTeaSpread(
  spreadId: TeaSpreadId,
  options?: { yearMode?: 'full-48' | 'compact-12'; startMonth?: number }
): DrawnTeaCard[] {
  const stirred = stirTeaPouch(TEA_SYMBOL_DECK);

  if (spreadId === 'astral-pyramid') {
    // 2 cards Row 1 (Near), 3 cards Row 2 (Mid), 4 cards Row 3 (Outcome/Longer term)
    const labels = [
      'Tầng 1 • Hiện tại (1)',
      'Tầng 1 • Hiện tại (2)',
      'Tầng 2 • Diễn biến (1)',
      'Tầng 2 • Diễn biến (2)',
      'Tầng 2 • Diễn biến (3)',
      'Tầng 3 • Kết cục (1)',
      'Tầng 3 • Kết cục (2)',
      'Tầng 3 • Kết cục (3)',
      'Tầng 3 • Kết cục (4)',
    ];
    const tiers = [1, 1, 2, 2, 2, 3, 3, 3, 3];
    return labels.map((slotLabel, idx) => ({
      card: stirred[idx],
      slotLabel,
      tier: tiers[idx],
    }));
  }

  if (spreadId === 'coming-week') {
    const days = ['Ngày 1 (Hôm nay/Mai)', 'Ngày 2', 'Ngày 3', 'Ngày 4', 'Ngày 5', 'Ngày 6', 'Ngày 7'];
    return days.map((slotLabel, idx) => ({
      card: stirred[idx],
      slotLabel,
      tier: idx + 1,
    }));
  }

  if (spreadId === 'coming-year') {
    const months = getClockwiseMonthsFromNow(options?.startMonth);
    const perMonth = options?.yearMode === 'compact-12' ? 1 : 4;
    const drawn: DrawnTeaCard[] = [];
    let cursor = 0;
    months.forEach((m, mIdx) => {
      for (let w = 1; w <= perMonth; w++) {
        drawn.push({
          card: stirred[cursor++],
          slotLabel: perMonth === 1 ? `${m.nameVi} (Trọng tâm)` : `${m.nameVi} • Tuần ${w}`,
          tier: mIdx + 1, // 1..12 clockwise slot
          subIndex: w,
        });
      }
    });
    return drawn;
  }

  // quick-three
  const quickLabels = ['1. Nguyên Nhân / Hiện Trạng', '2. Biến Cố / Tác Động', '3. Kết Quả Thực Tế'];
  return quickLabels.map((slotLabel, idx) => ({
    card: stirred[idx],
    slotLabel,
    tier: idx + 1,
  }));
}

/**
 * Evaluate authentic Tasseography Proximity Rule between adjacent cards
 */
function analyzeProximityPair(a: DrawnTeaCard, b: DrawnTeaCard): ProximityPair | null {
  const p1 = a.card.polarity;
  const p2 = b.card.polarity;
  const pairLabel = `${a.card.nameVi} ↔ ${b.card.nameVi}`;

  if (p1 === 'positive' && p2 === 'positive') {
    return {
      pairLabel,
      interactionType: 'Cộng hưởng mạnh',
      explanation: `Hai biểu tượng cát đứng liền nhau (${a.card.nameVi} & ${b.card.nameVi}): thuận lợi được nhân đôi — cơ hội mở ra khá rõ và dễ chốt được kết quả thật.`,
    };
  }
  if ((p1 === 'positive' && p2 === 'caution') || (p1 === 'caution' && p2 === 'positive')) {
    const good = p1 === 'positive' ? a.card : b.card;
    const warn = p1 === 'caution' ? a.card : b.card;
    return {
      pairLabel,
      interactionType: 'Cảnh báo đi kèm cơ hội',
      explanation: `Luật Âm–Dương lân cận: ${good.nameVi} (cơ hội) đi sát ${warn.nameVi} (cảnh báo) — có lợi ích thật nhưng buộc phải kiểm soát rủi ro "${warn.shortOracle.toLowerCase()}" kẻo được trước mất sau.`,
    };
  }
  if (p1 === 'caution' && p2 === 'caution') {
    return {
      pairLabel,
      interactionType: 'Áp lực chồng áp lực',
      explanation: `Hai lá cảnh báo liền kề (${a.card.nameVi} & ${b.card.nameVi}): vùng nguy hiểm cao nhất của trải bài — tuyệt đối không chủ quan hay quyết định nóng vội ở nhịp này.`,
    };
  }
  return null;
}

/**
 * Synthesize authentic Tea Leaf Reading (Yin/Yang balance + Proximity clusters + Direct Verdict)
 */
export function synthesizeTeaReading(params: {
  spreadId: TeaSpreadId;
  drawnCards: DrawnTeaCard[];
  astralHouseId?: AstralHouseId;
  question: string;
}): TeaReadingSynthesis {
  const { spreadId, drawnCards, astralHouseId, question } = params;

  let positiveCount = 0;
  let cautionCount = 0;
  let neutralCount = 0;

  let weightedScore = 0;
  let totalWeight = 0;

  drawnCards.forEach((dc, idx) => {
    if (dc.card.polarity === 'positive') positiveCount++;
    else if (dc.card.polarity === 'caution') cautionCount++;
    else neutralCount++;

    // Later tier/outcome cards weigh slightly more
    const w = idx >= drawnCards.length - 2 ? 1.4 : 1.0;
    const val = dc.card.polarity === 'positive' ? 1 : dc.card.polarity === 'caution' ? -1.15 : 0.1;
    weightedScore += val * w;
    totalWeight += w;
  });

  const score = totalWeight > 0 ? Math.max(-100, Math.min(100, Math.round((weightedScore / totalWeight) * 100))) : 0;

  let verdictBadge: TeaReadingSynthesis['verdictBadge'];
  if (score >= 35) verdictBadge = 'CÁT LỢI / THUẬN ĐÀ';
  else if (score >= 5) verdictBadge = 'CƠ HỘI KÈM ĐIỀU KIỆN';
  else if (score >= -30) verdictBadge = 'CẦN THẬN TRỌNG / CHỜ NHỊP';
  else verdictBadge = 'CẢNH BÁO RỦI RO CAO';

  // Yin & Yang balance note
  const total = drawnCards.length;
  const yinYangNote =
    positiveCount > cautionCount * 1.5
      ? `Năng lượng Dương (Thuận lợi: ${positiveCount}/${total}) áp đảo năng lượng Âm (Cảnh báo: ${cautionCount}/${total}): cục diện nghiêng rõ về phía có lợi, nhưng vẫn nên để ý ${cautionCount} điểm cảnh báo để không vấp ngã phút chót.`
      : cautionCount > positiveCount
      ? `Năng lượng Âm (Cảnh báo: ${cautionCount}/${total}) nhiều hơn năng lượng Dương (${positiveCount}/${total}): theo luật Trà Lá, đây KHÔNG phải "xui xẻo định sẵn" mà là báo động sớm để bạn né bẫy, giữ tiền và điều chỉnh chiến lược kịp lúc.`
      : `Âm – Dương đan xen (${positiveCount} Cát / ${cautionCount} Cảnh báo / ${neutralCount} Trung tính): đúng quy luật thực tế — cơ hội và thử thách đi song song, người giữ kỷ luật tốt sẽ hốt được phần lợi.`;

  // Proximity pairs (check adjacent cards within same tier or sequence)
  const proximityPairs: ProximityPair[] = [];
  for (let i = 0; i < drawnCards.length - 1; i++) {
    if (spreadId === 'astral-pyramid' && drawnCards[i].tier !== drawnCards[i + 1].tier) continue;
    if (spreadId === 'coming-year' && drawnCards[i].tier !== drawnCards[i + 1].tier) continue;
    const pair = analyzeProximityPair(drawnCards[i], drawnCards[i + 1]);
    if (pair) proximityPairs.push(pair);
    if (proximityPairs.length >= 4) break;
  }

  const house = astralHouseId ? ASTRAL_HOUSE_BY_ID[astralHouseId] : undefined;
  const lastCard = drawnCards[drawnCards.length - 1]?.card;
  const firstCaution = drawnCards.find((d) => d.card.polarity === 'caution')?.card;
  const firstPositive = drawnCards.find((d) => d.card.polarity === 'positive')?.card;

  const subjectPrefix = question.trim()
    ? `Trực tiếp vào câu hỏi "${question.trim()}": `
    : house
    ? `Xoay quanh nhà chủ đề ${house.nameVi} (${house.nameEn}): `
    : '';

  const directVerdict = `${subjectPrefix}Trải bài Trà Lá chốt hướng **${verdictBadge}** (${
    score > 0 ? `+${score}` : score
  }/100). ${
    firstPositive ? `Điểm sáng rõ nhất nằm ở ${firstPositive.nameVi} (${firstPositive.shortOracle.toLowerCase()}). ` : ''
  }${
    firstCaution
      ? `Ngược lại, rủi ro phải canh chừng nhất là ${firstCaution.nameVi}: ${firstCaution.hardTruth}`
      : lastCard
      ? `Kết cục nghiêng về ${lastCard.nameVi}: ${lastCard.realisticMeaning}`
      : ''
  }`;

  let timelineSummary = '';
  if (spreadId === 'astral-pyramid') {
    const t1 = drawnCards.filter((d) => d.tier === 1).map((d) => d.card.nameVi).join(' + ');
    const t2 = drawnCards.filter((d) => d.tier === 2).map((d) => d.card.nameVi).join(', ');
    const t3 = drawnCards.filter((d) => d.tier === 3).map((d) => d.card.nameVi).join(', ');
    timelineSummary = `Mạch thời gian Kim Tự Tháp: Giai đoạn gần (1–2 tuần) xoay quanh ${t1} → Trung hạn (1–2 tháng) chuyển sang ${t2} → Chốt giai đoạn (3–6 tháng) hội tụ ở ${t3}.`;
  } else if (spreadId === 'coming-week') {
    const bestDay = drawnCards.find((d) => d.card.polarity === 'positive');
    const warnDay = drawnCards.find((d) => d.card.polarity === 'caution');
    timelineSummary = `Trong 7 ngày tới: ${
      bestDay ? `Ngày thuận nhất để đẩy việc là ${bestDay.slotLabel} (${bestDay.card.nameVi}). ` : ''
    }${warnDay ? `Ngày cần cẩn trọng lời nói/tiền bạc nhất là ${warnDay.slotLabel} (${warnDay.card.nameVi}).` : 'Cả tuần tương đối êm, thích hợp giữ đều tiến độ.'}`;
  } else if (spreadId === 'coming-year') {
    const bestSlot = drawnCards.find((d) => d.card.polarity === 'positive');
    const warnSlot = drawnCards.find((d) => d.card.polarity === 'caution');
    timelineSummary = `Toàn cảnh 12 tháng tới: ${
      bestSlot ? `Nhịp mở lộc/cơ hội nổi bật xuất hiện ở ${bestSlot.slotLabel} (${bestSlot.card.nameVi}). ` : ''
    }${warnSlot ? `Nhịp cần phòng thủ rõ nhất nằm ở ${warnSlot.slotLabel} (${warnSlot.card.nameVi}).` : ''}`;
  } else {
    timelineSummary = `Chuỗi sự kiện: ${drawnCards.map((d) => d.card.nameVi).join(' → ')}.`;
  }

  const hardTruths = drawnCards
    .filter((d) => d.card.polarity === 'caution')
    .slice(0, 3)
    .map((d) => `[${d.slotLabel} — ${d.card.nameVi}]: ${d.card.hardTruth}`);
  if (hardTruths.length === 0 && drawnCards[0]) {
    hardTruths.push(`[${drawnCards[0].slotLabel} — ${drawnCards[0].card.nameVi}]: ${drawnCards[0].card.hardTruth}`);
  }

  const actionSteps = Array.from(new Set(drawnCards.slice(0, 6).map((d) => d.card.action))).slice(0, 4);

  return {
    verdictBadge,
    score,
    positiveCount,
    cautionCount,
    neutralCount,
    yinYangNote,
    directVerdict,
    timelineSummary,
    proximityPairs,
    hardTruths,
    actionSteps,
  };
}

/**
 * Build authentic Tea Leaf Reader prompt for /api/read
 */
export function buildTeaLeafReaderPrompt(params: {
  spreadName: string;
  question: string;
  astralHouseId?: AstralHouseId;
  drawnCards: DrawnTeaCard[];
  synthesis: TeaReadingSynthesis;
}): { system: string; user: string } {
  const { spreadName, question, astralHouseId, drawnCards, synthesis } = params;
  const house = astralHouseId ? ASTRAL_HOUSE_BY_ID[astralHouseId] : undefined;

  const system = `Bạn là một Reader chuyên đọc bài Trà Lá (Tea Leaf Fortune Cards — hệ Rae Hepburn & Tasseography cổ điển) giàu kinh nghiệm thực chiến tại Việt Nam.
Giọng điệu: Thẳng thắn, thực tế, sắc bén như một Reader thật ngồi đối diện tư vấn 1-1 — tuyệt đối KHÔNG thảo mai, KHÔNG an ủi sáo rỗng, KHÔNG nói nước đôi.

QUY TẮC BẮT BUỘC:
1. **KẾT LUẬN TRỰC DIỆN** ngay đoạn mở đầu: trả lời thẳng vào câu hỏi của khách (Có/Không/Nên/Cần né gì) dựa trên tỷ lệ Âm–Dương và các biểu tượng nổi bật nhất.
2. **ĐỌC MẠCH LIÊN KẾT BIỂU TƯỢNG (LUẬT LÂN CẬN & THỜI GIAN)**: Nối các biểu tượng đứng cạnh nhau thành bức tranh sự kiện đời thực (tiền bạc, người xuất hiện, tin tức, biến cố), không liệt kê rời rạc như từ điển.
3. **DỰ BÁO CỤ THỂ SẮP TỚI GẶP GÌ**: Nêu rõ cơ hội thật cần bắt, rủi ro/con người cụ thể cần tránh và mốc thời gian theo tầng Kim Tự Tháp / Ngày / Tháng.
4. **ĐIỂM MÙ & 3 HÀNH ĐỘNG CỤ THỂ LÀM NGAY**.
Trả lời bằng tiếng Việt tự nhiên, mạch lạc, dùng markdown gọn gàng.`;

  const cardsSample = drawnCards.slice(0, 16); // cap for 48-card full year to keep prompt crisp
  const cardsText = cardsSample
    .map(
      (dc, i) =>
        `${i + 1}. [${dc.slotLabel}]: ${dc.card.nameVi} (${dc.card.nameEn}) | ${
          dc.card.polarity === 'positive' ? 'Dương/Cát' : dc.card.polarity === 'caution' ? 'Âm/Cảnh báo' : 'Trung tính'
        } | Nhóm: ${dc.card.category} | Thông điệp gốc: "${dc.card.shortOracle}"`
    )
    .join('\n');

  const user = `THÔNG TIN TRẢI BÀI TRÀ LÁ (TEA LEAF):
- Kiểu trải bài: ${spreadName} (${drawnCards.length} lá biểu tượng)
${house ? `- Nhà chủ đề (Astral House): ${house.nameVi} (${house.nameEn}) — ${house.tagline}` : ''}
- Câu hỏi của khách: "${question.trim() || '(Khách xem tổng quan thực tế theo chủ đề đã chọn)'}"
- Cân bằng Âm–Dương: ${synthesis.positiveCount} Cát / ${synthesis.cautionCount} Cảnh báo / ${synthesis.neutralCount} Trung tính (Chỉ số: ${synthesis.score}/100)

CÁC LÁ BIỂU TƯỢNG ĐÃ RÚT:
${cardsText}${drawnCards.length > 16 ? `\n...(và ${drawnCards.length - 16} lá tiếp theo trong vòng 12 tháng)` : ''}

TƯƠNG TÁC LÂN CẬN NỔI BẬT:
${synthesis.proximityPairs.map((p) => `- ${p.pairLabel}: ${p.interactionType}`).join('\n') || '- Phân bố đều.'}

Hãy luận giải thực tế, sắc bén và trả lời thẳng vào câu hỏi của tôi ngay bây giờ.`;

  return { system, user };
}

/**
 * Offline fallback generator for Tea Leaf Reader
 */
export function generateLocalTeaLeafReading(params: {
  spreadName: string;
  question: string;
  astralHouseId?: AstralHouseId;
  drawnCards: DrawnTeaCard[];
  synthesis: TeaReadingSynthesis;
}): string {
  const { spreadName, astralHouseId, drawnCards, synthesis } = params;
  const house = astralHouseId ? ASTRAL_HOUSE_BY_ID[astralHouseId] : undefined;

  const lines: string[] = [];
  lines.push(`### 1. Kết luận trực diện (${synthesis.verdictBadge})`);
  lines.push(synthesis.directVerdict);

  lines.push(`\n### 2. Mạch biểu tượng nổi bật (${spreadName}${house ? ` — Nhà ${house.nameVi}` : ''})`);
  drawnCards.slice(0, 9).forEach((dc) => {
    const tag = dc.card.polarity === 'positive' ? 'Cát' : dc.card.polarity === 'caution' ? 'Cảnh báo' : 'Trung tính';
    lines.push(`- **${dc.slotLabel} — ${dc.card.nameVi} (${tag}):** ${dc.card.realisticMeaning}`);
  });

  if (synthesis.proximityPairs.length > 0) {
    lines.push(`\n**Tương tác biểu tượng đứng cạnh nhau:**`);
    synthesis.proximityPairs.slice(0, 2).forEach((p) => {
      lines.push(`- **${p.pairLabel} (${p.interactionType}):** ${p.explanation}`);
    });
  }

  lines.push(`\n### 3. Dự báo nhịp thời gian & Điểm mù`);
  lines.push(`- ${synthesis.timelineSummary}`);
  synthesis.hardTruths.forEach((t) => lines.push(`- **Cảnh báo thẳng:** ${t}`));

  lines.push(`\n### 4. Việc cần làm ngay`);
  synthesis.actionSteps.forEach((a, i) => lines.push(`- **Bước ${i + 1}:** ${a}`));

  return lines.join('\n');
}
