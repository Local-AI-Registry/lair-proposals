/* Training academy: courses with explainer illustrations, interactive quizzes (mostly objection handling),
   scores with retakes, points, titles and a signed certificate. Progress is saved on the device and on the rep's profile. */
(function () {
  var FS = 1.4, BLUE = '#1F4FE0', INK = '#0B1A2E', CORAL = '#FF5A3C', PAPER = '#F4F1EA', MUTE = '#8C94A3', TINT = '#E7EDFC', GREEN = '#2F9E6E';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------------- explainer illustrations (fine line art, brand colors, draw-in on view) ---------------- */
  function svg(inner, h) { return '<svg class="tsv" viewBox="0 0 640 ' + (h || 300) + '" role="img" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>'; }
  function box(x, y, w, h, r, fill, stroke) { return '<rect class="dw" pathLength="1" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 12) + '" fill="' + (fill || '#fff') + '" stroke="' + (stroke || '#D5DCEA') + '" stroke-width="1.6"/>'; }
  function txt(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="Hanken Grotesk, Arial" font-size="' + Math.round((o.size || 14) * FS * 10) / 10 + '" font-weight="' + (o.w || 500) + '" fill="' + (o.col || INK) + '" text-anchor="' + (o.anchor || 'start') + '" stroke="none">' + esc(s) + '</text>'; }
  function line(d, col, w, dash) { return '<path class="dw" pathLength="1" d="' + d + '" stroke="' + (col || '#B9C3D6') + '" stroke-width="' + (w || 1.6) + '"' + (dash ? ' stroke-dasharray="4 5"' : '') + '/>'; }
  function spark(x, y, r) { return '<path d="M' + x + ' ' + (y - r) + 'Q' + (x + r * .12) + ' ' + (y - r * .12) + ' ' + (x + r) + ' ' + y + 'Q' + (x + r * .12) + ' ' + (y + r * .12) + ' ' + x + ' ' + (y + r) + 'Q' + (x - r * .12) + ' ' + (y + r * .12) + ' ' + (x - r) + ' ' + y + 'Q' + (x - r * .12) + ' ' + (y - r * .12) + ' ' + x + ' ' + (y - r) + 'Z" fill="#7C6BF0" stroke="none"/>'; }
  function check(x, y, col) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + (col || GREEN) + '" stroke="none"/><path d="M' + (x - 4.5) + ' ' + y + 'l3 3 6-6.5" stroke="#fff" stroke-width="2"/>'; }
  function cross(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#F2F3F6" stroke="none"/><path d="M' + (x - 4) + ' ' + (y - 4) + 'l8 8M' + (x + 4) + ' ' + (y - 4) + 'l-8 8" stroke="#A3AAB7" stroke-width="2"/>'; }
  function person(x, y, col) { return '<circle cx="' + x + '" cy="' + (y - 22) + '" r="12" stroke="' + (col || INK) + '" stroke-width="1.8"/><path class="dw" pathLength="1" d="M' + (x - 22) + ' ' + (y + 18) + 'c2-18 12-26 22-26s20 8 22 26" stroke="' + (col || INK) + '" stroke-width="1.8"/>'; }
  var SV = {
    ask: function () {
      return svg(person(80, 170) + box(120, 70, 230, 46, 23, BLUE, BLUE) + txt(235, 99, '\u201cBest one near me?\u201d', { anchor: 'middle', col: '#fff', w: 600, size: 13 }) +
        line('M350 93 C370 93 375 150 395 150', BLUE, 1.6, 1) + '<circle cx="420" cy="150" r="26" fill="' + TINT + '" stroke="none"/>' + spark(420, 150, 14) +
        box(450, 70, 175, 170, 16) + txt(466, 96, 'AI says:', { size: 12, col: MUTE, w: 700 }) +
        box(462, 108, 151, 36, 10, TINT, TINT) + txt(472, 132, '1 Your practice', { size: 11.5, w: 700 }) + check(598, 126) +
        line('M470 170 H586', '#D5DCEA', 8) + line('M470 200 H566', '#D5DCEA', 8) + txt(80, 220, 'They ask.', { anchor: 'middle', size: 13, col: MUTE }) + txt(537, 268, 'It names a few.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    links: function () {
      var l = ''; for (var i = 0; i < 6; i++) l += line('M60 ' + (90 + i * 26) + ' H' + (230 - i * 9), i < 2 ? '#B9C3D6' : '#E3E7EE', 7);
      return svg(box(40, 50, 230, 210, 16) + txt(60, 75, '2015: ten blue links', { size: 12, col: MUTE, w: 700 }) + l +
        line('M290 155 H350', BLUE, 2) + '<path d="M343 148l8 7-8 7" stroke="' + BLUE + '" stroke-width="2"/>' +
        box(370, 50, 230, 210, 16) + txt(390, 75, 'Now: one answer', { size: 12, col: MUTE, w: 700 }) + spark(394, 106, 9) + txt(410, 111, 'Here are my top picks:', { size: 12.5 }) +
        box(388, 126, 194, 34, 10, TINT, TINT) + txt(400, 148, '1  Named business', { size: 12.5, w: 700 }) + line('M394 186 H540', '#D5DCEA', 7) + line('M394 210 H520', '#D5DCEA', 7) + txt(485, 246, 'Everyone else: invisible', { anchor: 'middle', size: 12, col: CORAL, w: 700 }));
    },
    rag: function () {
      var src = [['Your website', 70], ['Reviews', 120], ['Directories', 170], ['News and guides', 220]], s = '';
      src.forEach(function (p, i) { s += box(30, p[1] - 20, 150, 34, 10) + txt(105, p[1] + 2, p[0], { anchor: 'middle', size: 12.5 }) + line('M180 ' + (p[1] - 3) + ' C230 ' + (p[1] - 3) + ' 240 150 280 150', i === 0 ? BLUE : '#B9C3D6', 1.6, 1); });
      return svg(s + '<circle cx="320" cy="150" r="40" fill="' + TINT + '" stroke="none"/>' + spark(320, 150, 18) + txt(320, 222, 'Search, read, compare', { anchor: 'middle', size: 11, col: MUTE, w: 600 }) +
        line('M360 150 H420', BLUE, 2) + '<path d="M413 143l8 7-8 7" stroke="' + BLUE + '" stroke-width="2"/>' +
        box(430, 80, 190, 140, 16) + txt(446, 104, 'The answer', { size: 12, col: MUTE, w: 700 }) + box(442, 116, 166, 32, 10, TINT, TINT) + txt(454, 138, '1 Your practice', { size: 12, w: 700 }) +
        txt(446, 176, 'Sources: your site,', { size: 11, col: MUTE }) + txt(446, 198, 'reviews, local guides', { size: 11, col: MUTE }));
    },
    match: function () {
      var rows = [['Google', '9 to 6', 1], ['Yelp', '9 to 5', 0], ['Your site', '10 to 6', 0], ['Apple Maps', '9 to 6', 1]], a = '', b = '';
      rows.forEach(function (r, i) { var y = 92 + i * 44; a += box(40, y - 24, 230, 36, 10) + txt(56, y - 2, r[0], { size: 12.5, w: 600 }) + txt(210, y - 2, r[1], { size: 12.5, anchor: 'end' }) + (r[2] ? check(250, y - 6) : cross(250, y - 6));
        b += box(370, y - 24, 230, 36, 10) + txt(386, y - 2, r[0], { size: 12.5, w: 600 }) + txt(540, y - 2, '9 to 6', { size: 12.5, anchor: 'end' }) + check(580, y - 6); });
      return svg(txt(155, 50, 'Mixed signals', { anchor: 'middle', size: 13, w: 700, col: CORAL }) + txt(485, 50, 'One record, everywhere', { anchor: 'middle', size: 13, w: 700, col: BLUE }) + a + b + txt(320, 280, 'AI only recommends what it\u2019s sure about.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    memory: function () {
      return svg(box(40, 60, 250, 180, 18, PAPER, PAPER) + txt(165, 92, 'What it remembers', { anchor: 'middle', size: 13.5, w: 700 }) + txt(165, 116, 'Learned in training. Months old.', { anchor: 'middle', size: 12, col: MUTE }) +
        '<path d="M120 200 q45 -60 90 0" stroke="#C9C0AE" stroke-width="1.6"/>' + line('M100 170 H230', '#D9D0BE', 6) + line('M100 146 H210', '#D9D0BE', 6) +
        box(350, 60, 250, 180, 18, TINT, TINT) + txt(475, 92, 'What it looks up', { anchor: 'middle', size: 13.5, w: 700, col: BLUE }) + txt(475, 116, 'Live search, right now.', { anchor: 'middle', size: 12, col: MUTE }) +
        '<circle cx="455" cy="170" r="26" stroke="' + BLUE + '" stroke-width="2"/><path d="M474 189l22 22" stroke="' + BLUE + '" stroke-width="2.4"/>' + txt(320, 280, 'Local answers lean on the lookup. That\u2019s what we shape.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    third: function () {
      return svg('<circle cx="320" cy="150" r="46" fill="' + TINT + '" stroke="none"/>' + txt(320, 146, 'Your', { anchor: 'middle', size: 11, w: 700, col: BLUE }) + txt(320, 165, 'practice', { anchor: 'middle', size: 11, w: 700, col: BLUE }) +
        [['Local news', 100, 80], ['Best-of guide', 540, 80], ['Review sites', 100, 225], ['Podcast', 540, 225], ['Directory', 320, 40]].map(function (p) { return line('M' + p[1] + ' ' + p[2] + ' L320 150', '#B9C3D6', 1.4, 1) + box(p[1] - 70, p[2] - 18, 140, 34, 17) + txt(p[1], p[2] + 5, p[0], { anchor: 'middle', size: 11.5 }); }).join('') +
        txt(320, 290, 'When others talk about you, AI trusts you more.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    funnel: function () {
      var st = [['Found', 520, 100], ['Consult booked', 440, 160], ['Treated', 360, 220], ['Rebooked', 290, 280], ['Member', 230, 340]], s = '';
      st.forEach(function (p, i) { var y = 46 + i * 46, w = p[1] - i * 18; s += '<rect class="dw" pathLength="1" x="' + (320 - w / 2) + '" y="' + y + '" width="' + w + '" height="36" rx="10" fill="' + (i === 0 ? TINT : i === 4 ? '#E8F5EE' : '#fff') + '" stroke="#D5DCEA" stroke-width="1.6"/>' + txt(320, y + 23, p[0], { anchor: 'middle', size: 13, w: 600 }); });
      return svg(s + txt(320, 290, 'AI fixes the top. The practice does the rest.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    chairs: function () {
      var s = ''; for (var i = 0; i < 8; i++) { var x = 60 + i * 66, f = [1, 1, 0, 1, 0, 0, 1, 0][i]; s += box(x, 110, 52, 70, 10, f ? TINT : '#fff', f ? BLUE : '#D5DCEA') + txt(x + 26, 100, ['9am', '10', '11', '12pm', '1', '2', '3', '4pm'][i], { anchor: 'middle', size: 10.5, col: MUTE }) + (f ? person(x + 26, 160, BLUE) : txt(x + 26, 150, 'open', { anchor: 'middle', size: 10, col: CORAL, w: 700 })); }
      return svg(txt(320, 60, 'One provider, one day', { anchor: 'middle', size: 14, w: 700 }) + s + txt(320, 230, 'An empty slot can never be sold again.', { anchor: 'middle', size: 13.5, w: 600, col: CORAL }) + txt(320, 256, 'Fill it with a new patient who found you through AI.', { anchor: 'middle', size: 12.5, col: MUTE }));
    },
    people: function () {
      var r = [['Owner', 'Signs checks', 95], ['Doctor', 'Guards brand', 245], ['Manager', 'Runs calendar', 395], ['Front desk', 'Lets you in', 545]], s = '';
      r.forEach(function (p, i) { s += person(p[2], 150, i === 3 ? BLUE : INK) + txt(p[2], 200, p[0], { anchor: 'middle', size: 13, w: 700, col: i === 3 ? BLUE : INK }) + txt(p[2], 224, p[1], { anchor: 'middle', size: 11, col: MUTE }); });
      return svg(s + txt(320, 270, 'Win the front desk and you win the door.', { anchor: 'middle', size: 13, col: MUTE }));
    },
    leaky: function () {
      var holes = [['Invisible in AI', 200, 160], ['Too many vendors', 250, 210], ['Vague reviews', 380, 175], ['Ads end, leads end', 420, 225]], s = '';
      holes.forEach(function (h) { s += '<circle cx="' + h[1] + '" cy="' + h[2] + '" r="6" fill="' + CORAL + '" stroke="none"/>' + line('M' + h[1] + ' ' + h[2] + ' l' + (h[1] < 320 ? -40 : 40) + ' 28', CORAL, 1.4, 1) + txt(h[1] + (h[1] < 320 ? -46 : 58), h[2] + 46, h[0], { anchor: h[1] < 320 ? 'end' : 'start', size: 11, w: 600, col: INK }); });
      return svg('<path class="dw" pathLength="1" d="M180 90 L460 90 L430 250 L210 250 Z" stroke="' + INK + '" stroke-width="1.8" fill="#fff"/>' + line('M196 120 H444', TINT, 10) + txt(320, 70, 'Where new patients leak out', { anchor: 'middle', size: 14, w: 700 }) + s, 320);
    },
    spokes: function () {
      var names = ['Listings', 'PR', 'Video', 'SEO', 'Website', 'Reviews', 'Google profile', 'Photos', 'Articles', 'Best-of guides', 'AI monitoring'], s = '';
      names.forEach(function (n, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 11, x = 320 + Math.cos(a) * 228, y = 172 + Math.sin(a) * 128; s += line('M320 170 L' + x.toFixed(1) + ' ' + y.toFixed(1), '#C9D3EA', 1.3, 1) + box((x - 64).toFixed(1), (y - 16).toFixed(1), 128, 32, 16) + txt(x.toFixed(1), (y + 5).toFixed(1), n, { anchor: 'middle', size: 10, w: 600 }); });
      return svg(s + box(240, 142, 160, 60, 14, BLUE, BLUE) + txt(320, 168, 'Your record', { anchor: 'middle', size: 12, w: 700, col: '#fff' }) + txt(320, 190, 'one source of truth', { anchor: 'middle', size: 9.5, col: '#DCE5FF' }), 344);
    },
    desk: function () {
      return svg('<path class="dw" pathLength="1" d="M330 180 H590 V250 H330 Z" stroke="' + INK + '" stroke-width="1.8" fill="' + PAPER + '"/>' + person(460, 170, INK) + txt(460, 272, 'Front desk', { anchor: 'middle', size: 12.5, w: 700 }) +
        person(140, 200, BLUE) + '<rect class="dw" pathLength="1" x="168" y="150" width="46" height="60" rx="4" fill="#fff" stroke="' + BLUE + '" stroke-width="1.6" transform="rotate(-8 190 180)"/>' + line('M178 166 H206M178 178 H200M178 190 H204', '#C9D3EA', 3) +
        txt(140, 272, 'You, with the proof', { anchor: 'middle', size: 12.5, w: 700, col: BLUE }) + line('M222 178 C270 150 300 150 330 165', BLUE, 1.6, 1) + txt(320, 80, 'Show the proof first. Ask second.', { anchor: 'middle', size: 14, w: 700 }) + txt(320, 104, 'Learn their name. Respect their time.', { anchor: 'middle', size: 12.5, col: MUTE }));
    },
    reviews: function () {
      return svg(box(40, 80, 260, 120, 16) + txt(60, 108, '\u2605\u2605\u2605\u2605\u2605', { col: '#E0A100', size: 14 }) + txt(60, 140, '\u201cGreat place!\u201d', { size: 15, w: 600 }) + txt(60, 176, 'AI has nothing to repeat.', { size: 12, col: CORAL, w: 700 }) +
        box(340, 80, 260, 160, 16, TINT, TINT) + txt(360, 108, '\u2605\u2605\u2605\u2605\u2605', { col: '#E0A100', size: 14 }) + txt(360, 138, '\u201cDr. Lee did my lips.', { size: 12, w: 600 }) + txt(360, 160, 'So natural. Best filler', { size: 12, w: 600 }) + txt(360, 182, 'in Irvine.\u201d', { size: 12, w: 600 }) + txt(360, 220, 'AI can quote this.', { size: 12, col: BLUE, w: 700 }));
    },
    zero: function () {
      return svg(box(150, 40, 340, 230, 16) + box(170, 60, 300, 90, 12, TINT, TINT) + spark(190, 80, 8) + txt(206, 85, 'AI Overview', { size: 12, w: 700, col: BLUE }) + line('M186 108 H440M186 128 H400', '#C3CEEA', 6) +
        line('M186 176 H430', '#D5DCEA', 6) + line('M186 206 H400', '#E3E7EE', 6) + line('M186 236 H380', '#E3E7EE', 6) + txt(320, 292, 'The answer sits on top. Fewer people scroll down to click.', { anchor: 'middle', size: 13, col: MUTE }), 310);
    }
  };

  /* ---------------- courses ---------------- */
  var C = [
    { k: 'ai-basics', level: 'Foundations', title: 'How AI search works', sub: 'Why people ask AI now, and how it picks who to name.', mins: 8, art: 'ask',
      lessons: [
        { t: 'Local search is AI search now.', art: 'ask', body: ['Search Google for a local business and 3 in 4 times an AI answer sits at the top. Plenty of people skip Google and open ChatGPT or Gemini to ask: \u201cWho\u2019s the best near me?\u201d', 'Either way, AI doesn\u2019t give ten options. It names a few, and people go with what it says.'], stat: ['3 in 4', 'Google searches for a local business now show an AI answer at the top.', 'The Local Answer Gap, Local AI Registry research, LAIR-R-2026-001'] },
        { t: 'Ten links became one answer.', art: 'links', body: ['Old Google gave you a page of links to compare. AI gives you a short answer with a few names in it.', 'If a business isn\u2019t one of those names, it\u2019s invisible to that person, no matter how good it is.'], say: 'Search used to be a list. Now it\u2019s an answer. If you\u2019re not in the answer, you don\u2019t exist.' },
        { t: 'Where the answer comes from.', art: 'rag', body: ['For local questions, AI looks things up right then: the business\u2019s website, its reviews, directories like Yelp and Apple Maps, local news and best-of guides.', 'It reads, compares, and names the businesses it feels most sure about.'] },
        { t: 'Why some businesses get named.', art: 'match', body: ['AI recommends what it can confirm. Same name, address, hours and services everywhere. Specific reviews. Other sites talking about you.', 'Mixed signals make AI unsure, and unsure means not named. That\u2019s the problem we fix.'], say: 'AI only recommends what it\u2019s sure about. We make it sure about you.' }
      ],
      quiz: [
        { q: 'A friend says, \u201cPeople still just Google stuff.\u201d What\u2019s the best reply?', a: ['\u201cTrue, Google is all that matters.\u201d', '\u201cThey do, and 3 in 4 local searches on Google now show an AI answer first. Plus about half of adults used AI to find a local business last month.\u201d', '\u201cGoogle is dead.\u201d', '\u201cI don\u2019t really know.\u201d'], c: 1, why: 'Agree, then show the shift with one real number. Never overstate it.' },
        { q: 'When someone asks AI for the best med spa nearby, what do they usually get?', a: ['Ten blue links', 'A map with every med spa', 'A short answer naming a few businesses', 'An ad'], c: 2, why: 'AI answers by naming a few. That\u2019s why being one of them matters so much.' },
        { q: 'Why might AI skip a great practice?', a: ['It doesn\u2019t pay for ads', 'Its info is inconsistent and nobody writes about it, so AI isn\u2019t sure', 'It has too many reviews', 'AI picks at random'], c: 1, why: 'AI names what it can confirm. Inconsistent info and no outside mentions leave it unsure.' },
        { type: 'order', q: 'Put the steps in order: how AI answers \u201cbest dentist near me.\u201d', items: ['Someone asks the question', 'AI searches the web', 'AI reads websites, reviews and directories', 'AI compares what it found', 'AI names a few businesses'], why: 'Ask, search, read, compare, name. We shape what it reads.' },
        { q: 'Which line is the best 10-second explanation of what we do?', a: ['\u201cWe do SEO.\u201d', '\u201cWe run your ads.\u201d', '\u201cWe get local businesses named when people ask AI where to go. Guaranteed.\u201d', '\u201cWe build websites.\u201d'], c: 2, why: 'Short, specific, and it ends on Guaranteed.' }
      ] },
    { k: 'rules', level: 'Foundations', title: 'How AI picks: the 6 rules', sub: 'The six rules every audit opens with. Know them cold before you run one.', mins: 10, art: 'match',
      lessons: [
        { t: 'Rule 1: People ask, they don\u2019t search.', art: 'ask', body: ['Two words in a box became a whole question, asked the way you\u2019d ask a friend.', 'Longer questions carry more detail, like \u201copen Saturday\u201d or \u201cgood for beginners.\u201d AI picks the business whose information matches all of it.'], show: 'The screen crosses out their old Google search and shows the question people ask AI now. Each colored word is numbered, and each number matches a fact card: their rating, business type, address and website. Point to any card that says Missing.', say: 'People don\u2019t type \u201cmed spa\u201d anymore. They ask, \u201cWho\u2019s the best med spa near me that does lip filler on Saturdays?\u201d' },
        { t: 'Rule 2: AI gives one answer.', art: 'links', body: ['Google gave ten choices. AI gives one. There\u2019s no page two.', 'Fourth place on Google still got clicks. In an AI answer, the first name gets the call. If AI doesn\u2019t say your name, the customer never hears it.'], show: 'A funnel: Google\u2019s 10 results at the top, narrowing to the one name AI gave for a real search of theirs. If they\u2019re not in it, a red line says so. Read the name in the answer out loud.', say: 'There\u2019s no page two in an AI answer. You\u2019re the name, or you\u2019re not in it.' },
        { t: 'Rule 3: AI recommends who it can trust.', art: 'rag', body: ['AI doesn\u2019t rank websites. Before it names anyone, it checks what the web says about them: reviews, news, maps, videos and local lists.', 'The website is a start. What customers, reporters and local lists say is what AI believes.'], show: 'Head to head: their numbers on the left, the best business nearby on the right, one row each for reviews, news, directories, videos and links. The darker bar wins. Read the score line: \u201cYou lead on 2 of 5.\u201d', say: 'AI doesn\u2019t take your word for it. It checks what everyone else says about you.' },
        { t: 'Rule 4: Trust comes from looking the same everywhere.', art: 'match', body: ['Same name, same phone, same address on every site. When it all matches, AI trusts it.', 'Old names, old numbers and old addresses split one business into several in AI\u2019s eyes, and none of them looks strong.'], show: 'Their Google name, phone and address sit in the middle, with a line to each directory. Solid green matches. Amber dashes mean wrong details. Red dots mean not listed. Point to the first red or amber one.', say: 'If your old address is still out there, AI sees two businesses, and neither one looks sure.' },
        { t: 'Rule 5: AI can only recommend what it can read.', body: ['If they offer it but the website never says it, AI doesn\u2019t know. It sends that customer to someone who wrote it down.', 'Each service needs its own plain words on a page AI can read. Menus and price lists inside pictures don\u2019t count.'], show: 'The services people search for, going through their homepage. Green ones get through to \u201cAI learns you do.\u201d Red ones stop at the page with an X. Name the red one: that\u2019s a service AI sends to someone else.', say: 'If it\u2019s only in a picture of your menu, AI can\u2019t read it, so it can\u2019t recommend you for it.' },
        { t: 'Rule 6: The first name AI trusts keeps winning.', body: ['AI names you, people come, they leave reviews, so AI names you even more. It snowballs.', 'It works the same way for a rival. Whoever starts rolling first is the hardest to catch. That\u2019s why waiting costs more every month.'], show: 'A wheel: named by AI, more people call, more reviews, named even more. The business AI names most right now sits in the middle, with the list of who AI names most beside it. If it isn\u2019t them, say the rival\u2019s name.', say: 'It snowballs. Whoever AI trusts first gets the reviews that keep them on top. That\u2019s why now matters.' }
      ],
      quiz: [
        { q: 'An owner says, \u201cWe\u2019re on page one of Google, so we\u2019re fine.\u201d Which rule answers that?', a: ['Rule 2: AI gives one answer, so page one isn\u2019t enough anymore', 'Rule 5: AI reads websites', 'Rule 6: it snowballs', 'None, they\u2019re fine'], c: 0, why: 'Ten choices became one. Fourth place on Google got clicks; in an AI answer, only the name gets the call.' },
        { q: 'A practice moved two years ago and the old address is still on Yelp. Why does that hurt?', a: ['Yelp charges for it', 'AI sees two businesses that don\u2019t match, and trusts neither', 'It doesn\u2019t matter to AI', 'Google removes them'], c: 1, why: 'Rule 4: trust comes from looking the same everywhere.' },
        { q: 'Their menu of treatments is a photo on Instagram and a PDF image on the website. What\u2019s the problem?', a: ['Photos load slowly', 'AI can only recommend what it can read, and pictures don\u2019t count', 'Instagram isn\u2019t allowed', 'There\u2019s no problem'], c: 1, why: 'Rule 5: each service needs plain words on a page AI can read.' },
        { q: 'Which line best explains why waiting costs more each month?', a: ['\u201cPrices go up.\u201d', '\u201cThe first name AI trusts keeps winning: they get named, get reviews, and get named more.\u201d', '\u201cAI changes every day.\u201d', '\u201cWe\u2019re almost full.\u201d'], c: 1, why: 'Rule 6: it snowballs, for them or for a rival. Never use fake urgency.' },
        { q: 'What does AI check before it names a business?', a: ['Only the business\u2019s website', 'How much they spend on ads', 'What the web says about them: reviews, news, maps, videos and local lists', 'Nothing, it guesses'], c: 2, why: 'Rule 3: AI recommends who it can trust, and trust comes from what others say.' },
        { type: 'order', q: 'Put the six rules in the order the audit teaches them.', items: ['People ask, they don\u2019t search', 'AI gives one answer', 'AI recommends who it can trust', 'Trust comes from looking the same everywhere', 'AI can only recommend what it can read', 'The first name AI trusts keeps winning'], why: 'How people ask, what AI gives back, how it decides, and why it compounds.' }
      ] },
    { k: 'audit-screens', level: 'Foundations', title: 'Running the AI audit, screen by screen', sub: 'What each screen shows after the rules, where to point, and what to say.', mins: 10, art: 'spokes',
      lessons: [
        { t: 'Score: their number, then the\u00a0race.', art: 'zero', body: ['Step 1 is their AI score next to the top rival nearby. Step 2 is the leaderboard: who AI names most, and who gets more Google visits. \u201cHeating up\u201d marks a rival that is climbing.', 'Step 3, What it\u2019s worth: what being AI\u2019s answer could bring in each month, and where those customers go now. The price slider is a default from industry data. Ask for their real number and move it.'], show: 'The gap between their score and the top rival. Then the rival\u2019s name on the leaderboard.', say: 'You\u2019re at 43. The top practice near you is at 74. Let\u2019s see why.' },
        { t: 'Ask AI: their place in each\u00a0answer.', art: 'ask', body: ['Three numbers on top: AI answers that name them, searches where no AI names them, and searches where a rival is above them on Google\u2019s map.', 'Then one row per real search, with a circle for Google and each AI. The number in the circle is their place in that answer: green for 1 to 3, amber for 4 or lower, a grey dash when they\u2019re left out. A tick means named, but the order couldn\u2019t be read. Step 2, Who shows up when it isn\u2019t you, names the rivals that take their spot.'], show: 'A row full of grey dashes, then the rival AI named instead.', say: 'When someone asks ChatGPT for a plastic surgeon near you, it names a few practices. You\u2019re not one of them.' },
        { t: 'How we searched, if they\u00a0ask.', art: 'rag', body: ['Under the table, \u201cHow we searched\u201d says it plainly. Google from their address, signed out with no history, like an incognito window. Each AI with web search on, every search a fresh chat.', 'The searches are a mix: two name their town, two are \u201cnear me,\u201d and two name the big city nearby when customers travel that far. Some use services from their own website. AI answers change from run to run, so one audit is a snapshot, not a verdict.'], say: 'We searched like a new customer would, from your address, with no history.' },
        { t: 'The Blueprint: one page AI reads\u00a0first.', art: 'spokes', body: ['The 11 checks open with Your Blueprint: their own registry page, like a Yelp page for the business, kept by our team with them. It\u2019s a real one on screen: QUIKTOX in Costa Mesa. Let them scroll it.', 'Left side: the sites AI reads today. We pull in what\u2019s out there, fix it in one place, send the fixes out everywhere, and AI reads the Blueprint first.'], show: 'The live Blueprint in the middle. Hand them the scroll.', say: 'This is the one page every AI reads about you. Today it\u2019s scattered across the web. We put it in one place and keep it right.' },
        { t: 'The 11 checks: blue first, then\u00a0theirs.', art: 'match', body: ['What we do shows the wheel all in blue: the 11 things we fix around the Blueprint. Your results flips each one to red, amber or green for them, with one \u201cyou vs. competitors\u201d measure each.', 'Tap a check for What we found: the chart and the findings behind it.'], show: 'Tap Your results and let the wheel change color. Then open the reddest check.', say: 'Here\u2019s everything we do. Now here\u2019s where you stand on each one.' },
        { t: 'Why us, then the\u00a0plan.', art: 'people', body: ['Why us: one real result with real monthly numbers, the doctors who vouch for us, and \u201cEasy to say yes to.\u201d', 'The plan has 4 steps. The overview puts the price next to what a top spot costs in ads. Will it pay? shows how few new customers a month cover it. Then the side-by-side with SEO agencies, and the first 12 months as six step cards.'], show: 'On Will it pay?, the number of new customers a month that pays for it.', say: 'It pays for itself at a few new patients a month. Everything after that is yours.' },
        { t: 'The proposal: one page to\u00a0send.', art: 'funnel', body: ['The proposal is one page. Where they are today, what we fix first (the top 3, each with its measure against the best nearby and the month it starts), and the plan card with the price, the guarantee and Book a call.', 'For a brand with several locations, each location is a card. Tap one to switch. Use Copy link, or \u201cEmail or text this proposal,\u201d before you leave.'], show: 'The top 3 fixes. Then send the proposal while you\u2019re still with them.', say: 'Here\u2019s your plan on one page. I\u2019ll text it to you now so your partner can see it too.' }
      ],
      quiz: [
        { q: 'On Ask AI, a circle for ChatGPT shows a grey dash. What does it mean?', a: ['ChatGPT wasn\u2019t asked', 'ChatGPT answered but didn\u2019t name them', 'They\u2019re ranked first', 'The search had no volume'], c: 1, why: 'A grey dash means that answer left them out. A number is their place. A tick means named, order unknown.' },
        { q: 'On rule 4\u2019s screen, a red dotted line goes to Apple Maps. What do you say?', a: ['\u201cApple Maps doesn\u2019t matter.\u201d', '\u201cApple Maps doesn\u2019t list you yet, so AI can\u2019t confirm you there.\u201d', '\u201cYour phone number is wrong on Apple Maps.\u201d', '\u201cThat\u2019s a glitch.\u201d'], c: 1, why: 'Red dots mean not listed. Amber dashes mean wrong details. Solid green matches.' },
        { q: 'The owner asks how you ran the searches. Best answer?', a: ['\u201cIt\u2019s proprietary.\u201d', '\u201cFrom your address, signed out with no history, and each AI in a fresh chat with web search on.\u201d', '\u201cWe used my phone.\u201d', '\u201cWe guessed what people search.\u201d'], c: 1, why: 'It\u2019s all written under the table in \u201cHow we searched.\u201d Say it plainly.' },
        { q: 'What is the Blueprint, in one line?', a: ['A website redesign', 'An ad campaign', 'Their registry page: one place our team keeps their details right, which AI reads first', 'A monthly report'], c: 2, why: 'Say it like a Yelp page for the business, kept with them. Then let them scroll the real one.' },
        { q: 'You just finished the proposal screen. What\u2019s the next move?', a: ['Leave and follow up next week', 'Email or text the proposal now, so the decision maker sees it today', 'Print it later', 'Ask them to find it on our website'], c: 1, why: 'Send it while you\u2019re together. Deals moved fastest when the partner saw it the same day.' },
        { type: 'order', q: 'Put the audit chapters in order.', items: ['How AI picks', 'Score', 'Ask AI', '11 checks', 'Why us', 'Plan', 'Proposal'], why: 'Rules first, so the numbers make sense. Then where they stand, what we do, and the plan.' }
      ] },
    { k: 'rag', level: 'Advanced', title: 'How AI really finds answers', sub: 'Memory vs. lookup, retrieval, entities and trust. The nerdy part, made simple.', mins: 12, art: 'rag',
      lessons: [
        { t: 'Two brains: memory and lookup.', art: 'memory', body: ['AI models learn from a huge pile of text during training. That\u2019s their memory, and it\u2019s months old.', 'For fresh, local questions they also do a live lookup. Engineers call this retrieval, or RAG: retrieval-augmented generation. It just means \u201clook it up, then answer.\u201d'], say: 'AI has a memory and a search engine. For local stuff it leans on the search, and that\u2019s the part we shape.' },
        { t: 'The lookup, step by step.', art: 'rag', body: ['1. It turns the question into searches. 2. It pulls pages: websites, reviews, directories, articles. 3. It breaks them into small passages and keeps the ones that best answer the question. 4. It writes an answer from those passages, often with sources.', 'If your info isn\u2019t in the passages it keeps, you can\u2019t be in the answer.'] },
        { t: 'Entities: is this the same business?', art: 'match', body: ['AI thinks in \u201centities\u201d: one real thing with one name, one address, one phone number. When those details don\u2019t match across sites, it isn\u2019t sure they\u2019re the same place.', 'That\u2019s why the first thing we build is one verified record, then we push it everywhere and keep it in sync.'] },
        { t: 'Why other sites matter more than yours.', art: 'third', body: ['Your own website says you\u2019re great. Of course it does. AI gives more weight to independent sources: local news, best-of guides, review sites, podcasts.', 'Being written about by others is one of the strongest reasons AI names a business.'] },
        { t: 'Why answers change from day to day.', art: 'zero', body: ['AI writes a fresh answer each time, so small wording changes happen. It isn\u2019t random, though. Businesses with strong, consistent signals show up again and again.', 'That\u2019s why we track it every month with real screenshots, not guesses.'], stat: ['58%', 'fewer clicks to the top Google result when an AI Overview shows up.', 'Ahrefs, December 2025 data'] }
      ],
      quiz: [
        { type: 'order', q: 'Order the retrieval steps.', items: ['Turn the question into searches', 'Pull pages from the web', 'Keep the passages that best answer it', 'Write the answer, with sources'], why: 'Search, pull, keep the best passages, write. Your info has to survive step three.' },
        { q: 'An owner asks, \u201cDoesn\u2019t ChatGPT just know everything already?\u201d Best answer?', a: ['\u201cYes, it knows everything.\u201d', '\u201cIt has a memory that\u2019s months old. For local questions it looks things up live, and that lookup is what we shape.\u201d', '\u201cNobody knows how it works.\u201d', '\u201cIt only uses Wikipedia.\u201d'], c: 1, why: 'Memory plus live lookup. The lookup is where we win.' },
        { q: 'Why does matching hours on Yelp, Google and Apple Maps matter?', a: ['It doesn\u2019t', 'Customers like consistency', 'AI needs to be sure it\u2019s the same business before it recommends it', 'Google charges for mismatches'], c: 2, why: 'Matching details make one clear entity. Clear entities get named.' },
        { q: 'Which source does AI usually trust most about a practice?', a: ['The practice\u2019s own blog', 'An independent local best-of guide', 'A paid ad', 'The owner\u2019s Instagram bio'], c: 1, why: 'Independent sources carry more weight than what you say about yourself.' },
        { q: 'An owner says, \u201cI asked ChatGPT twice and got different answers. It\u2019s random.\u201d Best reply?', a: ['\u201cYeah, it\u2019s a coin flip.\u201d', '\u201cThe wording changes, but the businesses with strong signals keep showing up. We track it monthly with screenshots.\u201d', '\u201cUse a different AI.\u201d', '\u201cThat means you\u2019re already named.\u201d'], c: 1, why: 'Not random. Strong signals repeat, and we prove it with screenshots.' }
      ] },
    { k: 'practice', level: 'Business', title: 'How practices make money', sub: 'Practice mechanics: visits, tickets, rebooking, chairs and who decides.', mins: 10, art: 'funnel',
      lessons: [
        { t: 'The money machine.', art: 'funnel', body: ['A practice makes money from a simple chain: people find them, book a consult, get treated, come back, and ideally join a membership.', 'Most owners obsess over the bottom of that chain. The top, getting found, is where AI now decides who wins.'], stat: ['$1M+', 'average revenue per med spa location.', 'AmSpa 2026 Medical Spa State of the Industry Report'] },
        { t: 'The chair math.', art: 'chairs', body: ['Every provider has a fixed number of appointment slots a day. An empty slot today can never be sold later. It\u2019s gone.', 'So owners care about one thing: a full calendar with new patients flowing in. That\u2019s the language to speak.'], say: 'How full is your calendar for new patients next month?' },
        { t: 'Patients come back.', art: 'funnel', body: ['Many aesthetic treatments repeat. A happy injectables patient often comes back several times a year, and memberships turn visits into monthly revenue.', 'That\u2019s why one new patient is worth far more than one visit. Ask owners what a patient is worth over a year, and let them say the number.'], stat: ['$216', 'median ticket per visit at med spas.', 'Zenoti 2026 Beauty and Wellness Benchmark Report'] },
        { t: 'Who decides what.', art: 'people', body: ['The owner signs the check. The medical director protects the brand. The office manager runs the calendar and the vendors. The front desk decides who gets in the door.', 'Treat every one of them as important. The front desk can make or break your intro.'] },
        { t: 'Where new patients come from.', art: 'ask', body: ['Word of mouth, Google, Instagram, and now AI. Ask owners: \u201cWhere do your new patients come from today?\u201d Most can\u2019t answer clearly.', 'That pause is your opening: \u201cDo you know if ChatGPT recommends you?\u201d'] }
      ],
      quiz: [
        { q: 'A patient is worth $1,500 a year to a practice. Our plan is $5,000 a month. How many new patients a month pays for it in year one?', a: ['About 1', 'About 4', 'About 20', 'About 40'], c: 1, why: '$5,000 \u00d7 12 = $60,000 a year. $60,000 \u00f7 $1,500 = 40 patients a year, about 4 a month. Let the owner do this math out loud.' },
        { q: 'Who usually controls the calendar and the vendors?', a: ['The medical director', 'The office manager', 'The patients', 'The landlord'], c: 1, why: 'The office manager runs the calendar and the vendors. Make them an ally.' },
        { q: 'Why is an empty appointment slot such a big deal?', a: ['It can be sold later', 'It can never be sold again', 'It saves money', 'It doesn\u2019t matter'], c: 1, why: 'Time can\u2019t be stored. Empty slots are lost revenue forever.' },
        { q: 'Best question to open a conversation with an owner?', a: ['\u201cWant to buy marketing?\u201d', '\u201cWhere do your new patients come from today?\u201d', '\u201cHow much do you make?\u201d', '\u201cWho\u2019s your agency?\u201d'], c: 1, why: 'Ask about their business first. The answer leads straight to AI.' },
        { q: 'An owner says, \u201cWe\u2019re fully booked.\u201d Best reply?', a: ['\u201cThen you don\u2019t need us.\u201d', '\u201cLove that. Busy is the best time to lock in your spot before a competitor becomes the name AI gives out.\u201d', '\u201cAre you sure?\u201d', '\u201cYou could raise prices.\u201d'], c: 1, why: 'Agree, then show the risk: someone else becomes the answer.' }
      ] },
    { k: 'why-ai', level: 'Business', title: 'Why practices struggle, and how AI helps', sub: 'The real reasons growth stalls, and five ways to explain the fix.', mins: 10, art: 'leaky',
      lessons: [
        { t: 'Where new patients leak out.', art: 'leaky', body: ['Most practices aren\u2019t short on skill. They\u2019re short on being found. They\u2019re invisible when people ask AI, they pay a pile of vendors who don\u2019t talk to each other, their reviews are vague, and their ads stop working the day they stop paying.'] },
        { t: 'Invisible in the answer.', art: 'links', body: ['AI names only a handful of businesses for any question. The rest might as well not exist for that customer.', 'Most owners have never checked what AI says about them. Showing them is the whole pitch.'], stat: ['52%', 'of consumers used an AI tool to find a local business in the last 30 days, up from 9% a year earlier.', 'SOCi 2026 Local Discovery Index'] },
        { t: 'Vague reviews, mixed info.', art: 'reviews', body: ['\u201cGreat place!\u201d gives AI nothing to repeat. \u201cDr. Lee did my lips and they look natural\u201d does.', 'Add hours that don\u2019t match across sites, and AI stays unsure. Unsure means not named.'] },
        { t: 'Five ways to explain why AI matters.', art: 'ask', body: ['1. The front door moved: people ask AI first now. 2. It\u2019s word of mouth at scale: AI is the friend everyone asks. 3. It\u2019s the new page one, except there are only a few spots. 4. Ads are rented, being named is owned. 5. Your best reviews finally work for you, around the clock.', 'Pick the one that fits the person. You only need one.'], say: 'Ads are rented. Being the name AI gives out is owned.' }
      ],
      quiz: [
        { q: 'An owner says, \u201cWe\u2019re great at what we do, we just need more patients.\u201d Best framing?', a: ['\u201cYou need better providers.\u201d', '\u201cThe front door moved. People ask AI who to see now. Let\u2019s check if it names you.\u201d', '\u201cLower your prices.\u201d', '\u201cRun more ads.\u201d'], c: 1, why: 'The front door moved. Then show them, live.' },
        { q: 'Which review helps AI most?', a: ['\u201cGreat place!\u201d', '\u201c5 stars\u201d', '\u201cDr. Kim did my Botox, quick and natural, best in Irvine.\u201d', '\u201cNice staff\u201d'], c: 2, why: 'Specific: who, what, where. AI can quote it.' },
        { q: 'An owner says, \u201cWe spend a lot on ads already.\u201d Which line fits best?', a: ['\u201cAds are rented. Being the name AI gives out is owned.\u201d', '\u201cStop all your ads.\u201d', '\u201cAds don\u2019t work.\u201d', '\u201cWe do ads too.\u201d'], c: 0, why: 'Rented vs owned. Don\u2019t attack their ads, reframe them.' },
        { q: 'What\u2019s the single best way to show the problem?', a: ['Send a PDF', 'Ask ChatGPT about their business together, on your phone', 'Talk about algorithms', 'Quote a long study'], c: 1, why: 'The 10-second demo. Seeing is believing.' },
        { q: 'How many framings should you use in one conversation?', a: ['All five', 'The one that fits the person', 'None', 'Three, in order'], c: 1, why: 'One that fits. Then stop talking.' }
      ] },
    { k: 'spokes', level: 'Our system', title: 'How we do it: the 11 spokes', sub: 'One verified record in the middle, eleven ways we make AI sure about you.', mins: 12, art: 'spokes',
      lessons: [
        { t: 'One record, eleven spokes.', art: 'spokes', body: ['In the middle is one verified record of the business: the single source of truth. Around it are eleven spokes, each one a reason AI trusts and names a business.', 'You don\u2019t need to explain all eleven. Know them well enough to answer \u201chow?\u201d with confidence, then hand it to the team.'] },
        { t: 'Be consistent: listings, Google, website.', art: 'match', body: ['Directory listings: one verified record, submitted by hand, kept in sync, duplicates removed.', 'Google profile: every field filled from the record, with weekly posts and review replies.', 'Web management: a fast site with the code that tells AI who you are, plus updates, security and backups.'] },
        { t: 'Be talked about: PR, articles, guides, video.', art: 'third', body: ['PR: press releases and pitches to local outlets, writers and podcasts.', 'Independent articles: a feature written about you on a site AI reads.', 'Best-of guides: getting into independent best-of lists for your area.', 'Video: short explainers about you, published on YouTube.'] },
        { t: 'Be specific: SEO, reviews, photos.', art: 'reviews', body: ['SEO: every topic you cover mapped, schema code, Search Console, fresh articles and location pages, trusted links.', 'Reputation: a review link to share after every visit, and fast flags on rule-breaking reviews.', 'Photo codifying: your name, location and what each photo shows, written into the file itself.'] },
        { t: 'Prove it: AI monitoring.', art: 'ask', body: ['Every month the client gets real screenshots of what ChatGPT, Gemini, Google AI and others say about them, plus what we fixed.', 'Screenshot proof is what sets us apart. Most agencies send charts. We send the answer itself.'], say: 'Every month you see exactly what AI says about you. Real screenshots.' }
      ],
      quiz: [
        { q: 'An owner\u2019s hours are different on Google, Yelp and their website. Which spoke fixes that?', a: ['Video', 'Directory listings', 'PR', 'AI monitoring'], c: 1, why: 'One verified record, pushed everywhere and kept in sync.' },
        { q: 'Their reviews mostly say \u201cGreat place!\u201d Which spoke helps?', a: ['Reputation management', 'Photo codifying', 'SEO', 'Video'], c: 0, why: 'More, better, specific reviews that AI can quote.' },
        { q: 'Their photos are named IMG_2041.jpg. Which spoke?', a: ['Photo codifying', 'Google profile', 'PR', 'Best-of guides'], c: 0, why: 'We write the name, place and service into each photo file.' },
        { q: 'An owner asks, \u201cHow will I know it\u2019s working?\u201d Best answer?', a: ['\u201cTrust us.\u201d', '\u201cEvery month you get real screenshots of what AI says about you, plus what we fixed.\u201d', '\u201cYour traffic will go up.\u201d', '\u201cYou\u2019ll feel it.\u201d'], c: 1, why: 'AI monitoring with screenshot proof. It\u2019s what sets us apart.' },
        { q: 'Nobody writes about the practice anywhere. Which spokes help most?', a: ['Website and photos', 'PR, independent articles and best-of guides', 'Google profile only', 'None, that\u2019s normal'], c: 1, why: 'Other sites talking about you is one of the strongest signals.' }
      ] },
    { k: 'stats', level: 'Memorize', title: 'Stats to memorize', sub: 'Real numbers with real sources: growth, trust and conversion. Use one at a time.', mins: 10, art: 'zero',
      lessons: [
        { t: 'The ones to know cold.', art: 'zero', cards: [
          ['3 in 4', 'Google searches for a local business show an AI answer at the top. 5 times more than other searches.', 'The Local Answer Gap, LAIR research'],
          ['2.5B', 'people see Google\u2019s AI answers every month.', 'Google CEO Sundar Pichai, I/O 2026'],
          ['47%', 'of US adults used AI to find a local business in the past month.', 'Yext, 2026'],
          ['52%', 'of consumers used an AI tool to find a local business in the last 30 days, up from 9% the year before.', 'SOCi Local Discovery Index, 2026'],
          ['58%', 'fewer clicks to the #1 Google result when an AI Overview appears.', 'Ahrefs, Dec 2025 data'],
          ['900M', 'people used ChatGPT every week as of February 2026.', 'OpenAI, via TechCrunch'],
          ['75%', 'of people who used AI to find a business checked Google or Maps before contacting it. Listings still matter.', 'BrightLocal, July 2026'] ],
          body: ['Tap a card to flip it. Say the number, then the source. \u201cAbout half of US adults used AI to find a local business last month. That\u2019s from Yext\u2019s 2026 study.\u201d', 'Never round up, never make one up. A wrong number kills trust faster than no number.'] },
        { t: 'Everyone is searching with AI now.', art: 'ask', cards: [
          ['9% \u2192 52%', 'used AI to find a local business in the last 30 days, 2025 vs 2026. Almost 6x in one year.', 'SOCi Local Discovery Index, 2026'],
          ['6% \u2192 45%', 'use ChatGPT or other AI for local business recommendations, up in one year.', 'BrightLocal Local Consumer Review Survey, 2026'],
          ['83% \u2192 71%', 'use Google for local recommendations. Google is losing share to AI.', 'BrightLocal, 2026'],
          ['1B', 'people use ChatGPT every month.', 'Sensor Tower via Reuters, May 2026'] ],
          body: ['The shift happened in one year. Lead with the jump: \u201cLast year about 1 in 10 people used AI to find a local business. This year it\u2019s about half.\u201d'] },
        { t: 'People trust what AI says.', art: 'reviews', cards: [
          ['20% vs 19%', 'of people completely trust AI tools like ChatGPT, the same as experts and more than friends and family.', 'Boston Consulting Group, via eMarketer'],
          ['76%', 'trust an AI gift recommendation as much as one from a friend.', 'Zeta Global survey of 2,000 Americans'],
          ['75%', 'of people who use AI to find a business still check Google or Maps first. Your listings have to match.', 'BrightLocal, July 2026'] ],
          body: ['Be honest about trust. AI is trusted about as much as experts, and people still double-check. That\u2019s why every listing has to say the same thing, and that\u2019s exactly what we fix.'] },
        { t: 'AI customers are ready to buy.', art: 'funnel', cards: [
          ['3x', 'more likely to become a lead when a visitor comes from AI. Study of 97 websites and 29M visits.', 'Orbit Media, 2026'],
          ['3x', 'higher conversion from AI visitors than from search and social.', 'Microsoft Clarity study'],
          ['31%', 'higher conversion from ChatGPT visitors than regular Google visitors, across 94 online stores.', 'Visibility Labs, via Search Engine Land'],
          ['1 in 15', 'sources an AI answer cites is the business\u2019s own website. The rest is what others say about you.', 'The Local Answer Gap, LAIR research'] ],
          body: ['Why it converts: AI already did the comparing. By the time someone calls, they\u2019ve been told you\u2019re the one.'], say: 'When AI names you, the customer shows up already sold.' },
        { t: 'Industry numbers owners respect.', art: 'funnel', cards: [
          ['$1M+', 'average revenue per med spa location.', 'AmSpa, 2026'],
          ['$17B+', 'annual revenue of the medical aesthetics industry.', 'AmSpa'],
          ['$216', 'median ticket per med spa visit.', 'Zenoti, 2026'],
          ['8% vs 15%', 'of people click a link when Google shows an AI summary, vs. when it doesn\u2019t.', 'Pew Research Center, 2025'] ],
          body: ['Use these to show you understand their business, not to lecture.'] }
      ],
      quiz: [
        { q: 'How often does a Google search for a local business now show an AI answer at the top?', a: ['1 in 10', '1 in 4', '3 in 4', 'Never'], c: 2, why: '3 in 4. That\u2019s our own research, The Local Answer Gap. Local searches get an AI answer 5 times more often than other searches.' },
        { q: 'About what share of US adults used AI to find a local business in the past month (Yext, 2026)?', a: ['5%', '20%', '47%', '90%'], c: 2, why: '47%. About half. Say \u201cabout half\u201d and name the source.' },
        { q: 'How much do AI Overviews cut clicks to the #1 Google result (Ahrefs)?', a: ['About 10%', 'About 25%', 'About 58%', 'About 99%'], c: 2, why: 'About 58%. The answer sits on top, and fewer people scroll.' },
        { q: 'How many people used ChatGPT each week as of February 2026?', a: ['9 million', '90 million', '900 million', '9 billion'], c: 2, why: '900 million weekly users, per OpenAI.' },
        { q: 'In one year, the share of people using AI to find a local business went from about 9% to what (SOCi 2026)?', a: ['12%', '25%', '52%', '90%'], c: 2, why: '52%. Almost 6x in a single year.' },
        { q: 'Visitors who come from AI are about how much more likely to become a lead (Orbit Media)?', a: ['The same', '3x', '100x', 'Less likely'], c: 1, why: '3x. AI already did the comparing, so they show up ready.' },
        { q: 'An owner says, \u201cNobody trusts AI.\u201d Best reply?', a: ['\u201cEveryone trusts it completely.\u201d', '\u201cA BCG study found people trust AI about as much as experts, and more than friends and family. They do double-check, so your info has to match everywhere.\u201d', '\u201cYou\u2019re wrong.\u201d', '\u201cMaybe.\u201d'], c: 1, why: 'Real number, honest framing, then tie it to what we fix.' },
        { q: 'Average revenue per med spa location (AmSpa 2026)?', a: ['$100K', '$1M+', '$10M', '$50K'], c: 1, why: '$1M+. These are real businesses with real budgets.' },
        { q: 'An owner asks where your number came from, and you\u2019re not sure. Best move?', a: ['Make up a source', 'Say \u201cI\u2019ll send you the source,\u201d and ask Zara', 'Change the subject', 'Say \u201ceveryone knows that\u201d'], c: 1, why: 'Honesty wins. Zara has every source.' }
      ] },
    { k: 'front-desk', level: 'Field', title: 'Getting past the front desk', sub: 'How top pharma and device reps get in, and how you will too.', mins: 10, art: 'desk',
      lessons: [
        { t: 'See it from their side.', art: 'desk', body: ['Front desks get sales reps all day: pharma, devices, phones, payroll, marketing. Every rep they let in can mean the team stays late.', 'Your job is to be the easiest, most useful visit of their week.'] },
        { t: 'What top pharma reps do.', art: 'people', body: ['Reps at companies like Allergan and Revance live or die by access. The good ones follow a few rules:', '1. Make the staff your allies. Learn names. Be kind to everyone. 2. Respect time: if the manager says five minutes, take five. 3. Call on everyone in the office, not just the doctor. The office manager knows how the business really runs. 4. Bring value, not asks: something useful every visit. 5. Be consistent: show up, follow up, stay professional.'], stat: ['45%', 'of physicians in reps\u2019 territories are difficult or impossible to see, reps report. Access is earned.', 'Pharmaceutical Executive'] },
        { t: 'Your door opener: the proof.', art: 'reviews', body: ['You don\u2019t walk in empty-handed. You bring a screenshot of what AI says when someone asks for the best practice near them, dated today, with their name missing. It\u2019s one tap in Near me.', 'Show it first. Talk second. It does the selling for you, and you can text it to them after.'], say: 'Quick thing for the owner. This is\u2019s what ChatGPT says when people ask for the best med spa nearby. You\u2019re not on it yet.' },
        { t: 'Lines you\u2019ll hear, and what to say.', art: 'desk', body: ['\u201cWhat\u2019s this regarding?\u201d \u2192 \u201cHow patients find you when they ask AI. I have something to show the owner.\u201d', '\u201cWe don\u2019t see sales reps.\u201d \u2192 \u201cTotally fair. I\u2019m not here to pitch. Can I leave this for the owner? Who\u2019s best to give it to?\u201d', '\u201cCan you just leave it?\u201d \u2192 \u201cOf course.\u201d Write your name and number on it, and ask when the owner is usually in.', 'Come back within 48 hours. Most yeses come on the second visit.'] }
      ],
      quiz: [
        { type: 'order', q: 'Put a visit in the right order.', items: ['Call ahead and learn the front desk person\u2019s name', 'Pull up the AI proof for that business', 'Walk in Tue to Thu, mid-morning or mid-afternoon', 'Show the proof first, talk second', 'Text a follow-up the same day'], why: 'Call, pull up the proof, walk in at a good time, gift first, follow up.' },
        { q: 'The front desk says, \u201cWe don\u2019t see sales reps.\u201d Best reply?', a: ['\u201cI\u2019m not a sales rep.\u201d', '\u201cTotally fair. I\u2019m not here to pitch. Can I leave this for the owner? Who\u2019s best to give it to?\u201d', '\u201cIt\u2019ll only take an hour.\u201d', 'Leave without a word'], c: 1, why: 'Respect the rule, leave the gift, get a name.' },
        { q: 'The office manager says you have five minutes. The owner is enjoying the talk at minute five. What do you do?', a: ['Keep going, it\u2019s going great', 'Wrap up at five, offer a call with our team, and leave', 'Ask for another hour', 'Pitch harder'], c: 1, why: 'Top pharma reps keep their word on time. That\u2019s how you get invited back.' },
        { q: 'Best time to walk in?', a: ['Monday 9am', 'Lunch hour', 'Tuesday to Thursday, about 10 to 11:30am or 2 to 4pm', 'Friday 4:30pm'], c: 2, why: 'Avoid openings, lunch and end of week.' },
        { q: 'Who should you treat as the most important person in the office?', a: ['Only the owner', 'Everyone, starting with the front desk', 'Only the doctor', 'Nobody, just leave a flyer'], c: 1, why: 'Everyone. The front desk decides if the owner ever hears your name.' }
      ] },
    { k: 'first-talk', level: 'Field', title: 'The first conversation', sub: 'Ask, listen, show, hand off. How to run five great minutes with an owner.', mins: 9, art: 'people',
      lessons: [
        { t: 'You\u2019re not pitching. You\u2019re checking.', art: 'ask', body: ['Your job in the first talk isn\u2019t to sell. It\u2019s to find out how they get new customers, show them what AI says about them, and hand them to the team.', 'Owners hate being sold to. They love someone curious about their business.'], say: 'Can I ask you something about how new customers find you?' },
        { t: 'Three questions that open everything.', art: 'funnel', body: ['1. \u201cWhere do most of your new customers come from today?\u201d', '2. \u201cHave you ever asked ChatGPT who the best one near here is?\u201d', '3. \u201cIf one extra new customer a week walked in, what would that be worth to you?\u201d', 'Ask, then stop talking. Let them answer fully. Write down their words, because you\u2019ll use them later.'] },
        { t: 'Show, don\u2019t tell.', art: 'links', body: ['Pull out your phone. Let them read what AI says when someone asks for the best one nearby.', 'Most owners go quiet when they see a competitor named and themselves missing. That moment does more than any pitch.'], say: 'This is what people see when they ask. You\u2019re not on it yet.' },
        { t: 'The handoff.', art: 'desk', body: ['Don\u2019t explain how we fix it. That\u2019s the team\u2019s job, and they\u2019re great at it.', 'Offer one simple next step: a 20-minute call with our team, booked from your link, so the credit is yours. Then log the lead before you leave the parking lot.', 'Passed the demo check? Run the demo and close it yourself. Your 3-month bonus is much bigger when you close it. Your amounts are on your Pay tab.'], say: 'Our team can show you exactly how we get you on that list. Want me to grab you 20 minutes this week?' }
      ],
      quiz: [
        { type: 'order', q: 'Put the first conversation in order.', items: ['Ask how new customers find them', 'Ask if they\u2019ve checked what AI says', 'Show them the proof on your phone', 'Offer 20 minutes with our team', 'Log the lead'], why: 'Ask, ask, show, hand off, log.' },
        { q: 'An owner starts asking how exactly we get them named. Best move?', a: ['Explain all 11 spokes in detail', '\u201cGreat question. That\u2019s exactly what our team walks you through on the call. Want me to book it?\u201d', '\u201cIt\u2019s a secret.\u201d', '\u201cI don\u2019t know.\u201d'], c: 1, why: 'Know the spokes, but don\u2019t teach them. Hand off.' },
        { q: 'What do you do right after an owner answers a question?', a: ['Jump in with the pitch', 'Stay quiet a moment, then ask a follow-up using their words', 'Change topics', 'Read a stat'], c: 1, why: 'Listening is the skill. Their words become your follow-up.' },
        { q: 'Best way to book the call so you get credit?', a: ['Tell them to Google us', 'Book it from your personal link, right there or by text', 'Give them Steve\u2019s cell', 'Email info@'], c: 1, why: 'Your link tracks the booking to you.' },
        { q: 'The owner says, \u201cI\u2019m slammed right now.\u201d Best reply?', a: ['\u201cIt\u2019ll only take an hour.\u201d', '\u201cTotally get it. Can I leave this and text you a link to grab 20 minutes when it\u2019s easier?\u201d', 'Keep talking anyway', '\u201cOkay, never mind.\u201d'], c: 1, why: 'Respect their time, leave the proof, follow up by text.' }
      ] },
    { k: 'follow-up', level: 'Field', title: 'Follow-up that books calls', sub: 'Most yeses come on the second or third touch. Here\u2019s the rhythm.', mins: 7, art: 'chairs',
      lessons: [
        { t: 'The fortune is in the follow-up.', art: 'chairs', body: ['Busy owners rarely say yes on the spot. They say yes when you show up again, kindly and on time.', 'Your rhythm: a text the same day, a second visit within 48 hours if needed, and a final check-in a week later.'] },
        { t: 'Texts that get answers.', art: 'reviews', body: ['Short, personal, one ask. Use their name and something they said.', 'Same day: \u201cGreat meeting you, Dana! Here\u2019s that link to grab 20 minutes with our team.\u201d', 'A week later: \u201cHi Dana, still happy to show you what AI says about you. Want me to save you a spot?\u201d'], say: 'Great meeting you today! Here\u2019s that link to grab 20 minutes with our team.' },
        { t: 'Get help when you need it.', art: 'people', body: ['Stuck on a question? Text Zara. She can answer, or start a group text with Bridgette, Steve or Aneesh for you.', 'Every lead you log shows up for the team right away, so they can jump in at the right moment.'] },
        { t: 'Keep your pipeline honest.', art: 'funnel', body: ['Move each lead along in Leads: Talked, Intro sent, Call booked, Signed. If it\u2019s a no for now, mark it Not now and check back in a few months.', 'An honest pipeline tells you where to spend your time this week.'] }
      ],
      quiz: [
        { q: 'You met an owner today. When should you send your first text?', a: ['Next week', 'The same day', 'Never, wait for them', 'In a month'], c: 1, why: 'Same day, while they still remember you.' },
        { q: 'Which follow-up text is best?', a: ['\u201cJust checking in!!!\u201d', '\u201cHi Dana, great meeting you. Here\u2019s that link to grab 20 minutes with our team.\u201d', 'A long paragraph about AI', 'A PDF with no message'], c: 1, why: 'Personal, short, one clear ask.' },
        { q: 'An owner asks something you can\u2019t answer. Best move?', a: ['Guess', 'Text Zara, or have her start a group text with Steve or Aneesh', 'Ignore it', 'Tell them to Google it'], c: 1, why: 'Zara and the team have your back.' },
        { q: 'An owner says not right now. What do you do in Leads?', a: ['Delete it', 'Mark it Not now and check back in a few months', 'Mark it Signed', 'Nothing'], c: 1, why: 'Not now isn\u2019t never. Keep it honest and come back.' },
        { type: 'order', q: 'Put the follow-up rhythm in order.', items: ['Text your link the same day', 'Visit again within 48 hours if needed', 'Check in once more a week later', 'Move the lead to Call booked when they book'], why: 'Same day, 48 hours, one week, update.' }
      ] },
    { k: 'objections', level: 'Certification', title: 'Objection handling', sub: 'The ten pushbacks you\u2019ll hear every week. Pick the best reply.', mins: 10, art: 'ask',
      lessons: [
        { t: 'The rules for every pushback.', art: 'desk', body: ['Agree first. Then reframe. Then ask a question. Never argue, never explain fine print, never apologize for the price.', 'When it gets technical, \u201cGreat question for our team\u201d is a perfect answer. Your job is the intro.'], say: 'Totally fair. Can I show you something on my phone real quick?' }
      ],
      quiz: [
        { q: '\u201c$5,000 a month? That\u2019s a lot.\u201d', a: ['\u201cI can probably get you a discount.\u201d', '\u201cYeah, it\u2019s $5K. What\u2019s one new patient worth to you?\u201d', '\u201cIt\u2019s actually cheap.\u201d', '\u201cYou get what you pay for.\u201d'], c: 1, why: 'Don\u2019t flinch. Let them do the patient math first. Only if $5,000 is a real shock, offer the friends and family rate, and never anything beyond it.' },
        { q: '\u201cWe already have an agency.\u201d', a: ['\u201cThey\u2019re probably bad.\u201d', '\u201cGreat. Ask them one thing: are we named in ChatGPT? If not, you\u2019re paying for last year\u2019s internet.\u201d', '\u201cFire them.\u201d', '\u201cOkay, never mind.\u201d'], c: 1, why: 'No trash talk. One sharp question.' },
        { q: '\u201cIs this just SEO?\u201d', a: ['\u201cYes, basically.\u201d', '\u201cSEO gets you on a list of links. This gets you named in the answer itself.\u201d', '\u201cSEO is dead.\u201d', '\u201cIt\u2019s complicated.\u201d'], c: 1, why: 'List of links vs. the answer itself.' },
        { q: '\u201cSend me some info.\u201d', a: ['Email a PDF and wait', '\u201cBetter: I\u2019ll put you on a text with our team. They\u2019ll show you what AI says about you, live.\u201d', '\u201cIt\u2019s all on our website.\u201d', '\u201cOkay, bye.\u201d'], c: 1, why: 'Swap the PDF for a live demo with the team.' },
        { q: '\u201cI need to think about it.\u201d', a: ['\u201cThe offer ends today.\u201d', '\u201cTotally. Start with the free audit. It\u2019s a quick call, and you\u2019ll have something real to think about.\u201d', '\u201cWhat\u2019s there to think about?\u201d', '\u201cOkay.\u201d'], c: 1, why: 'No pressure. Lower the next step: the free audit.' },
        { q: '\u201cWe\u2019re busy enough.\u201d', a: ['\u201cNo you\u2019re not.\u201d', '\u201cLove that. Busy is the best time to lock in your spot, before a competitor becomes the name AI gives out.\u201d', '\u201cThen raise your prices.\u201d', '\u201cOkay, bye.\u201d'], c: 1, why: 'Agree, then show the risk.' },
        { q: '\u201cI\u2019ll just do it myself with ChatGPT.\u201d', a: ['\u201cGood luck.\u201d', '\u201cChatGPT can\u2019t make itself recommend you. Getting named takes work across your whole online presence. That\u2019s what the team does.\u201d', '\u201cChatGPT is bad.\u201d', '\u201cSure.\u201d'], c: 1, why: 'The tool can\u2019t name itself. It takes the 11 spokes.' },
        { q: '\u201cSo how does the guarantee work, exactly?\u201d', a: ['Explain every condition you can think of', '\u201cThat\u2019s the best part: it\u2019s guaranteed. Our team walks you through it on the call.\u201d', '\u201cThere are a lot of conditions.\u201d', '\u201cI\u2019m not sure.\u201d'], c: 1, why: 'Never explain fine print. Guaranteed, then hand it to the team.' },
        { q: '\u201cI tried SEO before. It didn\u2019t work.\u201d', a: ['\u201cThat\u2019s why this is guaranteed. And the audit is free, so you see where you stand first.\u201d', '\u201cYou did it wrong.\u201d', '\u201cSEO never works.\u201d', '\u201cThis is different, trust me.\u201d'], c: 0, why: 'Their bad experience is exactly why Guaranteed matters.' },
        { q: '\u201cIs AI really that big?\u201d', a: ['\u201cIt\u2019s the future.\u201d', '\u201cAbout half of US adults used AI to find a local business last month. Want to see what it says about you right now?\u201d', '\u201cEveryone uses it.\u201d', '\u201cProbably.\u201d'], c: 1, why: 'One real number, then the live demo.' }
      ] },
    { k: 'real-calls', level: 'Certification', title: 'Real questions from audit calls', sub: 'What owners actually asked on our audit calls, and the answers that worked.', mins: 12, art: 'desk',
      lessons: [
        { t: 'Where these come from.', art: 'desk', body: ['We went through our recorded audit calls with med spas, dermatology groups, plastic surgeons, a cardiology group and a dispensary. These are the questions owners really asked, and the answers that moved the deal forward.', 'Three habits won every time: own a mistake fast, use the owner\u2019s own numbers, and get the decision maker on the call.'], say: 'Good question. Here\u2019s how it works for practices like yours.' },
        { t: '\u201cWe already pay someone for this.\u201d', art: 'links', body: ['This came up on 7 of 10 calls. It landed when we offered to map who does what and fill the gaps. It went badly when anyone ran down the other vendor.', 'Ask for a list of who does what today. Most practices already cover part of the 11 checks, so we focus on the rest and work alongside their team.'], say: 'Good, we don\u2019t want you paying twice. Send me who does what today, and we\u2019ll mark the overlap and the gaps.' },
        { t: '\u201cWhat exactly do I get each month?\u201d', art: 'spokes', body: ['Owners want specifics. A flat \u201cwe can\u2019t say\u201d lost trust on one call, and two of us gave different answers on the same call. Never make up counts.', 'Say what is always true: a monthly report with before and after screenshots of the AI answers, a list of everything published (articles, press, directory fixes, videos, review replies), and they approve every piece. If they want numbers per item, bring in Steve.'], say: 'Every month you get a report showing everything we published and where you\u2019re named in AI. You approve each piece before it goes out.' },
        { t: '\u201cYour audit has something wrong.\u201d', art: 'reviews', body: ['It happens: a wrong page scored, rivals that aren\u2019t in their specialty, a location missed, an average spend that doesn\u2019t fit. Every time we thanked them and fixed it in writing within a day, the deal kept moving.', 'Never defend a wrong number. The average spend is a default from industry data: ask for their real number and move the slider live.'], say: 'Thanks for catching that. Which one looks off? We\u2019ll fix it and send you an updated page today.' },
        { t: '\u201cThe price is high.\u201d', art: 'funnel', body: ['Don\u2019t flinch. Check the scope first, then tie it back to What it\u2019s worth with their own average spend.', 'You have one discount you can offer yourself: the friends and family rate. It\u2019s $3,500 a month instead of $5,000 for the first 90 days. If they refer 3 paying accounts in those 90 days, they keep $3,500 for life. If not, it goes back to $5,000 after 90 days. Anything beyond that goes to Steve.', 'Only offer it when $5,000 is clearly a shock: they go quiet, wince, or say it\u2019s way past their budget. Not as an opener, and not to someone who hasn\u2019t pushed back.', 'Your pay follows what the client actually pays. On the friends and family rate, your commission for those first 3 months is on $3,500, not $5,000, so about 30% less. Lead with value at $5,000 first.'], say: 'I can offer you our friends and family rate: $3,500 a month for your first 90 days. Refer three practices that sign up in that time and you keep it for life.' },
        { t: '\u201cWe already get patients from AI.\u201d', art: 'ask', body: ['Great news, not a reason to stop. It means AI trusts them a little. Point to the gap in their own audit: named in a few answers, left out of the rest.'], say: 'That\u2019s great, AI already trusts you a little. You came up in 1 of 24 searches. Let\u2019s win the other 23.' },
        { t: '\u201cI need to run this by my partner.\u201d', art: 'people', body: ['Two deals stalled because the person who decides wasn\u2019t on the call. When the boss joined, things moved the same day.', 'Ask to book 30 minutes with them now, and send the audit link and a short summary today.'], say: 'Makes sense. Can we grab 30 minutes with them this week so I can answer their questions directly?' },
        { t: 'Things only Steve answers.', art: 'chairs', body: ['Some questions need Steve every time: any discount beyond the friends and family rate, a smaller scope, client references, exact guarantee terms in writing, how far the one-per-area rule reaches, and monthly counts per item.', 'Never name a client who hasn\u2019t agreed to it, never share a deal that isn\u2019t signed, and never quote a review-removal rate.'], say: 'Great question. I want to get you the exact answer, so I\u2019ll have Steve confirm it today.' }
      ],
      quiz: [
        { q: 'An owner says, \u201cWe already have an SEO agency.\u201d Best reply?', a: ['\u201cThey can\u2019t do AI, you should switch.\u201d', '\u201cGood. Send me who does what today and we\u2019ll mark the overlap and the gaps.\u201d', '\u201cWe replace them anyway.\u201d', '\u201cThen this isn\u2019t for you.\u201d'], c: 1, why: 'Map the work and fill gaps. Never run down their vendor.' },
        { q: '\u201cHow many articles do I get a month?\u201d You don\u2019t have a confirmed number. Best move?', a: ['Guess a number that sounds good', '\u201cWe can\u2019t say.\u201d', 'Say what\u2019s always in the monthly report, and have Steve confirm any per-item counts', 'Change the subject'], c: 2, why: 'Be specific about what\u2019s always true. Never invent counts.' },
        { q: 'The owner says your audit compared them with businesses that aren\u2019t in their specialty. You:', a: ['Explain why the tool is right', 'Thank them, ask what looks off, and send a fixed page within a day', 'Ignore it and keep going', 'Say every audit has small errors'], c: 1, why: 'Owning a mistake fast kept every one of these deals moving.' },
        { q: '\u201cYour average spend number is way too high.\u201d', a: ['\u201cThat\u2019s the industry average.\u201d', '\u201cWhat\u2019s your real average per visit? Let\u2019s put your number in.\u201d', '\u201cIt doesn\u2019t matter much.\u201d', '\u201cWe\u2019ll fix it later.\u201d'], c: 1, why: 'Use their number and move the slider live.' },
        { q: 'When should you offer the friends and family rate?', a: ['At the start of every call', 'Only when $5,000 is clearly a shock, after you\u2019ve shown what it\u2019s worth', 'Whenever the owner seems nice', 'Never'], c: 1, why: 'It\u2019s for real sticker shock, not an opener. And your commission for the first 3 months follows the $3,500 they pay.' },
        { q: 'You offer the friends and family rate. What happens to your pay for the first 3 months?', a: ['Nothing changes', 'It\u2019s based on the $3,500 they actually pay, so about 30% less', 'It doubles', 'You get paid on $5,000 anyway'], c: 1, why: 'Payouts follow the amount actually paid.' },
        { q: '\u201c$5,000 is over our budget.\u201d What can you offer on your own?', a: ['Any discount that closes the deal', 'The friends and family rate: $3,500 a month for 90 days, for life if they refer 3 paying accounts in that time', '$3,500 a month for life, no conditions', 'Nothing, ever'], c: 1, why: 'One standard discount: $3,500 for 90 days, locked for life with 3 paying referrals in the first 90 days, else back to $5,000. Anything else goes to Steve.' },
        { q: 'A client on the friends and family rate refers 1 paying account in their first 90 days. What do they pay in month 4?', a: ['$3,500', '$5,000', '$4,250', 'Nothing'], c: 1, why: 'The lifetime rate needs 3 paying referrals in the first 90 days. Otherwise it goes back to $5,000.' },
        { q: '\u201cCan I talk to a client like me?\u201d', a: ['Give them any client\u2019s number', 'Name a big brand you heard we\u2019re signing', '\u201cYes, I\u2019ll have Steve set that up with a client who\u2019s agreed to take calls.\u201d', '\u201cOur clients are confidential, so no.\u201d'], c: 2, why: 'Only clients who agreed. Never name an unsigned deal.' },
        { q: '\u201cI need to check with my business partner.\u201d', a: ['\u201cThe price goes up tomorrow.\u201d', '\u201cMakes sense. Can we book 30 minutes with them this week?\u201d', '\u201cOkay, let me know.\u201d', '\u201cYou can decide without them.\u201d'], c: 1, why: 'Get the decision maker on the next call.' },
        { q: '\u201cWe already get patients from ChatGPT.\u201d', a: ['\u201cThen you don\u2019t need us.\u201d', '\u201cGreat, AI trusts you a little. You came up in 1 of 24 searches. Let\u2019s win the rest.\u201d', '\u201cI doubt it.\u201d', '\u201cThat\u2019s just luck.\u201d'], c: 1, why: 'Agree, then show the gap from their own audit.' },
        { q: 'Which of these may a rep say on a call?', a: ['\u201cWe remove 90% of bad reviews.\u201d', '\u201cWe\u2019re about to sign a huge client, keep it quiet.\u201d', '\u201cYou approve every piece before it goes out.\u201d', '\u201cWe\u2019ve never lost a client.\u201d'], c: 2, why: 'Only say what\u2019s true and approved. The others are unverified or confidential.' },
        { q: '\u201cIs this HIPAA safe?\u201d', a: ['\u201cWe don\u2019t deal with that.\u201d', '\u201cYes. We sign a BAA and never need patient records.\u201d', '\u201cProbably.\u201d', '\u201cAsk your lawyer.\u201d'], c: 1, why: 'We sign a BAA and work from your profile and website, not patient data.' }
      ] }
  ];
  var FINAL = { k: 'final', level: 'Certification', title: 'Certification exam', sub: '15 questions from every course. Score 90% to become a Master AI Visibility Strategist.', mins: 12 };

  /* ---------------- progress, points, titles ---------------- */
  function load() { try { return JSON.parse(localStorage.getItem('ob_train') || '{}'); } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem('ob_train', JSON.stringify(d)); } catch (e) {} }
  function merge(remote) { var d = load(); Object.keys(remote || {}).forEach(function (k) { var r = remote[k]; if (r && (!d[k] || (r.best || 0) > (d[k].best || 0))) d[k] = { best: r.best, tries: r.tries || 1 }; }); save(d); return d; }
  function passed(d, k) { return (d[k] && d[k].best >= 80); }
  function points() {
    var d = load(), p = 0;
    C.forEach(function (c) { if (passed(d, c.k)) p += 150 + (d[c.k].best === 100 ? 100 : 0); });
    if (d.final && d.final.best >= 90) p += 300;
    return p;
  }
  var TITLES = [[0, 'New Partner'], [1, 'AI Visibility Trainee'], [3, 'Certified AI Visibility Advisor'], [6, 'Senior AI Visibility Advisor'], [99, 'Master AI Visibility Strategist']];
  function title() {
    var d = load(), n = C.filter(function (c) { return passed(d, c.k); }).length, t = TITLES[0][1];
    TITLES.forEach(function (x) { if (n >= x[0]) t = x[1]; });
    if (n === C.length && d.final && d.final.best >= 90) t = 'Master AI Visibility Strategist';
    return { t: t, n: n, of: C.length, cert: n >= 3, gold: n === C.length && d.final && d.final.best >= 90 };
  }

  /* ---------------- catalog ---------------- */
  var ME = null, ROOT = null;
  function catalog() {
    var d = load(), ti = title(), p = points();
    var cards = C.map(function (c, i) {
      var r = d[c.k], st = !r ? '<span class="tst">Not started</span>' : r.best >= 80 ? '<span class="tst ok">Passed, best ' + r.best + '%</span>' : '<span class="tst try">Best ' + r.best + '%, retake to pass</span>';
      return '<button type="button" class="tcard" data-course="' + c.k + '"><span class="tart">' + SV[c.art]() + '</span><span class="tmeta"><em>' + c.level + ' \u00b7 ' + c.mins + ' min</em><b>' + (i + 1) + '. ' + esc(c.title) + '</b><span>' + esc(c.sub) + '</span>' + st + '</span></button>';
    }).join('');
    var unlock = ti.n >= 7, fd = d.final;
    return '<div class="trank"><div class="trk1"><span class="eye">Your title</span><b>' + esc(ti.t) + '</b><em>' + ti.n + ' of ' + ti.of + ' courses passed \u00b7 ' + p.toLocaleString() + ' training XP</em><div class="tbar"><i style="width:' + Math.round(ti.n / ti.of * 100) + '%"></i></div></div>' +
      '<div class="trk2">' + TITLES.slice(1).map(function (x, i) { var on = (i < 3 ? ti.n >= x[0] : ti.gold); return '<span class="tlv' + (on ? ' on' : '') + '"><i>' + (on ? '\u2713' : i + 1) + '</i>' + esc(x[1]) + '<em>' + (i === 0 ? 'Pass 1 course' : i === 1 ? 'Pass 3, earn your certificate' : i === 2 ? 'Pass 6' : 'Pass all ' + C.length + ' and the exam at 90%') + '</em></span>'; }).join('') + '</div>' +
      (ti.cert ? '<button type="button" class="cta" data-cert="1">' + (ti.gold ? 'Download your gold certificate' : 'Download your certificate') + '</button>' : '<p class="tnote">Pass 3 courses to earn your certificate, signed by Steve and Aneesh.</p>') + '</div>' +
      (window.OBPractice ? '<button type="button" class="tprac" data-tprac><span class="eye">Interactive \u00b7 about 15 min</span><b>Practice the AI audit with Zara</b><span>Zara plays a med spa owner and shows you every screen of the real audit. You say what you\u2019d say, she coaches you. Pass it to unlock live audits.</span></button>' : '') +
      '<div class="tgrid">' + cards + '</div>' +
      '<button type="button" class="tfinal' + (unlock ? '' : ' lock') + '" data-course="final"' + (unlock ? '' : ' disabled') + '><b>' + FINAL.title + '</b><span>' + (unlock ? FINAL.sub : 'Unlocks after you pass 7 courses.') + '</span>' + (fd ? '<em>Best ' + fd.best + '%</em>' : '') + '</button>' +
      '<p class="tpts">Points: pass a course (80%+) for 150, ace it (100%) for a 100 bonus, pass the exam (90%+) for 300. Retake anything, anytime. We keep your best score.</p>';
  }
  function draw() { if (!ROOT) return; ROOT.innerHTML = catalog(); obs(ROOT); }

  /* ---------------- course player ---------------- */
  var P = null;
  function open(k) {
    var c = k === 'final' ? finalExam() : C.filter(function (x) { return x.k === k; })[0]; if (!c) return;
    P = { c: c, step: 0, qi: 0, right: 0, answered: false, order: [] };
    var m = document.createElement('div'); m.className = 'tmod'; m.innerHTML = '<div class="tbox" role="dialog" aria-label="' + esc(c.title) + '"><div class="thd"><div><em>' + esc(c.level) + '</em><b>' + esc(c.title) + '</b></div><button type="button" class="tx" data-tclose aria-label="Close">&times;</button></div><div class="tprog"><i></i></div><div class="tbody" id="tbody"></div><div class="tft" id="tft"></div></div>';
    document.body.appendChild(m); document.body.classList.add('kmodal-on'); P.m = m; paint();
    m.addEventListener('click', onClick);
    if (window.OB) OB.track('click', { text: 'Course opened: ' + c.title, sec: 'training' });
  }
  function close() { if (!P) return; P.m.remove(); document.body.classList.remove('kmodal-on'); P = null; draw(); if (window.OBXP) OBXP(); }
  function finalExam() {
    var pool = []; C.forEach(function (c) { c.quiz.forEach(function (q) { if (q.type !== 'order') pool.push(q); }); });
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    return { k: 'final', level: FINAL.level, title: FINAL.title, lessons: [], quiz: pool.slice(0, 15), pass: 90 };
  }
  function total() { return P.c.lessons.length + P.c.quiz.length + 1; }
  function paint() {
    var c = P.c, L = c.lessons.length, body = document.getElementById('tbody'), ft = document.getElementById('tft');
    P.m.querySelector('.tprog i').style.width = Math.round((P.step + 1) / total() * 100) + '%';
    if (P.step < L) {
      var l = c.lessons[P.step];
      if (window.OB) OB.track('lesson', { course: c.title, lesson: l.t, n: P.step + 1, of: L, sec: 'training' });
      body.innerHTML = '<span class="eye">Lesson ' + (P.step + 1) + ' of ' + L + '</span><h3>' + esc(l.t) + '</h3>' + (l.art ? '<div class="tillo">' + SV[l.art]() + '</div>' : '') +
        (l.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        (l.cards ? '<div class="tflips">' + l.cards.map(function (x) { return '<button type="button" class="tflip"><span class="tf1"><b>' + esc(x[0]) + '</b><em>Tap to flip</em></span><span class="tf2"><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '<em>' + esc(x[2]) + '</em></span></button>'; }).join('') + '</div>' : '') +
        (l.stat ? '<div class="tstat"><b>' + esc(l.stat[0]) + '</b><span>' + esc(l.stat[1]) + '<em>Source: ' + esc(l.stat[2]) + '</em></span></div>' : '') +
        (l.show ? '<div class="tshow"><span>Point to this on the screen</span>' + esc(l.show) + '</div>' : '') +
        (l.say ? '<div class="tsay"><span>Say it like this</span>\u201c' + esc(l.say) + '\u201d</div>' : '');
      ft.innerHTML = (P.step > 0 ? '<button type="button" class="dsave" data-tback>Back</button>' : '<span></span>') + '<button type="button" class="cta" data-tnext>' + (P.step === L - 1 ? 'Start the quiz' : 'Next') + '</button>';
    } else if (P.qi < c.quiz.length) {
      var q = c.quiz[P.qi]; P.answered = false;
      body.innerHTML = '<span class="eye">Question ' + (P.qi + 1) + ' of ' + c.quiz.length + '</span><h3>' + esc(q.q) + '</h3>' +
        (q.type === 'order' ? '<p class="thint">Tap them in the right order.</p><div class="tord" id="tord">' + shuffle(q.items.map(function (x, i) { return i; })).map(function (i) { return '<button type="button" class="topt" data-oi="' + i + '"><i></i>' + esc(q.items[i]) + '</button>'; }).join('') + '</div>'
          : '<div class="tans">' + shuffle(q.a.map(function (x, i) { return i; })).map(function (i) { return '<button type="button" class="topt" data-ai="' + i + '">' + esc(q.a[i]) + '</button>'; }).join('') + '</div>') + '<div class="tfb" id="tfb" hidden></div>';
      P.order = []; ft.innerHTML = '<span class="tscore">' + P.right + ' right so far</span><button type="button" class="cta" data-tnextq disabled>Next</button>';
    } else {
      var pct = Math.round(P.right / c.quiz.length * 100), need = c.pass || 80, ok = pct >= need, d = load(), prev = d[c.k] || { best: 0, tries: 0 }, before = title();
      d[c.k] = { best: Math.max(prev.best || 0, pct), tries: (prev.tries || 0) + 1 }; save(d); sync(d);
      var after = title(), up = after.t !== before.t;
      if (window.OB) OB.track('click', { text: 'Quiz ' + c.k + ': ' + pct + '%', sec: 'training' });
      body.innerHTML = '<div class="tres ' + (ok ? 'ok' : '') + '"><span class="eye">' + (ok ? 'You passed' : 'Almost there') + '</span><b class="tpct">' + pct + '%</b><p>' + P.right + ' of ' + c.quiz.length + ' right. ' + (ok ? (pct === 100 ? 'Perfect score. +250 points.' : 'Passed. +150 points. Ace it for a 100-point bonus.') : 'You need ' + need + '% to pass. Every retake counts, and we keep your best.') + '</p>' +
        (up ? '<div class="tup"><span>New title</span><b>' + esc(after.t) + '</b>' + (after.cert ? '<button type="button" class="dsave" data-cert="1">Get your certificate</button>' : '') + '</div>' : '') + '</div>';
      ft.innerHTML = '<button type="button" class="dsave" data-tretake>Retake</button><button type="button" class="cta" data-tclose>Done</button>';
    }
    obs(body);
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function answer(ok, why) { P.answered = true; if (ok) P.right++; var fb = document.getElementById('tfb'); fb.hidden = false; fb.className = 'tfb ' + (ok ? 'ok' : 'no'); fb.innerHTML = '<b>' + (ok ? 'Nice. That\u2019s the one.' : 'Not quite.') + '</b> ' + esc(why || ''); var n = P.m.querySelector('[data-tnextq]'); n.disabled = false; n.textContent = P.qi === P.c.quiz.length - 1 ? 'See my score' : 'Next'; P.m.querySelector('.tscore').textContent = P.right + ' right so far'; }
  function onClick(e) {
    var t = e.target.closest('button'); if (!t) { if (e.target === P.m) close(); return; }
    if (t.hasAttribute('data-tclose')) return close();
    if (t.hasAttribute('data-cert')) return cert();
    if (t.hasAttribute('data-tnext')) { P.step++; return paint(); }
    if (t.hasAttribute('data-tback')) { P.step = Math.max(0, P.step - 1); return paint(); }
    if (t.hasAttribute('data-tnextq')) { P.qi++; P.step = P.c.lessons.length; return paint(); }
    if (t.hasAttribute('data-tretake')) { P.step = 0; P.qi = 0; P.right = 0; if (P.c.k === 'final') P.c = finalExam(); return paint(); }
    if (t.classList.contains('tflip')) { t.classList.toggle('on'); return; }
    if (P.answered) return;
    var q = P.c.quiz[P.qi];
    if (t.hasAttribute('data-ai')) { var i = +t.getAttribute('data-ai'), ok = i === q.c; P.m.querySelectorAll('[data-ai]').forEach(function (b) { b.disabled = true; var j = +b.getAttribute('data-ai'); if (j === q.c) b.classList.add('right'); else if (b === t) b.classList.add('wrong'); }); answer(ok, q.why); }
    if (t.hasAttribute('data-oi') && !t.classList.contains('picked')) {
      P.order.push(+t.getAttribute('data-oi')); t.classList.add('picked'); t.querySelector('i').textContent = P.order.length;
      if (P.order.length === q.items.length) { var good = P.order.every(function (v, k) { return v === k; }); P.m.querySelectorAll('[data-oi]').forEach(function (b) { var oi = +b.getAttribute('data-oi'), pos = P.order.indexOf(oi); b.classList.add(pos === oi ? 'right' : 'wrong'); }); answer(good, good ? q.why : 'Right order: ' + q.items.join(' \u2192 ') + '. ' + q.why); }
    }
  }
  function sync(d) { try { if (window.OB && !OB.preview) fetch(OB.api + 'ob-profile', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ t: OB.t, training: d }) }); } catch (e) {} }
  function obs(el) { el.querySelectorAll('.tsv').forEach(function (s) { if (s._o) return; s._o = 1; if (!('IntersectionObserver' in window)) return s.classList.add('in'); var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { s.classList.add('in'); io.disconnect(); } }); }, { threshold: .3 }); io.observe(s); }); }

  /* ---------------- certificate ---------------- */
  function cert() {
    var ti = title(), name = (ME && ((ME.profile && ME.profile.preferred) || ME.name)) || 'Partner', W = 2000, H = 1414, cv = document.createElement('canvas'); cv.width = W; cv.height = H; var c = cv.getContext('2d');
    var Hk = "'Hanken Grotesk', Arial", Bk = "'Bricolage Grotesque', Arial", Ck = "'Cormorant', Georgia, serif";
    c.fillStyle = PAPER; c.fillRect(0, 0, W, H); c.strokeStyle = ti.gold ? '#C9A227' : BLUE; c.lineWidth = 6; c.strokeRect(60, 60, W - 120, H - 120); c.lineWidth = 2; c.strokeRect(84, 84, W - 168, H - 168);
    c.save(); c.translate(W / 2 - 40, 170); c.scale(1, 1); c.fillStyle = BLUE; c.fill(new Path2D('M40 0 L80 72 L56 72 L40 44 L24 72 L0 72 Z')); c.fillStyle = CORAL; c.fill(new Path2D('M40 0 L50 18 L30 18 Z')); c.restore();
    c.textAlign = 'center'; c.fillStyle = INK; c.font = '700 34px ' + Bk; c.letterSpacing = '8px'; c.fillText('LOCAL AI REGISTRY  \u00b7  LUMIS COGNITION', W / 2, 310); c.letterSpacing = '0px';
    c.font = '500 110px ' + Ck; c.fillText('Certificate of Achievement', W / 2, 460);
    c.fillStyle = '#5a6474'; c.font = '400 40px ' + Hk; c.fillText('This certifies that', W / 2, 560);
    c.fillStyle = INK; c.font = 'italic 500 130px ' + Ck; c.fillText(name, W / 2, 710);
    c.fillStyle = '#5a6474'; c.font = '400 40px ' + Hk; c.fillText('has completed the Local AI Registry training academy and earned the title of', W / 2, 800);
    c.fillStyle = ti.gold ? '#A8831A' : BLUE; c.font = '600 72px ' + Hk; c.fillText(ti.t, W / 2, 900);
    c.fillStyle = '#8C94A3'; c.font = '400 32px ' + Hk; c.fillText(ti.n + ' of ' + ti.of + ' courses passed \u00b7 ' + new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), W / 2, 965);
    /* No signature images: the founders' real signatures must not be public files. Their names are set in script type. */
    Promise.resolve([['Steve Lee'], ['Aneesh Patel']]).then(function (s) {
      [[s[0], 'Steve Lee', 'Co-founder and CEO, Local AI Registry', W / 2 - 430], [s[1], 'Aneesh Patel, PharmD', 'Co-founder and CEO, Lumis Cognition', W / 2 + 430]].forEach(function (x) {
        c.fillStyle = INK; c.font = 'italic 500 84px ' + Ck; c.fillText(x[0][0], x[3], 1190);
        c.strokeStyle = '#C9C0AE'; c.lineWidth = 2; c.beginPath(); c.moveTo(x[3] - 260, 1215); c.lineTo(x[3] + 260, 1215); c.stroke();
        c.fillStyle = INK; c.font = '600 34px ' + Hk; c.fillText(x[1], x[3], 1262); c.fillStyle = '#8C94A3'; c.font = '400 28px ' + Hk; c.fillText(x[2], x[3], 1302);
      });
      cv.toBlob(function (b) {
        var f = new File([b], 'Local AI Registry certificate ' + name.replace(/[^A-Za-z ]/g, '') + '.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {});
        else { var a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
        if (window.OB) OB.track('click', { text: 'Certificate downloaded: ' + ti.t, sec: 'training' });
      }, 'image/png');
    });
  }

  window.OBTrain = { _sv: SV,
    mount: function (root, me) { ME = me; ROOT = root; if (me && me.profile && me.profile.training) merge(me.profile.training); draw();
      if (!root._b) { root._b = 1; root.addEventListener('click', function (e) { var b = e.target.closest('[data-course]'); if (b && !b.disabled) return open(b.getAttribute('data-course')); if (e.target.closest('[data-cert]')) cert(); if (e.target.closest('[data-tprac]') && window.OBPractice) OBPractice(); }); } },
    points: points, title: title, passedAny: function () { var d = load(); return C.some(function (c) { return passed(d, c.k); }); }
  };
})();
