"use strict";
    /* ---------- helpers & icons ---------- */
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const I = {
      check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
      replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>', undo: '<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/>',
      eraser: '<path d="m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21M22 21H7"/>',
      invert: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
      bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
      trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1.2 1.2C7.8 18.5 7 20 7 22M14 14.7V17c0 .6.5 1 1.2 1.2 1 .3 1.8 1.8 1.8 3.8M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
      book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
      pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>', grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
      play: '<path d="M6 4l14 8-14 8z"/>', step: '<path d="M5 4l10 8-10 8zM19 5v14"/>', eye: '<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      sq: '<rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor"/>', sqo: '<rect x="4" y="4" width="16" height="16" rx="2"/>', home: '<path d="m3 11 9-8 9 8v10H3z"/>'
    };
    const ic = (n, s = 22) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
    const NAME = { 0: 'black', 1: 'white' };
    /* ---------- data (edit pictures here) ---------- */
    const C = ['10001', '01110', '01111', '01111', '01110', '10001'];
    const SMILEY = ['11111', '10101', '11111', '01110', '10001', '11111'], HEART = ['10101', '00000', '00000', '10001', '11011', '11111'];
    const PQ = [ /* 6x5, 6x6, 7x7, 8x8, 9x9: grids grow as you go */
      { t: 'i2c', rows: ['00000', '11011', '11011', '11011', '11011', '11011'] },
      { t: 'c2i', rows: ['01111', '01111', '01111', '01111', '01111', '00000'] },
      { t: 'i2c', rows: ['011110', '011110', '000000', '011110', '011110', '011110'] },
      { t: 'c2i', rows: ['110011', '100001', '000000', '110011', '110011', '110011'] },
      { t: 'i2c', rows: ['1001001', '0000000', '0000000', '1000001', '1100011', '1110111', '1111111'] },
      { t: 'c2i', rows: ['1111111', '1101011', '1111111', '1111111', '1011101', '1100011', '1111111'] },
      { t: 'i2c', rows: ['11100111', '11000011', '10000001', '00000000', '10000001', '10000001', '10011001', '10011001'] },
      { t: 'c2i', rows: ['10111101', '10011001', '10000001', '10100101', '10000001', '10011001', '11000011', '11111111'] },
      { t: 'i2c', rows: ['111101111', '111000111', '110000011', '100000001', '000000000', '111101111', '111101111', '111101111', '000000000'] },
      { t: 'c2i', rows: ['111101111', '111101111', '000000000', '001000100', '000000000', '001111100', '000000000', '110000011', '110000011'] }];
    const BIG = ['111101111', '111000111', '110000011', '100000001', '100110001', '100110001', '100000001', '100000001', '000000000'];
    const EX = { 'Letter C': C, 'Smiley': SMILEY, 'Heart': HEART };
    /* mini static grid */
    const mini = (rows, s, extra = '') => `<div class="sg ${extra}" style="grid-template-columns:repeat(${rows[0].length},${s}px)">${rows.map((r, y) => [...r].map((v, x) => `<i class="px ${v === '0' ? 'b' : 'w'}" data-r="${y}" data-c="${x}" style="width:${s}px;height:${s}px;--d:${y * rows[0].length + x}"><b>${v}</b></i>`).join('')).join('')}</div>`;
    /* ---------- numbers toggle ---------- */
    function setNums(on) { document.body.classList.toggle('shownum', on); $$('[data-numtoggle]').forEach(b => b.setAttribute('aria-pressed', on)) }
    document.addEventListener('click', e => { const b = e.target.closest('[data-numtoggle]'); if (b) setNums(b.getAttribute('aria-pressed') !== 'true'); const g = e.target.closest('[data-go]'); if (g) go(g.dataset.go) });
    $('#eye').innerHTML = ic('eye', 20);
    /* ---------- tabs ---------- */
    const TABS = [['learn', 'Learn', 'book'], ['try', 'Try It Place', 'pencil'], ['practice', 'Practice', 'grid']];
    $('#nav').innerHTML = TABS.map(t => `<button class="tab" role="tab" data-go="${t[0]}" aria-selected="false">${ic(t[2], 20)}<span>${t[1]}</span></button>`).join('');
    function go(v) {
      $$('[data-view]').forEach(s => s.hidden = s.id !== v); $$('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.go === v)); window.scrollTo({ top: 0 });
      const s = $('#' + v); s.style.animation = 'none'; s.offsetWidth; s.style.animation = ''; if (v === 'learn') reveal(); if (v === 'home') drawHero()
    }
    /* ---------- hero ---------- */
    const heroEl = $('#home');
    heroEl.innerHTML = `<div class="hero"><h1>Pixel Portraits</h1><div class="sub">by CCL · IIT Gandhinagar</div>
<div class="herog" id="herog" role="img" aria-label="The letter C drawing itself, one pixel at a time"></div>
<p class="tag">Small choices work together to make one whole picture.</p></div>
<div class="cards">${TABS.map((t, i) => `<button class="card" data-go="${t[0]}"><h3>${ic(t[2], 30)}${t[1]}</h3><span>${['Find out how 0 and 1 make a picture.', 'Type a code and watch a picture appear.', 'Answer 10 pixel questions.'][i]}</span><span class="row" style="margin-top:auto;font-weight:700">Start ${ic('arrow', 20)}</span></button>`).join('')}</div>`;
    function drawHero() { const g = $('#herog'); g.innerHTML = C.join('').split('').map((v, i) => `<i class="${v === '0' ? 'k' : 'k2'}" style="--d:${i}"></i>`).join(''); }
    drawHero();
    /* ---------- LEARN ---------- */
    $('#learn').innerHTML = `
<div class="sec" id="L1"><h2>Think Like a Computer</h2>
<p class="lead">Computational thinking means solving a big problem using small, clear steps. To make a screen picture, we look at its tiny parts: <b>pixels.</b></p>
<div class="two" style="margin-top:20px"><div><div class="fill" id="big">${mini(BIG, 36)}</div><div class="codelbl" id="codelbl" aria-live="polite">Hover or tap a number to see it in the picture.</div><div class="cap">a tiny picture made from pixels</div></div>
<div class="co">
<button class="callout" data-h="pixel"><span class="num">1</span><span><b>A PIXEL</b><br>is one tiny part of a picture on a screen.</span></button>
<button class="callout" data-h="grid"><span class="num">2</span><span><b>A GRID</b><br>has rows and columns of small squares.</span></button>
<button class="callout" data-h="code"><span class="num">3</span><span><b>A CODE</b><br>tells each square whether it is black or white.</span></button></div></div>
<p class="hand" style="margin-top:14px">pixels on a screen</p><p><b>*Small choices work together to make one whole picture.*</b></p>
<div class="wave"><h3>Computational Thinking &amp; Pixel Connection</h3><p>Computational thinking helps us break a big picture problem into small parts and follow clear steps. A pattern portrait is made from small marks. A screen picture is made from tiny squares called pixels.</p></div></div>
<div class="sec" id="L2"><h2>What is Binary?</h2><p class="lead"><b>The language of computers.</b> Binary has only two symbols: 0 and 1. In this book, they tell each pixel whether to be black or white.</p>
<div class="bin"><div class="leg"><span><i class="sw" style="background:#000"></i>0 = black pixel</span><span><i class="sw" style="background:#fff"></i>1 = white pixel</span></div>
<button class="flipcard black" id="flip" aria-label="Pixel toggle. Now black, 0. Tap to flip."><span>0<small>black pixel</small></span></button><span class="hand">tap the pixel!</span></div></div>
<div class="sec" id="L3"><h2>How Binary Makes a Picture</h2>
<div class="two"><div><p class="hand">picture recipe</p><div class="recipe" id="rd">${C.map((r, i) => `<div class="rl" data-r="${i}"><em>Row ${i + 1}</em>${[...r].map(v => `<span>${v}</span>`).join('')}</div>`).join('')}</div></div>
<div><div id="rg"></div><p class="hand">pixel letter C</p></div></div>
<div class="row" style="margin:16px 0"><button class="btn pri" id="rPlay">${ic('play')}<span>Play</span></button><button class="btn" id="rStep">${ic('step')}Step</button><button class="btn" id="rReset">${ic('replay')}Reset</button>
<label class="row">Speed <input type="range" id="rSpd" min="150" max="1200" value="600" step="50" style="width:140px;height:44px" aria-label="Speed"></label></div>
<div class="fb" id="rFb" aria-live="polite">Press Play or Step to read the recipe.</div>
<div class="wave"><h3>How Binary Makes a Picture</h3><p>Read each row from left to right. Every 0 or 1 tells one pixel whether to be black or white. When all the instructions are followed, the picture appears.</p></div></div>
<div class="sec" id="L3b"><h2>Image by Number</h2>
<p class="lead">Every image we see on a screen, whether it is a picture, a video, or text, is displayed using pixels. Screens are divided into a grid of small dots called pixels (<b>pic</b>ture <b>el</b>ements).</p>
<p class="lead">In a black-and-white image, each pixel is either black or white. So a computer only needs to store which dots are black and which are white. Zoom in further and further on the letter C and you see a grid of pixels:</p>
<div class="row" id="zoom" style="align-items:flex-end;gap:24px;margin:14px 0"></div>
<p class="lead">We can show this image with only two numbers: <b>1 = white pixel</b> and <b>0 = black pixel</b>. The letter C on a 5 by 6 grid is:<br><b>10001, 01110, 01111, 01111, 01110, 10001</b></p>
<p class="lead">The first line is one white pixel, then three black pixels, then one white pixel. So the first line is 1 0 0 0 1. The second line is one black pixel, then three white pixels, then one black pixel. So it is 0 1 1 1 0. The next four lines are 0 1 1 1 1, 0 1 1 1 1, 0 1 1 1 0 and 1 0 0 0 1.</p>
<h3 class="hand" style="margin-top:18px">Now try the letter a</h3><div id="aGrid" style="margin:10px 0"></div>
<div class="qb" id="mcq1"></div><div class="qb" id="mcq2"></div></div>
<div class="sec" id="L3c"><h2>A Shorter Code: Run-Length Encoding</h2>
<p class="lead">Instead of writing every 0 and 1, we can write how many white and black pixels come one after another in each line. Start with the number of <b>white</b> pixels, then the number of black pixels, then white again, and so on. If the first pixel is black, start the line with a 0.</p>
<p class="lead">Instead of writing <b>10001</b>, we can write <b>1, 3, 1</b>: 1 white pixel, 3 black pixels, and 1 white pixel. This idea is called <b>Run-Length Encoding</b>. It gives the length of each group of the same colour, reading a row from left to right.</p>
<div id="aRle" style="margin:14px 0"></div>
<div class="qb"><p class="ins">Try it: build a row and see its short code</p><input class="rin" id="rleIn" inputmode="none" autocomplete="off" maxlength="12" aria-label="Row of 0s and 1s" placeholder="10001"><div class="row" style="margin:10px 0"><button class="btn" data-rk="0">0 black</button><button class="btn" data-rk="1">1 white</button><button class="btn" data-rk="x" aria-label="Delete last number">Delete</button></div><div class="fb" id="rleOut" aria-live="polite"></div></div>
<div class="qb" id="enc"><p class="ins">Write 11110000 as Run-Length Encoding (numbers only)</p><div class="row"><input class="rin" inputmode="numeric" aria-label="Your answer"><button class="btn pri">Check</button></div><div class="fb" aria-live="polite"></div></div>
<div class="qb" id="dec"><p class="ins">Decode the Run-Length code 221 into 0s and 1s</p><div class="row"><input class="rin" inputmode="numeric" aria-label="Your answer"><button class="btn pri">Check</button></div><div class="fb" aria-live="polite"></div></div>
<p class="lead">This process was used for black-and-white scanned images on fax machines. Fax machines used it to shrink an image so they could send an exact copy of a paper page to another fax machine.</p>
<h3 class="hand" style="margin-top:18px">Decode a picture</h3><p class="lead">Each line below is a Run-Length code. If a line ends early, the rest of its squares are white. Pick a picture, think about what it shows, then reveal it.</p>
<div class="row"><select id="pSel" class="rin" style="max-width:200px" aria-label="Choose picture"><option value="0">Picture 1</option><option value="1">Picture 2</option></select><button class="btn pri" id="pShow">Show picture</button></div>
<div class="two" style="margin-top:14px;align-items:start"><pre class="recipe" id="pCode"></pre><div id="pGrid"></div></div>
<div class="wave cr"><h3>Challenge</h3><p>Draw a picture on paper and write its Run-Length Encoding. Swap codes with a friend. Can they draw your picture from the code alone?</p></div>
<div class="wave"><h3>What we learned</h3><p>Computers represent images using numbers. By turning images into binary patterns and shortening them with Run-Length Encoding, we see how digital systems store and send pictures efficiently.</p></div></div>
<div class="sec" id="L4"><div class="wave cr" style="margin-top:0"><h2>The Big Idea</h2><p>Computational thinking means using small, clear steps. An artist chooses the size or spacing of marks. A computer uses a binary code to decide whether each pixel is black or white.</p></div></div>
<div class="sec" id="L5"><h2>Talk About It</h2><p>Tap a card to flip it. There are no scores here. Just think and talk.</p><div class="qgrid" id="talk"></div></div>
<div class="sec in" id="L6" style="text-align:center"><button class="btn pri" data-go="try" style="min-height:56px;font-size:1.2rem">Ready to play? Go to Try It Place ${ic('arrow')}</button></div>`;
    const bigRows = $('#big');
    /* callout highlights */
    function hlBig(k) {
      const g = $('.sg', bigRows); $$('.px', g).forEach(p => p.classList.remove('hl')); g.classList.remove('gridhl'); const L = $('#codelbl');
      if (k === 'pixel') $('.px[data-r="0"][data-c="4"]', g).classList.add('hl');
      if (k === 'grid') g.classList.add('gridhl');
      if (k === 'code') { $$('.px[data-r="4"]', g).forEach(p => p.classList.add('hl')); L.textContent = 'Row 5 code: ' + BIG[4] }
      else L.textContent = k === 'pixel' ? 'This one square is a pixel.' : k === 'grid' ? 'The grid is all the rows and columns.' : 'Hover or tap a number to see it in the picture.'
    }
    $$('.callout').forEach(b => { const k = b.dataset.h; b.onmouseenter = b.onfocus = () => hlBig(k); b.onmouseleave = b.onblur = () => hlBig(); b.onclick = () => { $$('.callout').forEach(x => x.classList.remove('on')); b.classList.add('on'); hlBig(k) } });
    /* binary toggle */
    { let v = 0; const f = $('#flip'); f.onclick = () => { v ^= 1; f.classList.remove('fl'); f.offsetWidth; f.classList.add('fl'); setTimeout(() => { f.className = 'flipcard fl ' + (v ? 'white' : 'black'); f.innerHTML = `<span>${v}<small>${v ? 'white' : 'black'} pixel</small></span>`; f.setAttribute('aria-label', `Pixel toggle. Now ${NAME[v]}, ${v}. Tap to flip.`) }, 230) } }
    /* recipe reader */
    {
      let pos = 0, tm = null; const g = $('#rg'); g.innerHTML = mini(C.map(r => r.replace(/./g, '1')), 52); const cells = $$('.px', g); cells.forEach(c => c.querySelector('b').textContent = '');
      const flat = C.join(''); const play = $('#rPlay');
      function show() {
        $$('.rl').forEach(r => { r.classList.remove('cur'); $$('span', r).forEach(s => s.classList.remove('dg')) });
        if (pos > 0) {
          const k = pos - 1, r = Math.floor(k / 5), c = k % 5; const row = $$('.rl')[r]; row.classList.add('cur'); $$('span', row)[c].classList.add('dg'); const v = flat[k], cell = cells[k]; cell.className = 'px ' + (v === '0' ? 'b' : 'w'); cell.querySelector('b').textContent = v; cell.style.animation = 'none'; cell.offsetWidth; cell.style.animation = 'pop .35s';
          $('#rFb').textContent = `Row ${r + 1}, number ${c + 1} is ${v}. That pixel is ${NAME[v]}.` + (pos === 30 ? ' All done! The letter C appears.' : '')
        }
      }
      function stop() { clearInterval(tm); tm = null; play.innerHTML = ic('play') + '<span>' + (pos >= 30 ? 'Replay' : 'Play') + '</span>' }
      function reset() { stop(); pos = 0; cells.forEach(c => { c.className = 'px w'; c.querySelector('b').textContent = '' }); show(); $('#rFb').textContent = 'Press Play or Step to read the recipe.'; $$('.rl').forEach(r => r.classList.remove('cur')); play.innerHTML = ic('play') + '<span>Play</span>' }
      function step() { if (pos >= 30) { stop(); return } pos++; show(); if (pos >= 30) stop() }
      play.onclick = () => { if (tm) { stop(); return } if (pos >= 30) reset(); play.innerHTML = ic('replay') + '<span>Pause</span>'; step(); tm = setInterval(step, +$('#rSpd').value) };
      $('#rSpd').oninput = () => { if (tm) { clearInterval(tm); tm = setInterval(step, +$('#rSpd').value) } };
      $('#rStep').onclick = () => { if (tm) stop(); step() }; $('#rReset').onclick = reset; reset()
    }
    /* talk cards */
    {
      const T = [['How can dots, stripes or rings make a black-and-white picture?', 'Each dot, stripe or ring is a small mark. Put dark and light marks in the right places and your eyes see a picture.'],
      ['What is a pixel?', 'A pixel is one tiny square. Many pixels side by side make a picture on a screen.'],
      ['Why must a computer read a binary picture code in the right order?', 'Each number has its own place. If the order changes, the pixels land in the wrong squares and the picture looks wrong.'],
      ['What could change if one square had the wrong number?', 'One pixel would flip from black to white, or white to black. The picture would have a small mistake.']];
      $('#talk').innerHTML = T.map((t, i) => `<button class="fc" aria-pressed="false"><b>${i + 1}. ${t[0]}</b><span class="a" hidden>${ic('bulb', 20)} ${t[1]}</span><span class="q" style="color:var(--teal-d);font-weight:700">Tap to flip</span></button>`).join('');
      $$('.fc').forEach(b => b.onclick = () => { const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', on); $('.a', b).hidden = !on; $('.q', b).hidden = on })
    }
    /* Image by Number */
    {
      const A = ['10001', '11110', '10000', '01110', '01110', '10000'];
      const rle = s => { const o = []; let ch = '1', n = 0; for (const v of s) { if (v === ch) n++; else { o.push(n); ch = v; n = 1 } } o.push(n); return o };
      $('#zoom').innerHTML = [8, 16, 30].map(s => mini(C, s)).join('');
      $('#aGrid').innerHTML = mini(A, 38);
      $('#aRle').innerHTML = `<div class="row" style="gap:14px;align-items:flex-start">${mini(A, 38)}<div class="recipe" style="padding-top:2px">${A.map(r => `<div style="height:38px;line-height:38px">${rle(r).join(', ')}</div>`).join('')}</div></div>`;
      const mcq = (id, q, opts, ans) => {
        const el = $('#' + id); el.innerHTML = `<p class="ins">${q}</p><div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><b>${'abcd'[i]})</b> ${o}</button>`).join('')}</div><div class="fb" aria-live="polite">Pick an answer.</div>`;
        el.onclick = e => { const b = e.target.closest('.opt'); if (!b) return; const ok = +b.dataset.i === ans; b.classList.toggle('ok', ok); b.classList.toggle('no', !ok); $('.fb', el).innerHTML = ok ? ic('check', 20) + ' Yes! That is right.' : ic('x', 20) + ' Not quite. Read each row again: 1 is white and 0 is black.' }
      };
      mcq('mcq1', 'Which code shows the letter a in the picture above (5 by 6 grid, 1 = white, 0 = black)?', ['10111, 10111, 10001, 1010, 10101, 10001', '10001, 01110, 01111, 01111, 01110, 10001', '11110, 11110, 11000, 10110, 10110, 00111', '10001, 11110, 10000, 01110, 01110, 10000'], 3);
      mcq('mcq2', 'The code is 00000, 11011, 11011, 11011, 11011, 11011. Which letter is it?', ['L', 'D', 'E', 'T'], 3);
      const ri = $('#rleIn'), ro = $('#rleOut'), upd = () => { const v = ri.value; ro.textContent = v ? 'Run-Length code: ' + rle(v).join(', ') : 'Tap 0 or 1 to see the short code.' };
      ri.oninput = () => { const f = ri.value.replace(/[^01]/g, '').slice(0, 12); if (f !== ri.value) ri.value = f; upd() };
      $$('[data-rk]').forEach(b => b.onclick = () => { const k = b.dataset.rk; ri.value = k === 'x' ? ri.value.slice(0, -1) : (ri.value + k).slice(0, 12); upd() }); upd();
      const chk = (id, ans) => { const el = $('#' + id), inp = $('input', el), f = $('.fb', el); $('button', el).onclick = () => { f.innerHTML = inp.value.replace(/[^0-9]/g, '') === ans ? ic('check', 20) + ' Correct!' : ic('x', 20) + ' Not quite. Count the white run first, then the black run.' } };
      chk('enc', '44'); chk('dec', '11001');
      const PIC = [['4,11', '4,9,2,1', '4,9,2,1', '4,11', '4,9', '4,9', '5,7', '0,17', '1,15'], ['6,5,2,3', '4,2,5,2,3,1', '3,1,9,1,2,1', '3,1,9,1,1,1', '2,1,11,1', '2,1,10,2', '2,1,9,1,1,1', '2,1,8,1,2,1', '2,1,7,1,3,1', '1,1,1,1,4,2,3,1', '0,1,2,1,2,2,5,1', '0,1,3,2,5,2', '1,3,2,5']];
      const dec = l => { let s = '', w = 1; l.split(',').forEach(n => { s += (w ? '1' : '0').repeat(+n); w ^= 1 }); return s.padEnd(17, '1').slice(0, 17) };
      const showCode = () => { $('#pCode').textContent = PIC[+$('#pSel').value].join('\n'); $('#pGrid').innerHTML = '' };
      $('#pSel').onchange = showCode; showCode();
      $('#pShow').onclick = () => { $('#pGrid').innerHTML = '<div class="fill go fast">' + mini(PIC[+$('#pSel').value].map(dec), 18) + '</div>' }
    }
    /* reveal on scroll */
    let io; function reveal() { io && io.disconnect(); io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (e.target.id === 'L1') $('#big').classList.add('go'); io.unobserve(e.target) } }), { threshold: .15 }); $$('#learn .sec').forEach(s => io.observe(s)) }
    /* ---------- EDITOR ---------- */
    /* Recipe rows are tappable digit boxes. Tap a box, then choose 0 or 1. Grid size can change (R rows, C columns). */
    I.plus = '<path d="M12 5v14M5 12h14"/>'; I.minus = '<path d="M5 12h14"/>';
    function Editor(el, o) {
      const first = o.target || o.init, rng = n => [...Array(n).keys()];
      let R = first.length, C = first[0].length, bR = 0, bC = 0, rows = o.init.slice(), sel = [0, 0], rs = [0, 0], locked = false, bad = new Set(), pick = false, rpick = false, padEl = null;
      const snap = () => JSON.stringify({ rows, C }); let hist = [snap()], hp = 0;
      const mode = o.mode, T = o.target;
      const btn = (a, i, l) => `<button class="btn sm" data-a="${a}">${ic(i, 20)}${l}</button>`;
      function build() {
        bR = R; bC = C;
        el.innerHTML = `<div class="panel"><h3 class="hand">${mode === 'c2i' ? 'code to read' : 'picture recipe'}</h3>
  ${rng(R).map(r => `<div class="rrow${C > 6 ? ' wide' : ''}" data-r="${r}"><span class="rl2">Row ${r + 1}</span><div class="slots" role="group" aria-label="Row ${r + 1} code">${rng(C).map(c => `<button class="slot" data-r="${r}" data-c="${c}"></button>`).join('')}</div></div>`).join('')}
  <div class="codepad" hidden><div class="cph"><span class="cpl2" aria-live="polite"></span><button class="xbtn" data-k="close" aria-label="Close number menu">${ic('x', 22)}</button></div><div class="tb"><button class="btn" data-k="0">0 black</button><button class="btn" data-k="1">1 white</button><button class="btn" data-k="x" aria-label="Delete this number">${ic('undo', 22)}</button></div></div>
  <div class="hint">${mode === 'i2c' ? 'Tap a box in a row, then choose 0 or 1.' : ''}</div>
  <div class="legl"><span><i class="sw" style="background:#000"></i>0 = black</span><span><i class="sw"></i>1 = white</span></div></div>
  <div class="panel pic"><h3 class="hand">${mode === 'i2c' ? 'picture to read' : 'your pixel picture'}</h3>
  <div class="grid" role="grid" style="--n:${C}" aria-label="Pixel grid, ${R} rows and ${C} columns">${rng(R).map(r => rng(C).map(c => `<button class="cell" role="gridcell" data-r="${r}" data-c="${c}" tabindex="-1"><b></b></button>`).join('')).join('')}</div>
  ${o.tools ? `<div class="cellpad" hidden><span class="cpl" aria-live="polite"></span><div class="tb">${btn('black', 'sq', 'Make Black')}${btn('white', 'sqo', 'Make White')}</div></div>` : ''}
  ${o.tools === 'full' ? `<div class="tb">${btn('addrow', 'plus', 'Add row')}${btn('delrow', 'minus', 'Remove row')}${btn('addcol', 'plus', 'Add column')}${btn('delcol', 'minus', 'Remove column')}</div>
  <div class="tb">${btn('clear', 'eraser', 'Clear')}${btn('fill', 'sq', 'Fill black')}${btn('invert', 'invert', 'Invert')}${btn('undo', 'undo', 'Undo')}${btn('redo', 'redo', 'Redo')}${btn('reset', 'replay', 'Reset')}
  <select aria-label="Load example">${'<option value="">Load Example</option>' + Object.keys(EX).map(k => `<option>${k}</option>`).join('')}</select><button class="nt" data-numtoggle aria-pressed="${document.body.classList.contains('shownum')}">${ic('eye', 20)}Show numbers</button></div>` : ''}
  ${o.fb ? '<div class="fb" aria-live="polite">Tap a recipe box or a square.</div>' : ''}</div>`;
        padEl = $('.codepad', el)
      }
      const slot = (r, c) => $('.slot[data-r="' + r + '"][data-c="' + c + '"]', el), cell = (r, c) => $('.cell[data-r="' + r + '"][data-c="' + c + '"]', el);
      const pad = r => (rows[r] + '1'.repeat(C)).slice(0, C);
      const say = t => { const f = $('.fb', el); if (f) f.textContent = t };
      function paint() {
        if (bR !== R || bC !== C) build();
        sel = [Math.min(sel[0], R - 1), Math.min(sel[1], C - 1)]; rs = [Math.min(rs[0], R - 1), Math.min(rs[1], C - 1)];
        const src = mode === 'i2c' ? T : rows, rsrc = mode === 'c2i' ? T : rows, ro = mode === 'c2i' || locked;
        for (let r = 0; r < R; r++) {
          $('.rrow[data-r="' + r + '"]', el).classList.toggle('bad', bad.has('' + r));
          for (let c = 0; c < C; c++) {
            const s = slot(r, c), sv = rsrc[r][c], isSel = rpick && !ro && rs[0] === r && rs[1] === c;
            s.textContent = sv === undefined ? '' : sv; s.className = 'slot' + (sv === undefined ? ' empty' : '') + (isSel ? ' sel' : ''); s.disabled = ro; s.tabIndex = (rs[0] === r && rs[1] === c) ? 0 : -1;
            s.setAttribute('aria-label', `Row ${r + 1}, box ${c + 1}, ${sv === undefined ? 'empty' : sv + ', ' + NAME[sv]}`);
            const k = cell(r, c); let v = src[r][c]; const miss = v === undefined; v = v || '1'; const ch = k.dataset.v !== undefined && k.dataset.v !== v;
            k.className = 'cell ' + (v === '0' ? 'b' : 'w') + (miss ? ' miss' : '') + (sel[0] === r && sel[1] === c ? ' sel' : '') + (bad.has(r + ',' + c) ? ' bad' : '') + (ch ? ' pop' : ''); k.dataset.v = v; k.firstChild.textContent = v;
            k.disabled = mode === 'i2c' || locked; k.tabIndex = (sel[0] === r && sel[1] === c) ? 0 : -1; k.setAttribute('aria-label', `Row ${r + 1}, column ${c + 1}, ${NAME[v]}, ${v}${miss ? ', missing' : ''}`)
          }
        }
        padEl.hidden = !(rpick && !ro);
        if (!padEl.hidden) { const row = $('.rrow[data-r="' + rs[0] + '"]', el); if (row.nextElementSibling !== padEl) row.after(padEl); $('.cpl2', padEl).textContent = `Row ${rs[0] + 1}, box ${rs[1] + 1}: choose a number` }
        const cp = $('.cellpad', el); if (cp) { cp.hidden = !(pick && !locked); $('.cpl', cp).textContent = `Square selected: row ${sel[0] + 1}, column ${sel[1] + 1}. Make it:` }
      }
      function feed(r) {
        const f = $('.fb', el); if (!f || r == null || r >= R) return; const s = mode === 'c2i' ? T[r] : rows[r];
        f.textContent = s.length === C ? `Row ${r + 1} says ${s}: ${[...s].map(v => NAME[v]).join(', ')}.` : `Row ${r + 1} needs ${C} numbers. You have ${s.length}. Missing squares stay white.`
      }
      function commit(r) { paint(); feed(r); const j = snap(); if (j !== hist[hp]) { hist = hist.slice(0, hp + 1); hist.push(j); hp++ } if (o.onChange) o.onChange(rows) }
      function setCell(r, c, v) { if (locked || mode === 'i2c') return; const p = pad(r).split(''); p[c] = v; rows[r] = p.join(''); commit(r) }
      function hl(r, c) { $$('.hl', el).forEach(x => x.classList.remove('hl')); if (c == null) return; const a = cell(r, c), b = slot(r, c); a && a.classList.add('hl'); b && b.classList.add('hl') }
      /* choose a recipe box; boxes cannot be skipped, so we jump to the next empty one */
      function pickSlot(r, c) { c = Math.min(c, rows[r].length, C - 1); rs = [r, c]; rpick = true; paint(); feed(r); hl(r, c) }
      function setDigit(r, c, k) {
        let s = rows[r];
        if (k === 'x') { s = s.slice(0, -1); rows[r] = s; rs = [r, Math.min(s.length, C - 1)] }
        else { c = Math.min(c, s.length); s = c < s.length ? s.slice(0, c) + k + s.slice(c + 1) : s + k; rows[r] = s; rs = [r, Math.min(c + 1, C - 1)] }
        commit(r); hl(rs[0], rs[1])
      }
      function load(x) { rows = x.slice(); R = rows.length; C = x[0].length; commit(0) }
      el.addEventListener('click', e => {
        const sl = e.target.closest('.slot'), kb = e.target.closest('[data-k]'), ce = e.target.closest('.cell'), ab = e.target.closest('[data-a]');
        if (sl) { if (!sl.disabled) pickSlot(+sl.dataset.r, +sl.dataset.c) }
        else if (kb) { if (kb.dataset.k === 'close') { rpick = false; paint() } else if (!locked) setDigit(rs[0], rs[1], kb.dataset.k) }
        else if (ce) { if (ce.disabled) return; const r = +ce.dataset.r, c = +ce.dataset.c; sel = [r, c]; pick = true; const v = rows[r][c] === '0' ? '1' : '0'; setCell(r, c, v); feed(r); paint(); cell(r, c).focus() }
        else if (ab && !locked) {
          const a = ab.dataset.a, [r, c] = sel, f = x => { rows = x; commit(sel[0]) };
          if (a === 'black') setCell(r, c, '0'); else if (a === 'white') setCell(r, c, '1');
          else if (a === 'clear') f(Array(R).fill('1'.repeat(C))); else if (a === 'fill') f(Array(R).fill('0'.repeat(C)));
          else if (a === 'invert') f(rows.map((_, i) => [...pad(i)].map(v => v === '0' ? '1' : '0').join('')));
          else if (a === 'reset') load(o.init);
          else if (a === 'addrow') { if (R < 10) { rows.push('1'.repeat(C)); R++; commit(R - 1) } else say('The grid can have up to 10 rows.') }
          else if (a === 'delrow') { if (R > 2) { rows.pop(); R--; commit(Math.min(sel[0], R - 1)) } else say('The grid needs at least 2 rows.') }
          else if (a === 'addcol') { if (C < 10) { rows = rows.map(s => s.length === C ? s + '1' : s); C++; commit(sel[0]) } else say('The grid can have up to 10 columns.') }
          else if (a === 'delcol') { if (C > 2) { C--; rows = rows.map(s => s.slice(0, C)); commit(sel[0]) } else say('The grid needs at least 2 columns.') }
          else if ((a === 'undo' && hp > 0) || (a === 'redo' && hp < hist.length - 1)) { hp += a === 'undo' ? -1 : 1; const d = JSON.parse(hist[hp]); rows = d.rows; C = d.C; R = rows.length; paint(); feed(sel[0]) }
        }
      });
      /* keyboard: recipe boxes and grid squares */
      const DIR = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      el.addEventListener('keydown', e => {
        const s = e.target.closest('.slot'), g = e.target.closest('.cell'), m = DIR[e.key];
        if (s && !s.disabled) {
          const r = +s.dataset.r, c = +s.dataset.c;
          if (m) { e.preventDefault(); pickSlot(Math.max(0, Math.min(R - 1, r + m[0])), Math.max(0, Math.min(C - 1, c + m[1]))); slot(rs[0], rs[1]).focus() }
          else if (e.key === '0' || e.key === '1') { e.preventDefault(); pickSlot(r, c); setDigit(rs[0], rs[1], e.key); slot(rs[0], rs[1]).focus() }
          else if (e.key === 'Escape') { rpick = false; paint(); s.focus() }
          else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); rs = [r, c]; setDigit(r, c, 'x'); slot(rs[0], rs[1]).focus() }
        }
        else if (g && !g.disabled) {
          const [r, c] = sel;
          if (m) { e.preventDefault(); sel = [Math.max(0, Math.min(R - 1, r + m[0])), Math.max(0, Math.min(C - 1, c + m[1]))]; pick = true; paint(); cell(...sel).focus() }
          else if (e.key.length === 1 && '0bB'.includes(e.key)) { setCell(r, c, '0'); cell(r, c).focus() } else if (e.key.length === 1 && '1wW'.includes(e.key)) { setCell(r, c, '1'); cell(r, c).focus() }
        }
      });
      /* hover and focus link recipe boxes and squares */
      el.addEventListener('mouseover', e => { const t = e.target.closest('.slot,.cell'); if (t) hl(+t.dataset.r, +t.dataset.c) });
      el.addEventListener('mouseleave', () => hl());
      el.addEventListener('focusin', e => { const t = e.target.closest('.slot,.cell'); if (t) hl(+t.dataset.r, +t.dataset.c) });
      el.addEventListener('focusout', () => hl());
      el.addEventListener('change', e => { const s = e.target.closest('select'); if (s && EX[s.value]) { load(EX[s.value]); s.value = '' } });
      paint();
      return { get rows() { return rows }, setRows(x) { rows = x.slice(); paint() }, setLocked(b) { locked = b; paint() }, mark(a) { bad = new Set(a); paint() }, sel: () => sel };
    }
    /* TRY IT */
    $('#try').innerHTML = `<h2 class="disp" style="font-size:clamp(2.2rem,6vw,3.2rem)">Try It Place</h2><p class="lead">Type a 0 or 1 in a row, or tap a square. Both sides change together.</p><div class="ed" id="tryEd" style="margin-top:16px"></div>`;
    Editor($('#tryEd'), { id: 't', mode: 'both', init: C.slice(), tools: 'full', fb: true });
    /* ---------- PRACTICE ---------- */
    const fresh = q => ({ rows: Array(q.rows.length).fill(q.t === 'c2i' ? '1'.repeat(q.rows[0].length) : ''), res: null, touched: false });
    const P = { i: 0, ed: null, done: false, st: PQ.map(fresh) };
    const fx = $('#fx');
    function burst() {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const cols = ['#1F3F52', '#3A9BB8', '#F2C94C', '#FFFFFF', '#000'];
      for (let k = 0; k < 44; k++) { const p = document.createElement('i'); p.style.cssText = `left:50%;top:45%;background:${cols[k % 5]};--x:${(Math.random() - .5) * window.innerWidth * .9}px;--y:${(Math.random() - .7) * window.innerHeight * .8}px;--r:${Math.random() * 540}deg`; fx.appendChild(p) } setTimeout(() => fx.innerHTML = '', 1500)
    }
    function renderQ() {
      const q = PQ[P.i], s = P.st[P.i], box = $('#practice');
      const nc = P.st.filter(x => x.res).length;
      box.innerHTML = `<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${nc}"><div id="bar" style="width:${nc * 10}%"></div></div>
 <div class="stp">${PQ.map((_, i) => `<button class="chip ${i === P.i ? 'cur' : ''} ${P.st[i].res === 'correct' ? 'ok' : P.st[i].res === 'shown' ? 'no' : ''}" data-q="${i}" aria-label="Question ${i + 1}">Q${i + 1}</button>`).join('')}</div>
 <div class="slide"><p class="hand">Question ${P.i + 1} of 10</p><p class="ins">${q.t === 'i2c' ? 'Write the code for this picture' : 'Colour the boxes using this code (0 = black, 1 = white)'}<br><small style="font-weight:600;color:var(--teal-d)">Grid size: ${q.rows.length} rows, ${q.rows[0].length} columns</small></p>
 <div class="ed" id="qed"></div><div id="banner" aria-live="polite"></div>
 <div class="row acts" id="acts"></div></div>`;
      $$('.chip[data-q]', box).forEach(b => b.onclick = () => { P.st[P.i].rows = P.ed.rows.slice(); P.i = +b.dataset.q; renderQ() });
      P.ed = Editor($('#qed'), { id: 'q' + P.i, mode: q.t, target: q.rows, init: s.rows, tools: q.t === 'c2i' ? 'cell' : null, fb: true, onChange: r => { s.rows = r.slice(); s.touched = true; clearBad(); acts() } });
      if (s.res === 'correct') { P.ed.setLocked(true); banner('ok') } else if (s.res === 'shown') { P.ed.setRows(q.rows); P.ed.setLocked(true); banner('inf') }
      acts();
    }
    function clearBad() { if (P.ed) { P.ed.mark([]); } $('#banner') && ($('#banner').innerHTML = '') }
    function banner(k, msg) {
      const m = { ok: ['check', 'Great job! Your picture matches. Small choices made one whole picture.'], no: ['x', msg || 'Not quite. Check the row order and each 0 or 1.'], inf: ['bulb', 'This is the answer. This question does not count for your score.'] }[k];
      $('#banner').innerHTML = `<div class="banner ${k}">${ic(m[0], 30)}<span>${m[1]}</span></div>`; if (k === 'ok') burst()
    }
    function acts() {
      const s = P.st[P.i], a = $('#acts'), last = P.i === 9; if (!a) return; const nxt = `<button class="btn pri" id="nx">${last ? 'See results' : 'Next'} ${ic('arrow', 20)}</button>`;
      const b = $('#banner').firstChild, failing = b && b.classList.contains('no');
      if (s.res) a.innerHTML = nxt;
      else if (failing) a.innerHTML = `<button class="btn pri" id="try">${ic('replay', 20)}Try again</button><button class="btn" id="show">${ic('eye', 20)}Show answer</button>`;
      else a.innerHTML = `<button class="btn pri" id="sub" ${s.touched ? '' : 'disabled'}>${ic('check', 20)}Submit</button><button class="btn" id="nx">${last ? 'See results' : 'Skip'} ${ic('arrow', 20)}</button>`;
      const g = id => $('#' + id, a);
      if (g('nx')) g('nx').onclick = () => { s.rows = P.ed.rows.slice(); last ? results() : (P.i++, renderQ()) };
      if (g('sub')) g('sub').onclick = submit;
      if (g('try')) g('try').onclick = () => { P.ed.mark([]); $('#banner').innerHTML = ''; acts() };
      if (g('show')) g('show').onclick = () => { s.res = 'shown'; P.ed.mark([]); P.ed.setRows(PQ[P.i].rows); P.ed.setLocked(true); banner('inf'); acts(); $('.chip.cur').classList.add('no'); $('#bar').style.width = P.st.filter(x => x.res).length * 10 + '%' }
    }
    function submit() {
      const q = PQ[P.i], s = P.st[P.i], r = P.ed.rows;
      if (r.every((x, i) => x === q.rows[i])) { s.res = 'correct'; P.ed.setLocked(true); banner('ok'); acts(); $('.chip.cur').classList.add('ok'); $('#bar').style.width = P.st.filter(x => x.res).length * 10 + '%' }
      else { const b = []; r.forEach((x, i) => { if (x !== q.rows[i]) { if (q.t === 'i2c') b.push('' + i); else for (let c = 0; c < q.rows[0].length; c++)if (x[c] !== q.rows[i][c]) b.push(i + ',' + c) } }); P.ed.mark(b); banner('no', q.t === 'i2c' ? 'Not quite. Check the row order and each 0 or 1. The rows with a red mark need another look.' : 'Not quite. Check the row order and each 0 or 1. The squares with a red edge need another look.'); acts() }
    }
    function results() {
      const n = P.st.filter(x => x.res === 'correct').length;
      const msg = n === 10 ? 'Perfect! You are a pixel master.' : n >= 8 ? 'Great work! You read and wrote binary very well.' : n >= 5 ? 'Good job! Keep practising and you will get even better.' : 'Nice try! Go back to Learn and try again. Every pixel counts.';
      $('#practice').innerHTML = `<div class="res"><div class="trophy">${ic('trophy', 84)}</div><p class="hand" style="margin-top:18px">your score</p><div class="big">${n} / 10</div><p class="ins">${msg}</p>
 <div class="chips10">${P.st.map((s, i) => `<span class="chip ${s.res === 'correct' ? 'ok' : 'no'}" role="img" aria-label="Question ${i + 1}: ${s.res === 'correct' ? 'correct' : s.res === 'shown' ? 'answer shown' : 'not earned'}">Q${i + 1} ${ic(s.res === 'correct' ? 'check' : 'x', 18)}</span>`).join('')}</div>
 <div class="row" style="justify-content:center"><button class="btn pri" id="again">${ic('replay')}Try again</button><button class="btn" data-go="learn">${ic('book')}Back to Learn</button></div></div>`;
      if (n >= 8) burst(); $('#again').onclick = () => { P.st = PQ.map(fresh); P.i = 0; renderQ() }
    }
    renderQ();
    go('home');