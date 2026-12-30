export const MAX_HELD = 3, EARN_EVERY = 3;

export const POWERUPS = {
  double: { name: '2X', icon: 'multiplier_2x', text: 'Nhân đôi điểm câu này' },
  fifty: { name: '50-50', icon: 'dual_screen_group', text: 'Bỏ một nửa đáp án sai', erases: true },
  eraser: { name: 'Cục tẩy', icon: 'eraser', text: 'Xóa 1 đáp án sai', erases: true },
  immunity: { name: 'Miễn nhiễm', icon: 'heart', text: 'Sai thì được chọn lại 1 lần' },
  freeze: { name: 'Đóng băng', icon: 'timer', text: 'Từ giờ nghĩ lâu không mất điểm câu này' },
  jeopardy: { name: 'Được ăn cả', icon: 'scales', text: 'Đúng: x2 điểm. Sai: mất 600 điểm' },
  supersonic: { name: 'Siêu thanh', icon: 'rocket', text: 'x1.5 điểm trong 20 giây' },
  streak_saver: { name: 'Giữ chuỗi', icon: 'shield', text: 'Sai câu này vẫn giữ chuỗi' },
  streak_booster: { name: 'Tăng chuỗi', icon: 'arrow_trending_lines', text: 'Đúng thì chuỗi +3' },
};

/** Only in live games. They act at once and do not count as the powerup of the question. */
export const LIVE_ONLY = {
  steal: { name: 'Cướp điểm', icon: 'money', text: 'Cướp 25% đến 75% điểm của một bạn ngẫu nhiên' },
  shake: { name: 'Động đất', icon: 'phone_vibrate', text: 'Rung màn hình của một bạn ngẫu nhiên' },
  shield: { name: 'Khiên', icon: 'shield_checkmark', text: 'Chặn cướp điểm, động đất và đòn của host trong 45 giây' },
};
export const SHIELD_MS = 45_000;
export const ALL_POWERUPS = { ...POWERUPS, ...LIVE_ONLY };

/** A random powerup the player does not already hold. */
export function draw(held, random = Math.random) {
  const pool = Object.keys(POWERUPS).filter((id) => !held.includes(id));
  return pool[Math.floor(random() * pool.length)];
}
