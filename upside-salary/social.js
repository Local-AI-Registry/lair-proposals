/* Social setup, step by step: get a rep's Instagram (and LinkedIn) ready before they post.
   Bio, name, link in bio, highlights, collabs, comment-to-DM, story links, house rules, a weekly plan,
   plus logos, highlight covers and a LinkedIn banner they can download. Copy buttons use [data-copy] (rep.js). */
(function () {
  var BLUE = '#1F4FE0', INK = '#0B1A2E', CORAL = '#FF5A3C', PAPER = '#F4F1EA';
  var H = "'Hanken Grotesk', Arial, sans-serif", B = "'Bricolage Grotesque', Arial, sans-serif";
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function cp(text, label) { return '<button type="button" class="cpy" data-copy="' + esc(text) + '">' + (label || 'Copy') + '</button>'; }
  function box(text, label) { return '<div class="scbox"><p>' + esc(text).replace(/\n/g, '<br>') + '</p>' + cp(text, label) + '</div>'; }
  var LINKS = { lairIg: 'https://www.instagram.com/localairegistry/', lumisIg: 'https://www.instagram.com/lumiscognition/', lairLi: 'https://www.linkedin.com/company/local-ai-registry', lumisLi: 'https://www.linkedin.com/company/lumis-cognition/' };

  /* ---------- downloadable brand assets (drawn here so they're always crisp) ---------- */
  function laiEmblem(c, x, y, s, white) { c.save(); c.translate(x, y); c.scale(s / 84, s / 84); c.translate(-8, -10); c.fillStyle = white ? '#fff' : BLUE; c.fill(new Path2D('M50 10 L92 86 L64 86 L50 58 L36 86 L8 86 Z')); c.fillStyle = CORAL; c.fill(new Path2D('M50 10 L61 30 L39 30 Z')); c.restore(); }
  function lumisEmblem(c, x, y, s, white) { c.save(); c.translate(x, y); c.scale(s / 76, s / 76); c.translate(-14, -10); c.fillStyle = white ? '#fff' : BLUE; c.fill(new Path2D('M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z')); c.fillStyle = CORAL; c.fill(new Path2D('M14 86 L14 66 L34 86 Z')); c.restore(); }
  function word(c, s, x, y, size, col) { c.font = '700 ' + size + 'px ' + B; c.fillStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); return c.measureText(s).width; }
  var ASSETS = [
    { k: 'lair-logo', name: 'Local AI Registry logo', where: 'Email signature, flyers, LinkedIn Featured, slides', w: 1600, h: 400, draw: function (c, W, Hh) { laiEmblem(c, 40, 80, 240); word(c, 'Local AI Registry', 330, 255, 150, INK); } },
    { k: 'lair-logo-w', name: 'Logo, white (for dark photos)', where: 'On top of dark photos or videos', w: 1600, h: 400, bg: INK, draw: function (c) { laiEmblem(c, 40, 80, 240, true); word(c, 'Local AI Registry', 330, 255, 150, '#fff'); } },
    { k: 'lumis-logo', name: 'Lumis Cognition logo', where: 'When you share Lumis research', w: 1600, h: 400, draw: function (c) { lumisEmblem(c, 50, 80, 230); word(c, 'Lumis Cognition', 330, 255, 150, INK); } },
    { k: 'li-banner', name: 'LinkedIn banner', where: 'LinkedIn: your profile, then the pencil on the top banner', w: 1584, h: 396, bg: PAPER, draw: function (c, W, Hh, me) {
      c.fillStyle = CORAL; c.beginPath(); c.arc(560, 110, 9, 0, 7); c.fill(); c.font = '700 26px ' + B; c.fillStyle = BLUE; c.letterSpacing = '3px'; c.fillText('LOCAL AI REGISTRY', 584, 120); c.letterSpacing = '0px';
      c.font = '400 78px ' + H; c.fillStyle = '#8C94A3'; c.fillText('Named by AI.', 556, 215); c.fillStyle = INK; c.fillText('Guaranteed.', 556, 300);
      laiEmblem(c, 1330, 120, 170); } },
    { k: 'hl', name: 'Highlight covers (5)', where: 'Instagram: the circles under your bio', w: 1080, h: 1920, multi: [['\u2705', 'Guaranteed'], ['\ud83e\udd16', 'AI check'], ['\ud83d\udc4b', 'About me'], ['\ud83d\udcc5', 'Book a call'], ['\ud83d\udcca', 'Research']],
      draw: function (c, W, Hh, me, item) { c.fillStyle = BLUE; c.fillRect(0, 0, W, Hh); c.fillStyle = '#fff'; c.beginPath(); c.arc(W / 2, Hh / 2, 330, 0, 7); c.fill(); c.font = '300px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(item[0], W / 2, Hh / 2 + 10); c.textBaseline = 'alphabetic'; c.font = '700 64px ' + B; c.fillStyle = '#fff'; c.fillText(item[1], W / 2, Hh / 2 + 470); c.textAlign = 'left'; } }
  ];
  function render(a, me, item) { var cv = document.createElement('canvas'); cv.width = a.w; cv.height = a.h; var c = cv.getContext('2d'); if (a.bg) { c.fillStyle = a.bg; c.fillRect(0, 0, a.w, a.h); } a.draw(c, a.w, a.h, me, item); return cv; }
  function download(cv, name) { cv.toBlob(function (b) { var f = new File([b], name + '.png', { type: 'image/png' }); if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; } var u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 8000); }, 'image/png'); }

  /* ---------- the guide ---------- */
  function guide(me) {
    var nm = (me.profile && me.profile.preferred) || me.name || '', first = nm.split(' ')[0], link = me.rep_link || '', title = (window.OBTerms ? OBTerms.clean(me.terms || {}).title : '') || 'Practice Growth Partner';
    var bios = [
      'I get local businesses named by ChatGPT and Google AI. Guaranteed. \u2705\n' + title + ' @localairegistry\n\ud83d\udc47 Free check: does AI recommend you?',
      'Patients ask AI who to see. I make sure it\u2019s you. Guaranteed. \u2705\n@localairegistry \u00b7 @lumiscognition\n\ud83d\udc47 Book a free AI check',
      'Helping local businesses become the answer in AI. Guaranteed.\n' + title + ', @localairegistry\n\ud83d\udc47 See what ChatGPT says about you'
    ];
    var names = [first + ' | AI for local business', first + ' | Named by AI', nm];
    var dm = 'Hey! Thanks for the comment \ud83d\ude4c Here\u2019s where you can grab a free check of what AI says about your business, with our founders: ' + link + '\n\nOr just reply with your business name and I\u2019ll look it up for you.';
    var steps = [
      { i: '\ud83d\udcbc', t: 'Switch to a free professional account', time: '1 min', why: 'You get post insights, a contact button, and auto-replies. It\u2019s free and you can switch back anytime.',
        how: ['Open Instagram and tap your <b>profile picture</b> (bottom right).', 'Tap the <b>three lines</b> (top right), then <b>Account type and tools</b>.', 'Tap <b>Switch to professional account</b>, pick <b>Creator</b>, and choose the category <b>Marketing Agency</b> or <b>Entrepreneur</b>.'] },
      { i: '\ud83d\udd0d', t: 'Put a keyword in your name', time: '30 sec', why: 'The Name field is searchable. When someone searches \u201cAI\u201d or \u201cAI marketing\u201d, you can show up.',
        how: ['Tap <b>Edit profile</b>, then <b>Name</b>.', 'Paste one of these (30 characters max):'], copy: names },
      { i: '\u270d\ufe0f', t: 'Write your bio', time: '1 min', why: 'Your bio is your one-line pitch. Lead with what you do and the word Guaranteed.',
        how: ['Tap <b>Edit profile</b>, then <b>Bio</b>.', 'Paste one of these. Change anything you like (150 characters max).'], copy: bios },
      { i: '\ud83d\udd17', t: 'Add your link to your bio', time: '1 min', why: 'Links in captions don\u2019t work on Instagram. Your bio is the one place a link always works, and yours books a call credited to you.',
        how: ['Tap <b>Edit profile</b>, then <b>Links</b>, then <b>Add external link</b>.', 'Paste your link. For the title, use <b>Free AI check</b>.', 'Tap <b>Done</b>. It shows under your bio for everyone.'], copy: [link] },
      { i: '\ud83d\udcf8', t: 'Pick a good profile photo', time: '2 min', why: 'People buy from people. A real, friendly photo beats a logo every time.',
        how: ['Use a clear photo of your face, smiling, in good daylight.', 'Plain or blurred background. No sunglasses, no group shots.', 'Tap <b>Edit profile</b>, then <b>Edit picture</b>.'] },
      { i: '\u2b55', t: 'Add highlight covers', time: '3 min', why: 'Highlights are the circles under your bio. They make your profile look like a real business.',
        how: ['Download the 5 covers in <b>Logos and images</b> below.', 'Post each one as a story, then tap <b>Highlight</b> at the bottom of the story.', 'Name them: Guaranteed, AI check, About me, Book a call, Research.'] },
      { i: '\ud83e\udd1d', t: 'Follow us, and tag us as a collaborator', time: '1 min', why: 'When you add us as a collaborator, your post shows on our page too. Twice the reach, and it looks official.',
        how: ['Follow <a href="' + LINKS.lairIg + '" target="_blank" rel="noopener">@localairegistry</a> and <a href="' + LINKS.lumisIg + '" target="_blank" rel="noopener">@lumiscognition</a>.', 'When you post, tap <b>Tag people</b>, then <b>Invite collaborator</b>, and pick <b>@localairegistry</b> (or @lumiscognition for research posts).', 'We accept every collab request.'] },
      { i: '\ud83d\udcac', t: 'When someone comments GUARANTEED, DM them', time: 'Every time', why: 'Our captions say \u201cComment GUARANTEED and I\u2019ll DM you.\u201d Comments boost the post, and a DM starts a real conversation.',
        how: ['Reply to the comment with something short, like <b>Sent! Check your DMs \ud83d\ude4c</b>.', 'Then send them this message:', 'Want it automatic? In the Instagram app go to <b>Professional dashboard</b>, then <b>Automations</b> (or Meta Business Suite, Inbox, Automations) and set the keyword to GUARANTEED.'], copy: [dm] },
      { i: '\ud83d\udcf2', t: 'Put a link on your stories', time: '20 sec', why: 'Stories are the one place a post can carry a tappable link.',
        how: ['Post a story, then tap the <b>sticker</b> icon at the top.', 'Tap <b>Link</b>, paste your link, and change the sticker text to <b>Free AI check</b>.', 'Drag it somewhere easy to tap.'], copy: [link] }
    ];
    var rules = [
      ['\ud83d\udeab', 'No links in captions', 'They don\u2019t work. Say \u201ccomment GUARANTEED\u201d or \u201clink in my bio.\u201d'],
      ['#\ufe0f\u20e3', '5 hashtags, max', 'Instagram now caps it at 5. Our captions already have the right ones.'],
      ['\ud83e\ude9d', 'The first line is the hook', 'People only see the first line before \u201cmore.\u201d Ours are written that way.'],
      ['\ud83c\udfac', 'Videos beat photos', 'Reels reach people who don\u2019t follow you yet. Tap Make video on any post.'],
      ['\u23f1\ufe0f', 'Reply within an hour', 'Fast replies to comments and DMs keep your post moving.'],
      ['\ud83d\udcbc', 'On LinkedIn, put your link in the first comment', 'Posts with links in them get shown to fewer people. Post, then comment your link.']
    ];
    var week = [['Mon', '\u2705', 'A Guaranteed post', 'Local AI Registry tab'], ['Wed', '\ud83d\udcca', 'A Lumis fact, or repost Wrapped', 'Lumis tab'], ['Fri', '\ud83c\udfac', 'A video (Make video) or the story poll', 'Any post, as a Reel'], ['Daily', '\ud83d\udcf2', 'One story with your link sticker', 'Takes 20 seconds']];
    return '<div class="sgwrap">' +
      '<div class="sghead"><span class="sgbadge">\u23f1\ufe0f About 10 minutes, once</span><b>Get your Instagram ready before you post</b><p>Do these once, top to bottom. Tap a step to open it. Every box has a copy button.</p><div class="sgprog"><i id="sgbar"></i></div><span class="sgcount" id="sgcount"></span></div>' +
      '<ol class="sgsteps">' + steps.map(function (s, n) {
        return '<li><details data-sg="' + n + '"><summary><span class="sgi">' + s.i + '</span><span class="sgt"><b>' + s.t + '</b><em>' + s.time + '</em></span><span class="sgdone" aria-hidden="true"></span></summary>' +
          '<p class="sgwhy"><b>Why:</b> ' + s.why + '</p><ol class="sghow">' + s.how.map(function (h) { return '<li>' + h + '</li>'; }).join('') + '</ol>' +
          (s.copy ? s.copy.map(function (x) { return box(x); }).join('') : '') +
          '<button type="button" class="cta sgok" data-sgok="' + n + '">Done \u2713</button></details></li>';
      }).join('') + '</ol>' +
      '<h3 class="dh3">\ud83d\udcc5 Your posting week</h3><div class="sgweek">' + week.map(function (w) { return '<div><span>' + w[0] + '</span><i>' + w[1] + '</i><b>' + w[2] + '</b><em>' + w[3] + '</em></div>'; }).join('') + '</div>' +
      '<h3 class="dh3">\ud83d\udcdc House rules</h3><div class="sgrules">' + rules.map(function (r) { return '<div><i>' + r[0] + '</i><span><b>' + r[1] + '</b><em>' + r[2] + '</em></span></div>'; }).join('') + '</div>' +
      '<h3 class="dh3">\ud83c\udfa8 Logos and images</h3><p class="dsub">Free to use. Tap to download. Please don\u2019t stretch or recolor them.</p><div class="sgassets">' + ASSETS.map(function (a) { return '<div class="sga"><canvas data-asset="' + a.k + '"></canvas><b>' + a.name + '</b><em>Use it: ' + a.where + '</em><button type="button" class="dsave" data-dl="' + a.k + '">Download</button></div>'; }).join('') + '</div>' +
      '</div>';
  }
  function progress(root) {
    var d = {}; try { d = JSON.parse(localStorage.getItem('ob_sg') || '{}'); } catch (e) {}
    var all = root.querySelectorAll('[data-sg]'), n = 0;
    all.forEach(function (el) { var on = !!d[el.getAttribute('data-sg')]; el.classList.toggle('on', on); if (on) n++; });
    var bar = root.querySelector('#sgbar'); if (bar) bar.style.width = Math.round(n / all.length * 100) + '%';
    var ct = root.querySelector('#sgcount'); if (ct) ct.textContent = n === all.length ? '\ud83c\udf89 All set. Your profile looks the part.' : n + ' of ' + all.length + ' done';
    if (n === all.length) { try { var c = JSON.parse(localStorage.getItem('ob_checks') || '{}'); c.igsetup = 1; localStorage.setItem('ob_checks', JSON.stringify(c)); } catch (e) {} if (window.OBXP) OBXP(); }
  }
  window.OBSocial = function (root, me) {
    if (!root || root._done) return; root._done = 1;
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () {
      root.innerHTML = guide(me);
      ASSETS.forEach(function (a) { var cv = root.querySelector('[data-asset="' + a.k + '"]'), src = render(a, me, a.multi ? a.multi[0] : null); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0); });
      progress(root);
      root.addEventListener('click', function (e) {
        var ok = e.target.closest('[data-sgok]'); if (ok) { var d = {}; try { d = JSON.parse(localStorage.getItem('ob_sg') || '{}'); } catch (x) {} d[ok.getAttribute('data-sgok')] = 1; localStorage.setItem('ob_sg', JSON.stringify(d)); var det = ok.closest('details'); det.open = false; var nx = root.querySelector('[data-sg="' + (+ok.getAttribute('data-sgok') + 1) + '"]'); if (nx) nx.open = true; progress(root); return; }
        var dl = e.target.closest('[data-dl]'); if (!dl) return; var a = ASSETS.filter(function (x) { return x.k === dl.getAttribute('data-dl'); })[0];
        if (a.multi) a.multi.forEach(function (it, i) { setTimeout(function () { download(render(a, me, it), 'Highlight cover ' + it[1]); }, i * 500); });
        else download(render(a, me), a.name);
      });
    });
  };
})();
