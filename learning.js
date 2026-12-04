const sources = {
  history: ['中国社会科学网 · 灵渠功能的历史变迁', 'https://cssn.cn/lsx/lsx_zgs/202304/t20230414_5620100.shtml'],
  split: ['广西民政厅 · 灵渠北陡和铧嘴的故事两则', 'https://mzt.gxzf.gov.cn/bgdmwhxlzb/dmgs/t16448517.shtml'],
  locks: ['河海大学 · 始于秦代的水利奇迹：灵渠', 'https://skxyjy.hhu.edu.cn/2021/0607/c13602a224482/pagem.htm'],
  irrigation: ['国际灌排委员会（ICID）· 灵渠', 'https://icid-ciid.org/award/his_details/101'],
  unesco: ['联合国教科文组织 · Lingqu Canal（预备名单）', 'https://whc.unesco.org/en/tentativelists/5814/'],
};

const cite = (id) => `<a href="${sources[id][1]}" target="_blank" rel="noopener noreferrer">${sources[id][0]}</a>`;
const citation = (...ids) => `<p class="learning-source">据 ${ids.map(cite).join('　／　')}</p>`;

const splitDiagram = `<svg viewBox="0 0 420 170" class="learning-diagram" role="img" aria-label="湘江来水经铧嘴：约七分北渠回湘江、约三分南渠入漓江">
  <defs><linearGradient id="pigment-split"><stop stop-color="#428b7e"/><stop offset="1" stop-color="#80af98"/></linearGradient></defs>
  <path class="diagram-hill" d="M0 62 52 19 94 43 123 18 168 62 199 42l57 57H0Zm194 108 81-76 24 16 53-58 68 50v68Z"/>
  <path class="diagram-water" stroke="url(#pigment-split)" stroke-width="31" d="M2 88h127q55 0 104-29t171-24"/>
  <path class="diagram-water" stroke="url(#pigment-split)" stroke-width="17" d="M140 88q63 0 109 37t153 8"/>
  <path class="diagram-flow" d="M26 88h108m85-23q70-45 153-30m-143 75q55 47 135 26m2-105 6 4-6 4m-8 95 6 2-5 5"/>
  <path class="diagram-stone" d="m150 89 59-20-21 20 34 22Z"/>
  <text x="17" y="69">湘江来水</text><text x="153" y="132">铧嘴</text>
  <text x="283" y="21">北渠 · 七分</text><text x="285" y="164">南渠 · 三分</text>
</svg>`;

const lockDiagram = `<svg viewBox="0 0 420 170" class="learning-diagram" role="img" aria-label="陡门侧剖示意：封下游以蓄水，船浮高后可向上游前进">
  <defs><linearGradient id="pigment-lock" x2="0" y2="1"><stop stop-color="#79ad95"/><stop offset="1" stop-color="#47887c"/></linearGradient></defs>
  <path class="diagram-hill" d="M0 65 66 16l65 37 41-34 86 89H0Zm232 35 71-64 30 23 39-20 48 46v23Z"/>
  <path fill="url(#pigment-lock)" d="M15 72h274v37h115v37H15Z"/>
  <path class="diagram-stone" d="M13 123h129v14h153v10h112v14H13Zm270-61h12v87h-12z"/>
  <path class="diagram-flow" d="M158 110v-35m-5 6 5-6 5 6m-15 30h89M89 64H54m8-5-8 5 8 5"/>
  <path class="diagram-boat" d="M172 63h57l-11 11h-35zm16 0q10-22 28 0z"/>
  <text x="16" y="47">上游</text><text x="170" y="45">蓄水托舟</text><text x="299" y="70">封下游陡门</text>
  <text x="339" y="102">下游</text>
</svg>`;

const chapters = [
  { name: '一铧分水', mark: '工法 · 壹', body: `${splitDiagram}<p>铧嘴前锐后钝，形如犁铧。它与大小天平坝配合，把湘江来水分向两渠：约三分入南渠注漓江，约七分入北渠回湘江。「三七」是传统概括，并非每刻都固定的流量。</p>${citation('split', 'unesco')}` },
  { name: '一陡升舟', mark: '工法 · 贰', body: `${lockDiagram}<p>陡门以竹木构件拦水。逆流时，先阻下游、蓄水抬高这一段渠的水位，让船随水浮高，再向上游逐段前进。上图是原理示意，不是现代船闸或古陡门的施工图。</p>${citation('locks', 'unesco')}` },
  { name: '凿渠与修渠', mark: '人物 · 叁', body: `<dl class="learning-people"><div><dt>史禄 · 秦</dt><dd>主持开凿灵渠。秦南征时，陆路运粮受地形阻隔，水道打通了湘江与漓江之间的补给路线。</dd></div>
    <div><dt>李渤 · 唐</dt><dd>公元825年疏浚河道，修建铧嘴与陡门，改善通航。</dd></div>
    <div><dt>鱼孟威 · 唐</dt><dd>公元868年主持整治灵渠；他的《灵渠记》记录了唐代修渠。</dd></div></dl>${citation('history', 'split', 'unesco')}` },
  { name: '两千年水事', mark: '年表 · 肆', body: `<ol class="learning-timeline">
    <li><strong>前214年</strong><span>秦代灵渠建成，连通长江、珠江两大水系。</span></li>
    <li><strong>825、868年</strong><span>唐代李渤、鱼孟威先后修渠。</span></li>
    <li><strong>1988年</strong><span>列为全国重点文物保护单位。</span></li>
    <li><strong>2013年</strong><span>列入联合国教科文组织世界遗产预备名单，尚非正式列入《世界遗产名录》。</span></li>
    <li><strong>2018年</strong><span>入选国际灌排委员会（ICID）世界灌溉工程遗产。</span></li>
    <li><strong>今天</strong><span>灵渠仍在发挥灌溉作用，相关灌区约4,333公顷。</span></li>
  </ol>${citation('history', 'irrigation', 'unesco')}` },
];

export const questions = [
  { level: 0, prompt: '秦代开凿灵渠，起初主要是为了什么？', choices: ['灌溉稻田', '运送军粮', '观赏楼船'], answer: 1, detail: '灵渠最初用于解决秦南征的粮运问题，后来也承担了灌溉等功能。', source: 'history' },
  { level: 3, prompt: '铧嘴分水，约几分入南渠、注入漓江？', choices: ['三分', '七分', '十分'], answer: 0, detail: '传统说法是「三分漓水，七分湘」；南渠通漓江。', source: 'split' },
  { level: 6, prompt: '逆流行船，封住下游陡门的目的是什么？', choices: ['让船驶得更快', '排干渠水', '蓄水，让船随水位升高'], answer: 2, detail: '下游被拦住后，水位渐升，船可逐级上行。', source: 'locks' },
  { level: 11, prompt: '哪个机构认定灵渠为世界灌溉工程遗产？', choices: ['联合国教科文组织', '国际灌排委员会', '世界气象组织'], answer: 1, detail: '2018年由国际灌排委员会认定；世界遗产预备名单是另一项记录。', source: 'irrigation' },
];

export function quizResult(index, choice, best) {
  const question = questions[index];
  if (!question || !best[question.level] || !Number.isInteger(choice) || !(choice in question.choices)) return null;
  return { correct: choice === question.answer, detail: question.detail, source: question.source };
}

export function showQuizResult(form, best) {
  const selection = new FormData(form).get('choice');
  if (selection === null) return;
  const result = quizResult(Number(form.dataset.quiz), Number(selection), best);
  if (!result) return;
  const output = form.querySelector('.quiz-feedback');
  output.dataset.correct = result.correct;
  output.innerHTML = `<strong>${result.correct ? '答对了。' : '再看一眼史料。'}</strong> ${result.detail} ${cite(result.source)}`;
}

export function learningPage(best, numeral) {
  return `<main class="map gazetteer"><div class="map-heading"><div><p class="eyebrow"><i></i> 水工小考</p><h1>灵渠志</h1>
    <p>一渠怎样分水、升舟，又如何被两千年的工匠接力修护？</p></div></div>
    <nav class="scroll-index" aria-label="手卷目录">${chapters.map(({ name }, index) => `<button class="text-button" data-action="scroll-leaf" data-index="${index}">${name}</button>`).join('')}</nav>
    <div class="handscroll" tabindex="0" aria-label="灵渠志横向手卷（可左右滚动）">
      ${chapters.map(({ name, mark, body }, index) => `<article class="scroll-leaf" id="leaf-${index}"><p class="eyebrow"><i></i> ${mark}</p><h2>${name}</h2>${body}</article>`).join('')}
    </div>
    <p class="scroll-guidance">左右展卷，或用目录直达。水工图为原理示意，游戏关卡并非考古复原。</p>
    <section class="quiz" aria-labelledby="quiz-title"><p class="eyebrow"><i></i> 展卷小考</p><h2 id="quiz-title">试问湘漓</h2>
      <p>随通关进度解锁四道题，答错也可重试。</p>
      <div class="quiz-grid">${questions.map(({ level, prompt, choices }, index) => best[level]
        ? `<form data-quiz="${index}"><fieldset><legend>${index + 1} · ${prompt}</legend>
          ${choices.map((choice, option) => `<label><input type="radio" name="choice" value="${option}" required> ${choice}</label>`).join('')}
          <button class="secondary" type="submit">核对答案</button><p class="quiz-feedback" role="status"></p></fieldset></form>`
        : `<p class="quiz-locked"><strong>第${numeral[index]}题 · 未启</strong><span>通关第${numeral[level]}卷后解锁</span></p>`).join('')}</div>
    </section>
    <div class="fact-actions"><button class="secondary" data-action="gallery">返回史实图鉴</button><button class="primary" data-action="map">前往关卡图卷</button></div>
  </main>`;
}
