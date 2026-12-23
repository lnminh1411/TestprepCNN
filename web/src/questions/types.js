/** Every question type. `passage` and `interactive_video` are containers, flattened in lib/test-schema.js. */
import multiple_choice from './multiple_choice.logic.js';
import multi_select from './multi_select.logic.js';
import true_false from './true_false.logic.js';
import quiz_audio from './quiz_audio.logic.js';
import fill_blank from './fill_blank.logic.js';
import dropdown from './dropdown.logic.js';
import hot_text from './hot_text.logic.js';
import reorder from './reorder.logic.js';
import match from './match.logic.js';
import categorize from './categorize.logic.js';
import drag_drop from './drag_drop.logic.js';
import labeling from './labeling.logic.js';
import hotspot from './hotspot.logic.js';
import slider from './slider.logic.js';
import graphing from './graphing.logic.js';
import math_response from './math_response.logic.js';
import drop_pin from './drop_pin.logic.js';
import poll from './poll.logic.js';
import scale from './scale.logic.js';
import nps from './nps.logic.js';
import word_cloud from './word_cloud.logic.js';
import brainstorm from './brainstorm.logic.js';
import open_ended from './open_ended.logic.js';
import draw from './draw.logic.js';
import audio_response from './audio_response.logic.js';
import video_response from './video_response.logic.js';
import slide from './slide.logic.js';

export const TYPES = Object.fromEntries(
  [multiple_choice, multi_select, true_false, quiz_audio, fill_blank, dropdown, hot_text, reorder, match, categorize, drag_drop,
    labeling, hotspot, slider, graphing, math_response, drop_pin, poll, scale, nps, word_cloud, brainstorm, open_ended, draw,
    audio_response, video_response, slide].map((t) => [t.type, t]),
);
