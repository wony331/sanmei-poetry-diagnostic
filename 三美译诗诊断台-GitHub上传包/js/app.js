/* 三美译诗诊断台 — 诊断规则引擎
 * 意美：意象覆盖核对（语义词族匹配）
 * 音美：韵脚一致性 + 音节节奏
 * 形美：行数对齐 + 句长整齐度
 * 原则：只诊断、不给整诗重写；每个判断都带证据与候选
 */

/* ---------- 基础工具 ---------- */

function normalizeText(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function splitLines(text) {
  return text.split(/\n+/).map(s => s.trim()).filter(Boolean);
}

function tokenize(line) {
  return normalizeText(line).split(' ').filter(w => w && !STOP_WORDS.includes(w));
}

/* 简单词形归一：复数 s/es、过去式 ed、进行 ing，用于意象匹配 */
function wordVariants(word) {
  const w = word.toLowerCase();
  const out = new Set([w]);
  if (w.endsWith('ies')) out.add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) out.add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) out.add(w.slice(0, -1));
  if (w.endsWith('ed')) { out.add(w.slice(0, -2)); out.add(w.slice(0, -1)); }
  if (w.endsWith('ing')) { out.add(w.slice(0, -3)); out.add(w.slice(0, -3) + 'e'); }
  return [...out];
}

/* ---------- 意美：意象覆盖核对 ---------- */

function diagnoseImagery(poem, translationLines) {
  const fullText = normalizeText(translationLines.join(' '));
  const tokens = new Set(tokenize(translationLines.join(' ')));
  const results = [];

  poem.images.forEach(img => {
    let hit = false;
    let hitWord = '';

    img.en.forEach(phrase => {
      if (hit) return;
      const np = normalizeText(phrase);
      if (fullText.includes(np)) { hit = true; hitWord = phrase; return; }
      // 逐词变形匹配
      const words = np.split(' ');
      if (words.every(wd => {
        const vars = wordVariants(wd);
        return vars.some(v => tokens.has(v) || fullText.includes(v));
      })) { hit = true; hitWord = phrase; }
    });

    results.push({ cn: img.cn, hint: img.hint, hit, hitWord });
  });

  const hitCount = results.filter(r => r.hit).length;
  const total = results.length;
  const score = total ? Math.round(hitCount / total * 100) : 0;

  const evidence = results.map(r =>
    `<li class="${r.hit ? 'ok' : 'miss'}"><span class="mark">${r.hit ? '✓' : '✗'}</span><b>${r.cn}</b> ${r.hit ? '→ 译文命中 "' + r.hitWord + '"' : '→ 意象未检出'}</li>`
  ).join('');

  const missing = results.filter(r => !r.hit);
  const advice = missing.length
    ? `缺失 ${missing.length} 处意象。建议补入：` + missing.map(r => `${r.cn}（${r.hint}）`).join('、') + '。'
    : '核心意象全部落地。可再斟酌「疑」「独」「空」一类虚字的情味，让译语更贴近原诗语气。';

  return { score, evidence, advice, summary: `意象命中 ${hitCount}/${total}` };
}

/* ---------- 音美：韵脚 + 音节节奏 ---------- */

function lastWord(line) {
  const words = normalizeText(line).split(' ').filter(Boolean);
  return words.length ? words[words.length - 1] : '';
}

function rhymeKey(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return '';
  // 优先查内置词库（保证常见词判定稳定）
  for (const [key, words] of Object.entries(RHYME_BANK)) {
    if (words.some(x => x.toLowerCase() === w)) return key;
  }
  // 后备：去哑音 e，取最后元音及后续
  let base = w;
  if (base.length > 2 && /[^aeiou]e$/.test(base)) base = base.slice(0, -1);
  const m = base.match(/[aeiou]+[^aeiou]*$/);
  let k = m ? m[0] : base;
  if (/^(ow|oa)$/.test(k)) k = 'ow';
  if (/^(ee|ea|ie)$/.test(k)) k = 'ee';
  if (/^(oor|ore|our|or|oar)$/.test(k)) k = 'ore';
  if (/^(ane|ain|ay)$/.test(k)) k = 'ay';
  if (/^(ight|ite)$/.test(k)) k = 'ight';
  return k;
}

function countSyllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  let groups = (w.match(/[aeiouy]+/g) || []).length;
  if (w.endsWith('e') && !w.endsWith('le') && groups > 1) groups--;
  if (w.endsWith('es') && !/(s|x|ch|sh)es$/.test(w) && groups > 1) groups--;
  if (w.endsWith('ed') && !/(t|d)ed$/.test(w) && groups > 1) groups--;
  return Math.max(1, groups);
}

function lineSyllables(line) {
  return normalizeText(line).split(' ').filter(Boolean).reduce((n, w) => n + countSyllables(w), 0);
}

function diagnoseSound(poem, translationLines) {
  const rhymeLineIdx = poem.lines
    .map((ln, i) => poem.rhymeChars.includes(ln[ln.length - 1]) ? i : -1)
    .filter(i => i >= 0);

  const endWords = translationLines.map(lastWord);
  const keys = endWords.map(rhymeKey);

  // 主韵：押韵行尾词中出现最多的韵基
  const freq = {};
  rhymeLineIdx.forEach(i => { const k = keys[i]; if (k) freq[k] = (freq[k] || 0) + 1; });
  const mainKey = Object.keys(freq).sort((a, b) => freq[b] - freq[a])[0] || '';

  const matched = rhymeLineIdx.filter(i => keys[i] && keys[i] === mainKey);
  const rhymeScore = rhymeLineIdx.length ? Math.round(matched.length / rhymeLineIdx.length * 100) : 0;

  const syl = translationLines.map(lineSyllables);
  const avg = syl.reduce((a, b) => a + b, 0) / (syl.length || 1);
  const maxDev = Math.max(...syl.map(x => Math.abs(x - avg)), 0);
  const rhythmScore = Math.max(0, Math.round(100 - maxDev * 12));

  // 综合音美：韵脚 70% + 节奏 30%
  const score = Math.round(rhymeScore * 0.7 + rhythmScore * 0.3);

  const evidence = [];
  evidence.push(`<li class="info"><span class="mark">·</span>原诗押韵句：第 ${rhymeLineIdx.map(i => i + 1).join('、')} 句（${poem.rhymeGroup}）</li>`);
  rhymeLineIdx.forEach(i => {
    const ok = keys[i] === mainKey;
    evidence.push(`<li class="${ok ? 'ok' : 'miss'}"><span class="mark">${ok ? '✓' : '✗'}</span>第 ${i + 1} 句尾词 <b>${endWords[i] || '—'}</b> → 韵基 <code>${keys[i] || '—'}</code>${ok ? '，与主韵合' : '，未押主韵 ' + mainKey}</li>`);
  });
  evidence.push(`<li class="info"><span class="mark">·</span>各句音节数：${syl.join(' / ')}（均值 ${avg.toFixed(1)}）</li>`);

  const badLines = rhymeLineIdx.filter(i => keys[i] !== mainKey);
  let advice;
  if (badLines.length && mainKey) {
    const candidates = (RHYME_BANK[mainKey] || []).slice(0, 5).join(' / ') || mainKey;
    advice = `第 ${badLines.map(i => i + 1).join('、')} 句未押主韵。保持句意不变，把句尾词换成同韵候选：${candidates}。`;
  } else {
    advice = `押韵句均落入主韵「${mainKey}」。${maxDev > 3 ? `但句长差异较大（${syl.join('/')}），建议控制在 ${Math.round(avg) - 1}–${Math.round(avg) + 1} 音节内。` : '音节节奏也较整齐。'}`;
  }

  return {
    score,
    evidence: evidence.join(''),
    advice,
    summary: `押韵 ${matched.length}/${rhymeLineIdx.length} · 节奏 ${rhythmScore}`
  };
}

/* ---------- 形美：行数 + 句长整齐度 ---------- */

function diagnoseForm(poem, translationLines) {
  const expected = poem.lines.length;
  const actual = translationLines.length;
  const lineScore = actual === expected ? 100 : Math.max(0, 100 - Math.abs(actual - expected) * 25);

  const syl = translationLines.map(lineSyllables);
  const avg = syl.reduce((a, b) => a + b, 0) / (syl.length || 1);
  const spread = syl.length ? Math.max(...syl) - Math.min(...syl) : 0;
  // 句长整齐度：极差 ≤2 满分，每多 1 减 12
  const neatScore = Math.max(0, 100 - Math.max(0, spread - 2) * 12);

  const score = Math.round(lineScore * 0.6 + neatScore * 0.4);

  const evidence = [
    `<li class="${actual === expected ? 'ok' : 'miss'}"><span class="mark">${actual === expected ? '✓' : '✗'}</span>原诗 ${expected} 行 → 译文 ${actual} 行</li>`,
    `<li class="${spread <= 2 ? 'ok' : 'miss'}"><span class="mark">${spread <= 2 ? '✓' : '✗'}</span>句长极差 ${spread} 音节 → ${spread <= 2 ? '整齐' : '参差'}</li>`,
    `<li class="info"><span class="mark">·</span>各句音节：${syl.join(' / ')}</li>`
  ].join('');

  let advice;
  if (actual !== expected) {
    advice = `行数不齐：原诗 ${expected} 行，译文 ${actual} 行。${actual > expected ? '合并或删去冗余句' : '补足缺句'}，先对齐再谈押韵。`;
  } else if (spread > 2) {
    const longest = syl.indexOf(Math.max(...syl));
    const shortest = syl.indexOf(Math.min(...syl));
    advice = `第 ${longest + 1} 句偏长（${syl[longest]} 音节）、第 ${shortest + 1} 句偏短（${syl[shortest]} 音节）。建议各句收束到 ${Math.round(avg)} 音节左右。`;
  } else {
    advice = '行数与句长均与原诗对齐，形美达标。可进一步调节各行内部顿挫。';
  }

  return { score, evidence, advice, summary: `${actual}/${expected} 行 · 极差 ${spread}` };
}

/* ---------- 总诊断 ---------- */

function runDiagnosis(poem, translationText) {
  const lines = splitLines(translationText);
  if (!lines.length) return null;

  const yi = diagnoseImagery(poem, lines);
  const yin = diagnoseSound(poem, lines);
  const xing = diagnoseForm(poem, lines);

  const total = Math.round(yi.score * 0.4 + yin.score * 0.35 + xing.score * 0.25);

  return { yi, yin, xing, total, lineCount: lines.length };
}

/* ---------- 渲染 ---------- */

function scoreLevel(score) {
  if (score >= 85) return { cls: 'good', label: '达标' };
  if (score >= 60) return { cls: 'mid', label: '可改进' };
  return { cls: 'low', label: '失分' };
}

function renderCard(id, name, sub, data) {
  const lv = scoreLevel(data.score);
  return `
    <section class="card ${lv.cls}">
      <div class="card-head">
        <div>
          <h3>${name} <small>${sub}</small></h3>
          <p class="summary">${data.summary}</p>
        </div>
        <div class="score"><b>${data.score}</b><span>/100 · ${lv.label}</span></div>
      </div>
      <div class="bar"><i style="width:${data.score}%"></i></div>
      <ul class="evidence">${data.evidence}</ul>
      <div class="advice"><span class="advice-tag">补救</span><p>${data.advice}</p></div>
    </section>`;
}

function renderReport(result, poem) {
  const lv = scoreLevel(result.total);
  const weakest = [
    { key: '意美', s: result.yi.score },
    { key: '音美', s: result.yin.score },
    { key: '形美', s: result.xing.score }
  ].sort((a, b) => a.s - b.s)[0];

  return `
    <div class="report-head">
      <div>
        <h2>《${poem.title}》· 三美诊断报告</h2>
        <p>最需补救：<b>${weakest.key}</b>（${weakest.s} 分）</p>
      </div>
      <div class="total ${lv.cls}"><b>${result.total}</b><span>综合分</span></div>
    </div>
    ${renderCard('yi', '意美', '意象 · 情感', result.yi)}
    ${renderCard('yin', '音美', '韵脚 · 节奏', result.yin)}
    ${renderCard('xing', '形美', '行数 · 句长', result.xing)}
    <p class="disclaimer">诊断基于内置意象词族与规则引擎，提供候选与证据，不代替译者决断。</p>`;
}

/* ---------- 交互绑定 ---------- */

document.addEventListener('DOMContentLoaded', () => {
  const poemSelect = document.getElementById('poem-select');
  const originalBox = document.getElementById('original');
  const rhymeNote = document.getElementById('rhyme-note');
  const translationInput = document.getElementById('translation');
  const reportBox = document.getElementById('report');
  const btnDiagnose = document.getElementById('btn-diagnose');
  const btnSample = document.getElementById('btn-sample');
  const btnClear = document.getElementById('btn-clear');

  POEMS.forEach((p, i) => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.title} — ${p.author}`;
    poemSelect.appendChild(opt);
  });

  let currentPoem = POEMS[0];

  function loadPoem(p) {
    currentPoem = p;
    originalBox.innerHTML = p.lines.map((ln, i) =>
      `<div class="poem-line"><span>${i + 1}</span>${ln}</div>`).join('');
    rhymeNote.textContent = p.note;
    reportBox.innerHTML = '<div class="empty">选好诗、贴入译文，点「开始诊断」即可看到三美评分卡。</div>';
  }

  poemSelect.addEventListener('change', e => {
    loadPoem(POEMS.find(p => p.id === e.target.value));
  });

  btnSample.addEventListener('click', () => {
    translationInput.value = currentPoem.sample;
    reportBox.innerHTML = '<div class="empty">已填入示例译文（故意留有缺陷），点「开始诊断」看效果。</div>';
  });

  btnClear.addEventListener('click', () => {
    translationInput.value = '';
    reportBox.innerHTML = '<div class="empty">已清空。</div>';
  });

  btnDiagnose.addEventListener('click', () => {
    const result = runDiagnosis(currentPoem, translationInput.value);
    if (!result) {
      reportBox.innerHTML = '<div class="empty warn">请先输入译文再诊断。</div>';
      return;
    }
    reportBox.innerHTML = renderReport(result, currentPoem);
  });

  loadPoem(POEMS[0]);
});
