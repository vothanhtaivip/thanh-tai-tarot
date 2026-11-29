import type { DrawnCard, ReadingSynthesis, SpreadDefinition, TarotContext, ToneMode } from '../data/tarot';
import { CONTEXT_LABELS } from './tarotEngine';
import type { NatalChartResult, TransitReport } from './astrologyEngine';

export type AIProvider = 'server-proxy' | 'builtin-local' | 'gemini' | 'ollama' | 'openai-compatible';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIReadResponse {
  reply: string;
  providerUsed?: string;
  remaining?: number;
  usedOfflineFallback?: boolean;
}

const AI_CONFIG_KEY = 'huyen_tuong_ai_config_v2';

export const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'server-proxy',
  apiKey: '',
  baseUrl: 'http://localhost:11434',
  model: 'server-free-ai',
};

export function loadAIConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    return { ...DEFAULT_AI_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAIConfig(cfg: AIConfig): void {
  localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg));
}

export function isAIConfigured(cfg: AIConfig): boolean {
  if (cfg.provider === 'server-proxy' || cfg.provider === 'builtin-local') return true;
  if (cfg.provider === 'ollama') {
    return Boolean(cfg.baseUrl.trim() && cfg.model.trim());
  }
  return Boolean(cfg.apiKey.trim() && cfg.model.trim());
}

/**
 * Build a complete, authentic Rider-Waite-Smith Tarot prompt for an AI Reader
 */
export function buildTarotReaderPrompt(params: {
  question: string;
  context: TarotContext;
  tone: ToneMode;
  spread: SpreadDefinition;
  drawnCards: DrawnCard[];
  synthesis: ReadingSynthesis;
}): { system: string; user: string } {
  const { question, context, tone, spread, drawnCards, synthesis } = params;

  const toneDirective =
    tone === 'sharp'
      ? 'Giọng điệu: Sắc bén, phản biện thẳng mặt, chỉ thẳng chỗ họ đang tự lừa mình, tuyệt đối KHÔNG thảo mai, KHÔNG an ủi sáo rỗng, KHÔNG nói nước đôi.'
      : 'Giọng điệu: Thẳng thắn, thực tế, sâu sắc như một Tarot Reader lão luyện ngồi nói chuyện trực tiếp 1-1. Có khen có chê dựa đúng trên bài, tuyệt đối KHÔNG thảo mai hay nói mông lung kiểu "hãy tin vào vũ trụ".';

  const system = `Bạn là một bậc thầy đọc bài Tarot truyền thống Rider-Waite-Smith (1909) kết hợp Golden Dawn Elemental Dignities, có hơn 15 năm kinh nghiệm tư vấn thực tế cho người Việt.
${toneDirective}

QUY TẮC BẮT BUỘC KHI TRẢ LỜI:
1. Mở đầu bằng **KẾT LUẬN TRỰC DIỆN** (trả lời thẳng vào câu hỏi: CÓ / KHÔNG / NÊN / KHÔNG NÊN / CHƯA NÊN + lý do cốt lõi trong 2-3 câu). Cấm né tránh câu hỏi!
2. **ĐỌC MẠCH LIÊN KẾT CÁC LÁ BÀI**: Kết nối các lá theo đúng vị trí trải bài, lá xuôi/ngược, tỷ lệ Ẩn Chính/Ẩn Phụ và tương tác Nguyên Tố (Lửa/Nước/Khí/Đất) thành một câu chuyện logic gắn chặt với câu hỏi của khách — không liệt kê sách giáo khoa rời rạc.
3. **DỰ ĐOÁN THỰC TẾ SẮP TỚI SẼ GẶP GÌ**: Nêu rõ kịch bản khả dĩ nhất trong thời gian tới (cơ hội cụ thể, rủi ro/cú va chạm cụ thể, ước lượng nhịp thời gian theo nguyên tố).
4. **ĐIỂM MÙ CẦN TỈNH TÁO & 3 HÀNH ĐỘNG CỤ THỂ**: Chỉ ra 1-2 bẫy tâm lý họ đang vướng và 3 việc đo đếm được cần làm ngay.
Trả lời bằng tiếng Việt tự nhiên, mạch lạc, dùng markdown gọn đẹp.`;

  const cardsText = drawnCards
    .map(
      (dc, i) =>
        `${i + 1}. [${dc.position.title} — ${dc.position.role}]: ${dc.card.name} (${dc.card.nameVi}) — ${
          dc.isReversed ? 'NGƯỢC (Reversed)' : 'XUÔI (Upright)'
        } | ${dc.card.arcana === 'major' ? 'Ẩn Chính' : 'Ẩn Phụ'} | Nguyên tố: ${dc.card.element} | Chiêm tinh: ${dc.card.astrology}`
    )
    .join('\n');

  const dignitiesText =
    synthesis.dignities.length > 0
      ? synthesis.dignities.map((d) => `- ${d.pair}: ${d.relation}`).join('\n')
      : '- Các lá ở trạng thái trung tính.';

  const user = `THÔNG TIN TRẢI BÀI:
- Câu hỏi của khách: "${question.trim() || '(Khách không ghi câu hỏi cụ thể — hãy tập trung tổng quan theo ngữ cảnh)'}"
- Ngữ cảnh: ${CONTEXT_LABELS[context]}
- Kiểu trải bài: ${spread.name} (${spread.cardCount} lá)
- Tỷ lệ: ${synthesis.majorCount}/${drawnCards.length} Ẩn Chính | ${synthesis.reversedCount}/${drawnCards.length} lá Ngược | Điểm xu hướng hệ thống: ${synthesis.verdictScore}/100 (${synthesis.verdictBadge})
- Nguyên tố: Lửa ${synthesis.elementCounts.Lửa}, Nước ${synthesis.elementCounts.Nước}, Khí ${synthesis.elementCounts.Khí}, Đất ${synthesis.elementCounts.Đất}

CÁC LÁ BÀI ĐÃ RÚT:
${cardsText}

TƯƠNG TÁC NGUYÊN TỐ (ELEMENTAL DIGNITIES):
${dignitiesText}

Hãy luận giải trực tiếp, sắc bén và trả lời thẳng vào câu hỏi của tôi ngay bây giờ.`;

  return { system, user };
}

/**
 * Build a complete, authentic Natal Chart + Live Transit prompt for an AI Astrologer
 */
export function buildAstrologyReaderPrompt(params: {
  question: string;
  chart: NatalChartResult;
  transits: TransitReport;
}): { system: string; user: string } {
  const { question, chart, transits } = params;

  const system = `Bạn là một nhà Chiêm tinh học Tây phương (Western Astrology — Tropical Zodiac) giàu kinh nghiệm thực chiến, tư vấn thực tế, sắc bén, không thảo mai và không nói chung chung kiểu cung hoàng đạo mạng xã hội.

QUY TẮC BẮT BUỘC:
1. **TRẢ LỜI THẲNG VÀO CÂU HỎI** của người dùng ngay phần đầu, chỉ rõ Nên / Không nên / Hướng đi thực tế nhất dựa trên dữ liệu Bản Đồ Sao + Quá Cảnh (Transits) hiện tại.
2. **DẪN CHỨNG CHÍNH XÁC** từ tọa độ thật của họ (Cung Mọc, Thiên Đỉnh MC, vị trí Nhà, Vượng/Chủ tinh/Hãm/Suy, Nghịch hành Rx, và các góc chiếu chặt nhất).
3. **DỰ ĐOÁN THỜI VẬN SẮP TỚI** dựa trên các góc Quá Cảnh đang chạm bản đồ gốc (nêu rõ giai đoạn thuận lợi vs giai đoạn cần phòng thủ).
4. **CẢNH BÁO ĐIỂM MÙ & LỜI KHUYÊN HÀNH ĐỘNG CỤ THỂ** (thực tế, đo được, không sáo rỗng).
Trả lời bằng tiếng Việt mạch lạc, dùng markdown gọn đẹp.`;

  const planetsText = chart.planets
    .map(
      (p) =>
        `- ${p.info.nameVi} (${p.info.nameEn}): ${p.degFormatted} ${p.sign.nameVi} | Nhà ${p.house}${
          p.isRetrograde && p.id !== 'NorthNode' && p.id !== 'SouthNode' ? ' [Rx]' : ''
        }${p.dignity !== 'Bình thường' ? ` [${p.dignity}]` : ''}`
    )
    .join('\n');

  const topAspects = chart.aspects
    .slice(0, 10)
    .map((a) => `- ${a.p1Name} ${a.rule.nameVi} ${a.p2Name} (Orb ${a.orbFormatted})`)
    .join('\n');

  const topTransits =
    transits.activeAspects.length > 0
      ? transits.activeAspects
          .slice(0, 6)
          .map(
            (t) =>
              `- Quá cảnh ${t.transitPlanet.info.nameVi} ${t.rule.nameVi} ${t.natalPlanet.info.nameVi} gốc (Orb ${t.orbFormatted}, Mức ${t.severity})`
          )
          .join('\n')
      : '- Không có góc quá cảnh gắt (<= 3°) chạm hành tinh gốc trong ngày đang chọn.';

  const user = `CÂU HỎI CẦN TƯ VẤN:
"${question.trim() || 'Hãy phân tích thẳng thắn điểm mạnh thật, bẫy lớn nhất trong sự nghiệp/tình cảm/tiền bạc và vận trình thời điểm này của tôi.'}"

DỮ LIỆU BẢN ĐỒ SAO GỐC (${chart.input.name} — ${chart.input.dateStr} ${chart.input.timeStr} tại ${chart.input.cityLabel}, hệ ${chart.input.houseSystem}):
- Cung Mọc (AC): ${chart.ascSign.nameVi} (${(chart.ascendant % 30).toFixed(1)}°)
- Thiên Đỉnh (MC): ${chart.mcSign.nameVi} (${(chart.midheaven % 30).toFixed(1)}°)
- Nguyên tố: Lửa ${chart.elements.Lửa}, Đất ${chart.elements.Đất}, Khí ${chart.elements.Khí}, Nước ${chart.elements.Nước}
${chart.stelliums.length > 0 ? `- Tụ tinh: ${chart.stelliums.join('; ')}` : ''}

VỊ TRÍ HÀNH TINH:
${planetsText}

TOP GÓC CHIẾU CHẶT NHẤT:
${topAspects}

QUÁ CẢNH (TRANSITS) NGÀY ${transits.targetDate.toISOString().slice(0, 10)}:
- Pha Trăng: ${transits.moonPhaseName} (${transits.moonIlluminationPct}%) | Sao Thủy Nghịch Hành: ${transits.mercuryRetrograde ? 'CÓ' : 'Không'}
${topTransits}

Hãy luận giải thực tế và trả lời thẳng vào câu hỏi của tôi.`;

  return { system, user };
}

/**
 * Call the built-in public Serverless Proxy (/api/read) with hidden server-side API keys & rate limit
 */
export async function callServerProxyAI(
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<{ status: number; data: AIReadResponse & { code?: string; error?: string } }> {
  const res = await fetch('/api/read', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ systemPrompt, messages }),
  });
  const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
  return { status: res.status, data };
}

/**
 * Execute chat completion against Gemini, Ollama Local, or OpenAI-compatible endpoint
 */
export async function callAIReader(
  cfg: AIConfig,
  systemPrompt: string,
  messages: ChatMessage[]
): Promise<string> {
  if (!isAIConfigured(cfg)) {
    throw new Error('Chưa cấu hình AI Reader. Hãy bấm nút "Cài đặt AI" ở góc trên để nhập API Key (Gemini miễn phí) hoặc kết nối Ollama Local.');
  }

  if (cfg.provider === 'gemini') {
    const model = cfg.model.trim() || 'gemini-3-flash-preview';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`;

    const body = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 2048,
      },
    };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Lỗi Gemini API (${res.status}): ${errText.slice(0, 220)}`);
    }
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Gemini API không trả về nội dung.');
    return text;
  }

  if (cfg.provider === 'ollama') {
    const base = cfg.baseUrl.replace(/\/$/, '') || 'http://localhost:11434';
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: cfg.model.trim() || 'qwen2.5:7b',
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Lỗi Ollama Local (${res.status}). Hãy đảm bảo Ollama đang chạy và cho phép CORS (OLLAMA_ORIGINS=*). Chi tiết: ${errText.slice(0, 180)}`
      );
    }
    const data = await res.json();
    const text = data?.message?.content;
    if (!text) throw new Error('Ollama không trả về nội dung.');
    return text;
  }

  // OpenAI-compatible (OpenAI, OpenRouter, Groq, DeepSeek, LM Studio...)
  const base = cfg.baseUrl.replace(/\/$/, '') || 'https://api.openai.com/v1';
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: cfg.model.trim() || 'gpt-4o-mini',
      temperature: 0.75,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Lỗi OpenAI-Compatible API (${res.status}): ${errText.slice(0, 220)}`);
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('API không trả về nội dung.');
  return text;
}
