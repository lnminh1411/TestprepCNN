// Titles after a graded answer: 15 Vietnamese, 27 English and 8 mixed each. They must fit any question, so no scores, times or subjects.
const RIGHT = [
  'Chuẩn luôn!', 'Quá ghê!', 'Đỉnh nóc kịch trần!', 'Không trượt phát nào!', 'Đúng rồi, khét đấy!',
  'Học bài rồi phải không?', 'Cho xin vía với!', 'Ủa, đỉnh vậy?', 'Quá dữ!', 'Dễ như ăn kẹo!',
  'Ai dạy mà giỏi thế?', 'Mượt!', 'Não to quá!', 'Đúng! Làm câu nữa nào.', 'Thầy cô tự hào lắm!',
  'Damn right it is!', 'Hell yeah!', 'You cooked!', 'Five-star cooking', 'Too easy, huh?',
  'Slay quá bạn ơi!', 'W answer', 'Big brain energy', 'Real, quá real!', 'Sheeesh!',
  'Clean. Very clean.', 'Nailed it!', 'Bro studied!', 'Aura +1000 nha', 'That was personal, wasn\'t it?',
  'Absolute cinema', 'Main character behaviour', 'Boom! Next.', 'Bro này built different thật', 'No notes. Perfect.',
  'Respect bạn luôn!', 'Who let you be this good?', 'You ate that', 'Bro học bài thật kìa', 'Chef\'s kiss',
  'GG, question', 'Teacher\'s pet unlocked', 'The answer key fears you', 'Smooth như Sunsilk', 'And the crowd goes wild!',
  'Đúng rồi, too easy!', 'Not even close to hard', 'Save some points for the rest of us', 'Okay, show-off!', 'Legendary!',
];
const WRONG = [
  'Hụt mất tiêu', 'Suýt thì đúng', 'Ủa alo?', 'Sai mất rồi!', 'Thôi xong!',
  'Bấm nhầm đúng không?', 'Thật luôn hả bạn?', 'Toang rồi!', 'Ơ kìa...', 'Câu này lừa đấy!',
  'Tự tin nhưng mà sai', 'Sai nhưng có tâm', 'Não đang tải, vui lòng chờ', 'Trượt vỏ chuối rồi', 'Ngã ở đâu, đứng lên ở đó',
  'Really, bro?', 'Bro...', 'Nah bro, sai rồi', 'Not even close, chief', 'Skill issue',
  'Emotional damage!', 'That was a choice', 'Confident ghê, mà sai', 'You sure about that?', 'My disappointment is immeasurable',
  'Aura -1000 nha', 'Task failed successfully', 'Try reading it this time', 'We don\'t talk about that one', 'Confidently incorrect',
  'Oof, đau đấy!', 'Bruh moment', 'Bro có đọc đề không?', 'The answer was right there!', 'Brain.exe has stopped working',
  'Nice try, though', 'Let\'s pretend that never happened', 'Plot twist: no', 'Ain\'t no way, sai thật à?', 'Autocorrect can\'t save you here',
  'Gần đúng! Just kidding.', 'That\'s a no from me', 'Vở ghi is crying', 'Did the cat pick that?', 'Respectfully, no',
  'Back to the textbook, buddy', 'Error 404: answer not found', 'Even the calculator felt that', 'So close, yet so wrong', 'We\'ll get the next one',
];

// Deals each list out in random order, so nothing repeats before the whole list was shown.
function deck(list) {
  let left = [];
  return () => {
    if (!left.length) left = [...list];
    return left.splice(Math.floor(Math.random() * left.length), 1)[0];
  };
}
export const praise = deck(RIGHT);
export const tease = deck(WRONG);
