// The 200 questions of the live vocabulary quiz (Practice Test 6, pages 1 to 4): 50 basics, then 150 games.
// Fields: e = emoji names for the picture, w = words for the answer card, note = explanation after the word meanings.
// Instead of the emoji picture: photo or video = file in Scripts/live/media, scene = animation in scenes.mjs, say = spoken text.
// The right option comes first. The site shuffles options for every player, and the build script shuffles dropdowns.
const mc = (e, w, prompt, options, note, time = 20) => ({ type: 'multiple_choice', e, w, prompt, options, note, time });
const pic = (w, prompt, options, note) => ({ type: 'multiple_choice', e: options[0][1], w, prompt, options, note, time: 20 });
const tf = (e, w, prompt, answer, note) => ({ type: 'true_false', e, w, prompt, answer, note, time: 15 });
const fill = (e, w, prompt, text, answers, note) => ({ type: 'fill_blank', e, w, prompt, text, answers, note, time: 35 });
const drop = (e, w, prompt, text, blanks, note) => ({ type: 'dropdown', e, w, prompt, text, blanks, note, time: 35 });
const match = (e, prompt, w, pairs, note) => ({ type: 'match', e, w, prompt, pairs, note, time: 45 });
const drag = (e, w, prompt, text, answers, distractors, note) => ({ type: 'drag_drop', e, w, prompt, text, answers, distractors, note, time: 40 });
const cat = (e, w, prompt, categories, groups, note) => ({ type: 'categorize', e, w, prompt, categories, groups, note, time: 45 });
const hot = (e, w, prompt, text, answer, note) => ({ type: 'hot_text', e, w, prompt, text, answer, note, time: 30 });
const multi = (e, w, prompt, right, wrong, note) => ({ type: 'multi_select', e, w, prompt, right, wrong, note, time: 30 });
const order = (e, w, prompt, items, note) => ({ type: 'reorder', e, w, prompt, items, note, time: 45 });

const GAP = 'Chọn từ đúng cho chỗ trống:\n';
const TYPE = 'Gõ từ còn thiếu. Chữ cái đầu đã cho sẵn.';
const same = (word, s) => `Từ nào **gần nghĩa nhất** với **${word}**?\n"${s}"`;
const opposite = (word, s) => `Từ nào **trái nghĩa** với **${word}**?\n"${s}"`;
/** Meaning of a word, either way round. */
const mean = (e, w, options, note) => ({ ...mc(e, [w], `**${w}** nghĩa là gì?`, options, note, 15), hinted: 'mean' });
const name = (e, w, vi, options, note) => mc(e, [w], `Từ nào nghĩa là **${vi}**?`, [w, ...options], note, 15);
const form = (e, w, text, answers, note) => fill(e, w, 'Viết dạng đúng của từ trong ngoặc.', text, [answers], note);
const formOf = (e, w, prompt, options, note) => mc(e, w, prompt, options, note, 20);
const photo = (file, e, w, options, note, prompt = 'Nhìn ảnh, chọn từ hợp nhất.') => ({ ...mc(e, w, prompt, options, note), photo: file });
const clip = (file, e, w, options, note, prompt = 'Xem video, chọn từ hợp nhất.') => ({ ...mc(e, w, prompt, options, note, 25), video: file });
const scene = (id, e, options, note, prompt = 'Xem hình động, đoán từ.') => ({ ...mc(e, [id], prompt, options, note, 25), scene: id });
const hear = (say, e, w, prompt, options, note) => ({ type: 'quiz_audio', e, w, prompt, options, note, time: 25, say });
const parts = (e, w, vi, items, note) => order(e, [w], `Ghép các âm tiết thành từ có nghĩa là **${vi}**.`, items, note);
/** Own hint, where the meaning of the word does not help or helps too much. */
const tip = (hint, q) => ({ ...q, hint });

export const title = 'Từ vựng: Practice Test 6';
/** Always the first 5 rounds: what the words mean. */
export const basics = [
  // Meaning of one word
  mc('robot brain', ['artificial intelligence'], '**artificial intelligence** nghĩa là gì?', ['trí tuệ nhân tạo', 'thực tế ảo', 'trí nhớ con người', 'mạng xã hội'], 'artificial = nhân tạo, intelligence = trí thông minh.'),
  tip('Lĩnh vực này là một phần của AI.', mc('robot books', ['machine learning'], 'Khi máy tính tự học từ dữ liệu thay vì được lập trình từng bước, đó là', ['machine learning', 'human oversight', 'food security', 'customer service'], 'machine = máy, learning = việc học.')),
  mc('spider-web brain', ['neural network'], '**neural network** lấy cảm hứng từ bộ phận nào của cơ thể?', ['bộ não', 'trái tim', 'đôi mắt', 'lá phổi'], 'neural = thuộc về thần kinh, network = mạng lưới.'),
  mc('scroll clipboard', ['predefined'], '**predefined** gồm **pre-** và **defined**. Tiền tố **pre-** mang nghĩa', ['trước', 'sau', 'không', 'lại'], 'pre- = trước, như trong precaution (phòng ngừa từ trước) và predict (đoán trước).'),
  mc('sparkles rocket', ['innovation'], '**innovation** nghĩa là gì?', ['sự đổi mới, sáng tạo', 'sự lặp lại', 'sự lo ngại', 'sự phân biệt đối xử'], 'Gốc nov- = mới, như trong novel, renovate.'),
  mc('dna pill', ['personalized medicine'], '**personalized medicine** là cách chữa bệnh', ['phù hợp với từng bệnh nhân', 'giống nhau cho mọi người', 'không dùng thuốc', 'chỉ dành cho bác sĩ'], 'personalized = được làm riêng cho từng người.'),
  tip('Từ này cùng gốc với private.', mc('locked house', ['privacy'], 'Bạn không muốn ai đọc trộm tin nhắn của mình. Bạn đang bảo vệ', ['your privacy', 'your prestige', 'your inventory', 'your staple food'], 'privacy = quyền riêng tư.')),
  mc('eye clipboard', ['oversight'], '**human oversight** đối với AI nghĩa là', ['con người giám sát AI', 'AI giám sát con người', 'con người bỏ quên AI', 'AI thay thế con người'], 'oversight ở đây là sự giám sát.'),
  tip('Từ này có gốc sustain = duy trì.', mc('seedling recycling-symbol', ['sustainability'], 'Dùng tài nguyên hôm nay mà vẫn giữ được cho thế hệ sau. Ý này gần nhất với', ['sustainability', 'extravagance', 'displacement', 'surveillance'], 'sustain = duy trì lâu dài.')),
  mc('sheaf-of-rice shield', ['food security'], '**food security** nghĩa là', ['ai cũng có đủ thức ăn an toàn', 'có bảo vệ ở nhà hàng', 'thức ăn được khóa trong tủ', 'cấm bán thức ăn nhanh'], 'Không phải "bảo vệ đồ ăn", mà là an ninh lương thực.'),
  mean('automobile robot', 'autonomous', ['tự động, tự chủ', 'lỗi thời', 'keo kiệt', 'có đạo đức'], 'auto- = tự, như trong automatic.'),
  mean('gear brain', 'sophisticated', ['tinh vi, tiên tiến', 'đơn giản', 'cũ kỹ', 'rẻ tiền'], 'sophisticated trái nghĩa với simple.'),
  mean('hammer-and-wrench clipboard', 'implement', ['triển khai, thực hiện', 'hủy bỏ', 'dự đoán', 'che giấu'], 'implement a plan = thực hiện kế hoạch.'),
  mean('raised-hand stop-sign', 'intervention', ['sự can thiệp', 'phát minh', 'lời mời', 'sự ganh tị'], 'inter- = vào giữa. Đừng nhầm với invention = phát minh.'),
  mean('warning anatomical-heart', 'abnormality', ['sự bất thường', 'sự bình đẳng', 'khả năng', 'sự nổi tiếng'], 'ab- + normal: không bình thường.'),
  mean('thought-balloon link', 'implication', ['hệ quả, hàm ý', 'ứng dụng', 'lời xin lỗi', 'sự kiên nhẫn'], 'Đừng nhầm với application = ứng dụng.'),
  mean('anxious-face-with-sweat cloud', 'apprehension', ['sự lo ngại', 'sự toàn diện', 'sự biết ơn', 'sự khen ngợi'], 'Đừng nhầm với comprehension = sự hiểu.'),
  mean('pager videocassette', 'obsolete', ['lỗi thời', 'hiện đại', 'tuyệt đối', 'nổi tiếng'], 'Đừng nhầm với absolute = tuyệt đối.'),
  mean('books globe-showing-europe-africa', 'comprehensive', ['toàn diện, bao quát', 'dễ hiểu', 'đắt đỏ', 'lo lắng'], 'Dễ hiểu là comprehensible, khác đuôi.'),
  tip('Tính từ của từ này là biased.', name('balance-scale thumbs-down', 'bias', 'sự thiên vị, định kiến', ['cancer', 'virus', 'surgery'], 'be biased against somebody = có định kiến với ai.')),
  tip('Từ này hay đi với camera.', name('video-camera eyes', 'surveillance', 'sự giám sát, theo dõi', ['sustainability', 'surgery', 'staple'], 'surveillance camera = camera giám sát.')),
  tip('Tính từ của từ này hay tả trường đại học danh tiếng.', name('crown graduation-cap', 'prestige', 'uy tín, thanh thế', ['precaution', 'privacy', 'process'], 'a prestigious university = trường đại học danh tiếng.')),
  tip('Động từ gốc là resent.', name('pouting-face broken-heart', 'resentment', 'sự oán giận, bất bình', ['treatment', 'advancement', 'displacement'], 'resent (v) → resentment (n).')),
  tip('Từ này ghép từ "an toàn" và "canh gác".', name('shield mobile-phone', 'safeguard', 'bảo vệ', ['regurgitate', 'emit', 'astound'], 'safe = an toàn, guard = canh gác.')),
  tip('Động từ gốc là disrupt.', name('high-voltage airplane', 'disruption', 'sự gián đoạn, xáo trộn', ['discrimination', 'diagnosis', 'innovation'], 'disrupt (v) → disruption (n).')),
  tip('Từ này hay đi với food.', name('cooked-rice sheaf-of-rice', 'staple', 'chủ yếu, thiết yếu', ['symbolic', 'frugal', 'obsolete'], 'staple food = lương thực chính.')),
  tip('Danh từ của từ này là emission.', name('factory dashing-away', 'emit', 'phát ra, thải ra', ['mimic', 'deploy', 'optimize'], 'emit (v) → emission (n).')),

  // Picture options
  tip('Tin xấu, thiệt hại rất lớn.', pic(['catastrophe'], 'Hình nào minh họa cho **catastrophe**?', [['thảm họa', 'volcano'], ['', 'birthday-cake'], ['', 'umbrella-on-ground'], ['', 'teddy-bear']], 'Núi lửa phun trào có thể là một thảm họa.')),
  tip('Nhỏ đến mức mắt thường không thấy, gây bệnh cúm.', pic(['virus'], 'Hình nào là **virus**?', [['vi-rút', 'microbe'], ['', 'lady-beetle'], ['', 'balloon'], ['', 'potato']], 'virus là vi-rút, số nhiều là viruses.')),
  tip('Bỏ đuôi -ics đi, bạn thấy từ gì?', pic(['robotics'], 'Ngành **robotics** nghiên cứu cái gì?', [['robot', 'robot'], ['', 'butterfly'], ['', 'violin'], ['', 'hamburger']], 'Đuôi -ics chỉ ngành học: robotics, physics, ethics.')),
  tip('health = sức khỏe.', pic(['healthcare'], 'Nơi nào thuộc ngành **healthcare**?', [['bệnh viện', 'hospital'], ['', 'stadium'], ['', 'bank'], ['', 'castle']], 'health + care: chăm sóc sức khỏe.')),
  tip('job = công việc.', pic(['job opportunities'], 'Hình nào hợp nhất với **job opportunities**?', [['việc làm', 'briefcase'], ['', 'beach-with-umbrella'], ['', 'sleeping-face'], ['', 'wrapped-gift']], 'opportunity = cơ hội, job opportunities = cơ hội việc làm.')),
  tip('climate = khí hậu.', pic(['climate change'], 'Hình nào hợp nhất với **climate change**?', [['Trái Đất nóng lên', 'melting-face'], ['', 'chess-pawn'], ['', 'guitar'], ['', 'necktie']], 'climate = khí hậu, khác với weather = thời tiết hằng ngày.')),
  pic(['manage inventory'], '**manage inventory** là quản lý cái gì?', [['hàng trong kho', 'package'], ['', 'dog-face'], ['', 'musical-notes'], ['', 'cloud-with-rain']], 'inventory = hàng tồn kho.'),

  // True or false
  tf('money-bag seedling', ['frugal'], 'Người **frugal** thường mua đồ xa xỉ và tiêu tiền không cần nghĩ.', false, 'frugal = tiết kiệm. Tiêu xài hoang phí là extravagant.'),
  tf('robot books', ['deep learning'], '**deep learning** là một dạng của **machine learning**.', true, 'Học sâu là một nhánh của học máy, dùng mạng nơ-ron nhiều lớp.'),
  tf('balance-scale', ['equitably'], '"The money was shared **equitably**" nghĩa là tiền được chia công bằng.', true, 'equitably (adv) = một cách công bằng.'),
  tf('umbrella cloud-with-rain', ['precaution'], '**precaution** là việc làm **sau khi** tai nạn đã xảy ra.', false, 'pre- = trước. Precaution là biện pháp phòng ngừa từ trước.'),
  tf('card-file-box floppy-disk', ['data storage', 'data collection'], '**data storage** là việc **thu thập** dữ liệu.', false, 'storage = lưu trữ. Thu thập là data collection.'),
  tip('productivity cùng gốc với produce, product.', tf('chart-increasing factory', ['increase productivity'], '**increase productivity** nghĩa là làm được nhiều việc hơn trong cùng thời gian.', true, 'productivity = năng suất.')),
  tip('displace = đẩy ra khỏi chỗ cũ.', tf('robot necktie', ['job displacement', 'displacement'], '**job displacement** là khi người lao động mất việc vì bị thay thế, ví dụ bởi máy móc.', true, 'displacement = sự thay thế, dịch chuyển.')),
  tf('money-bag house', ['economic inequality'], '**economic inequality** nghĩa là mọi người có thu nhập bằng nhau.', false, 'inequality = bất bình đẳng, tức là không bằng nhau.'),

  // Match with the meaning
  match('laptop robot', 'Nối từ với nghĩa.', ['algorithm', 'chatbot', 'application', 'innovation'], null, 'Bốn từ về công nghệ.'),
  match('hospital syringe', 'Nối từ với nghĩa.', ['surgery', 'treatment', 'diagnosis', 'virus'], null, 'Bốn từ về y tế.'),
  match('balance-scale scroll', 'Nối từ với nghĩa.', ['privacy', 'transparency', 'responsibility', 'inequality'], null, 'Bốn từ về xã hội.'),
  match('gear bar-chart', 'Nối động từ với nghĩa.', ['generate', 'analyze', 'optimize', 'replicate'], null, 'Bốn động từ hay gặp trong bài đọc.'),
  match('money-bag gem-stone', 'Nối tính từ với nghĩa.', ['frugal', 'miserly', 'prudent', 'extravagant'], null, 'Bốn tính từ về cách dùng tiền. Phân biệt frugal (khen) và miserly (chê).'),
  match('card-file-box laptop', 'Nối cụm từ với nghĩa.', ['data analysis', 'data processing', 'data storage', 'data collection'], null, 'Chú ý: analysis = phân tích, processing = xử lý, storage = lưu trữ, collection = thu thập.'),
  match('brain magnifying-glass-tilted-left', 'Nối cụm từ với nghĩa.', ['pattern recognition', 'large datasets', 'logical statements', 'predefined rules'], null, 'Bốn cụm từ về cách máy tính làm việc.'),
  match('thinking-face shield', 'Nối cụm từ với nghĩa.', ['ethical issues', 'loss of privacy', 'human oversight', 'economic disruption'], null, 'Bốn cụm từ hay gặp khi nói về mặt trái của AI.'),
];

/** The other 15 rounds, mixed. */
export const games = [
  // Fits the sentence
  mc('abacus laptop', ['algorithm'], `${GAP}"The video app uses a clever ___ to decide which clip you see next."`, ['algorithm', 'surgery', 'catastrophe', 'staple'], 'Ứng dụng dùng thuật toán để chọn video tiếp theo.'),
  mc('lizard artist-palette', ['adaptive'], `${GAP}"The app is ___: it changes the difficulty to match each learner."`, ['adaptive', 'predefined', 'obsolete', 'extravagant'], 'Ứng dụng thay đổi theo người học, tức là có khả năng thích ứng.'),
  mc('raised-hand stop-sign', ['intervention'], `${GAP}"Without quick medical ___, the patient could have died."`, ['intervention', 'prestige', 'inventory', 'resentment'], 'Cần sự can thiệp y tế kịp thời.'),
  mc('rocket desktop-computer', ['deploy'], `${GAP}"The company will ___ the new system in all its offices next month."`, ['deploy', 'astound', 'resent', 'diagnose'], 'deploy a system = đưa hệ thống vào sử dụng.'),
  mc('stethoscope clipboard', ['diagnosis', 'diagnose'], `${GAP}"The doctor made a ___ after looking at the test results."`, ['diagnosis', 'diagnose', 'diagnosed', 'diagnosing'], 'Sau "a" cần danh từ: make a diagnosis. Động từ là diagnose.'),
  mc('magnifying-glass-tilted-left microbe', ['detection'], 'Danh từ của động từ **detect** là', ['detection', 'detective', 'detecting', 'detectable'], 'detection = sự phát hiện. Detective là thám tử, còn detectable là tính từ.'),
  mc('smiling-face-with-halo balance-scale', ['ethical', 'ethics'], `${GAP}"Is it ___ to test cosmetics on animals?"`, ['ethical', 'ethics', 'ethically', 'ethic'], 'Sau "is it" cần tính từ: ethical. Ethics là danh từ.'),
  mc('thinking-face balance-scale', ['consideration'], `${GAP}"After careful ___, she turned down the job offer."`, ['consideration', 'discrimination', 'displacement', 'disruption'], 'after careful consideration = sau khi cân nhắc kỹ.'),
  mc('person-walking compass', ['autonomy'], `${GAP}"Teenagers often want more ___ so that they can make their own choices."`, ['autonomy', 'cancer', 'catastrophe', 'bias'], 'autonomy = quyền tự quyết. Tính từ là autonomous.'),
  mc('window eyes', ['transparency'], opposite('transparency', 'The public demanded transparency about how the money was spent.'), ['secrecy', 'honesty', 'openness', 'clarity'], 'transparency = minh bạch, trái với secrecy = sự giấu giếm.'),
  mc('prohibited balance-scale', ['discrimination'], `${GAP}"Paying women less than men for the same job is a form of ___."`, ['discrimination', 'innovation', 'precaution', 'transparency'], 'Cùng việc mà lương khác nhau vì giới tính là phân biệt đối xử.'),
  mc('anxious-face-with-sweat cloud', ['apprehension'], same('apprehension', 'She waited for the exam results with apprehension.'), ['anxiety', 'excitement', 'anger', 'boredom'], 'apprehension = lo ngại điều sắp xảy ra.'),
  mc('glowing-star classical-building', ['prominent'], same('prominent', 'He is a prominent scientist in the field of AI.'), ['well-known', 'unknown', 'lazy', 'careless'], 'prominent = nổi bật, có tiếng.'),
  mc('diving-mask water-wave', ['profound'], opposite('profound', 'The book had a profound effect on me.'), ['slight', 'deep', 'strong', 'lasting'], 'profound = sâu sắc, trái với slight = nhẹ, không đáng kể.'),
  mc('books globe-showing-europe-africa', ['comprehensive'], `${GAP}"This ___ guide covers everything you need to know about the exam."`, ['comprehensive', 'miserly', 'obsolete', 'apprehensive'], '"covers everything" gợi ý nghĩa toàn diện. Đừng nhầm với apprehensive = lo lắng.'),
  mc('owl shield', ['prudent'], `${GAP}"It is ___ to save some money for emergencies."`, ['prudent', 'extravagant', 'catastrophic', 'obsolete'], 'Để dành tiền phòng khi cần là khôn ngoan, thận trọng.'),
  tip('**extravagant** = hoang phí, xa hoa. Tìm từ có nghĩa ngược lại.', mc('money-with-wings gem-stone', ['extravagant'], opposite('extravagant', 'He leads an extravagant lifestyle with five sports cars.'), ['frugal', 'luxurious', 'wasteful', 'expensive'], 'extravagant = hoang phí, trái với frugal = tiết kiệm.')),
  mc('parrot books', ['regurgitate'], '"Students should think for themselves, not just **regurgitate** facts." Từ in đậm có nghĩa là', ['nhắc lại máy móc', 'đặt câu hỏi', 'tìm ra điều mới', 'giải thích rõ ràng'], 'regurgitate = học thuộc rồi nhắc lại mà không hiểu.'),

  // Word form: type it
  tip('Đứng trước danh từ, cần loại từ gì?', form('sparkles light-bulb', ['innovation'], 'The company is famous for its ___ products. (INNOVATE)', ['innovative'], 'Trước danh từ products cần tính từ: innovative.')),
  form('locked mobile-phone', ['privacy'], 'The website must protect the ___ of its users. (PRIVATE)', ['privacy'], 'the ___ of: cần danh từ. private (adj) → privacy (n).'),
  tip('Cấu trúc: be ___ for. Sau be cần loại từ gì?', form('cigarette lungs', ['responsibility'], 'Smoking is ___ for most cases of lung cancer. (RESPONSIBILITY)', ['responsible'], 'be responsible for = là nguyên nhân của, chịu trách nhiệm về.')),
  tip('Sau tính từ careful cần loại từ gì?', form('bar-chart clipboard', ['data analysis', 'analyze'], 'Her careful ___ of the data took three weeks. (ANALYZE)', ['analysis'], 'Sau tính từ careful cần danh từ: analysis.')),
  tip('Giữa the và of cần loại từ gì?', form('clipboard calendar', ['implement'], 'The ___ of the plan will begin in May. (IMPLEMENT)', ['implementation'], 'The ___ of: cần danh từ. implement (v) → implementation (n).')),
  tip('Đứng trước danh từ, cần loại từ gì?', form('volcano fire', ['catastrophe'], 'The volcano had a ___ effect on the island. (CATASTROPHE)', ['catastrophic'], 'Trước danh từ effect cần tính từ: catastrophic.')),
  form('money-bag chart-decreasing', ['inequality'], 'Many people protest against the growing ___ between rich and poor. (EQUAL)', ['inequality', 'inequalities'], 'Nghĩa của câu là "bất bình đẳng", nên thêm in- : inequality.'),
  form('magnifying-glass-tilted-left ribbon', ['detection'], 'The new test allows the early ___ of cancer. (DETECT)', ['detection'], 'Sau tính từ early cần danh từ: detection.'),
  tip('Đứng trước danh từ, cần loại từ gì?', form('sun seedling', ['sustainability'], 'Solar power is a ___ source of energy. (SUSTAIN)', ['sustainable'], 'Trước danh từ source cần tính từ: sustainable = bền vững.')),
  form('chart-increasing hundred-points', ['significant'], 'Her English is ___ better than last year. (SIGNIFICANT)', ['significantly'], 'Đứng trước so sánh hơn better cần trạng từ: significantly.'),
  form('person-walking hospital', ['remarkable'], 'She made a ___ recovery after the accident. (REMARK)', ['remarkable'], 'Trước danh từ recovery cần tính từ: remarkable.'),
  form('pill bed', ['treatment'], 'The patient received ___ for two months. (TREAT)', ['treatment', 'treatments'], 'Sau động từ received cần danh từ: treatment.'),
  form('student laptop', ['personalized learning experiences'], 'The app gives each student a ___ study plan. (PERSON)', ['personalized', 'personalised', 'personal'], 'personalized = được làm riêng cho từng người.'),

  // Word form: choose it
  tip('Từ này bổ nghĩa cho động từ work. Cần loại từ gì?', formOf('robot gear', ['autonomous'], `${GAP}"The robot can work ___, without any human help."`, ['autonomously', 'autonomous', 'autonomy'], 'Bổ nghĩa cho động từ work cần trạng từ: autonomously.')),
  tip('Sau động từ be, cần từ tả tính chất của người. Đó là loại từ gì?', formOf('judge balance-scale', ['bias'], `${GAP}"A judge must never be ___."`, ['biased', 'bias', 'biases'], 'be biased = có thiên vị. Ở đây cần tính từ.')),
  tip('look (trông có vẻ) đi với loại từ gì?', formOf('anxious-face-with-sweat briefcase', ['apprehension'], `${GAP}"He looked ___ before the job interview."`, ['apprehensive', 'apprehension', 'apprehensively'], 'look + tính từ: look apprehensive = trông lo lắng.')),
  tip('Sau plan to cần loại từ gì?', formOf('classical-building robot', ['regulation'], `${GAP}"The government plans to ___ the use of AI in schools."`, ['regulate', 'regulation', 'regulatory'], 'plan to + động từ: regulate = quản lý bằng quy định.')),
  tip('open là tính từ. Từ nối với nó bằng and cũng cùng loại.', formOf('window clipboard', ['transparency'], `${GAP}"The voting process must be open and ___."`, ['transparent', 'transparency', 'transparently'], 'open and ___: hai tính từ đi song song.')),
  tip('Sau It is illegal to cần loại từ gì?', formOf('prohibited old-woman', ['discrimination'], `${GAP}"It is illegal to ___ against people because of their age."`, ['discriminate', 'discrimination', 'discriminatory'], 'It is illegal to + động từ. discriminate against = phân biệt đối xử với.')),
  tip('Từ này bổ nghĩa cho động từ live. Cần loại từ gì?', formOf('old-woman coin', ['frugal'], `${GAP}"My grandmother lives ___ and saves most of her pension."`, ['frugally', 'frugal', 'frugality'], 'Bổ nghĩa cho động từ live cần trạng từ: frugally.')),
  formOf('gear chart-increasing', ['optimize'], 'Danh từ chỉ **sự tối ưu hóa** là', ['optimization', 'optimal', 'optimally'], 'optimize (v) → optimization (n), optimal (adj).'),
  tip('Đứng trước danh từ flowers, cần loại từ gì?', formOf('factory sunflower', ['artificial intelligence'], `${GAP}"The factory now makes ___ flowers from plastic."`, ['artificial', 'artificially', 'artificiality'], 'Trước danh từ flowers cần tính từ: artificial.')),

  // Listen
  hear('prudent', 'owl shield', ['prudent'], 'Nghe rồi chọn từ bạn nghe được.', ['prudent', 'prominent', 'profound', 'president'], 'Trọng âm rơi vào âm đầu: PRU-dent.'),
  hear('emit', 'factory dashing-away', ['emit'], 'Nghe rồi chọn từ bạn nghe được.', ['emit', 'admire', 'limit', 'permit'], 'Trọng âm rơi vào âm hai: e-MIT.'),
  hear('ethics', 'balance-scale books', ['ethics'], 'Nghe rồi chọn từ bạn nghe được.', ['ethics', 'athletics', 'physics', 'effects'], 'Chữ th đọc là /θ/, đặt lưỡi giữa hai răng.'),
  hear('surveillance', 'video-camera eyes', ['surveillance'], 'Nghe rồi chọn từ bạn nghe được.', ['surveillance', 'surgery', 'survival', 'service'], 'Trọng âm rơi vào âm hai: sur-VEIL-lance.'),
  hear('My brother is going to have surgery on his knee next week.', 'kitchen-knife hospital', ['surgery'], 'Nghe câu. Tuần sau người anh trai sẽ', ['được phẫu thuật', 'đi khám răng', 'chạy thi', 'làm bác sĩ'], 'Câu trong bài nghe: My brother is going to have surgery on his knee next week.'),
  hear('Smartphones have made pagers obsolete.', 'pager mobile-phone', ['obsolete'], 'Nghe câu. Máy nhắn tin bây giờ thế nào?', ['lỗi thời', 'đắt hơn', 'phổ biến hơn', 'bị cấm'], 'Câu trong bài nghe: Smartphones have made pagers obsolete.'),
  hear('My uncle is so miserly that he never buys anyone a cup of tea.', 'money-mouth-face locked', ['miserly'], 'Nghe câu. Người chú là người thế nào?', ['keo kiệt', 'hào phóng', 'vui tính', 'nóng nảy'], 'Câu trong bài nghe: My uncle is so miserly that he never buys anyone a cup of tea.'),
  hear('The flood wiped out the whole village.', 'water-wave houses', ['wipe out'], 'Nghe câu. Điều gì đã xảy ra với ngôi làng?', ['bị xóa sổ', 'được xây lại', 'bị mất điện', 'được cứu kịp thời'], 'Câu trong bài nghe: The flood wiped out the whole village.'),

  // Build the word
  parts('sparkles rocket', 'innovation', 'sự đổi mới', ['in', 'no', 'va', 'tion'], 'Trọng âm: in-no-VA-tion.'),
  parts('abacus laptop', 'algorithm', 'thuật toán', ['al', 'go', 'rithm'], 'Trọng âm: AL-go-rithm.'),
  parts('volcano fire', 'catastrophe', 'thảm họa', ['ca', 'tas', 'tro', 'phe'], 'Trọng âm: ca-TAS-tro-phe. Chữ e cuối có đọc: /fi/.'),
  parts('person-lifting-weights handshake', 'responsibility', 'trách nhiệm', ['re', 'spon', 'si', 'bil', 'i', 'ty'], 'Trọng âm: re-spon-si-BIL-i-ty.'),
  parts('money-with-wings gem-stone', 'extravagant', 'hoang phí', ['ex', 'trav', 'a', 'gant'], 'Trọng âm: ex-TRAV-a-gant.'),
  parts('window eyes', 'transparency', 'tính minh bạch', ['trans', 'par', 'en', 'cy'], 'Trọng âm: trans-PAR-en-cy.'),
  parts('prohibited balance-scale', 'discrimination', 'sự phân biệt đối xử', ['dis', 'crim', 'i', 'na', 'tion'], 'Trọng âm: dis-crim-i-NA-tion.'),
  parts('books globe-showing-europe-africa', 'comprehensive', 'toàn diện', ['com', 'pre', 'hen', 'sive'], 'Trọng âm: com-pre-HEN-sive.'),

  // Guess from an animation
  scene('outshine', 'glowing-star star', ['outshine', 'emit', 'regurgitate', 'cater'], 'Một ngôi sao sáng hơn hẳn các ngôi sao khác.'),
  scene('wipe out', 'comet t-rex', ['wipe out', 'outshine', 'replicate', 'optimize'], 'Thiên thạch xóa sổ khủng long.'),
  scene('job displacement', 'robot necktie', ['job displacement', 'job opportunities', 'customer service', 'food security'], 'Robot chiếm chỗ của người lao động.'),
  scene('replicate', 'ewe dna', ['replicate', 'diagnose', 'deploy', 'wipe out'], 'Một con cừu được nhân ra thành ba con giống hệt nhau.'),
  scene('transparency', 'window eyes', ['transparency', 'displacement', 'resentment', 'catastrophe'], 'Chiếc hộp trở nên trong suốt, ai cũng thấy tiền và giấy tờ bên trong.'),
  tip('Từ cần tìm nghĩa là: sự phát hiện.', scene('detection', 'magnifying-glass-tilted-left microbe', ['detection', 'treatment', 'innovation', 'autonomy'], 'Kính lúp tìm ra tế bào lạ giữa các tế bào bình thường.')),
  scene('economic inequality', 'money-bag house', ['economic inequality', 'increase productivity', 'data storage', 'climate change'], 'Một người có cả đống tiền, người kia chỉ có một đồng.'),
  scene('extravagant', 'money-with-wings gem-stone', ['extravagant', 'frugal', 'miserly', 'prudent'], 'Mua hết món này đến món khác, tiền bay đi.', 'Xem hình động. Người này sống thế nào?'),
  scene('privacy', 'locked eyes', ['privacy', 'prestige', 'surgery', 'inequality'], 'Có người nhìn trộm tin nhắn, màn hình được khóa lại.', 'Xem hình động. Chiếc khóa bảo vệ điều gì?'),
  scene('intervention', 'police-officer stop-sign', ['intervention', 'invention', 'discrimination', 'application'], 'Cảnh sát bước vào can hai người đang cãi nhau.', 'Xem hình động. Hành động của cảnh sát gọi là gì?'),
  scene('disruption', 'high-voltage locomotive', ['disruption', 'advancement', 'consideration', 'prestige'], 'Đường ray bị hỏng, tàu phải dừng lại chờ.'),
  scene('mimic', 'parrot speech-balloon', ['mimic', 'analyze', 'emit', 'safeguard'], 'Con vẹt nói lại đúng câu vừa nghe.', 'Xem hình động. Con vẹt đang làm gì?'),
  scene('generate', 'wind-face high-voltage', ['generate', 'regurgitate', 'diagnose', 'wipe out'], 'Gió làm quay tua-bin, tạo ra điện cho ngôi nhà.', 'Xem hình động. Tua-bin gió làm gì với điện?'),
  scene('bias', 'judge balance-scale', ['bias', 'fairness', 'autonomy', 'sustainability'], 'Hai người bằng điểm nhưng người trao cúp chọn người mình thích.', 'Xem hình động. Người trao cúp mắc lỗi gì?'),

  // Guess from a photo or a video
  photo('surgery.jpg', 'hospital kitchen-knife', ['surgery'], ['surgery', 'surveillance', 'catastrophe', 'privacy'], 'Các bác sĩ đang phẫu thuật.'),
  photo('cameras.jpg', 'video-camera eyes', ['surveillance'], ['surveillance', 'treatment', 'innovation', 'prestige'], 'Ba camera giám sát trên góc tường.'),
  photo('car.jpg', 'automobile robot', ['autonomous vehicles'], ['autonomous vehicles', 'food security', 'rule-based systems', 'data collection'], 'Xe tự lái của Waymo. autonomous vehicle = xe tự hành.', 'Trong ảnh là một chiếc xe không cần người lái. Loại xe này gọi là'),
  photo('dolly.jpg', 'ewe dna', ['replicate'], ['replicate', 'wipe out', 'outshine', 'astound'], 'Dolly là con cừu nhân bản đầu tiên từ tế bào trưởng thành.', 'Đây là cừu Dolly, được nhân bản từ một con cừu khác. Động từ nào hợp nhất?'),
  photo('rice.jpg', 'cooked-rice chopsticks', ['staple'], ['staple', 'obsolete', 'symbolic', 'extravagant'], 'Cơm là lương thực chính: a staple food.', 'Rice is a ___ food in Vietnam.'),
  photo('chimney.jpg', 'factory dashing-away', ['emit'], ['emit', 'mimic', 'deploy', 'diagnose'], 'Factories emit smoke = nhà máy thải khói.', 'Factories like this one ___ a lot of smoke.'),
  photo('warehouse.jpg', 'package clipboard', ['manage inventory'], ['manage inventory', 'detect fraud', 'diagnose diseases', 'revolutionize healthcare'], 'Trong kho hàng, người ta quản lý hàng tồn kho.', 'Người làm việc ở nơi này phải làm gì?'),
  photo('drought.jpg', 'hot-face globe-showing-asia-australia', ['climate change'], ['climate change', 'image recognition', 'customer service', 'human oversight'], 'Hạn hán làm đất nứt nẻ, một hậu quả của biến đổi khí hậu.', 'Đất nứt nẻ vì hạn hán. Ảnh này hợp nhất với'),
  photo('helmet.jpg', 'construction-worker shield', ['precaution'], ['precaution', 'discrimination', 'apprehension', 'innovation'], 'Đội mũ bảo hộ là một biện pháp phòng ngừa.', 'Wearing this at work is a safety ___.'),
  photo('robot.jpg', 'robot gear', ['robotics'], ['robotics', 'ethics', 'surgery', 'privacy'], 'ASIMO là robot của Honda.', 'Ngành nào tạo ra nhân vật trong ảnh?'),
  photo('virus.jpg', 'microbe face-with-medical-mask', ['virus'], ['virus', 'algorithm', 'chatbot', 'staple'], 'Đây là SARS-CoV-2 dưới kính hiển vi điện tử, đã được tô màu.'),
  photo('floppy.jpg', 'floppy-disk videocassette', ['obsolete'], ['obsolete', 'adaptive', 'autonomous', 'ethical'], 'Đĩa mềm đã lỗi thời.', 'Hầu như không còn ai dùng những thứ này. Chúng đã trở nên'),
  photo('xray.jpg', 'x-ray stethoscope', ['medical image'], ['medical image', 'neural network', 'personal data', 'food security'], 'Ảnh chụp X-quang phổi là một hình ảnh y khoa.'),
  clip('volcano.mp4', 'volcano fire', ['emit'], ['emits', 'optimizes', 'replicates', 'safeguards'], 'emit = phun ra, thải ra.', 'The volcano ___ hot gas and smoke.'),
  clip('robot-dog.mp4', 'robot dog-face', ['mimic'], ['mimic', 'wipe out', 'generate', 'diagnose'], 'Robot bắt chước dáng đi của chó thật.', 'This robot was built to ___ the way a dog walks.'),
  clip('shuttle.mp4', 'rocket sparkles', ['technological breakthroughs'], ['technological breakthroughs', 'economic inequality', 'privacy issues', 'patient outcomes'], 'Tàu con thoi của NASA là một bước đột phá công nghệ.', 'Tàu con thoi rời bệ phóng. Video này hợp nhất với'),
  tip('Từ cần tìm nghĩa là: học thuộc và nhắc lại máy móc.', clip('parrot.mp4', 'parrot books', ['regurgitate'], ['regurgitate', 'analyze', 'implement', 'outshine'], '"Học vẹt" là học thuộc rồi nhắc lại mà không hiểu.', '"Học vẹt" in English: students just ___ facts without understanding them.')),

  // Type the word
  fill('stethoscope microbe', ['diagnose diseases'], TYPE, 'Doctors use AI to d___ diseases earlier.', [['iagnose', 'diagnose', 'etect', 'detect', 'iscover', 'discover']], 'diagnose diseases = chẩn đoán bệnh.'),
  fill('microbe face-with-thermometer', ['disease'], TYPE, 'Malaria is a dangerous d___ spread by mosquitoes.', [['isease', 'disease']], 'Sốt rét là một căn bệnh nguy hiểm.'),
  fill('mobile-phone package', ['application'], TYPE, 'You can download this a___ to your phone for free.', [['pplication', 'application', 'pp', 'app']], 'app là dạng rút gọn của application.'),
  fill('gear laptop', ['process', 'data processing'], TYPE, 'Computers can p___ huge amounts of data in a second.', [['rocess', 'process']], 'process data = xử lý dữ liệu.'),
  fill('locked identification-card', ['personal data'], TYPE, 'Never share your p___ data, such as your password, with strangers.', [['ersonal', 'personal', 'rivate', 'private']], 'personal data = dữ liệu cá nhân.'),
  fill('hot-face globe-showing-asia-australia', ['climate change'], TYPE, 'C___ change is making summers hotter all over the world.', [['limate', 'climate']], 'climate change = biến đổi khí hậu.'),
  fill('shopping-cart crystal-ball', ['predict purchasing behavior'], TYPE, 'Online shops p___ what you will buy next.', [['redict', 'predict']], 'pre- (trước) + dict (nói) = dự đoán.'),
  fill('credit-card detective', ['detect fraud'], TYPE, 'Banks use AI to detect f___, such as payments made with stolen credit cards.', [['raud', 'fraud']], 'fraud = gian lận, lừa đảo.'),
  fill('handshake speech-balloon', ['improve customer service'], TYPE, 'The shop hired more staff to improve customer s___.', [['ervice', 'service', 'upport', 'support', 'atisfaction', 'satisfaction']], 'customer service = dịch vụ khách hàng.'),
  fill('warning thinking-face', ['concern', 'ethical concerns'], TYPE, 'Parents expressed c___ about the safety of the playground.', [['oncern', 'concern', 'oncerns', 'concerns']], 'express concern about = bày tỏ lo ngại về.'),
  fill('hammer-and-wrench clipboard', ['implement'], TYPE, 'The school will i___ the new rules from next Monday.', [['mplement', 'implement', 'ntroduce', 'introduce', 'mpose', 'impose']], 'implement rules = thực hiện, áp dụng quy định.'),
  fill('rocket chart-increasing', ['advancement', 'technological advancements'], TYPE, 'Technological a___ have made our lives easier.', [['dvancements', 'advancements', 'dvances', 'advances', 'chievements', 'achievements']], 'Động từ là have nên cần danh từ số nhiều: advancements.'),
  fill('speech-balloon laptop', ['natural language processing'], TYPE, 'Natural l___ processing helps computers understand what we say.', [['anguage', 'language']], 'natural language = ngôn ngữ tự nhiên của con người.'),
  fill('shield mobile-phone', ['safeguard', 'safeguard individual privacy'], TYPE, 'Strong passwords s___ your accounts from hackers.', [['afeguard', 'safeguard', 'ecure', 'secure', 'hield', 'shield', 'ave', 'save']], 'safeguard something from = bảo vệ khỏi.'),

  // Dropdown sentences
  drop('hospital robot', ['revolutionize healthcare', 'early detection of diseases'], 'Chọn từ đúng cho từng chỗ trống.', 'AI could ___ healthcare through the early ___ of diseases.', [['revolutionize', 'emit', 'resent'], ['detection', 'disruption', 'discrimination']], 'revolutionize = cách mạng hóa, early detection = phát hiện sớm.'),
  drop('student books', ['personalized learning experiences', 'cater to individual student needs'], 'Chọn từ đúng cho từng chỗ trống.', 'Good apps cater ___ individual student needs and offer ___ learning experiences.', [['to', 'with', 'on'], ['personalized', 'obsolete', 'biased']], 'cater to = đáp ứng, phục vụ nhu cầu của.'),
  drop('locked eyes', ['privacy issues', 'data collection'], 'Chọn từ đúng cho từng chỗ trống.', 'Data ___ by social networks raises serious ___ issues.', [['collection', 'collect', 'collective'], ['privacy', 'privatize', 'privately']], 'data collection và privacy issues đều là danh từ + danh từ.'),
  drop('classical-building robot', ['robust regulation', 'responsible AI development'], 'Chọn từ đúng cho từng chỗ trống.', 'We need ___ regulation to make sure AI development is ___.', [['robust', 'fragile', 'miserly'], ['responsible', 'responsibility', 'responsibly']], 'robust regulation = quản lý chặt chẽ. Sau "is" cần tính từ: responsible.'),
  drop('label chart-increasing', ['optimize pricing strategies', 'increase productivity'], 'Chọn từ đúng cho từng chỗ trống.', 'The company uses data to ___ pricing strategies and ___ productivity.', [['optimize', 'diagnose', 'wipe out'], ['increase', 'emit', 'astound']], 'optimize pricing strategies = tối ưu chiến lược giá.'),
  drop('globe-showing-asia-australia handshake', ['tackle global challenges', 'climate change'], 'Chọn từ đúng cho từng chỗ trống.', 'Countries must work together to ___ global challenges such as ___ change.', [['tackle', 'mimic', 'regurgitate'], ['climate', 'weather', 'season']], 'tackle = giải quyết. Luôn nói climate change, không nói weather change.'),
  drop('stethoscope framed-picture', ['analyze medical images', 'detect abnormalities'], 'Chọn từ đúng cho từng chỗ trống.', 'The software can ___ medical images and ___ abnormalities that doctors may miss.', [['analyze', 'analysis', 'analytical'], ['detect', 'detection', 'detective']], 'Sau "can" cần động từ nguyên mẫu: analyze, detect.'),
  drop('robot balance-scale', ['biased decision-making', 'discriminatory outcomes'], 'Chọn từ đúng cho từng chỗ trống.', 'If the data is unfair, AI may make ___ decisions and lead to ___ outcomes.', [['biased', 'unbiased', 'prudent'], ['discriminatory', 'equal', 'sustainable']], 'Dữ liệu không công bằng → quyết định thiên vị, kết quả phân biệt đối xử.'),
  drop('briefcase chart-decreasing', ['economic disruption', 'create new job opportunities'], 'Chọn từ đúng cho từng chỗ trống.', 'New technology can cause economic ___, but it can also ___ new job opportunities.', [['disruption', 'surgery', 'autonomy'], ['create', 'emit', 'store']], '"but" báo hiệu hai ý trái ngược: xáo trộn và cơ hội mới.'),
  drop('mobile-phone sun-with-face', ['enhance daily lives', 'improve human life'], 'Chọn từ đúng cho từng chỗ trống.', 'Smart devices ___ our daily lives by making them more ___.', [['enhance', 'wipe out', 'outshine'], ['comfortable', 'comfort', 'comfortably']], 'enhance = nâng cao. Sau "make them more" cần tính từ.'),
  drop('police-car clipboard', ['manage risks', 'precaution'], 'Chọn từ đúng cho từng chỗ trống.', 'To ___ risks at work, everyone must take safety ___.', [['manage', 'generate', 'admire'], ['precautions', 'surgeries', 'resentments']], 'manage risks = quản lý rủi ro, take precautions = phòng ngừa.'),

  // Match
  match('puzzle-piece link', 'Nối hai nửa thành cụm từ đúng.', ['autonomous vehicles', 'neural network', 'food security', 'climate change'], [['autonomous', 'vehicles'], ['neural', 'network'], ['food', 'security'], ['climate', 'change']], 'Học theo cụm nhớ lâu hơn học từng từ.'),
  match('puzzle-piece shopping-cart', 'Nối động từ với danh từ đi cùng.', ['detect fraud', 'manage inventory', 'emit', 'diagnose diseases'], [['detect', 'fraud'], ['manage', 'inventory'], ['emit', 'smoke'], ['diagnose', 'diseases']], 'Mỗi động từ đi với một danh từ quen thuộc.'),
  match('trophy sparkles', 'Nối từ với từ **gần nghĩa**.', ['tremendous', 'prominent', 'astound', 'bias'], [['tremendous', 'huge'], ['prominent', 'famous'], ['astound', 'amaze'], ['bias', 'prejudice']], 'Bốn cặp gần nghĩa.'),
  match('left-right-arrow balance-scale', 'Nối từ với từ **trái nghĩa**.', ['frugal', 'obsolete', 'transparency', 'inequality'], [['frugal', 'extravagant'], ['obsolete', 'modern'], ['transparency', 'secrecy'], ['inequality', 'equality']], 'Bốn cặp trái nghĩa.'),

  // Drag and drop
  drag('robot stethoscope', ['predict patient outcomes', 'personalize treatments'], 'Kéo từ vào chỗ trống.', 'AI helps doctors ___ patient outcomes and ___ treatments.', ['predict', 'personalize'], ['emit', 'outshine'], 'predict patient outcomes = dự đoán kết quả điều trị, personalize treatments = cá nhân hóa điều trị.'),
  drag('teacher chart-increasing', ['improve learning outcomes', 'improve educational outcomes'], 'Kéo từ vào chỗ trống.', 'Smaller classes can ___ learning ___.', ['improve', 'outcomes'], ['displace', 'virus'], 'improve learning outcomes = cải thiện kết quả học tập.'),
  drag('brain spider-web', ['artificial neural networks', 'human intelligence'], 'Kéo từ vào chỗ trống.', '___ neural networks try to copy the human ___.', ['Artificial', 'brain'], ['Medical', 'inventory'], 'Mạng nơ-ron nhân tạo mô phỏng não người.'),
  drag('card-file-box magnifying-glass-tilted-left', ['vast amounts of data', 'machine learning algorithms'], 'Kéo từ vào chỗ trống.', 'Machine learning ___ need vast ___ of data.', ['algorithms', 'amounts'], ['surgery', 'privacy'], 'vast amounts of data = lượng dữ liệu khổng lồ.'),
  drag('balance-scale speech-balloon', ['address ethical concerns', 'human responsibility'], 'Kéo từ vào chỗ trống.', 'Governments must ___ ethical ___ before AI is used in schools.', ['address', 'concerns'], ['mimic', 'viruses'], 'address concerns = giải quyết các lo ngại. Address ở đây là động từ.'),
  drag('locked shield', ['safeguard individual privacy', 'personal data'], 'Kéo từ vào chỗ trống.', 'The new law ___ individual ___ by protecting personal data.', ['safeguards', 'privacy'], ['emits', 'fraud'], 'safeguard individual privacy = bảo vệ quyền riêng tư cá nhân.'),
  drag('gear thinking-face', ['decision-making systems', 'sophisticated algorithms', 'sophisticated'], 'Kéo từ vào chỗ trống.', 'Decision-___ systems are based on ___ algorithms.', ['making', 'sophisticated'], ['doing', 'miserly'], 'decision-making = ra quyết định. Sophisticated = tinh vi.'),
  drag('puzzle-piece globe-showing-asia-australia', ['address complex challenges', 'improve human life'], 'Kéo từ vào chỗ trống.', 'AI can address ___ challenges and improve human ___.', ['complex', 'life'], ['staple', 'fraud'], 'address complex challenges = giải quyết những thách thức phức tạp.'),
  drag('rocket sparkles', ['technological breakthroughs', 'breakthrough'], 'Kéo từ vào chỗ trống.', 'Technological ___ have changed the way we ___ with each other.', ['breakthroughs', 'communicate'], ['patients', 'diagnose'], 'breakthrough = bước đột phá.'),

  // Categorize
  cat('laptop hospital', ['algorithm', 'chatbot', 'robotics', 'surgery', 'cancer', 'treatment'], 'Xếp từ vào đúng nhóm.', ['Công nghệ', 'Y tế'], [['algorithm', 'chatbot', 'robotics'], ['surgery', 'cancer', 'treatment']], 'Ba từ công nghệ và ba từ y tế.'),
  cat('thumbs-up thumbs-down', ['outstanding', 'remarkable', 'prudent', 'miserly', 'obsolete', 'extravagant'], 'Từ nào thường mang nghĩa **khen**, từ nào **chê**?', ['Khen', 'Chê'], [['outstanding', 'remarkable', 'prudent'], ['miserly', 'obsolete', 'extravagant']], 'miserly = keo kiệt, obsolete = lỗi thời, extravagant = hoang phí.'),
  cat('books pencil', ['innovation', 'diagnosis', 'transparency', 'generate', 'analyze', 'emit'], 'Danh từ hay động từ?', ['Danh từ', 'Động từ'], [['innovation', 'diagnosis', 'transparency'], ['generate', 'analyze', 'emit']], 'Đuôi -tion, -sis, -ency thường là danh từ.'),
  cat('books magnifying-glass-tilted-left', ['ethical', 'adaptive', 'symbolic', 'autonomy', 'privacy', 'prestige'], 'Tính từ hay danh từ?', ['Tính từ', 'Danh từ'], [['ethical', 'adaptive', 'symbolic'], ['autonomy', 'privacy', 'prestige']], 'Đuôi -al, -ive, -ic thường là tính từ.'),
  cat('sun-with-face cloud-with-rain', ['job opportunities', 'improve human life', 'early detection of diseases', 'job displacement', 'loss of privacy', 'discriminatory outcomes'], 'Khi nói về AI, đâu là **lợi ích**, đâu là **tác hại**?', ['Lợi ích', 'Tác hại'], [['new job opportunities', 'early detection of diseases', 'better quality of life'], ['job displacement', 'loss of privacy', 'discriminatory outcomes']], 'Bài viết về AI thường có cả hai mặt.'),
  cat('elephant ant', ['tremendous', 'substantial', 'significant'], '**Lớn** hay **nhỏ**?', ['Lớn, đáng kể', 'Nhỏ, không đáng kể'], [['tremendous', 'substantial', 'significant'], ['tiny', 'slight', 'minor']], 'Ba từ học thuật để nói "lớn": tremendous, substantial, significant.'),

  // Tap the words
  hot('money-with-wings automobile', ['extravagant'], 'Chạm vào từ có nghĩa là **hoang phí**.', 'His [[extravagant]] lifestyle [[astounded]] his [[frugal]] and [[prudent]] parents.', [0], 'extravagant = hoang phí. frugal = tiết kiệm, prudent = thận trọng.'),
  hot('hospital magnifying-glass-tilted-left', ['detect abnormalities', 'medical image'], 'Chạm vào từ có nghĩa là **những bất thường**.', 'The new [[software]] can find [[abnormalities]] in medical [[images]] within [[seconds]].', [1], 'abnormality → số nhiều abnormalities.'),
  hot('cross-mark pencil', ['ethical'], 'Chạm vào từ **dùng sai**.', 'Scientists [[discussed]] the [[ethically]] problems of [[using]] robots in [[war]].', [1], 'Trước danh từ problems cần tính từ: ethical problems. ethically là trạng từ.'),
  hot('cross-mark pencil', ['diagnose'], 'Chạm vào từ **dùng sai**.', 'The [[doctor]] will [[diagnosis]] the [[illness]] after the [[test]].', [1], 'Sau "will" cần động từ: diagnose.'),
  hot('cross-mark books', ['cater to individual student needs'], 'Chạm vào từ **dùng sai**.', 'This [[course]] caters [[with]] the needs of [[each]] [[student]].', [1], 'Đúng là cater to (hoặc cater for).'),
  hot('eyes books', ['transparency', 'responsibility'], 'Chạm vào **2 danh từ** có nghĩa là **tính minh bạch** và **trách nhiệm**.', 'Good leaders show [[transparency]], [[courage]], [[responsibility]] and [[kindness]].', [0, 2], 'transparency = tính minh bạch, responsibility = trách nhiệm.'),
  hot('factory globe-showing-asia-australia', ['emit', 'wipe out'], 'Chạm vào **2 động từ** có nghĩa là **thải ra** và **xóa sổ**.', 'Factories that [[emit]] toxic gas may [[wipe out]] rare animals, [[pollute]] rivers and [[harm]] people.', [0, 1], 'emit = thải ra, wipe out = xóa sổ hoàn toàn.'),

  // Choose several
  multi('sparkles trophy', ['outstanding', 'remarkable'], 'Chọn **2 từ** có thể dùng để khen một thành tích.', ['outstanding', 'remarkable'], ['obsolete', 'biased'], 'outstanding = xuất sắc, remarkable = phi thường.'),
  multi('hospital anatomical-heart', ['healthcare', 'patient outcome'], 'Chọn **3 từ** về y tế.', ['diagnosis', 'patient outcome', 'surgery'], ['inventory', 'algorithm'], 'patient outcome = kết quả điều trị của bệnh nhân.'),
  multi('robot laptop', ['deep learning', 'neural network', 'natural language processing'], 'Chọn **3 cụm từ** về trí tuệ nhân tạo.', ['deep learning', 'neural network', 'natural language processing'], ['staple food', 'food security'], 'Hai cụm còn lại nói về lương thực.'),
  multi('raised-fist prohibited', ['discrimination', 'bias', 'inequality'], 'Chọn **3 từ** chỉ sự **không công bằng**.', ['discrimination', 'bias', 'inequality'], ['transparency', 'sustainability'], 'transparency = minh bạch, sustainability = bền vững.'),
  multi('link puzzle-piece', ['address ethical concerns', 'address complex challenges'], 'Động từ **address** (giải quyết) đi được với những danh từ nào? Chọn **2**.', ['concerns', 'challenges'], ['rice', 'surgery'], 'address concerns / challenges / issues / problems.'),
  multi('link hospital', ['medical data', 'medical image'], '**medical** ghép được với những từ nào? Chọn **2**.', ['data', 'images'], ['climate', 'pricing strategies'], 'medical data = dữ liệu y tế, medical images = hình ảnh y khoa.'),

  // Put in order
  order('robot hospital', ['revolutionize healthcare'], 'Sắp xếp thành câu đúng.', ['AI', 'has the potential', 'to revolutionize', 'healthcare.'], 'have the potential to do something = có tiềm năng làm gì.'),
  order('balance-scale scroll', ['ethical considerations'], 'Sắp xếp thành câu đúng.', ['Ethical considerations', 'must be addressed', 'before', 'AI', 'is widely used.'], 'must be + V3: phải được giải quyết.'),
  order('student chart-increasing', ['personalized learning experiences'], 'Sắp xếp thành câu đúng.', ['Personalized', 'learning experiences', 'can help', 'students', 'learn faster.'], 'help somebody do something = giúp ai làm gì.'),
  order('briefcase robot', ['create new job opportunities'], 'Sắp xếp thành câu đúng.', ['New technology', 'will create', 'many', 'new job', 'opportunities.'], 'create job opportunities = tạo ra cơ hội việc làm.'),
  order('mouse-face dog-face elephant', ['tremendous'], 'Xếp từ **nhỏ nhất** đến **lớn nhất**.', ['tiny', 'small', 'big', 'tremendous'], 'tremendous mạnh hơn big rất nhiều.'),
  order('stethoscope pill', ['diagnosis', 'treatment'], 'Khi bị ốm, các bước diễn ra theo thứ tự nào?', ['feel sick', 'see a doctor', 'get a diagnosis', 'receive treatment', 'recover'], 'diagnosis = chẩn đoán đi trước treatment = điều trị.'),
];

/** Written by hand where the word's meaning would give the answer away. */
export const hints = {
  autonomous: { mean: 'auto- có trong automatic.' },
  sophisticated: { mean: 'Thường dùng cho máy móc, công nghệ hiện đại.' },
  implement: { mean: 'Hay đi với plan, policy, rule.' },
  intervention: { mean: 'inter- = vào giữa: có người bước vào giữa một sự việc.' },
  abnormality: { mean: 'Từ này có gốc normal = bình thường, thêm ab- phía trước.' },
  implication: { mean: 'imply = ngụ ý.' },
  apprehension: { mean: 'Cảm giác trước một kỳ thi khó.' },
  obsolete: { mean: 'Băng video và máy nhắn tin đều như vậy.', quiz_audio: 'Bài nghe có từ obsolete.' },
  comprehensive: { mean: 'Một cuốn sách comprehensive nói về mọi thứ của chủ đề.' },
  surgery: { quiz_audio: 'Bài nghe có từ surgery.' },
  miserly: { multiple_choice: 'miser = người giữ khư khư tiền của mình.', quiz_audio: 'Bài nghe có từ miserly.' },
  'wipe out': { quiz_audio: 'Bài nghe có cụm wiped out.' },
  'artificial intelligence': { multiple_choice: 'artificial flowers = hoa giả, do người làm ra.' },
  'neural network': { multiple_choice: 'neural nói về các tế bào thần kinh.' },
  predefined: { multiple_choice: 'Nghĩ tới preview = xem trước, prepare = chuẩn bị.' },
  innovation: { multiple_choice: 'Gốc nov có trong novel = mới lạ và renovate = sửa cho mới.' },
  'personalized medicine': { multiple_choice: 'person = người, personal = của riêng một người.' },
  oversight: { multiple_choice: 'over = ở trên, sight = nhìn. human đứng trước nói ai là người nhìn.' },
  'food security': { multiple_choice: 'Đây là mục tiêu của các tổ chức chống nạn đói.' },
  regurgitate: { multiple_choice: '"think for themselves" là điều ngược lại.' },
  frugal: { true_false: 'frugal gần nghĩa với economical.' },
  'data storage': { true_false: 'store = cất giữ, cửa hàng. storage cùng gốc.' },
  precaution: { true_false: 'Tiền tố pre- có trong prepare, preview.' },
  equitably: { true_false: 'Cùng gốc với equal.' },
  'economic inequality': { true_false: 'Tiền tố in- nghĩa là "không".' },
  significant: { true_false: 'sign = dấu hiệu đáng chú ý.' },
  'manage inventory': { multiple_choice: 'Công việc này có ở siêu thị và nhà kho.' },
  chatbot: { multiple_choice: 'Từ cần tìm nghĩa là: chương trình trò chuyện tự động.' },
  privacy: { multiple_choice: 'Từ cần tìm nghĩa là: quyền riêng tư.' },
  safeguard: { fill_blank: 'Từ cần tìm là động từ, nghĩa là: bảo vệ.' },
  extravagant: { hot_text: 'Người này sống trái ngược với cha mẹ tiết kiệm của mình.' },
  'detect abnormalities': { hot_text: 'Từ này có gốc normal = bình thường.' },
  'cater to individual student needs': { hot_text: 'Động từ cater đi với giới từ nào?' },
  transparency: { hot_text: 'Một từ có gốc transparent = trong suốt, từ kia có gốc responsible.' },
  emit: { hot_text: 'Một từ đi với khí, khói, ánh sáng. Từ kia là cụm động từ gồm 2 chữ.' },
  outstanding: { multi_select: 'Hai từ còn lại nghĩa là "lỗi thời" và "thiên vị".' },
  'deep learning': { true_false: 'Cả hai đều là cách máy tự học từ dữ liệu.', multi_select: 'Hai cụm còn lại nói về lương thực.' },
  discrimination: { multi_select: 'Hai từ còn lại nghĩa là "minh bạch" và "bền vững".' },
  'address ethical concerns': { multi_select: 'Những thứ cần giải quyết thường là vấn đề hoặc khó khăn.' },
  'medical data': { multi_select: 'Nghĩ tới hồ sơ bệnh án và phim chụp X-quang.' },
  'autonomous vehicles': { match: 'Nghĩ tới: phương tiện tự hành, mạng nơ-ron, an ninh lương thực, biến đổi khí hậu.' },
  'detect fraud': { match: 'Nghĩ tới: phát hiện gian lận, quản lý hàng tồn kho, thải khói, chẩn đoán bệnh.' },
  detection: { multiple_choice: 'Đuôi danh từ hay gặp nhất: action, education.' },
  diagnosis: { multiple_choice: 'Sau mạo từ "a" cần loại từ gì?' },
  ethical: { multiple_choice: 'Sau "Is it" cần loại từ gì?' },
};
