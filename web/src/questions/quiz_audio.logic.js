import choice from './multiple_choice.logic.js';

export default {
  ...choice,
  type: 'quiz_audio',
  time: 45,
  validate(q, fail, asset) {
    if (!q.audio) fail('missing "audio"');
    choice.validate(q, fail, asset);
  },
};
