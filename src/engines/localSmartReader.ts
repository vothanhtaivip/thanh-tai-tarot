import type { DrawnCard, ReadingSynthesis, SpreadDefinition, TarotContext, ToneMode } from '../data/tarot';
import { HOUSES_INFO } from '../data/astrology/knowledge';
import { CONTEXT_LABELS } from './tarotEngine';
import type { NatalChartResult, PlanetPlacement, TransitReport } from './astrologyEngine';

/**
 * Extract the core phrase from a Vietnamese question like "Tôi có nên X không?"
 */
function extractDilemmaPhrase(question: string): string {
  const q = question.trim().replace(/[?.!]+$/, '');
  if (!q) return '';
  const mShould = q.match(/(?:có nên|nên)\s+(.+?)(?:\s+không|\s+hay không|\s+k\b|\s+ko\b)?$/i);
  if (mShould && mShould[1] && mShould[1].length >= 4) {
    return mShould[1].trim();
  }
  return q;
}

function detectTopicFromText(text: string, fallback: TarotContext = 'general'): TarotContext {
  const q = text.toLowerCase();
  if (/(yêu|tình cảm|người yêu|crush|ex|người cũ|hôn nhân|chia tay|mập mờ|đối phương|thích tôi|quay lại)/.test(q)) {
    return 'love';
  }
  if (/(việc|công việc|sự nghiệp|nhảy việc|nghỉ việc|công ty|sếp|dự án|thăng chức|làm riêng|khởi nghiệp|nghề)/.test(q)) {
    return 'career';
  }
  if (/(tiền|tài chính|đầu tư|mua|bán|nợ|lương|kinh doanh|vốn|lỗ|lãi|giàu)/.test(q)) {
    return 'finance';
  }
  if (/(nên|chọn|quyết định|hay là|giữa)/.test(q)) {
    return 'decision';
  }
  return fallback;
}

/**
 * Generate a rich, direct, human-like Tarot reading completely offline (Zero API key!)
 */
export function generateLocalTarotReading(params: {
  question: string;
  context: TarotContext;
  tone: ToneMode;
  spread: SpreadDefinition;
  drawnCards: DrawnCard[];
  synthesis: ReadingSynthesis;
}): string {
  const { question, context, tone, spread, drawnCards, synthesis } = params;
  const effectiveCtx = detectTopicFromText(question, context);
  const dilemma = extractDilemmaPhrase(question);
  const sharp = tone === 'sharp';

  const first = drawnCards[0];
  const last = drawnCards[drawnCards.length - 1];
  const getCtxText = (dc: DrawnCard, ctx: TarotContext) =>
    dc.isReversed ? dc.card.contexts[ctx].reversed : dc.card.contexts[ctx].upright;
  const getTruth = (dc: DrawnCard) =>
    dc.isReversed ? dc.card.hardTruthReversed : dc.card.hardTruthUpright;
  const getAction = (dc: DrawnCard) =>
    dc.isReversed ? dc.card.actionReversed : dc.card.actionUpright;

  // 1. Direct Opening Verdict
  const verdictIntroMap = {
    'NÊN LÀM / BẬT ĐÈN XANH': sharp
      ? `**CHỐT THẲNG: NÊN LÀM — ĐỪNG CHẦN CHỪ NỮA.**`
      : `**CHỐT THẲNG: NÊN LÀM (BẬT ĐÈN XANH).**`,
    'NÊN NHƯNG CÓ ĐIỀU KIỆN': sharp
      ? `**CHỐT THẲNG: LÀM ĐƯỢC, NHƯNG NẾU LÀM ẤU SẼ VẤP.**`
      : `**CHỐT THẲNG: CÓ THỂ LÀM, NHƯNG PHẢI KÈM ĐIỀU KIỆN CHẶT.**`,
    'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN': sharp
      ? `**CHỐT THẲNG: DỪNG LẠI ĐÃ — BẠN ĐANG MÙ THÔNG TIN HOẶC TỰ DO DỰ.**`
      : `**CHỐT THẲNG: CHƯA NÊN CHỐT NGAY — CẦN TẠM DỪNG KIỂM TRA.**`,
    'KHÔNG NÊN / CẢNH BÁO RỦI RO': sharp
      ? `**CHỐT THẲNG: KHÔNG NÊN. CỐ LAO VÀO LÀ TỰ CHỊU THIỆT.**`
      : `**CHỐT THẲNG: KHÔNG NÊN — RỦI RO ĐANG CAO HƠN LỢI ÍCH.**`,
  };

  const lines: string[] = [];
  lines.push(`### 1. Kết luận trực diện`);
  lines.push(
    `${verdictIntroMap[synthesis.verdictBadge]} ${
      dilemma
        ? `Trả lời trực tiếp vào chuyện **"${dilemma}"** (chỉ số thuận lợi **${
            synthesis.verdictScore > 0 ? `+${synthesis.verdictScore}` : synthesis.verdictScore
          }/100**): `
        : `Trong ngữ cảnh **${CONTEXT_LABELS[effectiveCtx]}** (chỉ số **${
            synthesis.verdictScore > 0 ? `+${synthesis.verdictScore}` : synthesis.verdictScore
          }/100**): `
    }${getCtxText(last, effectiveCtx)}`
  );

  // 2. Storyline weaving every single drawn card
  lines.push(`\n### 2. Đọc mạch chuyện thực tế qua ${drawnCards.length} lá (${spread.name})`);
  drawnCards.forEach((dc, idx) => {
    const orient = dc.isReversed ? 'Ngược' : 'Xuôi';
    const connector =
      idx === 0
        ? 'Mở đầu ở'
        : idx === drawnCards.length - 1
        ? 'Cuối cùng, tất cả đổ về'
        : idx === 1
        ? 'Nhưng ngay tại'
        : 'Tiếp nối ở';
    lines.push(
      `- ${connector} **${dc.position.title}** là **${dc.card.nameVi} (${dc.card.name} — ${orient})**: ${getCtxText(
        dc,
        effectiveCtx
      )}`
    );
  });

  if (synthesis.dignities.length > 0) {
    const topDig = synthesis.dignities[0];
    lines.push(
      `\n**Điểm tương tác đắt giá nhất:** ${topDig.pair} → *${topDig.relation}*. ${topDig.explanation}`
    );
  }

  // 3. Future Forecast & Timing
  lines.push(`\n### 3. Dự đoán thực tế: Sắp tới sẽ gặp gì?`);
  lines.push(
    `- **Kịch bản khả dĩ nhất:** ${synthesis.futureForecast}`
  );
  lines.push(`- **Nhịp thời gian:** ${synthesis.timingHint}`);
  lines.push(
    `- **Tác nhân quyết định thành bại:** ${
      synthesis.majorCount >= Math.ceil(drawnCards.length / 2)
        ? `Vì có tới ${synthesis.majorCount}/${drawnCards.length} lá Ẩn Chính, bước ngoặt này mang tính bắt buộc — bạn không thể giữ nguyên cách sống/cách làm cũ được nữa.`
        : `Vì phần lớn là Ẩn Phụ, kết quả phụ thuộc 80% vào kỷ luật hành động hàng ngày của bạn, không phải "số phận".`
    }`
  );

  // 4. Hard Truths & Concrete Actions
  lines.push(`\n### 4. Điểm mù không thảo mai & Việc cần làm ngay`);
  const focusBlindCard = drawnCards.length >= 2 ? drawnCards[1] : first;
  lines.push(
    `- **Cảnh báo thẳng:** ${getTruth(focusBlindCard)}${
      last !== focusBlindCard ? ` Ngoài ra, ở kết cục **${last.card.nameVi}**: ${getTruth(last)}` : ''
    }`
  );
  const uniqueActions = Array.from(new Set(drawnCards.map((dc) => getAction(dc)))).slice(0, 3);
  uniqueActions.forEach((act, i) => {
    lines.push(`- **Bước ${i + 1}:** ${act}`);
  });

  return lines.join('\n');
}

/**
 * Interactive follow-up Q&A on a Tarot spread — 100% offline, Zero API key!
 */
export function answerLocalTarotFollowUp(params: {
  followUpQuestion: string;
  context: TarotContext;
  drawnCards: DrawnCard[];
  synthesis: ReadingSynthesis;
}): string {
  const { followUpQuestion, context, drawnCards, synthesis } = params;
  const q = followUpQuestion.toLowerCase();
  const outcome = drawnCards[drawnCards.length - 1];
  const anchor = drawnCards[0];
  const mid = drawnCards.length >= 3 ? drawnCards[1] : anchor;

  // Timing follow-up
  if (/(khi nào|bao lâu|mấy tháng|thời gian|lúc nào|bao giờ)/.test(q)) {
    return [
      `**Về mốc thời gian cho trải bài này:**`,
      `- ${synthesis.timingHint}`,
      `- Lá dẫn tốc độ là **${outcome.card.nameVi}** (nguyên tố ${outcome.card.element}, ${
        outcome.isReversed ? 'đang Ngược nên tiến độ bị hãm lại 1 nhịp' : 'đang Xuôi nên diễn tiến khá đúng nhịp'
      }).`,
      `- **Cách rút ngắn thời gian:** ${outcome.isReversed ? outcome.card.actionReversed : outcome.card.actionUpright}`,
    ].join('\n');
  }

  // "What if I wait / don't do it / alternative?"
  if (/(nếu đợi|nếu không|nếu bỏ|nếu ở lại|cách khác|phương án b|trì hoãn)/.test(q)) {
    const isWaitGood =
      synthesis.verdictBadge === 'TẠM DỪNG / CHƯA ĐỦ DỮ KIỆN' ||
      synthesis.verdictBadge === 'KHÔNG NÊN / CẢNH BÁO RỦI RO';
    return [
      `**Nếu bạn chọn phương án chậm lại / đổi hướng:**`,
      isWaitGood
        ? `- **Đó thực sự là nước đi khôn hơn lúc này.** Trải bài đang cảnh báo (${synthesis.verdictBadge}), nên việc tạm hoãn hoặc chuẩn bị phương án B giúp bạn tránh đúng cái bẫy của **${mid.card.nameVi}**: ${
            mid.isReversed ? mid.card.hardTruthReversed : mid.card.hardTruthUpright
          }`
        : `- **Cẩn thận đánh mất thời điểm.** Trải bài đang nghiêng về thuận lợi (${synthesis.verdictBadge}). Nếu bạn trì hoãn quá lâu, năng lượng của **${outcome.card.nameVi}** dễ nguội đi. Thay vì dừng hẳn, hãy làm bước nhỏ an toàn: ${
            outcome.isReversed ? outcome.card.actionReversed : outcome.card.actionUpright
          }`,
    ].join('\n');
  }

  // Deep dive into a specific domain (love / career / finance)
  const detectedCtx = detectTopicFromText(followUpQuestion, context);
  if (detectedCtx !== context || /(tình cảm|người ấy|công việc|tiền|tài chính|rủi ro)/.test(q)) {
    const lines = [`**Soi trực tiếp trải bài này sang góc độ ${CONTEXT_LABELS[detectedCtx]}:**`];
    drawnCards.slice(0, 4).forEach((dc) => {
      const txt = dc.isReversed
        ? dc.card.contexts[detectedCtx].reversed
        : dc.card.contexts[detectedCtx].upright;
      lines.push(`- **${dc.card.nameVi} (${dc.position.title}):** ${txt}`);
    });
    lines.push(
      `- **Tóm gọn thực tế:** ${
        outcome.isReversed ? outcome.card.hardTruthReversed : outcome.card.hardTruthUpright
      }`
    );
    return lines.join('\n');
  }

  // Which card matters most / general follow-up
  const majorCards = drawnCards.filter((d) => d.card.arcana === 'major');
  const keyCard = majorCards[majorCards.length - 1] ?? outcome;
  return [
    `**Trả lời thẳng cho câu hỏi tiếp theo ("${followUpQuestion.trim()}"):**`,
    `- Điểm xoay mấu chốt của cả trải bài nằm ở **${keyCard.card.nameVi} (${
      keyCard.isReversed ? 'Ngược' : 'Xuôi'
    })** tại vị trí *${keyCard.position.title}*: ${
      keyCard.isReversed ? keyCard.card.reversedCore : keyCard.card.uprightCore
    }`,
    `- **Điều bạn cần tỉnh táo nhất:** ${
      keyCard.isReversed ? keyCard.card.hardTruthReversed : keyCard.card.hardTruthUpright
    }`,
    `- **Hành động chốt:** ${
      keyCard.isReversed ? keyCard.card.actionReversed : keyCard.card.actionUpright
    }`,
  ].join('\n');
}

/**
 * Generate a direct, candid, question-focused Natal Chart + Transit reading offline (Zero API key!)
 */
export function generateLocalAstrologyReading(params: {
  question: string;
  chart: NatalChartResult;
  transits: TransitReport;
}): string {
  const { question, chart, transits } = params;
  const q = question.toLowerCase();

  const byId = Object.fromEntries(chart.planets.map((p) => [p.id, p])) as Record<string, PlanetPlacement>;
  const sun = byId.Sun;
  const moon = byId.Moon;
  const venus = byId.Venus;
  const mars = byId.Mars;
  const jupiter = byId.Jupiter;
  const saturn = byId.Saturn;
  const northNode = byId.NorthNode;

  const planetsInHouse = (h: number) => chart.planets.filter((p) => p.house === h);
  const hardTransits = transits.activeAspects.filter(
    (a) => a.rule.type === 'Square' || a.rule.type === 'Opposition'
  );
  const softTransits = transits.activeAspects.filter(
    (a) => a.rule.type === 'Trine' || a.rule.type === 'Sextile'
  );

  const isCareer = /(nghề|sự nghiệp|công việc|đổi việc|nhảy việc|làm riêng|khởi nghiệp|thăng tiến)/.test(q);
  const isLove = /(tình|yêu|người yêu|hôn nhân|cưới|crush|chia tay|chọn người|lận đận)/.test(q);
  const isMoney = /(tiền|tài chính|giàu|đầu tư|mua|kinh doanh|thu nhập)/.test(q);
  const isTiming = /(lúc này|thời điểm|hôm nay|năm nay|tháng này|sắp tới|có nên|quá cảnh|vận)/.test(q);

  const lines: string[] = [];

  // 1. Direct Verdict based on question focus + active transits
  lines.push(`### 1. Kết luận trực diện từ Bản Đồ Sao của ${chart.input.name}`);
  if (isTiming) {
    const verdict =
      hardTransits.length > softTransits.length
        ? `**CHỐT THỜI ĐIỂM: CẨN TRỌNG / PHÒNG THỦ.** Đang có ${hardTransits.length} góc quá cảnh căng thẳng chạm bản đồ gốc${
            transits.mercuryRetrograde ? ' + Sao Thủy Nghịch Hành (Rx)' : ''
          }. Không phải lúc đánh cược lớn hay chốt quyết định trong nóng vội.`
        : softTransits.length > hardTransits.length
        ? `**CHỐT THỜI ĐIỂM: THUẬN LỢI ĐỂ ĐẨY MẠNH.** Đang có ${softTransits.length} góc quá cảnh thuận mở đường${
            transits.mercuryRetrograde ? ' (chỉ cần rà kỹ giấy tờ vì Sao Thủy đang Rx)' : ''
          }. Nếu đã chuẩn bị sẵn, nên chủ động hành động thay vì chờ thêm.`
        : `**CHỐT THỜI ĐIỂM: TRUNG TÍNH — TỰ CHỦ QUYẾT ĐỊNH.** Không bị ngoại cảnh ép mạnh, kết quả phụ thuộc vào mức độ chuẩn bị thực tế của bạn.`;
    lines.push(verdict);
  } else if (isCareer) {
    const h10 = planetsInHouse(10);
    lines.push(
      `**CHỐT HƯỚNG SỰ NGHIỆP:** Thiên Đỉnh **MC tại ${chart.mcSign.nameVi}** kết hợp **Mặt Trời ${sun.sign.nameVi} (Nhà ${sun.house})** cho thấy bạn chỉ đi xa được khi công việc thỏa mãn chất **${chart.mcSign.element}** (${chart.mcSign.sunCore.split('.')[0]}).${
        h10.length > 0
          ? ` Bạn có **${h10.map((p) => p.info.nameVi).join(', ')}** đóng trực tiếp tại Nhà 10 — sự nghiệp là trọng tâm lớn không thể làm hời hợt.`
          : ''
      }`
    );
  } else if (isLove) {
    const h7 = planetsInHouse(7);
    lines.push(
      `**CHỐT CHUYỆN TÌNH CẢM:** Trục yêu của bạn vận hành theo **Sao Kim ${venus.sign.nameVi} (Nhà ${venus.house})** và **Mặt Trăng ${moon.sign.nameVi} (Nhà ${moon.house})**. ${venus.sign.venusStyle}${
        h7.length > 0
          ? ` Với **${h7.map((p) => p.info.nameVi).join(', ')}** ở Nhà 7, bạn dễ bị thu hút bởi người kích hoạt mạnh chủ đề này — cần tỉnh táo phân biệt sức hút ban đầu và sự bền vững.`
          : ''
      }`
    );
  } else if (isMoney) {
    const h2 = planetsInHouse(2);
    lines.push(
      `**CHỐT TÀI CHÍNH:** Cách bạn tạo tiền bền nhất nằm ở **Nhà 2**${
        h2.length > 0 ? ` (có ${h2.map((p) => p.info.nameVi).join(', ')})` : ''
      } kết hợp **Sao Mộc ${jupiter.sign.nameVi} (Nhà ${jupiter.house})** và kỷ luật của **Sao Thổ ${saturn.sign.nameVi} (Nhà ${saturn.house})**. ${jupiter.interpretation}`
    );
  } else {
    lines.push(
      `**TỔNG QUAN THẲNG THẮN (${chart.big3Synthesis.headline}):** ${chart.big3Synthesis.coreDynamic}`
    );
  }

  // 2. Concrete Astrological Evidence
  lines.push(`\n### 2. Dẫn chứng thực tế từ tọa độ của bạn`);
  lines.push(
    `- **Thế mạnh tự nhiên:** ${sun.info.nameVi} ${sun.degFormatted} ${sun.sign.nameVi} (Nhà ${sun.house}${
      sun.dignity !== 'Bình thường' ? `, ${sun.dignity}` : ''
    }) & ${mars.info.nameVi} ${mars.sign.nameVi} (Nhà ${mars.house}) — ${mars.sign.marsStyle}`
  );
  lines.push(
    `- **Bài học kỷ luật bắt buộc (Sao Thổ):** ${saturn.sign.nameVi} tại ${HOUSES_INFO[saturn.house - 1].name} — ${saturn.sign.saturnLesson}`
  );
  lines.push(
    `- **Hướng trưởng thành (Bắc Giao):** ${northNode.sign.nameVi} tại Nhà ${northNode.house} — ${northNode.sign.northNodePath}`
  );
  if (chart.aspects.length > 0) {
    const tightest = chart.aspects[0];
    lines.push(
      `- **Góc chiếu chi phối mạnh nhất (Orb ${tightest.orbFormatted}):** ${tightest.p1Name} ${tightest.rule.nameVi} ${tightest.p2Name} — ${tightest.interpretation}`
    );
  }

  // 3. Current Timing / Transits Forecast
  lines.push(`\n### 3. Dự báo nhịp vận thời điểm này (${transits.targetDate.toISOString().slice(0, 10)})`);
  lines.push(`- ${transits.summaryHeadline}. ${transits.practicalGuidance[0]}`);
  if (transits.activeAspects.length > 0) {
    const topT = transits.activeAspects[0];
    lines.push(
      `- **Tác động sát nhất:** Quá cảnh ${topT.transitPlanet.info.nameVi} ${topT.rule.nameVi} ${topT.natalPlanet.info.nameVi} gốc (Orb ${topT.orbFormatted}) — ${topT.advice}`
    );
  }

  // 4. Hard Truth & Practical Action
  lines.push(`\n### 4. Điểm mù cần tránh & Việc làm ngay`);
  lines.push(`- **Bẫy tâm lý lớn nhất:** ${chart.big3Synthesis.blindSpot}`);
  lines.push(`- **Hành động thực tế:** ${chart.big3Synthesis.practicalAdvice}`);

  return lines.join('\n');
}
