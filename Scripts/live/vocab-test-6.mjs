// The 150 questions of the live vocabulary quiz (Practice Test 6, pages 1 to 4).
// Fields: e = emoji names for the picture, w = words for the answer card, note = explanation after the word meanings.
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

export const title = 'Từ vựng: Practice Test 6';
export const questions = [
  // Multiple choice: AI and technology
  mc('robot brain', ['artificial intelligence'], '**artificial intelligence** nghĩa là gì?', ['trí tuệ nhân tạo', 'thực tế ảo', 'trí nhớ con người', 'mạng xã hội'], 'artificial = nhân tạo, intelligence = trí thông minh.'),
  mc('abacus laptop', ['algorithm'], `${GAP}"The video app uses a clever ___ to decide which clip you see next."`, ['algorithm', 'surgery', 'catastrophe', 'staple'], 'Ứng dụng dùng thuật toán để chọn video tiếp theo.'),
  mc('robot books', ['machine learning'], 'Khi máy tính tự học từ dữ liệu thay vì được lập trình từng bước, đó là', ['machine learning', 'human oversight', 'food security', 'customer service'], 'machine = máy, learning = việc học.'),
  mc('spider-web brain', ['neural network'], '**neural network** lấy cảm hứng từ bộ phận nào của cơ thể?', ['bộ não', 'trái tim', 'đôi mắt', 'lá phổi'], 'neural = thuộc về thần kinh, network = mạng lưới.'),
  mc('automobile robot', ['autonomous'], `${GAP}"An ___ car can drive itself without a human driver."`, ['autonomous', 'ethical', 'obsolete', 'miserly'], 'Xe tự lái không cần người điều khiển.'),
  mc('parrot speech-balloon', ['mimic'], `${GAP}"Parrots can ___ human speech."`, ['mimic', 'emit', 'diagnose', 'deploy'], 'Con vẹt bắt chước tiếng người.'),
  mc('ewe dna', ['replicate'], same('replicate', 'Scientists tried to replicate the experiment in another lab.'), ['copy', 'cancel', 'predict', 'hide'], 'replicate = làm lại y như bản gốc, nên gần với copy.'),
  mc('speech-balloon robot', ['chatbot'], 'Bạn nhắn tin hỏi giờ mở cửa lúc 2 giờ sáng và được trả lời ngay. Khả năng cao bạn đang nói chuyện với', ['a chatbot', 'a virus', 'a catastrophe', 'a dataset'], 'Chatbot trò chuyện tự động, không cần nghỉ.'),
  mc('lizard artist-palette', ['adaptive'], `${GAP}"The app is ___: it changes the difficulty to match each learner."`, ['adaptive', 'predefined', 'obsolete', 'extravagant'], 'Ứng dụng thay đổi theo người học, tức là có khả năng thích ứng.'),
  mc('dove olive', ['symbolic'], `${GAP}"The white dove has a ___ meaning: it stands for peace."`, ['symbolic', 'medical', 'frugal', 'autonomous'], 'Chim bồ câu trắng là biểu tượng của hòa bình.'),
  mc('scroll clipboard', ['predefined'], '**predefined** gồm **pre-** và **defined**. Tiền tố **pre-** mang nghĩa', ['trước', 'sau', 'không', 'lại'], 'pre- = trước, như trong precaution (phòng ngừa từ trước) và predict (đoán trước).'),
  mc('raised-hand stop-sign', ['intervention'], `${GAP}"Without quick medical ___, the patient could have died."`, ['intervention', 'prestige', 'inventory', 'resentment'], 'Cần sự can thiệp y tế kịp thời.'),
  mc('sparkles rocket', ['innovation'], '**innovation** nghĩa là gì?', ['sự đổi mới, sáng tạo', 'sự lặp lại', 'sự lo ngại', 'sự phân biệt đối xử'], 'Gốc nov- = mới, như trong novel, renovate.'),
  mc('collision sparkles', ['breakthrough'], `${GAP}"The new vaccine was a major ___ after years of failed attempts."`, ['breakthrough', 'displacement', 'bias', 'inequality'], 'Sau nhiều năm thất bại mới có bước đột phá.'),
  mc('gear chart-increasing', ['optimize'], same('optimize', 'We need to optimize the website so that it loads faster.'), ['improve as much as possible', 'delete completely', 'copy exactly', 'delay slightly'], 'optimize = làm cho tốt nhất có thể.'),
  mc('rocket desktop-computer', ['deploy'], `${GAP}"The company will ___ the new system in all its offices next month."`, ['deploy', 'astound', 'resent', 'diagnose'], 'deploy a system = đưa hệ thống vào sử dụng.'),
  mc('wind-face high-voltage', ['generate'], `${GAP}"Wind farms ___ clean electricity for the city."`, ['generate', 'regurgitate', 'outshine', 'cater'], 'generate electricity = sản sinh ra điện.'),
  mc('bar-chart magnifying-glass-tilted-left', ['analyze'], 'Xem xét dữ liệu thật kỹ để tìm ra ý nghĩa của nó là', ['analyze', 'emit', 'wipe out', 'mimic'], 'analyze (v) → analysis (n): sự phân tích.'),

  // Multiple choice: healthcare
  mc('stethoscope clipboard', ['diagnosis', 'diagnose'], `${GAP}"The doctor made a ___ after looking at the test results."`, ['diagnosis', 'diagnose', 'diagnosed', 'diagnosing'], 'Sau "a" cần danh từ: make a diagnosis. Động từ là diagnose.'),
  mc('pill bed', ['treatment'], `${GAP}"She is receiving ___ for a broken leg."`, ['treatment', 'privacy', 'regulation', 'surveillance'], 'receive treatment = được điều trị.'),
  mc('dna pill', ['personalized medicine'], '**personalized medicine** là cách chữa bệnh', ['phù hợp với từng bệnh nhân', 'giống nhau cho mọi người', 'không dùng thuốc', 'chỉ dành cho bác sĩ'], 'personalized = được làm riêng cho từng người.'),
  mc('magnifying-glass-tilted-left microbe', ['detection'], 'Danh từ của động từ **detect** là', ['detection', 'detective', 'detecting', 'detectable'], 'detection = sự phát hiện. Detective là thám tử, còn detectable là tính từ.'),
  mc('warning anatomical-heart', ['abnormality'], `${GAP}"The scan showed an ___ in his heart, so he needs more tests."`, ['abnormality', 'algorithm', 'advancement', 'application'], 'ab- + normal: không bình thường.'),
  mc('kitchen-knife hospital', ['surgery'], `${GAP}"He had ___ to remove his appendix."`, ['surgery', 'surveillance', 'sustainability', 'staple'], 'have surgery = được phẫu thuật.'),
  mc('video-camera eyes', ['surveillance'], same('surveillance', 'The building is under 24-hour surveillance.'), ['close watch', 'heavy rain', 'full repair', 'free sale'], 'under surveillance = đang bị theo dõi, giám sát.'),

  // Multiple choice: society and ethics
  mc('smiling-face-with-halo balance-scale', ['ethical', 'ethics'], `${GAP}"Is it ___ to test cosmetics on animals?"`, ['ethical', 'ethics', 'ethically', 'ethic'], 'Sau "is it" cần tính từ: ethical. Ethics là danh từ.'),
  mc('thinking-face balance-scale', ['consideration'], `${GAP}"After careful ___, she turned down the job offer."`, ['consideration', 'discrimination', 'displacement', 'disruption'], 'after careful consideration = sau khi cân nhắc kỹ.'),
  mc('locked house', ['privacy'], 'Bạn không muốn ai đọc trộm tin nhắn của mình. Bạn đang bảo vệ', ['your privacy', 'your prestige', 'your inventory', 'your staple food'], 'privacy = quyền riêng tư.'),
  mc('person-walking compass', ['autonomy'], `${GAP}"Teenagers often want more ___ so that they can make their own choices."`, ['autonomy', 'cancer', 'catastrophe', 'bias'], 'autonomy = quyền tự quyết. Tính từ là autonomous.'),
  mc('window eyes', ['transparency'], opposite('transparency', 'The public demanded transparency about how the money was spent.'), ['secrecy', 'honesty', 'openness', 'clarity'], 'transparency = minh bạch, trái với secrecy = sự giấu giếm.'),
  mc('person-lifting-weights handshake', ['responsibility'], `${GAP}"It is the driver's ___ to check the brakes before a long trip."`, ['responsibility', 'inequality', 'resentment', 'abnormality'], 'It is one\'s responsibility to do something = trách nhiệm của ai.'),
  mc('classical-building scroll', ['regulation'], `${GAP}"New government ___ limit how much smoke factories can release."`, ['regulations', 'surgeries', 'chatbots', 'viruses'], 'regulations = các quy định do nhà nước đặt ra.'),
  mc('eye clipboard', ['oversight'], '**human oversight** đối với AI nghĩa là', ['con người giám sát AI', 'AI giám sát con người', 'con người bỏ quên AI', 'AI thay thế con người'], 'oversight ở đây là sự giám sát.'),
  mc('balance-scale prohibited', ['bias'], opposite('bias', 'The judge was accused of bias against the visiting team.'), ['fairness', 'prejudice', 'favouritism', 'unfairness'], 'bias = thiên vị, trái với fairness = công bằng.'),
  mc('prohibited people-hugging', ['discrimination'], `${GAP}"Paying women less than men for the same job is a form of ___."`, ['discrimination', 'innovation', 'precaution', 'transparency'], 'Cùng việc mà lương khác nhau vì giới tính là phân biệt đối xử.'),
  mc('money-bag chart-decreasing', ['inequality'], `${GAP}"The gap between rich and poor shows the ___ in our society."`, ['inequality', 'autonomy', 'treatment', 'prestige'], 'in- + equality: không bình đẳng.'),
  mc('high-voltage airplane', ['disruption'], `${GAP}"The storm caused serious ___ to flights and trains."`, ['disruption', 'optimization', 'sustainability', 'diagnosis'], 'cause disruption to = làm gián đoạn.'),
  mc('anxious-face-with-sweat cloud', ['apprehension'], same('apprehension', 'She waited for the exam results with apprehension.'), ['anxiety', 'excitement', 'anger', 'boredom'], 'apprehension = lo ngại điều sắp xảy ra.'),
  mc('thought-balloon chains', ['implication'], `${GAP}"The new law has serious ___ for small businesses."`, ['implications', 'patients', 'algorithms', 'cancers'], 'have implications for = gây ra hệ quả cho.'),
  mc('seedling recycling-symbol', ['sustainability'], 'Dùng tài nguyên hôm nay mà vẫn giữ được cho thế hệ sau. Ý này gần nhất với', ['sustainability', 'extravagance', 'displacement', 'surveillance'], 'sustain = duy trì lâu dài.'),
  mc('sheaf-of-rice shield', ['food security'], '**food security** nghĩa là', ['ai cũng có đủ thức ăn an toàn', 'có bảo vệ ở nhà hàng', 'thức ăn được khóa trong tủ', 'cấm bán thức ăn nhanh'], 'Không phải "bảo vệ đồ ăn", mà là an ninh lương thực.'),

  // Multiple choice: general academic words
  mc('glowing-star classical-building', ['prominent'], same('prominent', 'He is a prominent scientist in the field of AI.'), ['well-known', 'unknown', 'lazy', 'careless'], 'prominent = nổi bật, có tiếng.'),
  mc('sports-medal hundred-points', ['outstanding'], `${GAP}"Her exam results were ___: ten out of ten in every subject."`, ['outstanding', 'miserly', 'obsolete', 'biased'], 'Toàn điểm 10 là xuất sắc.'),
  mc('diving-mask water-wave', ['profound'], opposite('profound', 'The book had a profound effect on me.'), ['slight', 'deep', 'strong', 'lasting'], 'profound = sâu sắc, trái với slight = nhẹ, không đáng kể.'),
  mc('elephant mount-fuji', ['tremendous'], same('tremendous', 'There was a tremendous amount of work to do.'), ['huge', 'tiny', 'usual', 'boring'], 'tremendous = to lớn, khổng lồ.'),
  mc('books globe-showing-europe-africa', ['comprehensive'], `${GAP}"This ___ guide covers everything you need to know about the exam."`, ['comprehensive', 'miserly', 'obsolete', 'apprehensive'], '"covers everything" gợi ý nghĩa toàn diện. Đừng nhầm với apprehensive = lo lắng.'),
  mc('pager videocassette', ['obsolete'], `${GAP}"Pagers became ___ when everyone started using mobile phones."`, ['obsolete', 'prominent', 'adaptive', 'ethical'], 'Máy nhắn tin đã lỗi thời.'),
  mc('money-mouth-face locked', ['miserly', 'frugal'], 'Từ nào mang nghĩa **tiêu cực**: keo kiệt, bủn xỉn?', ['miserly', 'frugal', 'prudent', 'economical'], 'frugal = tiết kiệm (khen), miserly = keo kiệt (chê).'),
  mc('owl shield', ['prudent'], `${GAP}"It is ___ to save some money for emergencies."`, ['prudent', 'extravagant', 'catastrophic', 'obsolete'], 'Để dành tiền phòng khi cần là khôn ngoan, thận trọng.'),
  mc('money-with-wings gem-stone', ['extravagant'], opposite('extravagant', 'He leads an extravagant lifestyle with five sports cars.'), ['frugal', 'luxurious', 'wasteful', 'expensive'], 'extravagant = hoang phí, trái với frugal = tiết kiệm.'),
  mc('pouting-face raised-fist', ['resentment'], `${GAP}"The unfair decision caused deep ___ among the workers."`, ['resentment', 'sustainability', 'transparency', 'detection'], 'Quyết định bất công gây ra sự oán giận.'),
  mc('crown graduation-cap', ['prestige'], `${GAP}"The university has great ___: people all over the world respect it."`, ['prestige', 'precaution', 'prediction', 'privacy'], 'Được cả thế giới kính trọng là có uy tín.'),
  mc('cooked-rice chopsticks', ['staple'], 'Rice is the ___ food of Vietnam.\nTừ nào đúng?', ['staple', 'symbolic', 'obsolete', 'extravagant'], 'staple food = lương thực chính.'),
  mc('astonished-face sparkles', ['astound'], same('astounded', 'The magician\'s final trick astounded the audience.'), ['amazed', 'bored', 'insulted', 'warned'], 'astound = làm kinh ngạc.'),
  mc('sun-with-face star', ['outshine'], `${GAP}"She practised so hard that she managed to ___ all the other dancers."`, ['outshine', 'emit', 'diagnose', 'safeguard'], 'out- + shine: tỏa sáng hơn, vượt trội hơn.'),
  mc('parrot books', ['regurgitate'], '"Students should think for themselves, not just **regurgitate** facts." Từ in đậm có nghĩa là', ['nhắc lại máy móc', 'đặt câu hỏi', 'tìm ra điều mới', 'giải thích rõ ràng'], 'regurgitate = học thuộc rồi nhắc lại mà không hiểu.'),
  mc('factory dashing-away', ['emit'], `${GAP}"Old buses ___ a lot of black smoke."`, ['emit', 'mimic', 'outshine', 'analyze'], 'emit smoke / gas / light = thải, phát ra.'),
  mc('comet t-rex', ['wipe out'], `${GAP}"A huge asteroid probably ___ the dinosaurs."`, ['wiped out', 'catered to', 'carried on', 'looked after'], 'wipe out = xóa sổ hoàn toàn.'),

  // Picture options
  pic(['catastrophe'], 'Hình nào minh họa cho **catastrophe**?', [['thảm họa', 'volcano'], ['', 'birthday-cake'], ['', 'umbrella-on-ground'], ['', 'teddy-bear']], 'Núi lửa phun trào có thể là một thảm họa.'),
  pic(['virus'], 'Hình nào là **virus**?', [['vi-rút', 'microbe'], ['', 'lady-beetle'], ['', 'balloon'], ['', 'potato']], 'virus là vi-rút, số nhiều là viruses.'),
  pic(['robotics'], 'Ngành **robotics** nghiên cứu cái gì?', [['robot', 'robot'], ['', 'butterfly'], ['', 'violin'], ['', 'hamburger']], 'Đuôi -ics chỉ ngành học: robotics, physics, ethics.'),
  pic(['healthcare'], 'Nơi nào thuộc ngành **healthcare**?', [['bệnh viện', 'hospital'], ['', 'stadium'], ['', 'bank'], ['', 'castle']], 'health + care: chăm sóc sức khỏe.'),
  pic(['job opportunities'], 'Hình nào hợp nhất với **job opportunities**?', [['việc làm', 'briefcase'], ['', 'beach-with-umbrella'], ['', 'sleeping-face'], ['', 'wrapped-gift']], 'opportunity = cơ hội, job opportunities = cơ hội việc làm.'),
  pic(['climate change'], 'Hình nào hợp nhất với **climate change**?', [['Trái Đất nóng lên', 'melting-face'], ['', 'chess-pawn'], ['', 'guitar'], ['', 'necktie']], 'climate = khí hậu, khác với weather = thời tiết hằng ngày.'),
  pic(['manage inventory'], '**manage inventory** là quản lý cái gì?', [['hàng trong kho', 'package'], ['', 'dog-face'], ['', 'musical-notes'], ['', 'cloud-with-rain']], 'inventory = hàng tồn kho.'),

  // True or false
  tf('money-bag seedling', ['frugal'], 'Người **frugal** thường mua đồ xa xỉ và tiêu tiền không cần nghĩ.', false, 'frugal = tiết kiệm. Tiêu xài hoang phí là extravagant.'),
  tf('robot books', ['deep learning'], '**deep learning** là một dạng của **machine learning**.', true, 'Học sâu là một nhánh của học máy, dùng mạng nơ-ron nhiều lớp.'),
  tf('microbe ribbon', ['cancer', 'disease'], '**cancer** là tên của một **disease**.', true, 'Ung thư là một loại bệnh.'),
  tf('balance-scale', ['equitably'], '"The money was shared **equitably**" nghĩa là tiền được chia công bằng.', true, 'equitably (adv) = một cách công bằng.'),
  tf('umbrella cloud-with-rain', ['precaution'], '**precaution** là việc làm **sau khi** tai nạn đã xảy ra.', false, 'pre- = trước. Precaution là biện pháp phòng ngừa từ trước.'),
  tf('brain man-student', ['human intelligence', 'artificial intelligence'], '**human intelligence** và **artificial intelligence** có cùng nghĩa.', false, 'Một bên là trí thông minh của con người, một bên là trí tuệ nhân tạo.'),
  tf('person-in-suit-levitating robot', ['autonomous driving'], 'Trong **autonomous driving**, xe tự chạy mà không cần người lái liên tục.', true, 'autonomous = tự động, tự chủ.'),
  tf('card-file-box floppy-disk', ['data storage', 'data collection'], '**data storage** là việc **thu thập** dữ liệu.', false, 'storage = lưu trữ. Thu thập là data collection.'),
  tf('chart-increasing factory', ['increase productivity'], '**increase productivity** nghĩa là làm được nhiều việc hơn trong cùng thời gian.', true, 'productivity = năng suất.'),
  tf('framed-picture robot', ['image recognition'], 'Điện thoại mở khóa bằng khuôn mặt có dùng **image recognition**.', true, 'image recognition = nhận dạng hình ảnh.'),
  tf('chart-increasing sparkles', ['significant'], '**significant** và **unimportant** gần nghĩa với nhau.', false, 'significant = đáng kể, quan trọng, trái với unimportant.'),
  tf('scroll check-mark-button', ['rule-based systems', 'predefined rules'], '**rule-based systems** làm theo các quy tắc đã được viết sẵn.', true, 'rule-based = dựa trên quy tắc (predefined rules).'),
  tf('robot necktie', ['job displacement', 'displacement'], '**job displacement** là khi người lao động mất việc vì bị thay thế, ví dụ bởi máy móc.', true, 'displacement = sự thay thế, dịch chuyển.'),
  tf('money-bag house', ['economic inequality'], '**economic inequality** nghĩa là mọi người có thu nhập bằng nhau.', false, 'inequality = bất bình đẳng, tức là không bằng nhau.'),

  // Type the word
  fill('stethoscope microbe', ['diagnose diseases'], TYPE, 'Doctors use AI to d___ diseases earlier.', [['iagnose', 'diagnose', 'etect', 'detect', 'iscover', 'discover']], 'diagnose diseases = chẩn đoán bệnh.'),
  fill('microbe face-with-thermometer', ['disease'], TYPE, 'Malaria is a dangerous d___ spread by mosquitoes.', [['isease', 'disease']], 'Sốt rét là một căn bệnh nguy hiểm.'),
  fill('mobile-phone package', ['application'], TYPE, 'You can download this a___ to your phone for free.', [['pplication', 'application', 'pp', 'app']], 'app là dạng rút gọn của application.'),
  fill('gear laptop', ['process', 'data processing'], TYPE, 'Computers can p___ millions of numbers in a second.', [['rocess', 'process']], 'process data = xử lý dữ liệu.'),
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
  match('laptop robot', 'Nối từ với nghĩa.', ['algorithm', 'chatbot', 'application', 'innovation'], null, 'Bốn từ về công nghệ.'),
  match('hospital syringe', 'Nối từ với nghĩa.', ['surgery', 'treatment', 'diagnosis', 'virus'], null, 'Bốn từ về y tế.'),
  match('balance-scale scroll', 'Nối từ với nghĩa.', ['privacy', 'transparency', 'responsibility', 'inequality'], null, 'Bốn từ về xã hội.'),
  match('gear bar-chart', 'Nối động từ với nghĩa.', ['generate', 'analyze', 'optimize', 'replicate'], null, 'Bốn động từ hay gặp trong bài đọc.'),
  match('money-bag gem-stone', 'Nối tính từ với nghĩa.', ['frugal', 'miserly', 'prudent', 'extravagant'], null, 'Bốn tính từ về cách dùng tiền. Phân biệt frugal (khen) và miserly (chê).'),
  match('card-file-box laptop', 'Nối cụm từ với nghĩa.', ['data analysis', 'data processing', 'data storage', 'data collection'], null, 'Chú ý: analysis = phân tích, processing = xử lý, storage = lưu trữ, collection = thu thập.'),
  match('puzzle-piece link', 'Nối hai nửa thành cụm từ đúng.', ['autonomous vehicles', 'neural network', 'food security', 'climate change'], [['autonomous', 'vehicles'], ['neural', 'network'], ['food', 'security'], ['climate', 'change']], 'Học theo cụm nhớ lâu hơn học từng từ.'),
  match('puzzle-piece shopping-cart', 'Nối động từ với danh từ đi cùng.', ['detect fraud', 'manage inventory', 'emit', 'diagnose diseases'], [['detect', 'fraud'], ['manage', 'inventory'], ['emit', 'smoke'], ['diagnose', 'diseases']], 'Mỗi động từ đi với một danh từ quen thuộc.'),
  match('brain magnifying-glass-tilted-left', 'Nối cụm từ với nghĩa.', ['pattern recognition', 'large datasets', 'logical statements', 'predefined rules'], null, 'Bốn cụm từ về cách máy tính làm việc.'),
  match('thinking-face shield', 'Nối cụm từ với nghĩa.', ['ethical issues', 'loss of privacy', 'human oversight', 'economic disruption'], null, 'Bốn cụm từ hay gặp khi nói về mặt trái của AI.'),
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
  cat('sun-with-face cloud-with-rain', ['job opportunities', 'improve human life', 'early detection of diseases', 'job displacement', 'loss of privacy', 'discriminatory outcomes'], 'Khi nói về AI, đâu là **lợi ích**, đâu là **tác hại**?', ['Lợi ích', 'Tác hại'], [['new job opportunities', 'early detection of diseases', 'better human life'], ['job displacement', 'loss of privacy', 'discriminatory outcomes']], 'Bài viết về AI thường có cả hai mặt.'),
  cat('elephant ant', ['tremendous', 'substantial', 'significant'], '**Lớn** hay **nhỏ**?', ['Lớn, đáng kể', 'Nhỏ, không đáng kể'], [['tremendous', 'substantial', 'significant'], ['tiny', 'slight', 'minor']], 'Ba từ học thuật để nói "lớn": tremendous, substantial, significant.'),

  // Tap the words
  hot('money-with-wings automobile', ['extravagant'], 'Chạm vào từ có nghĩa là **hoang phí**.', 'His [[extravagant]] lifestyle [[astounded]] his [[frugal]] and [[prudent]] parents.', [0], 'extravagant = hoang phí. frugal = tiết kiệm, prudent = thận trọng.'),
  hot('hospital magnifying-glass-tilted-left', ['detect abnormalities', 'medical image'], 'Chạm vào từ có nghĩa là **những bất thường**.', 'The new [[software]] can find [[abnormalities]] in medical [[images]] within [[seconds]].', [1], 'abnormality → số nhiều abnormalities.'),
  hot('cross-mark pencil', ['ethical'], 'Chạm vào từ **dùng sai**.', 'Scientists [[discussed]] the [[ethically]] problems of [[using]] robots in [[war]].', [1], 'Trước danh từ problems cần tính từ: ethical problems. ethically là trạng từ.'),
  hot('cross-mark pencil', ['diagnose'], 'Chạm vào từ **dùng sai**.', 'The [[doctor]] will [[diagnosis]] the [[illness]] after the [[test]].', [1], 'Sau "will" cần động từ: diagnose.'),
  hot('cross-mark books', ['cater to individual student needs'], 'Chạm vào từ **dùng sai**.', 'This [[course]] caters [[with]] the needs of [[each]] [[student]].', [1], 'Đúng là cater to (hoặc cater for).'),
  hot('eyes books', ['transparency', 'responsibility'], 'Chạm vào **2 danh từ** có nghĩa là **minh bạch** và **trách nhiệm**.', 'Good leaders show [[transparency]], [[courage]], [[responsibility]] and [[kindness]].', [0, 2], 'transparency = tính minh bạch, responsibility = trách nhiệm.'),
  hot('factory globe-showing-asia-australia', ['emit', 'wipe out'], 'Chạm vào **2 động từ** có nghĩa là **thải ra** và **xóa sổ**.', 'Factories that [[emit]] toxic gas may [[wipe out]] rare animals and [[pollute]] rivers that people [[protect]].', [0, 1], 'emit = thải ra, wipe out = xóa sổ hoàn toàn.'),

  // Choose several
  multi('sparkles trophy', ['outstanding', 'remarkable'], 'Chọn **2 từ** có thể dùng để khen một thành tích.', ['outstanding', 'remarkable'], ['obsolete', 'biased'], 'outstanding = xuất sắc, remarkable = phi thường.'),
  multi('hospital anatomical-heart', ['healthcare', 'patient outcome'], 'Chọn **3 từ** về y tế.', ['diagnosis', 'patient outcome', 'surgery'], ['inventory', 'algorithm'], 'patient outcome = kết quả điều trị của bệnh nhân.'),
  multi('robot laptop', ['deep learning', 'neural network', 'natural language processing'], 'Chọn **3 cụm từ** về trí tuệ nhân tạo.', ['deep learning', 'neural network', 'natural language processing'], ['staple food', 'food security'], 'Hai cụm còn lại nói về lương thực.'),
  multi('raised-fist prohibited', ['discrimination', 'bias', 'inequality'], 'Chọn **3 từ** chỉ sự **không công bằng**.', ['discrimination', 'bias', 'inequality'], ['transparency', 'sustainability'], 'transparency = minh bạch, sustainability = bền vững.'),
  multi('link puzzle-piece', ['address ethical concerns', 'address complex challenges'], 'Động từ **address** (giải quyết) đi được với những danh từ nào? Chọn **2**.', ['concerns', 'challenges'], ['rice', 'surgery'], 'address concerns / challenges / issues / problems.'),
  multi('link hospital', ['medical data', 'medical image'], '**medical** ghép được với những từ nào? Chọn **2**.', ['data', 'images'], ['climate', 'pricing strategies'], 'medical data = dữ liệu y tế, medical images = hình ảnh y khoa.'),

  // Put in order
  order('robot hospital', ['revolutionize healthcare'], 'Sắp xếp thành câu đúng.', ['AI', 'has the potential', 'to revolutionize', 'healthcare.'], 'have the potential to do something = có tiềm năng làm gì.'),
  order('balance-scale scroll', ['ethical considerations'], 'Sắp xếp thành câu đúng.', ['Ethical considerations', 'must be addressed', 'before', 'AI', 'is used widely.'], 'must be + V3: phải được giải quyết.'),
  order('student chart-increasing', ['personalized learning experiences'], 'Sắp xếp thành câu đúng.', ['Personalized', 'learning experiences', 'can help', 'students', 'learn faster.'], 'help somebody do something = giúp ai làm gì.'),
  order('briefcase robot', ['create new job opportunities'], 'Sắp xếp thành câu đúng.', ['New technology', 'will create', 'many', 'new job', 'opportunities.'], 'create job opportunities = tạo ra cơ hội việc làm.'),
  order('elephant dog-face mouse-face', ['tremendous'], 'Xếp từ **nhỏ nhất** đến **lớn nhất**.', ['tiny', 'small', 'big', 'tremendous'], 'tremendous mạnh hơn big rất nhiều.'),
  order('stethoscope pill', ['diagnosis', 'treatment'], 'Khi bị ốm, các bước diễn ra theo thứ tự nào?', ['feel sick', 'see a doctor', 'get a diagnosis', 'receive treatment', 'recover'], 'diagnosis = chẩn đoán đi trước treatment = điều trị.'),
];

/** Written by hand where the word's meaning would give the answer away. */
export const hints = {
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
  miserly: { multiple_choice: 'miser = người giữ khư khư tiền của mình.' },
};
