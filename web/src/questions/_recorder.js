import { h } from '../lib/dom.js';
import { sampleCard } from './open_ended.view.js';

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function explain(error, video) {
  const device = video ? 'camera hoặc micro' : 'micro';
  const Device = video ? 'Camera hoặc micro' : 'Micro';
  const why = {
    NotAllowedError: `Trình duyệt chưa được phép dùng ${device}. Bạn mở cài đặt trang web để cho phép rồi bấm "Thử lại".`,
    NotFoundError: `Không tìm thấy ${device} trên máy này.`,
    NotReadableError: `${Device} đang bận. Bạn đóng ứng dụng khác đang dùng rồi bấm "Thử lại".`,
    NotSupportedError: `Trình duyệt này không ${video ? 'quay video' : 'ghi âm'} được. Bạn thử mở trang bằng Chrome hoặc Safari.`,
  }[error.name] ?? `Không ${video ? 'quay' : 'ghi âm'} được. Bạn bấm "Thử lại" nhé.`;
  return `${why} Bạn cũng có thể nộp luôn để bỏ qua phần ${video ? 'quay' : 'ghi âm'}.`;
}

/** Records in memory only. answer(): true with a recording, 'skipped' when the device is refused or missing. */
export function mountRecorder(root, q, ctx, { video, maxSeconds }) {
  const verb = video ? 'quay' : 'ghi âm';
  let phase = 'idle'; // idle | asking | recording | saving
  let stream = null;
  let recorder = null;
  let timer = 0;
  let url = null;
  let failed = false;
  let locked = false;
  let destroyed = false;

  const status = h('p', { class: 'text-center text-text-2', 'aria-live': 'polite' }, `Tối đa ${maxSeconds} giây. Bản ${video ? 'quay' : 'ghi'} chỉ nằm trên máy bạn và mất khi rời câu này.`);
  const time = h('p', { class: 'text-center text-2xl font-semibold tabular-nums', hidden: true });
  const look = 'mx-auto max-h-96 w-full max-w-md rounded-lg';
  const preview = video && h('video', { class: `${look} -scale-x-100`, muted: true, autoplay: true, playsInline: true, hidden: true, 'aria-label': 'Hình từ camera' });
  const playback = h(video ? 'video' : 'audio', { class: video ? look : 'mx-auto w-full max-w-md', controls: true, playsInline: true, hidden: true, 'aria-label': 'Nghe lại bài của bạn' });
  const button = h('button btn', { type: 'button', onclick: () => (phase === 'recording' ? stop() : start()) });
  root.append(h('div', { class: 'flex flex-col items-center gap-3' }, status, preview, time, playback, button));

  // Chrome recordings have no duration until the player has looked for the end
  playback.addEventListener('loadedmetadata', () => {
    if (playback.duration !== Infinity) return;
    playback.addEventListener('timeupdate', () => { playback.currentTime = 0; }, { once: true });
    playback.currentTime = 1e7;
  });

  function render() {
    const recording = phase === 'recording';
    if (preview) preview.hidden = !recording;
    time.hidden = !recording;
    playback.hidden = !url || recording;
    button.hidden = locked;
    button.disabled = phase === 'asking' || phase === 'saving';
    button.classList.toggle('btn-accent', recording || !url);
    button.textContent = recording ? 'Dừng' : failed ? 'Thử lại' : url ? video ? 'Quay lần nữa' : 'Ghi âm lại' : `Bắt đầu ${verb}`;
  }

  function release() {
    clearInterval(timer);
    if (stream) ctx.quiet(stream, false);
    stream?.getTracks().forEach((t) => t.stop());
    stream = recorder = null;
    if (preview) preview.srcObject = null;
  }

  function fail(error) {
    release();
    phase = 'idle';
    failed = true;
    status.textContent = explain(error, video);
  }

  async function start() {
    phase = 'asking';
    failed = false;
    playback.pause();
    status.textContent = `Bạn chọn "Cho phép" khi trình duyệt hỏi nhé.`;
    render();
    ctx.changed();
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new DOMException('', 'NotSupportedError');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: video && { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
      if (locked || destroyed) {
        phase = 'idle';
        return release();
      }
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.onstop = () => save(new Blob(chunks, { type: chunks[0]?.type }));
      recorder.start();
      ctx.quiet(stream, true);
      if (preview) preview.srcObject = stream;
      const began = Date.now();
      const tick = () => {
        const seconds = (Date.now() - began) / 1000;
        time.textContent = `${clock(Math.min(seconds, maxSeconds))} / ${clock(maxSeconds)}`;
        if (seconds >= maxSeconds) stop();
      };
      timer = setInterval(tick, 200);
      tick();
      phase = 'recording';
      status.textContent = `Đang ${verb}…`;
    } catch (error) {
      fail(error);
    }
    if (destroyed) return;
    render();
    ctx.changed();
  }

  function stop() {
    if (phase !== 'recording') return;
    phase = 'saving';
    clearInterval(timer);
    if (recorder.state !== 'inactive') recorder.stop();
    render();
  }

  function save(blob) {
    if (destroyed) return;
    if (!blob.size) fail(new Error('empty recording'));
    else {
      release();
      phase = 'idle';
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      playback.src = url;
      status.textContent = locked ? 'Bài của bạn' : video ? 'Đã quay xong. Bạn xem lại trước khi nộp nhé.' : 'Đã ghi xong. Bạn nghe lại trước khi nộp nhé.';
    }
    render();
    if (!locked) ctx.changed();
  }

  render();
  return {
    // Submitting while recording is fine: lock() stops and keeps the recording
    answer: () => (url || phase === 'recording' || phase === 'saving' ? true : failed ? 'skipped' : null),
    lock() {
      locked = true;
      stop();
      render();
    },
    reveal() {
      status.textContent = url || phase === 'saving' ? 'Bài của bạn' : `Bạn chưa ${verb} câu này.`;
      root.append(sampleCard(q, ctx));
    },
    destroy() {
      destroyed = true;
      if (recorder?.state === 'recording') recorder.stop();
      release();
      playback.pause();
      if (url) URL.revokeObjectURL(url);
    },
  };
}
