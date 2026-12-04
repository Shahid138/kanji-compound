/* Japanese conjugation for JLPT study.
   Kinds come from JMdict: g godan, i ichidan, s suru (noun + する, or a する verb), k kuru, a i-adjective, n na-adjective.
   conjugate(written, reading, kinds) returns {kind, base:[w,r], forms:[{lv, key, label, note, w, r}]} or null. */
(function (root) {
  const ROW = { 'う': 'わいうえお', 'く': 'かきくけこ', 'ぐ': 'がぎぐげご', 'す': 'さしすせそ', 'つ': 'たちつてと', 'ぬ': 'なにぬねの', 'ぶ': 'ばびぶべぼ', 'む': 'まみむめも', 'る': 'らりるれろ' };
  const TE = { 'う': 'って', 'つ': 'って', 'る': 'って', 'む': 'んで', 'ぶ': 'んで', 'ぬ': 'んで', 'く': 'いて', 'ぐ': 'いで', 'す': 'して' };
  const HONORIFIC = ['いらっしゃる', 'おっしゃる', 'くださる', 'なさる', 'ござる'];

  /* Stems of a verb, applied to both spellings at once. Each stem is [written, reading]. */
  function verbStems(w, r, kind) {
    const cut = (s, n) => s.slice(0, s.length - n);
    const both = f => [f(w, true), f(r, false)];
    if (kind === 'i') {
      const s = both(x => cut(x, 1));
      const add = e => [s[0] + e, s[1] + e];
      return { kind: 'ichidan', a: s, i: s, e: add('れ'), o: add('よ'), te: add('て'), ta: add('た'), pot: add('られる'), pass: add('られる'), caus: add('させる'), cpass: add('させられる'), imp: add('ろ'), zu: add('ず') };
    }
    if (kind === 'k') {
      /* 来る: the kanji stays, the reading changes. Spelled in kana (くる) both change. */
      const wk = w.endsWith('来る') ? cut(w, 1) : null, rp = cut(r, 2);
      const f = (kana, end) => [(wk ? wk : cut(w, 2) + kana) + end, rp + kana + end];
      return { kind: 'kuru', a: f('こ', ''), i: f('き', ''), e: f('く', 'れ'), o: f('こ', 'よ'), te: f('き', 'て'), ta: f('き', 'た'), pot: f('こ', 'られる'), pass: f('こ', 'られる'), caus: f('こ', 'させる'), cpass: f('こ', 'させられる'), imp: f('こ', 'い'), zu: f('こ', 'ず') };
    }
    if (kind === 's') {
      /* 勉強 → 勉強する; 愛する keeps its する. */
      const hasSuru = r.endsWith('する');
      const W = hasSuru ? cut(w, 2) : w, R = hasSuru ? cut(r, 2) : r;
      const f = end => [W + end, R + end];
      /* One kanji + する (愛する, 課する): polite and past forms follow する, but the negative, potential,
         volitional and command follow a godan す verb: 愛さない, 愛せる, 愛そう, 愛せ. */
      const short = hasSuru && [...W].length === 1 && /[一-龯]/.test(W);
      return {
        kind: 'suru', dict: f('する'), a: short ? f('さ') : f('し'), i: f('し'), e: f('すれ'), o: short ? f('そ') : f('しよ'), te: f('して'), ta: f('した'),
        pot: short ? f('せる') : f('できる'), pass: f('される'), caus: f('させる'), cpass: f('させられる'),
        imp: short ? f('せ') : f('しろ'), zu: f('せず'), neg: short ? f('さない') : f('しない'),
        note: short ? 'A one-kanji する verb: polite and past forms follow する (' + W + 'します, ' + W + 'した), while the negative, potential and volitional follow a godan す verb (' + W + 'さない, ' + W + 'せる, ' + W + 'そう).' : (hasSuru ? '' : 'A noun that becomes a verb with する. ' + w + 'できる is its potential (can …).')
      };
    }
    if (kind === 'g') {
      const last = w.slice(-1);
      if (!ROW[last] || r.slice(-1) !== last) return null;
      const s = both(x => cut(x, 1)), row = ROW[last];
      const add = (k, e) => [s[0] + row[k] + e, s[1] + row[k] + e];
      const iku = r.endsWith('いく') || r.endsWith('ゆく');
      const tou = /(問う|請う|乞う|恋う)$/.test(w) || ['とう','こう','こいう'].includes(r) && /^(問|請|乞|恋)/.test(w);
      const hon = HONORIFIC.some(h => r.endsWith(h));
      const aru = r === 'ある';
      let te = [s[0] + TE[last], s[1] + TE[last]];
      if (iku) te = [s[0] + 'って', s[1].replace(/ゆ$/, 'い') + 'って']; /* 行く read ゆく still has 行って read いって */
      if (tou) te = [s[0] + 'うて', s[1] + 'うて'];
      const ta = [te[0].replace(/て$/, 'た').replace(/で$/, 'だ'), te[1].replace(/て$/, 'た').replace(/で$/, 'だ')];
      const st = {
        kind: 'godan', a: add(0, ''), i: add(1, ''), im: hon ? [s[0] + 'い', s[1] + 'い'] : add(1, ''), e: add(3, ''), o: add(4, ''), te, ta,
        pot: add(3, 'る'), pass: add(0, 'れる'), caus: add(0, 'せる'), cpass: last === 'す' ? add(0, 'せられる') : add(0, 'される'),
        imp: hon ? [s[0] + 'い', s[1] + 'い'] : add(3, ''), zu: add(0, 'ず'), last
      };
      if (aru) { st.neg = ['ない', 'ない']; st.negPast = ['なかった', 'なかった']; st.note = 'ある has no ない form of its own: its negative is simply ない.' }
      if (iku) st.note = '行く is irregular in the て and た forms: ' + te[0] + ', ' + ta[0] + (r.endsWith('ゆく') ? ' (read ' + te[1] + ').' : '.');
      if (hon) st.note = 'An honorific verb: its ます form and command use い (' + s[0] + 'います, ' + s[0] + 'い); other forms use り (' + s[0] + 'りたい).';
      if (tou) st.note = 'In the て and た forms this verb keeps う: ' + te[0] + ', ' + ta[0] + '.';
      return st;
    }
    return null;
  }

  function verbForms(w, r, kind) {
    const S = verbStems(w, r, kind);
    if (!S) return null;
    const J = (p, e) => [p[0] + e, p[1] + e];
    const dict = S.dict || [w, r];
    const neg = S.neg || J(S.a, 'ない');
    const negPast = S.negPast || [neg[0].replace(/い$/, 'かった'), neg[1].replace(/い$/, 'かった')];
    const F = [
      ['N5', 'dict', 'Dictionary form', 'plain present', dict],
      ['N5', 'masu', 'ます form', 'polite present', J(S.im || S.i, 'ます')],
      ['N5', 'masen', 'ません', 'polite negative', J(S.im || S.i, 'ません')],
      ['N5', 'mashita', 'ました', 'polite past', J(S.im || S.i, 'ました')],
      ['N5', 'masendeshita', 'ませんでした', 'polite past negative', J(S.im || S.i, 'ませんでした')],
      ['N5', 'mashou', 'ましょう', 'let’s …', J(S.im || S.i, 'ましょう')],
      ['N5', 'nai', 'ない form', 'plain negative', neg],
      ['N5', 'ta', 'た form', 'plain past', S.ta],
      ['N5', 'nakatta', 'なかった', 'plain past negative', negPast],
      ['N5', 'te', 'て form', 'and …; joins clauses', S.te],
      ['N5', 'tai', 'たい', 'want to …', J(S.i, 'たい')],
      ['N5', 'teiru', 'ている', 'is …ing; ongoing state', J(S.te, 'いる')],
      ['N5', 'tekudasai', 'てください', 'please …', J(S.te, 'ください')],
      ['N5', 'naidekudasai', 'ないでください', 'please don’t …', J(neg, 'でください')],
      ['N4', 'pot', 'Potential', 'can …', S.pot],
      ['N4', 'vol', 'Volitional', 'let’s …; I’ll …', kind === 'g' ? J(S.o, 'う') : J(S.o, 'う')],
      ['N4', 'imp', 'Imperative', 'do it! (blunt command)', S.imp],
      ['N4', 'proh', 'Prohibitive', 'don’t! (blunt)', J(dict, 'な')],
      ['N4', 'ba', 'ば conditional', 'if …', J(S.e, 'ば')],
      ['N4', 'tara', 'たら conditional', 'if …; when …', J(S.ta, 'ら')],
      ['N4', 'pass', 'Passive', 'is …ed (by someone)', S.pass],
      ['N4', 'caus', 'Causative', 'make / let someone …', S.caus],
      ['N4', 'nagara', 'ながら', 'while …ing', J(S.i, 'ながら')],
      ['N4', 'must', 'なければならない', 'must …', [neg[0].replace(/い$/, 'ければならない'), neg[1].replace(/い$/, 'ければならない')]],
      ['N4', 'temoii', 'てもいい', 'may …; it’s OK to …', J(S.te, 'もいい')],
      ['N4', 'teshimau', 'てしまう', 'end up …ing; finish …', J(S.te, 'しまう')],
      ['N3', 'cpass', 'Causative-passive', 'be made to …', S.cpass],
      ['N3', 'zuni', 'ずに', 'without …ing', J(S.zu, 'に')]
    ];
    if (kind === 'k') F[15][4] = J(S.o, 'う');
    if (kind === 's') F[15][4] = J(S.o, 'う');
    return { kind: S.kind, note: S.note || '', base: dict, forms: F.map(([lv, key, label, note, f]) => ({ lv, key, label, note, w: f[0], r: f[1] })) };
  }

  function adjForms(w, r, kind) {
    if (kind === 'a') {
      if (!r.endsWith('い') || !w.endsWith('い')) return null;
      const ii = r.endsWith('いい') && (w.endsWith('いい') || w.endsWith('良い'));
      const sasou = ii || /(^|[^ぁ-ゖ])(よい|ない)$/.test(r) && /(良い|好い|善い|無い|よい|ない)$/.test(w); /* いい, 良い, ない take さそう */
      const s = ii ? [w.endsWith('良い') ? w.slice(0, -1) : w.slice(0, -2) + 'よ', r.slice(0, -2) + 'よ'] : [w.slice(0, -1), r.slice(0, -1)];
      const J = e => [s[0] + e, s[1] + e];
      const F = [
        ['N5', 'dict', 'Plain', 'is …', [w, r]],
        ['N5', 'neg', 'Negative', 'is not …', J('くない')],
        ['N5', 'past', 'Past', 'was …', J('かった')],
        ['N5', 'negpast', 'Past negative', 'was not …', J('くなかった')],
        ['N5', 'polite', 'Polite', 'is … (です)', [w + 'です', r + 'です']],
        ['N5', 'politeneg', 'Polite negative', 'is not … (です)', J('くないです')],
        ['N5', 'politepast', 'Polite past', 'was … (です)', J('かったです')],
        ['N5', 'te', 'て form', '… and …', J('くて')],
        ['N5', 'adv', 'Adverb', '…ly; becomes … (なる)', J('く')],
        ['N4', 'ba', 'ば conditional', 'if it is …', J('ければ')],
        ['N4', 'tara', 'たら conditional', 'if / when it is …', J('かったら')],
        ['N4', 'sou', 'そう', 'looks …', sasou ? J('さそう') : J('そう')],
        ['N4', 'sugiru', 'すぎる', 'too …', J('すぎる')],
        ['N3', 'sa', 'さ noun', '…ness (degree)', J('さ')]
      ];
      return { kind: 'i-adjective', note: ii ? 'いい / 良い uses よ in every form except いい itself (よくない, よかった).' : '', base: [w, r], forms: F.map(([lv, key, label, note, f]) => ({ lv, key, label, note, w: f[0], r: f[1] })) };
    }
    if (kind === 'n') {
      const J = e => [w + e, r + e];
      const F = [
        ['N5', 'da', 'Plain', 'is … (だ)', J('だ')],
        ['N5', 'neg', 'Negative', 'is not …', J('じゃない')],
        ['N5', 'past', 'Past', 'was …', J('だった')],
        ['N5', 'negpast', 'Past negative', 'was not …', J('じゃなかった')],
        ['N5', 'polite', 'Polite', 'is … (です)', J('です')],
        ['N5', 'politeneg', 'Polite negative', 'is not … (です)', J('ではありません')],
        ['N5', 'politepast', 'Polite past', 'was … (です)', J('でした')],
        ['N5', 'na', 'Before a noun', '… + noun', J('な')],
        ['N5', 'te', 'で form', '… and …', J('で')],
        ['N5', 'adv', 'Adverb', '…ly; becomes … (なる)', J('に')],
        ['N4', 'nara', 'なら conditional', 'if it is …', J('なら')],
        ['N4', 'sou', 'そう', 'looks …', J('そう')],
        ['N4', 'sugiru', 'すぎる', 'too …', J('すぎる')]
      ];
      return { kind: 'na-adjective', note: 'じゃ is the spoken form of では (静かではない is more formal).', base: [w, r], forms: F.map(([lv, key, label, note, f]) => ({ lv, key, label, note, w: f[0], r: f[1] })) };
    }
    return null;
  }

  function conjugate(w, r, kinds) {
    if (!kinds) return null;
    for (const k of kinds) {
      if ('gisk'.includes(k)) { const v = verbForms(w, r, k); if (v) return v; }
    }
    for (const k of kinds) {
      if ('an'.includes(k)) { const a = adjForms(w, r, k); if (a) return a; }
    }
    return null;
  }

  const api = { conjugate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Conj = api;
})(typeof self !== 'undefined' ? self : this);
