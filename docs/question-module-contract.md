# Question module contract

Each question type has two files in `web/src/questions/`.

`<type>.logic.js` is pure. Vite (build), the browser and the Vercel function all import it. No DOM, no Vite-only imports.

```js
export default {
  type: 'multiple_choice',
  kind: 'graded',        // 'graded' | 'opinion' | 'free' | 'content'
  erases: true,          // graded only: view implements erase(n). Omit otherwise
  time: 30,              // default seconds until the speed points are gone
  validate(q, fail, asset) {}, // fail('message') for each authoring mistake, English, names the field.
                               // asset('file.png') checks that a media file exists in the test folder
  grade(q, answer) {},   // graded only: 0..1 share correct. answer may be null (gave up): return 0
  clean(q, value) {},    // opinion only: sanitised JSON value to store, or null when invalid. Runs on the server on untrusted input
  tally(q, rows) {},     // opinion only: rows = [{ value, n }], n = number of browsers. Returns what reveal() shows
};
```

`<type>.view.js` draws it.

```js
export function mount(root, q, ctx) {
  // draw the ANSWER AREA only. The play screen already draws prompt, image, audio, video, hint, guide
  return {
    answer() {},   // JSON-serialisable, or null when nothing/incomplete. Always original indexes, never shuffled ones
    partial() {},  // optional, multi-part graded types: the unfinished answer when the student asks for the solution, so finished parts are marked right
    lock() {},     // stop input
    retry() {},    // graded: called after a wrong try with the Immunity powerup. Clear or mark the wrong try, accept input again
    reveal({ answer, share, stats }) {}, // graded: mark right and wrong, show the right answer. opinion: stats = tally result, or null offline
    erase(n) {},   // only when logic.erases: hide n wrong options, the same ones after a reload (`ctx.order(n, 'erase')`), always keep 1 wrong. n = 'half' removes half of them (round up). Returns number hidden
    destroy() {},  // stop listeners, streams, timers
  };
}
```

`ctx`:
- `ctx.changed()` call on every input. The play screen enables the submit button when `answer() !== null`.
- `ctx.submit()` call to submit at once. Single-tap types only (multiple_choice, true_false, quiz_audio). Others wait for the button.
- `ctx.order(n, group?)` returns display order as original indexes `[2,0,1]`. Shuffled, stable across reloads. Use it for every list the student should not get pre-sorted. Pass a different `group` string for a second independent list. For reorder/match/drag types pass `{ force: true }` as third argument so it never starts in the right order.
- `ctx.quiet(source, on)` lowers the music while the microphone or a non-HTML player runs. `<audio>` and `<video>` do it by themselves.
- `ctx.asset(path)` URL of a test media file.

Helpers: `h('div card p-4', { ... }, children)` from `../lib/dom.js` (first word is the tag, classes after it separated by spaces), `rich` from `../lib/rich.js` (all author text goes through `rich`), `icon` from `../lib/icons.js`.

Rules
- UI text Vietnamese. Author text only through `h('span', { html: rich(text) })`. Text typed by students only as text nodes, never html.
- Must work with mouse, touch and keyboard. Drag types also need tap-to-pick then tap-to-place. Use Pointer Events, not HTML5 drag and drop.
- Phone 360px wide and desktop. No horizontal page scroll. Touch targets 40px or more.
- Styling: classes in `web/src/styles.css` (`tile tile-0..5`, `chip`, `slot`, `field`, `btn`, `card`, `is-selected`, `is-right`, `is-wrong`, `is-dim`, `is-erased`) plus Tailwind utilities (`text-text-2`, `bg-card`, `border-divider`...). No hex colours, no new CSS files. Right and wrong need an icon or text too, not colour alone.
- Right-answer text compares with Unicode NFC, trimmed, single spaces, case-insensitive unless the field says otherwise.
