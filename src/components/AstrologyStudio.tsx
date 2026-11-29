import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Calendar,
  Compass,
  Globe2,
  MapPin,
  Orbit,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CITIES } from '../data/astrology/cities';
import { HOUSES_INFO } from '../data/astrology/knowledge';
import {
  calculateNatalChart,
  calculateTransits,
  formatDegMin,
  type BirthInput,
  type HouseSystem,
} from '../engines/astrologyEngine';
import { NatalChartWheel } from './NatalChartWheel';
import { type AIConfig, buildAstrologyReaderPrompt } from '../engines/aiReader';
import { generateLocalAstrologyReading } from '../engines/localSmartReader';
import { AIReaderPanel } from './AIReaderPanel';

interface AstrologyStudioProps {
  aiConfig: AIConfig;
  onOpenAISettings: () => void;
}

const ASTRO_QUICK_QUESTIONS = [
  'Tôi hợp hướng sự nghiệp / cách kiếm tiền nào nhất và cần tránh bẫy gì?',
  'Chuyện tình cảm của tôi hay vướng mô thức gì và nên chọn mẫu người thế nào?',
  'Dựa theo Quá Cảnh (Transits) thời điểm này, tôi có nên đổi việc hay khởi sự lớn không?',
];

const PROFILE_STORAGE_KEY = 'huyen_tuong_astro_profiles_v1';

interface SavedProfile extends BirthInput {
  id: string;
}

function loadProfiles(): SavedProfile[] {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

const DEFAULT_BIRTH: BirthInput = {
  name: 'Hồ sơ mẫu',
  dateStr: '1998-08-15',
  timeStr: '09:30',
  utcOffset: 7,
  lat: 10.8231,
  lon: 106.6297,
  cityLabel: 'TP. Hồ Chí Minh',
  houseSystem: 'placidus',
};

export const AstrologyStudio: React.FC<AstrologyStudioProps> = ({ aiConfig, onOpenAISettings }) => {
  const [form, setForm] = useState<BirthInput>(DEFAULT_BIRTH);
  const [astroQuestion, setAstroQuestion] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [customCoords, setCustomCoords] = useState(false);
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>('Sun');
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'planets' | 'aspects' | 'transits'>('overview');
  const [aspectFilter, setAspectFilter] = useState<'all' | 'hard' | 'soft'>('all');
  const [transitDateStr, setTransitDateStr] = useState<string>(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  });

  const [profiles, setProfiles] = useState<SavedProfile[]>(loadProfiles);
  const [savedNotice, setSavedNotice] = useState(false);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return CITIES;
    return CITIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [citySearch]);

  const chart = useMemo(() => {
    try {
      return calculateNatalChart(form);
    } catch {
      return calculateNatalChart(DEFAULT_BIRTH);
    }
  }, [form]);

  const transits = useMemo(() => {
    const dt = new Date(`${transitDateStr}T12:00:00Z`);
    return calculateTransits(chart, isNaN(dt.getTime()) ? new Date() : dt);
  }, [chart, transitDateStr]);

  const astroAIPrompts = useMemo(
    () => buildAstrologyReaderPrompt({ question: astroQuestion, chart, transits }),
    [astroQuestion, chart, transits]
  );

  const handleCitySelect = (cityName: string) => {
    const found = CITIES.find((c) => c.name === cityName);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      cityLabel: found.name,
      lat: found.lat,
      lon: found.lon,
      utcOffset: found.utcOffset,
    }));
  };

  const saveProfile = () => {
    const item: SavedProfile = {
      ...form,
      name: form.name.trim() || `Bản đồ ${form.dateStr}`,
      id: `ap-${Date.now()}`,
    };
    const next = [item, ...profiles].slice(0, 15);
    setProfiles(next);
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const deleteProfile = (id: string) => {
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
  };

  const filteredAspects = useMemo(() => {
    if (aspectFilter === 'hard') {
      return chart.aspects.filter(
        (a) => a.rule.type === 'Square' || a.rule.type === 'Opposition'
      );
    }
    if (aspectFilter === 'soft') {
      return chart.aspects.filter(
        (a) => a.rule.type === 'Trine' || a.rule.type === 'Sextile'
      );
    }
    return chart.aspects;
  }, [chart.aspects, aspectFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif-display text-3xl font-semibold text-[#f7e7c4] tracking-wide">
            Bản Đồ Sao Thiên Văn & Quá Cảnh
          </h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Tính toán tọa độ Hoàng Đạo Nhiệt Đới chuẩn VSOP87/ELP2000 • Cung Mọc, Thiên Đỉnh, 12 Nhà & Góc chiếu thực
          </p>
        </div>
        <button
          onClick={saveProfile}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#c8a258]/50 bg-[#c8a258]/15 px-3.5 py-2 text-xs font-medium text-[#f7e7c4] hover:bg-[#c8a258]/25 transition cursor-pointer"
        >
          <Bookmark className="w-3.5 h-3.5" />
          {savedNotice ? 'Đã lưu hồ sơ!' : 'Lưu hồ sơ này'}
        </button>
      </div>

      {/* Saved Profiles Strip */}
      {profiles.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#94a3b8]">Hồ sơ đã lưu:</span>
          {profiles.map((p) => (
            <div
              key={p.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2a2e42] bg-[#131724] pl-3 pr-2 py-1 text-xs"
            >
              <button
                onClick={() => setForm(p)}
                className="text-[#e5c176] hover:underline cursor-pointer"
              >
                {p.name} ({p.dateStr})
              </button>
              <button
                onClick={() => deleteProfile(p.id)}
                className="text-[#64748b] hover:text-rose-400 cursor-pointer"
                title="Xóa hồ sơ"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Birth Data Form Bar */}
      <div className="rounded-2xl border border-[#252838] bg-[#10131e]/95 p-4 sm:p-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
              Tên / Nhãn
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Tên của bạn"
              className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3 py-2 text-sm text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
              Ngày sinh (Dương lịch)
            </label>
            <input
              type="date"
              value={form.dateStr}
              onChange={(e) => setForm({ ...form, dateStr: e.target.value })}
              className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3 py-2 text-sm text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
              Giờ sinh chính xác
            </label>
            <input
              type="time"
              value={form.timeStr}
              onChange={(e) => setForm({ ...form, timeStr: e.target.value })}
              className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3 py-2 text-sm text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
              Nơi sinh (44 tỉnh/TP & quốc tế)
            </label>
            <select
              value={form.cityLabel}
              onChange={(e) => handleCitySelect(e.target.value)}
              className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3 py-2 text-sm text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
            >
              {filteredCities.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} (UTC{c.utcOffset >= 0 ? `+${c.utcOffset}` : c.utcOffset})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] mb-1">
              Hệ thống Nhà (Houses)
            </label>
            <select
              value={form.houseSystem}
              onChange={(e) => setForm({ ...form, houseSystem: e.target.value as HouseSystem })}
              className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3 py-2 text-sm text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
            >
              <option value="placidus">Placidus (Hiện đại chuẩn)</option>
              <option value="whole-sign">Whole Sign (Toàn cung cổ điển)</option>
              <option value="equal">Equal House (Chia đều 30°)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1e2232] text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[#94a3b8]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#c8a258]" />
              {form.cityLabel}: {form.lat.toFixed(4)}°N, {form.lon.toFixed(4)}°E (UTC{form.utcOffset >= 0 ? `+${form.utcOffset}` : form.utcOffset})
            </span>
            <button
              onClick={() => setCustomCoords((v) => !v)}
              className="text-[#c8a258] hover:underline cursor-pointer"
            >
              {customCoords ? 'Ẩn tọa độ thủ công' : 'Chỉnh tọa độ / múi giờ thủ công'}
            </button>
          </div>
          <input
            type="text"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            placeholder="Lọc nhanh thành phố..."
            className="rounded-lg border border-[#25293a] bg-[#0b0d15] px-2.5 py-1 text-xs text-[#e2e8f0] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none w-44"
          />
        </div>

        {customCoords && (
          <div className="grid gap-3 sm:grid-cols-3 pt-2">
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Vĩ độ (Latitude, Bắc +, Nam -)</label>
              <input
                type="number"
                step="0.0001"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#2a2e42] bg-[#0b0d15] px-3 py-1.5 text-xs font-mono-tech"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Kinh độ (Longitude, Đông +, Tây -)</label>
              <input
                type="number"
                step="0.0001"
                value={form.lon}
                onChange={(e) => setForm({ ...form, lon: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#2a2e42] bg-[#0b0d15] px-3 py-1.5 text-xs font-mono-tech"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#94a3b8] mb-1">Múi giờ (UTC Offset, VN = 7)</label>
              <input
                type="number"
                step="0.5"
                value={form.utcOffset}
                onChange={(e) => setForm({ ...form, utcOffset: Number(e.target.value) })}
                className="w-full rounded-lg border border-[#2a2e42] bg-[#0b0d15] px-3 py-1.5 text-xs font-mono-tech"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Dashboard: Left SVG Wheel, Right Analysis */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left column: Wheel + Key Angles + Elements */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#252838] bg-[#0d1019] p-4">
            <NatalChartWheel
              chart={chart}
              selectedPlanetId={selectedPlanetId}
              onSelectPlanet={setSelectedPlanetId}
            />
          </div>

          {/* Angles Card (AC, MC, DC, IC) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#252838] bg-[#10131e] p-3">
              <span className="text-[10px] uppercase tracking-wider text-[#c8a258] font-mono-tech">
                AC • Cung Mọc
              </span>
              <p className="text-sm font-semibold text-[#f7e7c4] mt-0.5">
                {chart.ascSign.glyph} {chart.ascSign.nameVi} {formatDegMin(chart.ascendant % 30)}
              </p>
            </div>
            <div className="rounded-xl border border-[#252838] bg-[#10131e] p-3">
              <span className="text-[10px] uppercase tracking-wider text-[#c8a258] font-mono-tech">
                MC • Thiên Đỉnh (Sự nghiệp)
              </span>
              <p className="text-sm font-semibold text-[#f7e7c4] mt-0.5">
                {chart.mcSign.glyph} {chart.mcSign.nameVi} {formatDegMin(chart.midheaven % 30)}
              </p>
            </div>
          </div>

          {/* Element & Modality Distribution */}
          <div className="rounded-2xl border border-[#252838] bg-[#10131e] p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
              Phân bố Nguyên Tố & Tính Chất (10 hành tinh + Mọc)
            </h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              {(['Lửa', 'Đất', 'Khí', 'Nước'] as const).map((el) => (
                <div key={el} className="rounded-lg border border-[#202434] bg-[#0c0f18] p-2">
                  <div className="text-[11px] text-[#94a3b8]">{el}</div>
                  <div className="text-base font-bold font-mono-tech text-[#f7e7c4]">
                    {chart.elements[el]}
                  </div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              {(['Tiên phong', 'Cố định', 'Linh hoạt'] as const).map((m) => (
                <div key={m} className="rounded-lg border border-[#202434] bg-[#0c0f18] py-1.5 px-2 flex items-center justify-between">
                  <span className="text-[#94a3b8] text-[11px]">{m}</span>
                  <span className="font-mono-tech font-semibold text-[#e5c176]">{chart.modalities[m]}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#cbd5e1] leading-relaxed">{chart.elementAdvice}</p>
          </div>
        </div>

        {/* Right column: Tabbed Detailed Readings */}
        <div className="lg:col-span-7 rounded-2xl border border-[#252838] bg-[#10131e] p-5 sm:p-6 space-y-5">
          {/* Sub-tabs */}
          <div className="flex flex-wrap gap-2 border-b border-[#222638] pb-3">
            {[
              { id: 'overview', label: 'Tổng Quan & Big 3', icon: Sparkles },
              { id: 'planets', label: '12 Hành Tinh & Nhà', icon: Orbit },
              { id: 'aspects', label: `Góc Chiếu (${chart.aspects.length})`, icon: Compass },
              { id: 'transits', label: 'Quá Cảnh & Vận Hôm Nay', icon: Globe2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id as typeof activeSubTab)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#c8a258] text-[#0b0d15]'
                      : 'bg-[#151826] text-[#94a3b8] hover:text-[#f7e7c4]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW & BIG 3 */}
          {activeSubTab === 'overview' && (
            <div className="space-y-4">
              {/* Ask your Natal Chart directly */}
              <div className="rounded-xl border border-[#2a2e42] bg-[#141724] p-4 space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Đặt câu hỏi cụ thể cho Bản Đồ Sao + Quá Cảnh của bạn
                </label>
                <input
                  type="text"
                  value={astroQuestion}
                  onChange={(e) => setAstroQuestion(e.target.value)}
                  placeholder="VD: Thời điểm này tôi có nên nghỉ việc ra làm riêng không? Tương lai gần gặp cơ hội hay rủi ro gì?"
                  className="w-full rounded-xl border border-[#2a2e42] bg-[#0b0d15] px-3.5 py-2.5 text-xs sm:text-sm text-[#f1ece1] placeholder-[#525b75] focus:border-[#c8a258] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {ASTRO_QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => setAstroQuestion(q)}
                      className="text-[11px] rounded-lg border border-[#23273a] bg-[#0f121d] px-2.5 py-1 text-[#94a3b8] hover:border-[#c8a258]/50 hover:text-[#f7e7c4] transition text-left cursor-pointer"
                    >
                      + {q}
                    </button>
                  ))}
                </div>
                <AIReaderPanel
                  key={`${chart.input.dateStr}-${chart.input.timeStr}-${chart.input.cityLabel}-${astroQuestion}`}
                  aiConfig={aiConfig}
                  onOpenSettings={onOpenAISettings}
                  title="Trợ Lý Chiêm Tinh — Luận trực tiếp từ Bản Đồ Sao (Chạy Offline 0 API)"
                  subtitle="Đọc đủ 12 hành tinh, AC/MC, Vượng/Hãm, Góc chiếu chặt nhất & Quá cảnh hôm nay để trả lời thẳng câu hỏi của bạn"
                  systemPrompt={astroAIPrompts.system}
                  initialUserPrompt={astroAIPrompts.user}
                  onLocalGenerate={() =>
                    generateLocalAstrologyReading({
                      question: astroQuestion,
                      chart,
                      transits,
                    })
                  }
                  onLocalFollowUp={(fq) =>
                    generateLocalAstrologyReading({
                      question: fq,
                      chart,
                      transits,
                    })
                  }
                  followUpPlaceholder="Hỏi xoáy thêm về sự nghiệp, tình cảm, tiền bạc, thời vận trên bản đồ sao này..."
                />
              </div>

              <div className="rounded-xl border border-[#c8a258]/35 bg-gradient-to-br from-[#191612] to-[#121521] p-4 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#c8a258]">
                  Trục cốt lõi (Big 3)
                </span>
                <h3 className="font-serif-display text-2xl font-bold text-[#f7e7c4]">
                  {chart.big3Synthesis.headline}
                </h3>
                <p className="text-sm text-[#e2e8f0] leading-relaxed">
                  {chart.big3Synthesis.coreDynamic}
                </p>
              </div>

              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                  <AlertTriangle className="w-4 h-4" /> Điểm mù & Bẫy tâm lý (Nói thẳng)
                </div>
                <p className="text-xs text-rose-100/90 leading-relaxed">
                  {chart.big3Synthesis.blindSpot}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5">
                <div className="text-xs font-semibold text-emerald-300">
                  Chiến lược phát triển thực tế
                </div>
                <p className="text-xs text-emerald-100/90 leading-relaxed">
                  {chart.big3Synthesis.practicalAdvice}
                </p>
              </div>

              {chart.stelliums.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-amber-300">
                    Cụm Tụ Tinh (Stellium) nổi bật
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-amber-100/90">
                    {chart.stelliums.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Saturn & North Node highlight */}
              <div className="grid gap-3 sm:grid-cols-2">
                {[chart.planets[6], chart.planets[10]].map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#232738] bg-[#141724] p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#f7e7c4]">
                        {p.info.glyph} {p.info.nameVi} tại {p.sign.nameVi} (Nhà {p.house})
                      </span>
                    </div>
                    <p className="text-xs text-[#cbd5e1] leading-relaxed">{p.interpretation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PLANETS & HOUSES */}
          {activeSubTab === 'planets' && (
            <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
              {chart.planets.map((p) => {
                const isSelected = selectedPlanetId === p.id;
                const houseInfo = HOUSES_INFO[p.house - 1];
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlanetId(p.id)}
                    className={`rounded-xl border p-4 transition cursor-pointer space-y-2 ${
                      isSelected
                        ? 'border-[#c8a258] bg-[#c8a258]/10'
                        : 'border-[#232738] bg-[#141724] hover:border-[#3c435e]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg text-[#e5c176]">{p.info.glyph}</span>
                        <span className="text-sm font-semibold text-[#f7e7c4]">{p.info.nameVi}</span>
                        <span className="font-mono-tech text-xs text-[#cbd5e1]">
                          {p.degFormatted} {p.sign.glyph} {p.sign.nameVi}
                        </span>
                        <span className="rounded bg-[#1e2233] px-2 py-0.5 text-[11px] text-[#94a3b8]">
                          Nhà {p.house}
                        </span>
                        {p.isRetrograde && p.id !== 'NorthNode' && p.id !== 'SouthNode' && (
                          <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-300">
                            Rx
                          </span>
                        )}
                      </div>
                      {p.dignity !== 'Bình thường' && (
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            p.dignity.includes('Chủ tinh') || p.dignity.includes('Vượng')
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {p.dignity}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#94a3b8]">
                      {p.info.role} • {houseInfo.name}
                    </p>
                    <p className="text-xs text-[#e2e8f0] leading-relaxed">{p.interpretation}</p>
                    <p className="text-xs text-rose-200/85 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
                      <strong className="text-rose-300">Bẫy cần tránh:</strong> {p.trapNote}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 3: ASPECTS */}
          {activeSubTab === 'aspects' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#94a3b8]">
                  Xếp theo sai số (Orb) nhỏ nhất trước — orb càng nhỏ, tác động ngoài đời càng rõ.
                </p>
                <div className="flex gap-1.5">
                  {[
                    { id: 'all', label: 'Tất cả' },
                    { id: 'hard', label: 'Căng thẳng (90°/180°)' },
                    { id: 'soft', label: 'Hài hòa (60°/120°)' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setAspectFilter(f.id as typeof aspectFilter)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                        aspectFilter === f.id
                          ? 'bg-[#c8a258]/25 text-[#f7e7c4] border border-[#c8a258]/60'
                          : 'bg-[#151826] text-[#94a3b8] border border-[#25293a]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                {filteredAspects.map((asp, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedPlanetId(asp.p1Id)}
                    className="rounded-xl border border-[#232738] bg-[#141724] p-3.5 hover:border-[#3c435e] transition cursor-pointer space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#f7e7c4]">
                        <span>{asp.p1Glyph} {asp.p1Name}</span>
                        <span style={{ color: asp.rule.color }} className="text-base">
                          {asp.rule.glyph}
                        </span>
                        <span>{asp.p2Glyph} {asp.p2Name}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span
                          className="rounded-full px-2 py-0.5 font-medium"
                          style={{
                            backgroundColor: `${asp.rule.color}20`,
                            color: asp.rule.color,
                          }}
                        >
                          {asp.rule.nameVi}
                        </span>
                        <span className="font-mono-tech text-[#94a3b8]">Orb {asp.orbFormatted}</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#cbd5e1] leading-relaxed">{asp.interpretation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: LIVE TRANSITS */}
          {activeSubTab === 'transits' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#25293a] bg-[#141724] p-3.5">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#c8a258]" />
                  <span className="text-xs font-semibold text-[#f7e7c4]">
                    Chọn ngày xem Quá Cảnh (Transit) so với bản đồ gốc:
                  </span>
                </div>
                <input
                  type="date"
                  value={transitDateStr}
                  onChange={(e) => setTransitDateStr(e.target.value)}
                  className="rounded-lg border border-[#2a2e42] bg-[#0b0d15] px-3 py-1.5 text-xs text-[#f1ece1] focus:border-[#c8a258] focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-[#c8a258]/35 bg-gradient-to-br from-[#191612] to-[#121521] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[#f7e7c4]">{transits.summaryHeadline}</h4>
                  {transits.mercuryRetrograde && (
                    <span className="rounded-full bg-rose-500/20 border border-rose-500/40 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                      Cảnh báo: Sao Thủy Nghịch Hành (Rx)
                    </span>
                  )}
                </div>
                <ul className="space-y-1.5 text-xs text-[#cbd5e1] leading-relaxed">
                  {transits.practicalGuidance.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>

              {/* Active Transit-to-Natal Aspects */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#c8a258]">
                  Góc chiếu Quá Cảnh đang chạm trực tiếp Bản Đồ Gốc ({transits.activeAspects.length})
                </h4>
                {transits.activeAspects.length === 0 ? (
                  <p className="text-xs text-[#94a3b8] rounded-xl border border-[#232738] bg-[#141724] p-4">
                    Ngày này không có góc chiếu quá cảnh sát (≤ 3°) nào chạm vào hành tinh cá nhân của bạn — nhịp năng lượng khá êm.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {transits.activeAspects.map((ta, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#232738] bg-[#141724] p-3.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-semibold text-[#f7e7c4]">
                            Quá cảnh {ta.transitPlanet.info.glyph} {ta.transitPlanet.info.nameVi}{' '}
                            <span style={{ color: ta.rule.color }}>{ta.rule.glyph}</span>{' '}
                            {ta.natalPlanet.info.glyph} {ta.natalPlanet.info.nameVi} gốc
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <span
                              className={`rounded-full px-2 py-0.5 font-semibold ${
                                ta.severity === 'Cao'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : ta.severity === 'Trung bình'
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-slate-500/20 text-slate-300'
                              }`}
                            >
                              Mức {ta.severity}
                            </span>
                            <span className="font-mono-tech text-[#94a3b8]">Orb {ta.orbFormatted}</span>
                          </div>
                        </div>
                        <p className="text-xs text-[#cbd5e1] leading-relaxed">{ta.advice}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
