import {
  FULL_TAROT_DECK,
  type DrawnCard,
  type ElementalDignityNote,
  type ReadingSynthesis,
  type TarotCard,
  type TarotContext,
  type TarotElement,
  type ToneMode,
  type VerdictBadge,
} from '../data/tarot';

/**
 * Cryptographically fair Fisher-Yates shuffle
 */
export function shuffleDeck(deck: TarotCard[] = FULL_TAROT_DECK): TarotCard[] {
  const arr = [...deck];
  const randomBuffer = new Uint32Array(arr.length);
  crypto.getRandomValues(randomBuffer);

  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomBuffer[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Cut the deck at a chosen ratio (0.15 to 0.85) like a physical reading
 */
export function cutDeck(deck: TarotCard[], ratio = 0.5): TarotCard[] {
  const clamped = Math.max(0.15, Math.min(0.85, ratio));
  const splitIndex = Math.floor(deck.length * clamped);
  return [...deck.slice(splitIndex), ...deck.slice(0, splitIndex)];
}

/**
 * Roll upright vs reversed using crypto RNG (~32% reversed when enabled, matching standard physical reading)
 */
export function rollReversed(allowReversed: boolean): boolean {
  if (!allowReversed) return false;
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return (buf[0] % 100) < 32;
}

/**
 * Authentic Golden Dawn Elemental Dignities rule:
 * - Active Friendly: Fire + Air (fan the flames, fast action + clear thought)
 * - Passive Friendly: Water + Earth (nourishing, grounded emotion + real results)
 * - Hostile / Weakening: Fire + Water (steam/conflict, passion vs emotion), Air + Earth (theory vs practicality friction)
 * - Same element: Amplified / Intense
 * - Neutral: Fire + Earth, Air + Water
 */
function evaluateElementPair(a: TarotElement, b: TarotElement): {
  relation: ElementalDignityNote['relation'];
  note: string;
} {
  if (a === b) {
    const map: Record<TarotElement, string> = {
      Lửa: 'Lửa gặp Lửa: năng lượng hành động và cái tôi bị khuếch đại mạnh — rất nhanh nhưng dễ nóng vội.',
      Nước: 'Nước gặp Nước: cảm xúc và trực giác dâng cao — sâu sắc nhưng dễ bị tình cảm chi phối lý trí.',
      Khí: 'Khí gặp Khí: tư duy phân tích cực sắc — rõ ràng nhưng dễ rơi vào overthinking hoặc tranh luận gay gắt.',
      Đất: 'Đất gặp Đất: cực kỳ thực tế và bền bỉ — kết quả chắc chắn nhưng có nguy cơ chậm chạp, bảo thủ.',
    };
    return { relation: 'Tương trợ (Mạnh lên)', note: map[a] };
  }

  const pair = [a, b].sort().join('+');
  if (pair === 'Khí+Lửa') {
    return {
      relation: 'Tương trợ (Mạnh lên)',
      note: 'Khí thổi bùng Lửa: ý tưởng đi kèm hành động quyết liệt. Hai lá này cộng hưởng tạo tốc độ và đột phá rất mạnh.',
    };
  }
  if (pair === 'Nước+Đất') {
    return {
      relation: 'Tương trợ (Mạnh lên)',
      note: 'Nước tưới mát Đất: cảm xúc/mong muốn được chuyển hóa thành kết quả thực tế bền vững, rất lành mạnh.',
    };
  }
  if (pair === 'Lửa+Nước') {
    return {
      relation: 'Xung khắc (Triệt tiêu)',
      note: 'Lửa gặp Nước (Xung khắc): giữa ý chí hành động và cảm xúc nội tâm đang kéo giật nhau, dễ tạo cảm giác mâu thuẫn hoặc bốc hơi động lực.',
    };
  }
  if (pair === 'Khí+Đất') {
    return {
      relation: 'Xung khắc (Triệt tiêu)',
      note: 'Khí gặp Đất (Xung khắc): kế hoạch/lý thuyết trên đầu đang va chạm với giới hạn thực tế (tiền bạc, thời gian, con người). Cần hạ kỳ vọng xuống mặt đất.',
    };
  }
  return {
    relation: 'Trung tính',
    note: `${a} đi cùng ${b}: hai năng lượng bổ sung vừa phải, không triệt tiêu nhau nhưng cần bạn chủ động điều phối nhịp độ.`,
  };
}

export const CONTEXT_LABELS: Record<TarotContext, string> = {
  general: 'Tổng quan đời sống',
  love: 'Tình cảm & Mối quan hệ',
  career: 'Sự nghiệp & Công việc',
  finance: 'Tài chính & Đầu tư',
  decision: 'Ra quyết định quan trọng',
};

/**
 * Authentic Tarot polarity score per card (-2 strong warning/NO .. +2 strong green/YES)
 * Based on traditional Rider-Waite Yes/No & outcome rules.
 */
function getCardPolarity(card: TarotCard, isReversed: boolean): number {
  const strongPositive = new Set([
    'major-01', 'major-03', 'major-07', 'major-10', 'major-17', 'major-19', 'major-21',
    'wands-01', 'wands-04', 'wands-06', 'wands-08',
    'cups-01', 'cups-02', 'cups-03', 'cups-09', 'cups-10',
    'swords-01',
    'pentacles-01', 'pentacles-03', 'pentacles-06', 'pentacles-08', 'pentacles-09', 'pentacles-10',
  ]);
  const mildPositive = new Set([
    'major-00', 'major-04', 'major-05', 'major-06', 'major-08', 'major-11', 'major-14', 'major-20',
    'wands-02', 'wands-03', 'wands-11', 'wands-12', 'wands-13', 'wands-14',
    'cups-06', 'cups-11', 'cups-12', 'cups-13', 'cups-14',
    'swords-06', 'swords-11', 'swords-13', 'swords-14',
    'pentacles-02', 'pentacles-07', 'pentacles-11', 'pentacles-12', 'pentacles-13', 'pentacles-14',
  ]);
  const strongNegative = new Set([
    'major-15', 'major-16',
    'wands-10',
    'cups-05', 'cups-07',
    'swords-03', 'swords-05', 'swords-07', 'swords-08', 'swords-09', 'swords-10',
    'pentacles-05',
  ]);
  const pauseOrCaution = new Set([
    'major-02', 'major-09', 'major-12', 'major-13', 'major-18',
    'wands-05', 'wands-07', 'wands-09',
    'cups-04', 'cups-08',
    'swords-02', 'swords-04', 'swords-12',
    'pentacles-04',
  ]);

  let base = 0;
  if (strongPositive.has(card.id)) base = 2;
  else if (mildPositive.has(card.id)) base = 1;
  else if (strongNegative.has(card.id)) base = -2;
  else if (pauseOrCaution.has(card.id)) base = -0.6;

  if (!isReversed) return base;
  // Reversed rules:
  // Positive cards reversed -> delayed/blocked/conditional (-0.6 to -1)
  // Strongly negative cards reversed (e.g. Devil Rev, 8 Swords Rev, 5 Pents Rev, 10 Swords Rev) -> escaping/lessening (+0.4)
  if (base >= 1.5) return -0.7;
  if (base > 0) return -0.9;
  if (base <= -1.5) return -0.4; // still risky/recovering, not an automatic yes
  return -1.1;
}

type QuestionIntent = 'should_i' | 'choice' | 'person' | 'future' | 'general';

function detectQuestionIntent(question: string): QuestionIntent {
  const q = question.toLowerCase();
  if (/(hay là|chọn|giữa .* và|hoặc)/.test(q)) return 'choice';
  if (/(có nên|nên không|nên làm|được không|có ổn không|có đáng|nên đi|nên nghỉ|nên mua|nên đầu tư|nên tiếp tục)/.test(q)) {
    return 'should_i';
  }
  if (/(người ấy|anh ấy|cô ấy|họ có|crush|người yêu|ex|người cũ|quay lại|thích tôi|yêu tôi|đối phương)/.test(q)) {
    return 'person';
  }
  if (/(tương lai|sắp tới|tháng tới|quý tới|năm nay|gặp gì|ra sao|diễn biến|kết quả|bao giờ|khi nào)/.test(q)) {
    return 'future';
  }
  return 'general';
}

function computeTimingHint(outcomeCard: TarotCard, isReversed: boolean): string {
  const speedDelay = isReversed ? ' (nhưng vì lá kết quả đang Ngược nên tiến độ sẽ bị kéo chậm hơn dự tính do trì hoãn hoặc thiếu dữ kiện)' : '';
  switch (outcomeCard.element) {
    case 'Lửa':
      return `Nhịp thời gian (Nguyên tố Lửa — nhanh): chuyển biến có thể lộ rõ trong vài ngày đến 2–4 tuần tới${speedDelay}.`;
    case 'Khí':
      return `Nhịp thời gian (Nguyên tố Khí — trung bình nhanh): thông tin/quyết định sẽ rõ ràng trong khoảng 2–6 tuần tới${speedDelay}.`;
    case 'Nước':
      return `Nhịp thời gian (Nguyên tố Nước — theo chu kỳ cảm xúc): cần khoảng 1–3 tháng để tình huống chín muồi và lộ bản chất thật${speedDelay}.`;
    case 'Đất':
      return `Nhịp thời gian (Nguyên tố Đất — chậm mà chắc): kết quả thực tế đo đếm được thường mất từ 3–6 tháng (1–2 quý) tích lũy mới thấy rõ${speedDelay}.`;
  }
}

export function synthesizeReading(
  drawnCards: DrawnCard[],
  context: TarotContext,
  question: string,
  tone: ToneMode
): ReadingSynthesis {
  const total = drawnCards.length;
  const elementCounts: Record<TarotElement, number> = { Lửa: 0, Nước: 0, Khí: 0, Đất: 0 };
  let majorCount = 0;
  let reversedCount = 0;
  let courtCount = 0;
  const minorNumberFreq: Record<number, number> = {};

  for (const dc of drawnCards) {
    elementCounts[dc.card.element]++;
    if (dc.card.arcana === 'major') majorCount++;
    else {
      if (dc.card.number >= 11) courtCount++;
      minorNumberFreq[dc.card.number] = (minorNumberFreq[dc.card.number] || 0) + 1;
    }
    if (dc.isReversed) reversedCount++;
  }

  // 1. Major Arcana Ratio (Authentic Tarot rule)
  const majorRatio = majorCount / total;
  let majorRatioNote = '';
  if (majorCount === 0) {
    majorRatioNote =
      '100% Ẩn Phụ (Minor Arcana): Chuyện này hoàn toàn là vấn đề đời thường do cách bạn hành xử và quản lý hàng ngày quyết định — không có "định mệnh" hay thế lực bí ẩn nào cản bạn cả. Đổi hành động là đổi kết quả.';
  } else if (majorRatio >= 0.6) {
    majorRatioNote = `Có tới ${majorCount}/${total} lá Ẩn Chính (Major Arcana): Đây KHÔNG phải chuyện nhỏ thoáng qua. Bạn đang đứng trước một bước ngoặt lớn hoặc bài học cốt lõi buộc phải đối diện — càng né thì tình huống càng lặp lại gắt hơn.`;
  } else {
    majorRatioNote = `Tỷ lệ ${majorCount}/${total} lá Ẩn Chính cân bằng với Ẩn Phụ: Có một trục chuyển biến quan trọng đang diễn ra, nhưng phần lớn diễn biến hàng ngày vẫn nằm trong quyền chủ động xử lý của bạn.`;
  }

  // 2. Elemental Balance & Missing Elements
  const sortedElements = (Object.entries(elementCounts) as [TarotElement, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const dominantEl = sortedElements[0];
  const missingEls = sortedElements.filter(([, count]) => count === 0).map(([el]) => el);

  const dominantText: Record<TarotElement, string> = {
    Lửa: 'Năng lượng Lửa (Hành động/Ý chí) áp đảo: động lực và áp lực tiến tới rất cao, nhưng dễ nóng vội, hiếu thắng hoặc tự đốt sức.',
    Nước: 'Năng lượng Nước (Cảm xúc/Quan hệ) áp đảo: bạn đang để cảm xúc, sự kỳ vọng hoặc tình cảm chi phối góc nhìn nhiều hơn số liệu thực tế.',
    Khí: 'Năng lượng Khí (Tư duy/Giao tiếp) áp đảo: đầu óc đang chạy quá tải — phân tích, suy diễn hoặc tranh luận rất nhiều nhưng cần cẩn thận rơi vào vòng xoáy overthinking.',
    Đất: 'Năng lượng Đất (Vật chất/Thực tế) áp đảo: trọng tâm hoàn toàn nằm ở kết quả đo được, tiền bạc, công việc và tính bền vững — không có chỗ cho lời hứa suông.',
  };

  const missingHints: Record<TarotElement, string> = {
    Lửa: 'Thiếu Lửa (thiếu hành động quyết liệt, dễ chần chừ).',
    Nước: 'Thiếu Nước (thiếu kết nối cảm xúc thật hoặc đang cố tỏ ra quá khô khan).',
    Khí: 'Thiếu Khí (thiếu sự phân tích khách quan, dễ hành động theo thói quen mà chưa rà lại logic).',
    Đất: 'Thiếu Đất (thiếu kế hoạch thực tế, ngân sách hoặc bước thực thi cụ thể — cẩn thận nói nhiều làm ít).',
  };

  const isTied = sortedElements.length > 1 && sortedElements[0][1] === sortedElements[1][1];
  let elementalAnalysis = isTied
    ? `Các nguyên tố phân bố khá cân bằng (không có nguyên tố nào áp đảo tuyệt đối) — bạn cần phối hợp đều giữa lý trí, cảm xúc và hành động thực tế.`
    : dominantText[dominantEl[0]];
  if (total >= 3 && missingEls.length > 0 && missingEls.length <= 2) {
    elementalAnalysis += ' Điểm khuyết cần bù: ' + missingEls.map((e) => missingHints[e]).join(' ');
  }

  // 3. Reversed ratio rule
  let reversedAnalysis = '';
  if (reversedCount === 0) {
    reversedAnalysis =
      'Không có lá ngược: Năng lượng đang biểu hiện trực diện ra bên ngoài, các dấu hiệu đều khá rõ ràng — vấn đề là bạn có dám nhìn thẳng và xử lý hay không.';
  } else if (reversedCount / total >= 0.5) {
    reversedAnalysis = `Có ${reversedCount}/${total} lá ngược: Theo luật Tarot, lá ngược KHÔNG có nghĩa là "xui xẻo", mà báo hiệu năng lượng bị nghẽn bên trong, trì hoãn, né tránh sự thật hoặc chính bạn đang tự ngáng chân mình.`;
  } else {
    reversedAnalysis = `Có ${reversedCount}/${total} lá ngược: Đa số dòng chảy vẫn mở, nhưng có ${reversedCount} nút thắt cụ thể nằm ở thái độ né tránh hoặc khâu thực thi chưa tới nơi tới chốn.`;
  }

  // 4. Elemental Dignities between consecutive cards (up to 4 most meaningful pairs)
  const dignities: ElementalDignityNote[] = [];
  for (let i = 0; i < drawnCards.length - 1; i++) {
    const left = drawnCards[i];
    const right = drawnCards[i + 1];
    const res = evaluateElementPair(left.card.element, right.card.element);
    if (res.relation !== 'Trung tính' || drawnCards.length <= 3) {
      dignities.push({
        pair: `${left.card.nameVi} (${left.card.element}) ↔ ${right.card.nameVi} (${right.card.element})`,
        relation: res.relation,
        explanation: res.note,
      });
    }
  }

  // 5. Repeating numbers & Court cards patterns
  const patternNotes: string[] = [];
  if (courtCount >= 2) {
    patternNotes.push(
      `Xuất hiện ${courtCount} lá Hoàng Gia (Page/Knight/Queen/King): Tình huống này chịu tác động mạnh từ tính cách, cái tôi hoặc quyết định của những con người cụ thể xung quanh bạn — đừng chỉ nhìn sự việc, hãy đọc vị đúng người.`
    );
  }
  const numberPatterns: Record<number, string> = {
    1: 'Nhiều lá Át (Ace): Nhiều cơ hội khởi đầu mới mở ra cùng lúc — chọn đúng 1-2 thứ mà làm, ôm hết sẽ hỏng.',
    2: 'Nhiều lá số 2: Bạn đang ở trạng thái phân vân, cân đo hoặc phải thương lượng hai chiều.',
    3: 'Nhiều lá số 3: Năng lượng mở rộng, phối hợp nhóm hoặc giai đoạn kết quả đầu tiên bắt đầu lộ diện.',
    4: 'Nhiều lá số 4: Mong muốn ổn định đang chuyển thành sự trì trệ/cố thủ nếu bạn không chịu linh hoạt.',
    5: 'Nhiều lá số 5: Xung đột, biến động và thử thách thích nghi đang dồn dập — không thể giữ nguyên trạng cũ được nữa.',
    7: 'Nhiều lá số 7: Cần đánh giá lại chiến lược, kiểm tra trung thực xem mình có đang tự lừa mình không.',
    8: 'Nhiều lá số 8: Tốc độ, kỷ luật hoặc vòng lặp tâm lý đang chi phối mạnh.',
    10: 'Nhiều lá số 10: Một chu kỳ đã chạm đỉnh/chạm đáy và buộc phải khép lại để sang vòng mới.',
  };
  for (const [numStr, count] of Object.entries(minorNumberFreq)) {
    const num = Number(numStr);
    if (count >= 2 && numberPatterns[num]) {
      patternNotes.push(numberPatterns[num]);
    }
  }

  // 6. Blind spots & Concrete Action Plan directly from the drawn cards
  const blindSpots = drawnCards.map(
    (dc) =>
      `[${dc.position.title} — ${dc.card.nameVi}${dc.isReversed ? ' (Ngược)' : ''}]: ${
        dc.isReversed ? dc.card.hardTruthReversed : dc.card.hardTruthUpright
      }`
  );

  const actionPlan = drawnCards.map(
    (dc) =>
      `[${dc.position.title}]: ${dc.isReversed ? dc.card.actionReversed : dc.card.actionUpright}`
  );

  // 7. Compute Overall Polarity Score & Decisive Verdict (Outcome card weighted 1.8x, Major Arcana 1.3x)
  let weightedSum = 0;
  let weightTotal = 0;
  drawnCards.forEach((dc, idx) => {
    const isOutcome = idx === drawnCards.length - 1;
    const posWeight = isOutcome ? 1.8 : idx === 0 ? 1.2 : 1.0;
    const arcanaWeight = dc.card.arcana === 'major' ? 1.3 : 1.0;
    const w = posWeight * arcanaWeight;
    weightedSum += getCardPolarity(dc.card, dc.isReversed) * w;
    weightTotal += w;
  });

  const normalized = weightTotal > 0 ? weightedSum / weightTotal : 0; // roughly -2..+2
  const verdictScore = Math.max(-100, Math.min(100, Math.round((normalized / 1.8) * 100)));

  let verdictBadge: VerdictBadge;
  if (verdictScore >= 35) verdictBadge = 'NÊN LÀM / BẬT ĐÈN XANH';
  else if (verdictScore >= 5) verdictBadge = 'NÊN NHƯNG CÓ ĐIỀU KIỆN';
  else if (verdictScore >= -30) verdictBadge = 'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN';
  else verdictBadge = 'KHÔNG NÊN / CẢNH BÁO RỦI RO';

  const anchorCard = drawnCards[0];
  const outcomeCard = drawnCards[drawnCards.length - 1];
  const blindSpotCard = drawnCards.length >= 3 ? drawnCards[1] : anchorCard;

  const anchorMeaning = anchorCard.isReversed
    ? anchorCard.card.contexts[context].reversed
    : anchorCard.card.contexts[context].upright;
  const outcomeMeaning = outcomeCard.isReversed
    ? outcomeCard.card.contexts[context].reversed
    : outcomeCard.card.contexts[context].upright;
  const blindTruth = blindSpotCard.isReversed
    ? blindSpotCard.card.hardTruthReversed
    : blindSpotCard.card.hardTruthUpright;
  const keyAction = outcomeCard.isReversed
    ? outcomeCard.card.actionReversed
    : outcomeCard.card.actionUpright;

  const intent = detectQuestionIntent(question);
  const qClean = question.trim();

  // Direct, concrete answer tailored to what the user ACTUALLY asked
  let directAnswer = '';
  if (intent === 'should_i') {
    const leadMap: Record<VerdictBadge, string> = {
      'NÊN LÀM / BẬT ĐÈN XANH': `Câu trả lời thẳng: CÓ, NÊN LÀM.`,
      'NÊN NHƯNG CÓ ĐIỀU KIỆN': `Câu trả lời thẳng: CÓ THỂ LÀM, NHƯNG PHẢI KÈM ĐIỀU KIỆN CHẶT.`,
      'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN': `Câu trả lời thẳng: CHƯA NÊN CHỐT NGAY LÚC NÀY — HÃY TẠM DỪNG KIỂM TRA.`,
      'KHÔNG NÊN / CẢNH BÁO RỦI RO': `Câu trả lời thẳng: KHÔNG NÊN. Rủi ro thực tế đang cao hơn lợi ích.`,
    };
    directAnswer = `${leadMap[verdictBadge]} ${
      qClean ? `Với câu hỏi "${qClean}", ` : ''
    }bộ bài chỉ ra điểm chốt nằm ở ${outcomeCard.card.nameVi}${
      outcomeCard.isReversed ? ' (Ngược)' : ''
    }: ${outcomeMeaning} Điều kiện tiên quyết để không hối hận: ${keyAction}`;
  } else if (intent === 'choice') {
    directAnswer = `Câu trả lời thẳng cho lựa chọn của bạn (${verdictBadge}): Đừng chọn theo cảm tính ngắn hạn. Hiện tại ${anchorCard.card.nameVi}${
      anchorCard.isReversed ? ' (Ngược)' : ''
    } cho thấy thực tế là: ${anchorMeaning} Phương án đúng là phương án thỏa mãn tiêu chí của ${
      outcomeCard.card.nameVi
    }${outcomeCard.isReversed ? ' (Ngược)' : ''} — ${keyAction}`;
  } else if (intent === 'person') {
    const leadMap: Record<VerdictBadge, string> = {
      'NÊN LÀM / BẬT ĐÈN XANH': `Đọc vị thẳng: Tín hiệu từ mối quan hệ/đối phương đang KHÁ TÍCH CỰC và có thiện chí thật.`,
      'NÊN NHƯNG CÓ ĐIỀU KIỆN': `Đọc vị thẳng: Có kết nối nhưng CHƯA ĐỦ VỮNG — còn khoảng cách về kỳ vọng hoặc ranh giới.`,
      'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN': `Đọc vị thẳng: Mọi thứ đang LỬNG LƠ / THIẾU RÕ RÀNG — đừng vội tự suy diễn hay đặt cược hết cảm xúc.`,
      'KHÔNG NÊN / CẢNH BÁO RỦI RO': `Đọc vị thẳng: CẢNH BÁO ĐỎ — đang có dấu hiệu lệch pha, thiếu thành thật hoặc tổn thương nếu bạn cố lao vào.`,
    };
    directAnswer = `${leadMap[verdictBadge]} ${outcomeMeaning} Điểm mù cần tỉnh táo: ${blindTruth}`;
  } else {
    const leadMap: Record<VerdictBadge, string> = {
      'NÊN LÀM / BẬT ĐÈN XANH': `Kết luận tổng thể: Cục diện ĐANG THUẬN LỢI để bạn đẩy mạnh.`,
      'NÊN NHƯNG CÓ ĐIỀU KIỆN': `Kết luận tổng thể: KHẢ THI nhưng không hề dễ ăn — cần xử lý gọn nút thắt trước.`,
      'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN': `Kết luận tổng thể: ĐANG CHỮNG LẠI / NHIỀU ẨN SỐ — ưu tiên quan sát và sửa chiến lược.`,
      'KHÔNG NÊN / CẢNH BÁO RỦI RO': `Kết luận tổng thể: ÁP LỰC & RỦI RO CAO — cần co cụm phòng thủ hoặc cắt lỗ thay vì cố đấm ăn xôi.`,
    };
    directAnswer = `${leadMap[verdictBadge]} ${
      qClean ? `Trực tiếp vào vấn đề "${qClean}": ` : ''
    }${outcomeMeaning} Việc cần xử lý ngay: ${keyAction}`;
  }

  // Concrete Future Forecast ("Tương lai sắp tới sẽ gặp gì?")
  const futureForecast =
    total === 1
      ? `Nếu giữ nguyên cách làm hiện tại, điều bạn sắp đối diện rõ nhất là năng lượng của ${outcomeCard.card.nameVi}${
          outcomeCard.isReversed ? ' (Ngược)' : ''
        }: ${outcomeMeaning} Lưu ý rủi ro cốt lõi: ${blindTruth}`
      : `Chuỗi diễn biến sắp tới đi từ ${anchorCard.card.nameVi}${
          anchorCard.isReversed ? ' (Ngược)' : ''
        } (hiện trạng: ${anchorMeaning}) qua nút thắt ${blindSpotCard.card.nameVi}${
          blindSpotCard.isReversed ? ' (Ngược)' : ''
        } (${blindTruth}) và đổ về kết cục ${outcomeCard.card.nameVi}${
          outcomeCard.isReversed ? ' (Ngược)' : ''
        }: ${outcomeMeaning}`;

  const timingHint = computeTimingHint(outcomeCard.card, outcomeCard.isReversed);

  let headline = '';
  let verdict = '';

  if (tone === 'sharp') {
    headline =
      reversedCount > total / 2
        ? 'Nói thẳng: Bạn đang tự kéo phanh tay rồi hỏi sao xe không chạy'
        : majorRatio >= 0.5
        ? 'Nói thẳng: Đây là bước ngoặt bắt buộc — né thêm chỉ tốn thời gian'
        : `Nói thẳng: Kết cục nằm ở cách bạn xử lý ${outcomeCard.card.nameVi}`;

    verdict = `${directAnswer} Đừng tìm câu trả lời chiều lòng mình — sửa ngay từ điểm mù mà trải bài đã chỉ mặt đặt tên bên dưới.`;
  } else {
    headline =
      total === 1
        ? `Trọng tâm: ${anchorCard.card.nameVi}${anchorCard.isReversed ? ' (Ngược)' : ''}`
        : `Quỹ đạo từ ${anchorCard.card.nameVi} hướng tới ${outcomeCard.card.nameVi}`;

    verdict = directAnswer;
  }

  return {
    verdictBadge,
    verdictScore,
    directAnswer,
    futureForecast,
    timingHint,
    headline,
    verdict,
    majorRatioNote,
    elementalAnalysis,
    reversedAnalysis,
    patternNotes,
    dignities: dignities.slice(0, 5),
    blindSpots,
    actionPlan,
    elementCounts,
    majorCount,
    reversedCount,
  };
}
