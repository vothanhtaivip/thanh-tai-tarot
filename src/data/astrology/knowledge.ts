export type ZodiacElement = 'Lửa' | 'Đất' | 'Khí' | 'Nước';
export type ZodiacModality = 'Tiên phong' | 'Cố định' | 'Linh hoạt';

export interface ZodiacSignInfo {
  index: number; // 0 = Aries .. 11 = Pisces
  id: string;
  nameEn: string;
  nameVi: string;
  glyph: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  ruler: string;
  color: string;
  sunCore: string;
  sunTrap: string;
  moonCore: string;
  moonTrap: string;
  risingCore: string;
  mercuryStyle: string;
  venusStyle: string;
  marsStyle: string;
  saturnLesson: string;
  northNodePath: string;
}

export const ZODIAC_SIGNS: ZodiacSignInfo[] = [
  {
    index: 0, id: 'aries', nameEn: 'Aries', nameVi: 'Bạch Dương', glyph: '♈',
    element: 'Lửa', modality: 'Tiên phong', ruler: 'Sao Hỏa', color: '#ef4444',
    sunCore: 'Tự chủ, trực diện, thích mở đường và ghét sự vòng vo. Bạn trưởng thành nhanh nhất khi được tự quyết và cạnh tranh sòng phẳng.',
    sunTrap: 'Nóng vội, dễ bốc đồng ở giai đoạn đầu nhưng lại hụt hơi ở đoạn cần kiên trì nhàm chán; cái tôi dễ bùng lên khi bị kiểm soát.',
    moonCore: 'Cảm xúc bùng nhanh và nguội cũng nhanh; cần sự thẳng thắn và cảm giác tự chủ để thấy an toàn.',
    moonTrap: 'Phản ứng tức thì khi tự ái bị chạm vào, dễ nói lời gây sát thương trước khi kịp suy nghĩ.',
    risingCore: 'Ấn tượng đầu mạnh mẽ, nhanh nhẹn, thẳng tính. Bạn bước vào vấn đề theo kiểu "xông thẳng vào làm trước tính sau".',
    mercuryStyle: 'Tư duy nhanh, nói thẳng vào trọng tâm, ghét dài dòng nhưng đôi khi kết luận quá sớm.',
    venusStyle: 'Yêu theo kiểu chinh phục rõ ràng, thích sự chân thật trực diện; dễ chán nếu mối quan hệ quá trì trệ.',
    marsStyle: 'Hành động cực nhanh, dám va chạm, năng lượng bùng nổ nhưng cần học cách kiểm soát cơn nóng giận.',
    saturnLesson: 'Bài học về sự kiên nhẫn và kiểm soát bản năng bốc đồng — không thể thắng mọi trận bằng sức ép tốc độ.',
    northNodePath: 'Học cách đứng trên đôi chân mình, dám chọn bản thân thay vì sống để làm hài lòng người khác (Nam Giao Thiên Bình).',
  },
  {
    index: 1, id: 'taurus', nameEn: 'Taurus', nameVi: 'Kim Ngưu', glyph: '♉',
    element: 'Đất', modality: 'Cố định', ruler: 'Sao Kim', color: '#22c55e',
    sunCore: 'Thực tế, bền bỉ, coi trọng chất lượng sống, giá trị thật và sự ổn định dài hạn. Đã chốt mục tiêu là cày tới cùng.',
    sunTrap: 'Cực kỳ bướng bỉnh, ngại thay đổi dù hoàn cảnh đã đổi từ lâu; dễ bị kẹt trong vùng an toàn vật chất hoặc thói quen cũ.',
    moonCore: 'Cần sự ổn định, ăn ngon ngủ kỹ, tài chính rõ ràng và mối quan hệ đáng tin cậy mới thấy yên tâm.',
    moonTrap: 'Bám víu quá chặt vào người/thứ quen thuộc dù đã độc hại; tự dỗ dành cảm xúc bằng ăn uống hoặc mua sắm.',
    risingCore: 'Vẻ ngoài điềm đạm, chắc chắn, có gu thẩm mỹ thực tế. Bạn tiếp cận cuộc sống chậm rãi nhưng cực kỳ khó lay chuyển.',
    mercuryStyle: 'Tư duy thực dụng, học chắc nhớ lâu, chỉ tin những gì có bằng chứng thực tế; hơi chậm xoay chuyển quan điểm.',
    venusStyle: 'Yêu chung thủy, thể hiện qua hành động thiết thực và sự chăm sóc; tính sở hữu khá cao.',
    marsStyle: 'Khởi động chậm nhưng sức bền đáng nể; một khi đã nổi giận thì rất lì và khó nguôi.',
    saturnLesson: 'Bài học xây dựng giá trị tự thân và tài chính vững chắc mà không rơi vào nỗi sợ thiếu thốn cực đoan.',
    northNodePath: 'Xây dựng nền tảng ổn định, đơn giản hóa đời sống thay vì bị cuốn vào drama kiểm soát và khủng hoảng (Nam Giao Bọ Cạp).',
  },
  {
    index: 2, id: 'gemini', nameEn: 'Gemini', nameVi: 'Song Tử', glyph: '♊',
    element: 'Khí', modality: 'Linh hoạt', ruler: 'Sao Thủy', color: '#eab308',
    sunCore: 'Nhạy bén thông tin, linh hoạt, học nhanh, kết nối giỏi và nhìn được nhiều góc độ cùng lúc.',
    sunTrap: 'Phân tán năng lượng, biết mỗi thứ một chút nhưng ngại đào sâu tới tận gốc; dễ thay đổi ý định khi gặp đoạn nhàm chán.',
    moonCore: 'Xử lý cảm xúc bằng cách phân tích, nói chuyện và viết ra; cần sự kích thích trí tuệ để không thấy ngột ngạt.',
    moonTrap: 'Trí thức hóa cảm xúc (giải thích lý do thay vì thực sự cảm nhận), dễ lo âu vì đầu óc không bao giờ tắt.',
    risingCore: 'Nhanh nhẹn, hoạt ngôn, tò mò và dễ bắt chuyện. Người khác thấy bạn trẻ trung, linh hoạt nhưng đôi khi hơi khó nắm bắt.',
    mercuryStyle: 'Tư duy siêu tốc, ngôn từ sắc bén, đa nhiệm giỏi nhưng dễ bị nhiễu bởi quá nhiều luồng thông tin.',
    venusStyle: 'Yêu bằng trí óc và những cuộc trò chuyện thú vị; chán rất nhanh nếu đối phương nhàm chán hoặc kiểm soát chặt.',
    marsStyle: 'Hành động bằng chiến thuật và ngôn từ; dễ phân tán sức lực vào 3-4 dự án cùng lúc.',
    saturnLesson: 'Bài học kỷ luật tư duy: chọn lọc thông tin, nói ít làm sâu và giữ cam kết dài hạn.',
    northNodePath: 'Lắng nghe thực tế xung quanh, giao tiếp rõ ràng và linh hoạt thay vì cố chấp bảo vệ "chân lý tuyệt đối" (Nam Giao Nhân Mã).',
  },
  {
    index: 3, id: 'cancer', nameEn: 'Cancer', nameVi: 'Cự Giải', glyph: '♋',
    element: 'Nước', modality: 'Tiên phong', ruler: 'Mặt Trăng', color: '#38bdf8',
    sunCore: 'Trực giác sắc bén, giàu khả năng bảo vệ và xây dựng tổ ấm/cộng đồng bền chặt. Mềm bên ngoài nhưng cực kỳ kiên cường khi bảo vệ điều mình coi trọng.',
    sunTrap: 'Nhạy cảm quá mức dễ suy diễn thành tổn thương, thù dai, hoặc dùng sự im lặng/tủi thân để kiểm soát ngầm người xung quanh.',
    moonCore: 'Cảm xúc rất sâu, gắn bó mạnh với gia đình, ký ức và không gian riêng tư; trực giác đọc vị tâm trạng người khác cực chuẩn.',
    moonTrap: 'Tâm trạng lên xuống theo chu kỳ, dễ bám víu quá khứ và khó buông những tổn thương cũ.',
    risingCore: 'Tạo cảm giác gần gũi, ân cần nhưng thực tế rất dè chừng với người lạ — luôn có lớp vỏ bảo vệ cho tới khi tin tưởng.',
    mercuryStyle: 'Trí nhớ cảm xúc cực tốt, giao tiếp tinh tế nhưng dễ bị tâm trạng làm lệch góc nhìn khách quan.',
    venusStyle: 'Yêu sâu, chăm sóc chu đáo, coi trọng cam kết gia đình; dễ kiểm soát nếu cảm thấy thiếu an toàn.',
    marsStyle: 'Hành động theo cảm xúc và bản năng bảo vệ; hay chọn cách phản kháng gián tiếp thay vì đối đầu thẳng.',
    saturnLesson: 'Bài học tự tạo cảm giác an toàn từ bên trong và đặt ranh giới cảm xúc lành mạnh với gia đình.',
    northNodePath: 'Học cách tin vào cảm xúc thật, nuôi dưỡng đời sống riêng tư thay vì chỉ sống vì thành tích và sự kiểm soát cứng nhắc (Nam Giao Ma Kết).',
  },
  {
    index: 4, id: 'leo', nameEn: 'Leo', nameVi: 'Sư Tử', glyph: '♌',
    element: 'Lửa', modality: 'Cố định', ruler: 'Mặt Trời', color: '#f97316',
    sunCore: 'Bản lĩnh, sáng tạo, hào phóng và có khí chất dẫn dắt tự nhiên. Bạn tỏa sáng nhất khi dám chịu trách nhiệm và sống đúng cá tính.',
    sunTrap: 'Cái tôi quá nhạy cảm với lời chê, dễ làm việc vì cần sự công nhận/tràng pháo tay hoặc cố chấp giữ thể diện khi đã sai.',
    moonCore: 'Cần được tôn trọng, trân trọng và công nhận chân thành; trái tim ấm áp và trung thành với người mình yêu quý.',
    moonTrap: 'Dễ kịch tính hóa vấn đề khi cảm thấy bị phớt lờ, hoặc tự ái ngầm không chịu xuống nước.',
    risingCore: 'Khí chất nổi bật, tự tin, đàng hoàng và dễ thu hút sự chú ý ngay khi xuất hiện.',
    mercuryStyle: 'Diễn đạt thuyết phục, có sức nặng và tầm nhìn lớn, nhưng dễ bỏ qua tiểu tiết hoặc không thích bị cãi ngang.',
    venusStyle: 'Yêu nồng nhiệt, hào phóng, thích sự rõ ràng công khai; đòi hỏi lòng trung thành tuyệt đối.',
    marsStyle: 'Hành động mạnh mẽ, có danh dự và bền bỉ, nhưng dễ nổi nóng khi bị coi thường.',
    saturnLesson: 'Bài học tự tin từ năng lực thật chứ không phải từ ánh nhìn khen chê của đám đông.',
    northNodePath: 'Dám bước ra tỏa sáng, sáng tạo và sống thật với trái tim thay vì trốn sau sự lạnh lùng tách biệt của đám đông (Nam Giao Bảo Bình).',
  },
  {
    index: 5, id: 'virgo', nameEn: 'Virgo', nameVi: 'Xử Nữ', glyph: '♍',
    element: 'Đất', modality: 'Linh hoạt', ruler: 'Sao Thủy', color: '#84cc16',
    sunCore: 'Phân tích sắc bén, thực tế, chú trọng hiệu quả, quy trình và nâng cấp chất lượng từng chi tiết nhỏ.',
    sunTrap: 'Cầu toàn độc hại dẫn đến tự chỉ trích bản thân và soi lỗi người khác liên tục; dễ lo âu khi mọi thứ lệch kế hoạch.',
    moonCore: 'Cảm thấy an tâm khi mọi thứ gọn gàng, có kế hoạch và bản thân thấy mình có ích thực tế.',
    moonTrap: 'Kìm nén cảm xúc bằng cách lao vào sửa lỗi lặt vặt; hay tự trách mình quá khắc nghiệt.',
    risingCore: 'Chỉn chu, điềm đạm, quan sát rất kỹ. Bạn đánh giá tình huống nhanh bằng bộ lọc thực tế và tiểu tiết.',
    mercuryStyle: 'Tư duy hệ thống, logic, phát hiện lỗ hổng cực nhanh; cẩn thận sa đà chi tiết mà quên bức tranh lớn.',
    venusStyle: 'Yêu bằng sự tận tâm và hành động thực tế; kén chọn kỹ và hơi khó mở lòng vì hay soi khuyết điểm.',
    marsStyle: 'Làm việc cực kỳ kỹ lưỡng, hiệu suất cao khi có quy trình rõ; dễ stress nếu môi trường hỗn loạn.',
    saturnLesson: 'Bài học buông bớt sự cầu toàn cực đoan và chấp nhận "đủ tốt để triển khai" thay vì sửa mãi không xong.',
    northNodePath: 'Rèn kỷ luật thực tế, lập kế hoạch rõ ràng và chăm sóc sức khỏe thay vì trôi dạt mơ hồ hoặc trốn tránh thực tại (Nam Giao Song Ngư).',
  },
  {
    index: 6, id: 'libra', nameEn: 'Libra', nameVi: 'Thiên Bình', glyph: '♎',
    element: 'Khí', modality: 'Tiên phong', ruler: 'Sao Kim', color: '#ec4899',
    sunCore: 'Tinh tế, ngoại giao khéo, có gu thẩm mỹ và khả năng cân bằng lợi ích giữa nhiều bên rất tốt.',
    sunTrap: 'Sợ mất lòng nên hay chần chừ không dám chốt quyết định, hoặc cố giữ hòa khí bề mặt trong khi bên trong ấm ức.',
    moonCore: 'Cần sự hài hòa, tôn trọng và đồng hành; rất khó chịu trong môi trường thô lỗ hoặc xung đột gay gắt.',
    moonTrap: 'Đánh mất nhu cầu thật của bản thân vì mải chiều lòng người khác (people-pleasing).',
    risingCore: 'Duyên dáng, lịch thiệp, dễ tạo thiện cảm ngay lần đầu gặp; luôn có xu hướng quan sát phản ứng của đối phương.',
    mercuryStyle: 'Giao tiếp khéo léo, công tâm, nhìn đủ hai mặt vấn đề nhưng hay do dự khi phải chốt một phe.',
    venusStyle: 'Yêu sự lãng mạn tinh tế và tôn trọng ngang hàng; dễ kỳ vọng quá cao vào sự hoàn hảo của mối quan hệ.',
    marsStyle: 'Ngại đối đầu trực diện, thích xử lý bằng ngoại giao; dễ tích tụ bực bội thành thái độ thụ động-gây hấn.',
    saturnLesson: 'Bài học công bằng thực sự trong hợp tác và dám nói "Không" mà không thấy tội lỗi.',
    northNodePath: 'Học cách hợp tác bình đẳng, lắng nghe đối phương thay vì chỉ hành động một mình theo cái tôi (Nam Giao Bạch Dương).',
  },
  {
    index: 7, id: 'scorpio', nameEn: 'Scorpio', nameVi: 'Bọ Cạp', glyph: '♏',
    element: 'Nước', modality: 'Cố định', ruler: 'Sao Diêm Vương / Sao Hỏa', color: '#a855f7',
    sunCore: 'Chiều sâu tâm lý lớn, tập trung cực gắt, nhìn thấu động cơ ngầm và có khả năng tái sinh mạnh mẽ sau khủng hoảng.',
    sunTrap: 'Đa nghi, thích kiểm soát ngầm, cực đoan kiểu "tất cả hoặc không có gì" và giữ hận rất lâu.',
    moonCore: 'Cảm xúc mãnh liệt, kín đáo, ghét sự hời hợt; cần sự trung thực tuyệt đối mới dám hạ phòng vệ.',
    moonTrap: 'Tự làm khổ mình vì ghen tuông, nghi ngờ hoặc thử lòng đối phương quá mức.',
    risingCore: 'Ánh nhìn sắc, khí chất bí ẩn và có sức nặng. Bạn quan sát rất sâu trước khi tiết lộ bất kỳ điều gì về mình.',
    mercuryStyle: 'Tư duy điều tra, đào sâu bản chất, đọc vị lời nói dối cực nhanh; lời nói đôi khi quá sắc gây đau.',
    venusStyle: 'Yêu sâu sắc, mãnh liệt và chung thủy, nhưng kèm tính chiếm hữu cao và không tha thứ cho sự phản bội.',
    marsStyle: 'Ý chí thép, làm việc có chiến lược dài hơi và sức bền khủng khiếp; cực nguy hiểm khi bị chọc giận.',
    saturnLesson: 'Bài học buông bớt nỗi ám ảnh kiểm soát và học cách tin tưởng có chọn lọc.',
    northNodePath: 'Dám đối diện thay đổi sâu sắc, chia sẻ nguồn lực và buông bỏ sự bám víu vật chất cứng nhắc (Nam Giao Kim Ngưu).',
  },
  {
    index: 8, id: 'sagittarius', nameEn: 'Sagittarius', nameVi: 'Nhân Mã', glyph: '♐',
    element: 'Lửa', modality: 'Linh hoạt', ruler: 'Sao Mộc', color: '#f59e0b',
    sunCore: 'Tầm nhìn rộng, thẳng thắn, ham học hỏi, thích tự do khám phá và luôn tìm ý nghĩa lớn hơn đằng sau mọi việc.',
    sunTrap: 'Hứa hẹn quá đà, nói thẳng thiếu tế nhị, dễ bỏ dở cam kết khi cảm thấy bị bó buộc hoặc chán tiểu tiết.',
    moonCore: 'Cần không gian tự do, niềm tin lạc quan và cơ hội mở rộng trải nghiệm mới thấy dễ thở.',
    moonTrap: 'Trốn tránh cảm xúc nặng nề bằng cách cười cho qua, đi đâu đó thật xa hoặc giảng đạo lý.',
    risingCore: 'Cởi mở, phóng khoáng, năng lượng tích cực và thẳng tính. Dễ tạo cảm giác tin cậy nhưng đôi khi hơi vô tư quá mức.',
    mercuryStyle: 'Tư duy tổng quan, thích triết lý và ý tưởng lớn, nhưng dễ bỏ sót chi tiết thực thi quan trọng.',
    venusStyle: 'Yêu sự chân thật, vui vẻ và tự do; sợ nhất người yêu kiểm soát gắt hoặc quá bi lụy.',
    marsStyle: 'Hành động vì lý tưởng và sự hứng khởi; năng lượng cao nhưng dễ tản mát nếu thiếu mục tiêu cụ thể.',
    saturnLesson: 'Bài học biến tầm nhìn lớn thành kỷ luật thực tế và chịu trách nhiệm với lời hứa của mình.',
    northNodePath: 'Mở rộng tầm nhìn, dám tin vào định hướng lớn và đi sâu triết lý thay vì sa đà tin tức vụn vặt (Nam Giao Song Tử).',
  },
  {
    index: 9, id: 'capricorn', nameEn: 'Capricorn', nameVi: 'Ma Kết', glyph: '♑',
    element: 'Đất', modality: 'Tiên phong', ruler: 'Sao Thổ', color: '#64748b',
    sunCore: 'Tham vọng thực tế, kỷ luật cao, chịu trách nhiệm giỏi và xây dựng thành tựu bền vững theo năm tháng.',
    sunTrap: 'Tự đặt áp lực khắc nghiệt đến mức kiệt sức, đánh đồng giá trị bản thân với thành tích/tiền bạc, đôi khi quá lạnh lùng thực dụng.',
    moonCore: 'Cần cảm giác kiểm soát, tự chủ và có thành quả rõ ràng mới thấy an toàn về mặt cảm xúc.',
    moonTrap: 'Kìm nén sự yếu đuối, ngại nhờ vả vì sợ mang nợ hoặc bị coi là yếu kém.',
    risingCore: 'Chín chắn hơn tuổi, nghiêm túc, đáng tin cậy và tạo cảm giác có năng lực thực sự ngay từ đầu.',
    mercuryStyle: 'Tư duy chiến lược, ngắn gọn, thực tế, tập trung vào giải pháp khả thi hơn là nói suông.',
    venusStyle: 'Yêu nghiêm túc, chậm mở lòng nhưng đã chọn là có trách nhiệm; thể hiện tình yêu bằng sự bảo đảm thực tế.',
    marsStyle: 'Kỷ luật thép, làm việc có kế hoạch dài hạn, sức chịu áp lực cực tốt.',
    saturnLesson: 'Bài học cân bằng giữa tham vọng sự nghiệp và đời sống tinh thần — thành công không cần phải đánh đổi bằng sự cô độc.',
    northNodePath: 'Trưởng thành độc lập, chịu trách nhiệm với mục tiêu sự nghiệp thay vì trốn trong vùng an toàn cảm xúc gia đình (Nam Giao Cự Giải).',
  },
  {
    index: 10, id: 'aquarius', nameEn: 'Aquarius', nameVi: 'Bảo Bình', glyph: '♒',
    element: 'Khí', modality: 'Cố định', ruler: 'Sao Thiên Vương / Sao Thổ', color: '#06b6d4',
    sunCore: 'Tư duy độc lập, sáng tạo đột phá, khách quan và nhìn thấy xu hướng tương lai trước đám đông.',
    sunTrap: 'Cố chấp với quan điểm "khác biệt" của mình, giữ khoảng cách cảm xúc quá xa khiến người thân cảm thấy lạnh nhạt.',
    moonCore: 'Cần tự do tinh thần và không gian riêng cực lớn; xử lý cảm xúc theo hướng quan sát khách quan từ bên ngoài.',
    moonTrap: 'Ngắt kết nối cảm xúc khi mọi thứ trở nên quá thân mật hoặc nặng nề.',
    risingCore: 'Độc đáo, thông minh, thân thiện theo kiểu văn minh nhưng luôn có một khoảng cách lịch sự khó chạm vào.',
    mercuryStyle: 'Tư duy sắc sảo, phi truyền thống, giải quyết vấn đề theo góc nhìn hệ thống cực hay.',
    venusStyle: 'Yêu sự đồng điệu trí tuệ và tôn trọng tự do cá nhân; ghét sự bám dính và khuôn mẫu cũ kỹ.',
    marsStyle: 'Hành động vì nguyên tắc, cộng đồng hoặc ý tưởng cải tiến; rất khó bị ép làm điều mình thấy vô lý.',
    saturnLesson: 'Bài học biến ý tưởng cấp tiến thành ứng dụng thực tế và duy trì kết nối thật với con người.',
    northNodePath: 'Đặt lợi ích cộng đồng và tư duy khách quan lên trên nhu cầu khẳng định cái tôi cá nhân (Nam Giao Sư Tử).',
  },
  {
    index: 11, id: 'pisces', nameEn: 'Pisces', nameVi: 'Song Ngư', glyph: '♓',
    element: 'Nước', modality: 'Linh hoạt', ruler: 'Sao Hải Vương / Sao Mộc', color: '#6366f1',
    sunCore: 'Trực giác nhạy, giàu trí tưởng tượng, thấu cảm sâu và có khả năng sáng tạo nghệ thuật/chữa lành tự nhiên.',
    sunTrap: 'Mơ hồ ranh giới, dễ lý tưởng hóa người khác rồi thất vọng nặng, hoặc trốn tránh thực tế khó khăn bằng sự trì hoãn.',
    moonCore: 'Cảm nhận tinh tế bầu không khí xung quanh như miếng bọt biển; cần thời gian tĩnh lặng để xả năng lượng ngoại cảnh.',
    moonTrap: 'Dễ hấp thụ nỗi buồn của người khác thành của mình, hoặc rơi vào tâm lý nạn nhân khi gặp áp lực.',
    risingCore: 'Dịu dàng, dễ mến, có nét mơ màng nghệ sĩ; dễ thích nghi nhưng đôi khi thiếu sự dứt khoát ban đầu.',
    mercuryStyle: 'Tư duy trực giác và hình ảnh rất mạnh, nhưng dễ thiếu cấu trúc nếu không rèn thói quen ghi chép rõ ràng.',
    venusStyle: 'Yêu hết lòng, lãng mạn và vị tha; cực kỳ cần tỉnh táo để không yêu nhầm người lợi dụng lòng tốt.',
    marsStyle: 'Động lực đến từ cảm hứng và ý nghĩa tinh thần; dễ hụt năng lượng khi làm việc khô khan hoặc bị thúc ép thô bạo.',
    saturnLesson: 'Bài học dựng ranh giới thực tế rõ ràng và biến cảm hứng mơ hồ thành sản phẩm cụ thể.',
    northNodePath: 'Học cách tin vào trực giác, buông bớt kiểm soát tiểu tiết và chấp nhận sự không hoàn hảo (Nam Giao Xử Nữ).',
  },
];

export interface PlanetInfo {
  id: string;
  nameEn: string;
  nameVi: string;
  glyph: string;
  role: string;
  category: 'personal' | 'social' | 'outer' | 'node';
  domicile: number[];
  exaltation: number[];
  detriment: number[];
  fall: number[];
}

export const PLANETS_INFO: Record<string, PlanetInfo> = {
  Sun: {
    id: 'Sun', nameEn: 'Sun', nameVi: 'Mặt Trời', glyph: '☉',
    role: 'Bản ngã cốt lõi, mục tiêu sống và nguồn sinh lực chính', category: 'personal',
    domicile: [4], exaltation: [0], detriment: [10], fall: [6],
  },
  Moon: {
    id: 'Moon', nameEn: 'Moon', nameVi: 'Mặt Trăng', glyph: '☽',
    role: 'Nhu cầu cảm xúc thật, phản xạ vô thức và cảm giác an toàn', category: 'personal',
    domicile: [3], exaltation: [1], detriment: [9], fall: [7],
  },
  Mercury: {
    id: 'Mercury', nameEn: 'Mercury', nameVi: 'Sao Thủy', glyph: '☿',
    role: 'Cách tư duy, học hỏi, giao tiếp và ra quyết định logic', category: 'personal',
    domicile: [2, 5], exaltation: [5], detriment: [8, 11], fall: [11],
  },
  Venus: {
    id: 'Venus', nameEn: 'Venus', nameVi: 'Sao Kim', glyph: '♀',
    role: 'Cách yêu, gu thẩm mỹ, hệ giá trị và cách thu hút tiền bạc', category: 'personal',
    domicile: [1, 6], exaltation: [11], detriment: [0, 7], fall: [5],
  },
  Mars: {
    id: 'Mars', nameEn: 'Mars', nameVi: 'Sao Hỏa', glyph: '♂',
    role: 'Ý chí hành động, tham vọng, cách xử lý xung đột và cơn giận', category: 'personal',
    domicile: [0, 7], exaltation: [9], detriment: [1, 6], fall: [3],
  },
  Jupiter: {
    id: 'Jupiter', nameEn: 'Jupiter', nameVi: 'Sao Mộc', glyph: '♃',
    role: 'Vùng mở rộng, cơ hội phát triển, niềm tin và sự hào phóng', category: 'social',
    domicile: [8, 11], exaltation: [3], detriment: [2, 5], fall: [9],
  },
  Saturn: {
    id: 'Saturn', nameEn: 'Saturn', nameVi: 'Sao Thổ', glyph: '♄',
    role: 'Kỷ luật, rào cản thực tế, trách nhiệm và thành tựu bền vững sau thử thách', category: 'social',
    domicile: [9, 10], exaltation: [6], detriment: [3, 4], fall: [0],
  },
  Uranus: {
    id: 'Uranus', nameEn: 'Uranus', nameVi: 'Sao Thiên Vương', glyph: '♅',
    role: 'Sự đột phá, nhu cầu tự do, thay đổi bất ngờ và tính độc bản', category: 'outer',
    domicile: [10], exaltation: [7], detriment: [4], fall: [1],
  },
  Neptune: {
    id: 'Neptune', nameEn: 'Neptune', nameVi: 'Sao Hải Vương', glyph: '♆',
    role: 'Lý tưởng, trực giác, sáng tạo nghệ thuật và vùng dễ ảo tưởng', category: 'outer',
    domicile: [11], exaltation: [3], detriment: [5], fall: [9],
  },
  Pluto: {
    id: 'Pluto', nameEn: 'Pluto', nameVi: 'Sao Diêm Vương', glyph: '♇',
    role: 'Quyền lực ngầm, ám ảnh tâm lý và sự lột xác triệt để', category: 'outer',
    domicile: [7], exaltation: [4], detriment: [1], fall: [10],
  },
  NorthNode: {
    id: 'NorthNode', nameEn: 'North Node', nameVi: 'Bắc Giao (La Hầu)', glyph: '☊',
    role: 'Hướng trưởng thành cần chủ động bước tới dù ban đầu thấy lạ lẫm', category: 'node',
    domicile: [], exaltation: [], detriment: [], fall: [],
  },
  SouthNode: {
    id: 'SouthNode', nameEn: 'South Node', nameVi: 'Nam Giao (Kế Đô)', glyph: '☋',
    role: 'Vùng quen thuộc/bản năng cũ dễ làm giỏi nhưng bám mãi sẽ trì trệ', category: 'node',
    domicile: [], exaltation: [], detriment: [], fall: [],
  },
};

export interface HouseInfo {
  number: number;
  name: string;
  type: 'Góc (Angular - Rất mạnh)' | 'Kế tiếp (Succedent - Ổn định)' | 'Suy giảm (Cadent - Nội tâm/Học hỏi)';
  domain: string;
  practicalNote: string;
}

export const HOUSES_INFO: HouseInfo[] = [
  { number: 1, name: 'Nhà 1 — Bản Thân & Ấn Tượng Đầu', type: 'Góc (Angular - Rất mạnh)', domain: 'Ngoại hình, khí chất, cách khởi động cuộc sống', practicalNote: 'Hành tinh ở đây lộ rất rõ ra ngoài, ảnh hưởng trực tiếp cách bạn phản ứng với thế giới.' },
  { number: 2, name: 'Nhà 2 — Tiền Bạc & Giá Trị Tự Thân', type: 'Kế tiếp (Succedent - Ổn định)', domain: 'Thu nhập tự kiếm, tài sản cá nhân, lòng tự trọng', practicalNote: 'Cho thấy cách bạn kiếm tiền, tiêu tiền và bạn định giá bản thân cao hay thấp.' },
  { number: 3, name: 'Nhà 3 — Tư Duy, Giao Tiếp & Môi Trường Gần', type: 'Suy giảm (Cadent - Nội tâm/Học hỏi)', domain: 'Học tập, viết lách, anh chị em, đi lại ngắn', practicalNote: 'Ảnh hưởng trực tiếp tới kỹ năng giao tiếp hàng ngày và tốc độ tiếp thu thông tin.' },
  { number: 4, name: 'Nhà 4 — Gia Đình, Gốc Rễ & Nội Tâm', type: 'Góc (Angular - Rất mạnh)', domain: 'Tổ ấm, cha mẹ, bất động sản, nền tảng cảm xúc sâu', practicalNote: 'Nơi bạn trở về khi đóng cửa lại; phản ánh mô thức gia đình ảnh hưởng ngầm tới bạn.' },
  { number: 5, name: 'Nhà 5 — Sáng Tạo, Tình Yêu & Niềm Vui', type: 'Kế tiếp (Succedent - Ổn định)', domain: 'Hẹn hò, nghệ thuật, con cái, đầu cơ/rủi ro', practicalNote: 'Cho thấy bạn tìm niềm vui ở đâu, cách bạn yêu và khả năng tạo dấu ấn cá nhân.' },
  { number: 6, name: 'Nhà 6 — Công Việc Hàng Ngày & Sức Khỏe', type: 'Suy giảm (Cadent - Nội tâm/Học hỏi)', domain: 'Thói quen sinh hoạt, kỹ năng nghề, sức khỏe, đồng nghiệp', practicalNote: 'Quyết định hiệu suất làm việc thực tế hàng ngày và những điểm yếu sức khỏe cần giữ.' },
  { number: 7, name: 'Nhà 7 — Hôn Nhân & Đối Tác 1-1', type: 'Góc (Angular - Rất mạnh)', domain: 'Bạn đời, đối tác kinh doanh, hợp đồng, đối thủ công khai', practicalNote: 'Phản ánh mẫu người bạn hay thu hút và cách bạn vận hành các cam kết nghiêm túc.' },
  { number: 8, name: 'Nhà 8 — Tài Chính Chung, Tâm Lý Sâu & Chuyển Hóa', type: 'Kế tiếp (Succedent - Ổn định)', domain: 'Đầu tư, nợ/vốn người khác, thừa kế, thân mật sâu, khủng hoảng', practicalNote: 'Vùng nhạy cảm về tiền chung, niềm tin tuyệt đối và khả năng vượt qua biến cố lớn.' },
  { number: 9, name: 'Nhà 9 — Tầm Nhìn, Học Cao & Quốc Tế', type: 'Suy giảm (Cadent - Nội tâm/Học hỏi)', domain: 'Du học, xuất ngoại, triết lý sống, luật pháp, xuất bản', practicalNote: 'Cho thấy cách bạn mở rộng thế giới quan và khả năng đi xa khỏi vùng xuất phát.' },
  { number: 10, name: 'Nhà 10 — Sự Nghiệp, Danh Tiếng & Đỉnh Cao', type: 'Góc (Angular - Rất mạnh)', domain: 'Nghề nghiệp chính, địa vị xã hội, uy tín công khai', practicalNote: 'Hành tinh ở đây tác động rất mạnh tới con đường công danh và cách xã hội nhìn nhận bạn.' },
  { number: 11, name: 'Nhà 11 — Cộng Đồng, Bạn Bè & Mục Tiêu Dài Hạn', type: 'Kế tiếp (Succedent - Ổn định)', domain: 'Mạng lưới quan hệ, đội nhóm, lý tưởng tương lai, thu nhập từ sự nghiệp', practicalNote: 'Phản ánh chất lượng vòng bạn bè và khả năng kiếm cơ hội từ cộng đồng.' },
  { number: 12, name: 'Nhà 12 — Tiềm Thức, Điểm Mù & Nghỉ Ngơi', type: 'Suy giảm (Cadent - Nội tâm/Học hỏi)', domain: 'Thói quen tự ngáng chân ngầm, tâm linh, hậu trường, hồi phục', practicalNote: 'Hành tinh ở đây thường hoạt động âm thầm — cần nhận diện rõ để không tự phá hỏng thành quả của mình.' },
];

export type AspectType = 'Conjunction' | 'Opposition' | 'Trine' | 'Square' | 'Sextile';

export interface AspectRule {
  type: AspectType;
  nameVi: string;
  angle: number;
  orb: number;
  glyph: string;
  nature: 'Hợp nhất' | 'Căng thẳng (Thúc đẩy)' | 'Hài hòa (Thuận lợi)';
  color: string;
  generalMeaning: string;
}

export const ASPECT_RULES: AspectRule[] = [
  {
    type: 'Conjunction', nameVi: 'Trùng tụ (0°)', angle: 0, orb: 8, glyph: '☌',
    nature: 'Hợp nhất', color: '#eab308',
    generalMeaning: 'Hai năng lượng dính chặt vào nhau, khuếch đại cực mạnh — dễ thành thế mạnh nổi bật nhưng cũng khó tách bạch khách quan.',
  },
  {
    type: 'Opposition', nameVi: 'Đối đỉnh (180°)', angle: 180, orb: 8, glyph: '☍',
    nature: 'Căng thẳng (Thúc đẩy)', color: '#ef4444',
    generalMeaning: 'Giằng co giữa hai thái cực đối lập (thường thể hiện qua mâu thuẫn với người khác). Giải pháp là cân bằng thay vì chọn một bỏ một.',
  },
  {
    type: 'Square', nameVi: 'Vuông góc (90°)', angle: 90, orb: 7, glyph: '□',
    nature: 'Căng thẳng (Thúc đẩy)', color: '#f97316',
    generalMeaning: 'Góc tạo ma sát nội tâm và áp lực thực tế rất mạnh. Khó chịu nhưng chính góc này ép bạn hành động và tạo ra thành tựu lớn nhất nếu biết rèn kỷ luật.',
  },
  {
    type: 'Trine', nameVi: 'Tam hợp (120°)', angle: 120, orb: 7, glyph: '△',
    nature: 'Hài hòa (Thuận lợi)', color: '#38bdf8',
    generalMeaning: 'Dòng năng lượng chảy cực mượt, tài năng tự nhiên. Lưu ý thực tế: quá thuận lợi đôi khi làm bạn lười phát huy hết tiềm năng.',
  },
  {
    type: 'Sextile', nameVi: 'Lục hợp (60°)', angle: 60, orb: 5, glyph: '⚹',
    nature: 'Hài hòa (Thuận lợi)', color: '#22c55e',
    generalMeaning: 'Cơ hội hợp tác và kỹ năng bổ trợ rất tốt, nhưng cần bạn chủ động kích hoạt bằng hành động mới ra kết quả.',
  },
];
