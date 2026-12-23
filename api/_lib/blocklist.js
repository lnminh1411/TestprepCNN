// Whole words only, with their real diacritics. Left out on purpose because they are ordinary words or units without
// context: lon, cac, buoi, deo, dm (decimet), cl (clo), cc, vl (vật lý), đít, óc chó (walnut), sex, penis.
// A space in a phrase is optional, so "địt mẹ" also blocks "địtmẹ".
const WORDS = `
  lồn, lồz, lìn, loz, cặc, cặk, kặc, kặk, cẹc, buồi, đéo, déo, địt, dịt, đit, dit, djt, đĩ, đỹ, đụ, cứt,
  đm, đcm, dcm, đkm, dkm, đmm, vcl, vkl, vclm, vãi l, clgt, clmm, cmnr,
  địt mẹ, địt con mẹ, địt bố, dit me, dit con me, đụ má, đụ mẹ, đù má, đù mẹ, đồ chó, chó đẻ mày, con mẹ mày,
  fuck, fucks, fucked, fucker, fuckers, fucking, fuckin, fuk, fck, motherfucker, motherfucking, mother fucker, wtf, stfu,
  shit, shits, shitty, bullshit, bitch, bitches, ass, asshole, assholes, dumbass, dick, dicks, dickhead, pussy, cunt, cunts, cocksucker,
  nigga, niggas, nigger, niggers, faggot, faggots, whore, whores, slut, sluts, bastard, porn
`.split(',').map((w) => w.trim());

const bare = (c) => c.normalize('NFD')[0];
const toneless = (c) => c.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');

// Stretched letters still match (fuuuck, lồôn). A double letter stays double, so "as" is not "ass".
const pattern = (word) => word.replace(/\p{L}/gu, (c) => `${c}[${c}${toneless(c)}${bare(c)}]*`).replace(/ /g, ' ?');
const BLOCKED = new RegExp(`(?:^| )(?:${WORDS.map(pattern).join('|')})(?= |$)`, 'u');

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };
// Letters must be at least half of the word, so "A55" and "455" stay numbers
const unleet = (word) => ((word.match(/\p{L}/gu)?.length ?? 0) * 2 >= word.length ? word.replace(/[013457@$]/g, (c) => LEET[c]) : word);

export function isBlocked(text) {
  const clean = text.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').replaceAll('ð', 'đ');
  const words = (s, gap) => s.split(gap).filter(Boolean).map(unleet).join(' ');
  const plain = words(clean, /[^\p{L}\p{N}]+/u);
  const joined = words(clean.replace(/[._*'~-]+/g, ''), /[^\p{L}\p{N}@$]+/u); // đ.ị.t, f-u-c-k
  const spaced = words(clean.replace(/(?<![\p{L}\p{N}])[\p{L}\p{N}@$](?:[\s._*'~-]+[\p{L}\p{N}@$](?![\p{L}\p{N}]))+/gu, (run) => run.replace(/[\s._*'~-]+/g, '')), /[^\p{L}\p{N}@$]+/u); // đ ị t
  return [plain, joined, spaced].some((s) => BLOCKED.test(s));
}
