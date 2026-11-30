import React from 'react';
import { Coffee, Compass, Globe, Orbit, ShieldCheck, Sparkles, Target } from 'lucide-react';

interface AboutAdminProps {
  onNavigate: (tab: 'tarot' | 'tealeaf' | 'astrology' | 'library') => void;
}

export const AboutAdmin: React.FC<AboutAdminProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Hero Profile Card */}
      <div className="rounded-3xl border border-[#c8a258]/35 bg-gradient-to-br from-[#131624] via-[#0f121d] to-[#0a0c14] p-6 sm:p-10 shadow-2xl shadow-black/40">
        <div className="grid gap-8 md:grid-cols-12 items-center">
          {/* Portrait */}
          <div className="md:col-span-4 flex justify-center">
            <div className="relative group">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-b from-[#c8a258]/60 via-[#c8a258]/20 to-transparent blur-sm opacity-75 group-hover:opacity-100 transition" />
              <div className="relative w-56 sm:w-64 aspect-[3/4] rounded-2xl overflow-hidden border border-[#c8a258]/50 bg-[#0b0d15] shadow-xl">
                <img
                  src="/admin-vo-thanh-tai.jpg"
                  alt="Admin Võ Thành Tài"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Bio & Philosophy */}
          <div className="md:col-span-8 space-y-4 text-center md:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c8a258]/40 bg-[#c8a258]/10 px-3.5 py-1 text-xs font-semibold text-[#f7e7c4]">
              <span>✦</span>
              <span>Founder & Admin</span>
            </div>

            <div>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-bold text-[#f7e7c4] tracking-wide">
                Võ Thành Tài
              </h2>
              <p className="text-sm text-[#c8a258] font-medium mt-1">
                Người sáng lập & quản trị hệ thống Tarot – Bản Đồ Sao Thành Tài
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#cbd5e1] leading-relaxed">
              Chào bạn, mình là <strong className="text-[#f7e7c4]">Võ Thành Tài</strong>. Mình xây dựng nền tảng này với một mục tiêu rất rõ ràng: đưa bộ môn <strong className="text-[#ece7dc]">Tarot chuẩn Rider-Waite-Smith (1909)</strong> và <strong className="text-[#ece7dc]">Chiêm tinh thiên văn học</strong> trở về đúng bản chất gốc — chuẩn luật, minh bạch số liệu và tư vấn thực tế, thẳng thắn thay vì những lời nịnh tai mơ hồ.
            </p>

            <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed">
              Mọi công cụ trên trang đều được thiết kế để bạn tự soi chiếu điểm mù, nắm bắt nhịp thời điểm và đưa ra quyết định sáng suốt hơn trong công việc, tài chính lẫn tình cảm.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
              <button
                onClick={() => onNavigate('tarot')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c8a258] to-[#a7823d] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0b0d15] hover:brightness-110 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Trải Bài Tarot ngay
              </button>
              <button
                onClick={() => onNavigate('tealeaf')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#32384e] bg-[#151927] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#e2e8f0] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
              >
                <Coffee className="w-4 h-4 text-[#c8a258]" />
                Xem Trà Lá
              </button>
              <button
                onClick={() => onNavigate('astrology')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#32384e] bg-[#151927] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#e2e8f0] hover:border-[#c8a258]/60 hover:text-[#f7e7c4] transition cursor-pointer"
              >
                <Orbit className="w-4 h-4 text-[#c8a258]" />
                Lập Bản Đồ Sao
              </button>
              <a
                href="https://vthanhtai.id.vn"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#25293a] bg-[#0e111b] px-3.5 py-2.5 text-xs text-[#94a3b8] hover:border-[#c8a258]/50 hover:text-[#f7e7c4] transition"
              >
                <Globe className="w-3.5 h-3.5 text-[#c8a258]" />
                vthanhtai.id.vn
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Core Principles */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#232738] bg-[#10131e] p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/35 flex items-center justify-center text-[#f7e7c4]">
            <Compass className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-[#f7e7c4]">Chuẩn Luật & Thiên Văn Thực</h3>
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Trọn bộ 78 lá Rider-Waite-Smith nguyên bản kèm luật Elemental Dignities (Golden Dawn) và hệ tính toán tọa độ Hoàng Đạo VSOP87/ELP2000 chính xác.
          </p>
        </div>

        <div className="rounded-2xl border border-[#232738] bg-[#10131e] p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/35 flex items-center justify-center text-[#f7e7c4]">
            <Target className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-[#f7e7c4]">Thẳng Thắn, Không Thảo Mai</h3>
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Không vẽ viễn cảnh màu hồng. Mọi bài luận đều đi thẳng vào kết luận, chỉ rõ điểm mù tâm lý, rủi ro thực tế và kế hoạch hành động đo đếm được.
          </p>
        </div>

        <div className="rounded-2xl border border-[#232738] bg-[#10131e] p-5 space-y-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#c8a258]/15 border border-[#c8a258]/35 flex items-center justify-center text-[#f7e7c4]">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-bold text-[#f7e7c4]">Riêng Tư Tuyệt Đối</h3>
          <p className="text-xs text-[#94a3b8] leading-relaxed">
            Lịch sử trải bài và hồ sơ ngày giờ sinh của bạn được lưu trực tiếp trên thiết bị cá nhân, không thu thập hay chia sẻ thông tin riêng tư.
          </p>
        </div>
      </div>
    </div>
  );
};
