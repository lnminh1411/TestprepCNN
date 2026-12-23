# test.toml format

```toml
title = "Toán, đề số 1"
section = "Cuối Học Kỳ 1"      # must match a title in catalog.toml
description = "Hàm số và đạo hàm."

[[questions]]
id = "q1"                       # unique, never change it later
type = "multiple_choice"
prompt = "Đạo hàm của $x^2$ là?"
options = ["$2x$", "$x$", "$x^2$", "$2$"]
answer = 0                      # lists count from 0
explanation = "Dùng $(x^n)' = nx^{n-1}$."
```

Text: `$math$` in LaTeX, `$$centred math$$`, `**bold**`, `*italic*`, `<u>underline</u>`, `\n` for a new line. In `"double quotes"` write `\\` for every LaTeX backslash. In `'single quotes'` write it once.

Every question may also have `time` (seconds), `image` with `image_alt`, `audio`, `video`. Files sit in the test folder.

## Graded

| type | fields |
|---|---|
| `multiple_choice` | `options` (2 to 6 texts or `{ text, image }`), `answer` = index |
| `multi_select` | `options`, `answer` = list of indexes |
| `true_false` | `answer` = true or false |
| `quiz_audio` | as `multiple_choice`, plus `audio` |
| `fill_blank` | `text` with `___` per blank, `answers` = one text or list of accepted texts per blank. No `text` means one blank. `case_sensitive` optional |
| `dropdown` | `text` with `___`, `blanks` = list of `{ options, answer }`. Options are plain text, no LaTeX commands |
| `hot_text` | `text` with `[[pieces]]` (bold cannot span a piece), `answer` = indexes of right pieces |
| `reorder` | `items` in the right order |
| `match` | `pairs` = list of `{ left, right }`, each a text or `{ image }` |
| `categorize` | `categories`, `items` = list of `{ text or image, category }` |
| `drag_drop` | `text` with `___`, `answers`, `distractors` optional |
| `labeling` | `image`, `labels` = list of `{ text, x, y }` in percent, `distractors` optional |
| `hotspot` | `image`, `areas` = `{ shape = "circle", x, y, r }`, `{ shape = "rect", x, y, w, h }` or `{ shape = "polygon", points }`, in percent |
| `slider` | `min`, `max`, `step`, `answer`, `tolerance`, `unit` |
| `graphing` | `mode` = `points`, `line` or `parabola`, `x_range`, `y_range`, `snap`, `answer` = list of points, `{ points = [[..],[..]] }` or `{ vertex, point }` |
| `math_response` | `answer` = expression such as `"3x^2 - 6x"` or a list, `equivalent = false` to demand the exact form, `positive = true` when every variable is above 0 |

Match, categorize, blanks, labels and similar types give part of the points for part of the answer. A streak needs all of it.

## No points

| type | fields |
|---|---|
| `poll` | `options` |
| `scale` | `min`, `max`, `min_label`, `max_label` |
| `nps` | none |
| `word_cloud`, `brainstorm` | none |
| `drop_pin` | `image` |
| `open_ended` | `sample_answer`, `min_words` optional |
| `draw` | `sample_answer` or `sample_image` |
| `audio_response`, `video_response` | `sample_answer` or `sample_audio` |
| `slide` | `layout` = `title`, `text`, `image`, `two_columns` (`left`, `right`), `big_number` (`number`), `quote` (`quote`, `author`), `list` (`items`). Also `title`, `text`, `caption` |

## Groups

`passage` (`title`, `text`, `image`) and `interactive_video` (`video` file or `youtube` id) hold questions of any graded type. Each video question needs `at`, the second where the video stops.

```toml
[[questions]]
id = "doc-1"
type = "passage"
text = "..."

[[questions.questions]]
id = "a"
type = "true_false"
prompt = "..."
answer = true
```

Order is random in every game. A passage or video keeps its questions together, and a slide stays in front of the question after it.
