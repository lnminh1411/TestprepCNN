export function validateSample(q, fail, asset) {
  if (!q.sample_answer && !q.sample_audio) fail('needs "sample_answer" or "sample_audio"');
  if (q.sample_answer !== undefined && typeof q.sample_answer !== 'string') fail('"sample_answer" must be text');
  if (q.sample_audio !== undefined) asset(q.sample_audio, 'sample_audio');
}

export default { type: 'audio_response', kind: 'free', time: 120, validate: validateSample };
