const WAIT = 8000; // offline must not hang the question or the game
let loading;

function timeLimit(promise) {
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('YouTube timeout')), WAIT); });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
}

/** Resolves with the YT namespace of the IFrame API. A failed load can be tried again. */
export function loadYouTube() {
  loading ??= timeLimit(new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => reject(new Error('YouTube unreachable'));
    document.head.append(script);
  })).catch((e) => {
    loading = null;
    throw e;
  });
  return loading;
}

/** Puts a player in `box` and resolves with it when it is ready for commands. */
export async function createPlayer(box, { videoId, playerVars, onState, onError }) {
  const YT = await loadYouTube();
  const spot = document.createElement('div');
  box.replaceChildren(spot);
  let player;
  try {
    await timeLimit(new Promise((resolve) => {
      player = new YT.Player(spot, {
        host: 'https://www.youtube-nocookie.com',
        width: '100%',
        height: '100%',
        videoId,
        playerVars: { playsinline: 1, rel: 0, hl: 'vi', origin: location.origin, ...playerVars },
        events: { onReady: resolve, onStateChange: (e) => onState(e.data), onError: (e) => onError(e.data) },
      });
    }));
    return player;
  } catch (e) {
    player?.destroy();
    throw e;
  }
}
