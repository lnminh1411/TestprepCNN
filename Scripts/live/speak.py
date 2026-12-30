"""Speaks every `hear('...')` line of vocab-test-6.mjs into Scripts/live/media/say-*.mp3 with a British voice.
pip install edge-tts, then: python Scripts/live/speak.py. Files that exist are kept."""
import asyncio
import pathlib
import re

import edge_tts

here = pathlib.Path(__file__).parent
for text in re.findall(r"^  hear\('([^']+)'", (here / 'vocab-test-6.mjs').read_text(encoding='utf8'), re.M):
    name = re.sub(r'[^a-z]+', '-', text.lower()).strip('-')[:40]  # same rule in build.mjs
    file = here / 'media' / f'say-{name}.mp3'
    if not file.exists():
        asyncio.run(edge_tts.Communicate(text, 'en-GB-OliverNeural', rate='-10%').save(str(file)))
        print(file.name)
