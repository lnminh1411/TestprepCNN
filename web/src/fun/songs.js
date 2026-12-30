/** Official uploads on the channel of the artist or label. Checked with YouTube oEmbed on 2026-12-23. */
export const SONGS = [
  { id: 'gJHSDZfJrRY', title: 'See Tình', artist: 'Hoàng Thùy Linh', channel: 'Hoàng Thùy Linh' },
  { id: 'CL13X-8o4h0', title: 'Bắc Bling (Bắc Ninh)', artist: 'Hòa Minzy ft. NS Xuân Hinh, Masew, Tuấn Cry', channel: 'Hòa Minzy' },
  { id: 'V1ah6tmNUz8', title: 'Vũ Trụ Có Anh', artist: 'Phương Mỹ Chi x DTAP ft. Pháo', channel: 'Phương Mỹ Chi' },
  { id: 'okz5RIZRT0U', title: 'Waiting For You', artist: 'MONO', channel: 'Mono Official' },
  { id: 'FN7ALfpGxiI', title: 'Nơi Này Có Anh', artist: 'Sơn Tùng M-TP', channel: 'Sơn Tùng M-TP Official' },
  { id: 'zoEtcR5EW08', title: 'Chúng Ta Của Tương Lai', artist: 'Sơn Tùng M-TP', channel: 'Sơn Tùng M-TP Official' },
  { id: 'ukHK1GVyr0I', title: 'Nấu Ăn Cho Em', artist: 'Đen ft. PiaLinh', channel: 'Đen Vâu Official' },
  { id: 'UVbv-PJXm14', title: 'Mang Tiền Về Cho Mẹ', artist: 'Đen ft. Nguyên Thảo', channel: 'Đen Vâu Official' },
  { id: 'FkOt19CUC30', title: 'Bùa Yêu', artist: 'Bích Phương', channel: 'BÍCH PHƯƠNG' },
  { id: 'Zzn9-ATB9aU', title: 'Nàng Thơ', artist: 'Hoàng Dũng', channel: 'Hoàng Dũng' },
  { id: 'ixdSsW5n2rI', title: 'Bước Qua Nhau', artist: 'Vũ.', channel: 'Vũ Official' },
  { id: 'iE52-XXnQqs', title: 'Anh Nhà Ở Đâu Thế', artist: 'AMEE x B Ray', channel: 'ST.319 Entertainment' },
  { id: 'EUEUZDV-in0', title: 'Có Chàng Trai Viết Lên Cây', artist: 'Phan Mạnh Quỳnh', channel: 'Phan Mạnh Quỳnh Official' },
  { id: 'AiD1a2fFFLw', title: 'Không Sao Mà Em Đây Rồi', artist: 'Suni Hạ Linh ft. Lou Hoàng', channel: 'SUNi' },
  { id: 'YV_U70X1Rsk', title: 'Dễ Đến Dễ Đi', artist: 'Quang Hùng MasterD', channel: 'Quang Hùng MasterD' },
];

/** Kahoot's own releases. Checked with YouTube oEmbed on 2026-12-30. */
const kahoot = (id, title) => ({ id, title, artist: 'Kahoot!', channel: 'Kahoot! - Topic' });
/** Tunes known from memes, CC BY. */
const macleod = (id, title) => ({ id, title, artist: 'Kevin MacLeod', channel: 'Kevin MacLeod - Topic' });

/** Before and after a live game. */
export const LOBBY_SONGS = [
  kahoot('KncPe--EsaI', 'Lobby Music 16bit Edition'),
  kahoot('jTZzGUwrU_A', 'Lobby Music 8bit Edition'),
  kahoot('P0sKlwx39bI', 'Lobby Music Disco Edition'),
  kahoot('VDYDZkAxKIo', 'Lobby Music Beatbox Edition'),
  kahoot('RlP3Gb9-gPM', 'Lobby Music Reggae Edition'),
  kahoot('ndt5jbh3f1s', "Lobby Music 80's Edition"),
  kahoot('1NUtyiafQqs', 'Lobby Music House Edition'),
  kahoot('rJD8D8TlHhM', 'Lobby Music Glory Edition'),
  kahoot('vGY-GYTTWK8', 'Lobby Music Christmas Edition'),
];

/** While a live game runs. */
export const GAME_SONGS = [
  kahoot('XwHrhTn4n5M', 'The 20 Second Answer Medley'),
  kahoot('BQ-YZyJeyjo', 'Back to School (Funk Edition)'),
  kahoot('ABRpn8Mnpcg', 'After School (Funk Edition)'),
  kahoot('6dVaJGYLPdY', 'Lobby Music Trance Edition'),
  kahoot('PLi1huYfQXM', 'Lobby Music Adventure Edition'),
  kahoot('KYCJ2S9wQYI', 'Lobby Music Space Edition'),
  kahoot('MY8Kf14aA0U', 'Lobby Music Fantasy Edition'),
  kahoot('B3mU97mAuO8', 'Chill Art in-game music'),
  macleod('MdzF0rFOC9Y', 'Monkeys Spinning Monkeys'),
  macleod('Pk9vPMurHVo', 'Sneaky Snitch'),
  macleod('6hBDh3dRvLc', 'Fluffing a Duck'),
  macleod('790C6MdGVwQ', 'Scheming Weasel (Faster)'),
  macleod('IYjzAHmQrvQ', 'Spazzmatica Polka'),
  macleod('7fVsSwjWY9k', 'Run Amok'),
  macleod('qapK8Gx6ZTo', 'Carefree'),
  ...SONGS,
];
