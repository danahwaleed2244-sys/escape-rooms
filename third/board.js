/* أدوات الكتابة لغرف هروب ثالث متوسط:
   ١) قلم على الشاشة: تكتب الطالبة وتحدد فوق السؤال نفسه.
   ٢) سبورة: لوحة فاضية تحل فيها قبل ما تختار.
   الرسم منسوخ من قالب أدوات الصف (ألوان أسود وأحمر وأزرق، سماكتان، تراجع، مسح الكل، والرسم يتوقف عند رفع الإصبع أو القلم). */
(function () {
  if (document.getElementById('board')) return;
  var css = document.createElement('style');
  css.textContent =
    '.sbFab{position:fixed;left:14px;z-index:10000;font:700 15px/1 Tahoma,"Segoe UI",sans-serif;padding:11px 14px;border-radius:999px;border:0;background:#1d3557;color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.25);cursor:pointer}' +
    '#sbToggle{bottom:calc(64px + env(safe-area-inset-bottom,0px))}' +
    '#spToggle{bottom:calc(116px + env(safe-area-inset-bottom,0px));background:#9d0208}' +
    '.sbFab[hidden],#sbPanel[hidden],#spBar[hidden]{display:none}' +
    '.sbTools button{font-size:16px;padding:8px 12px;margin:3px;border:1px solid #888;border-radius:8px;background:#fff;color:#111;cursor:pointer}' +
    '.sbTools button:active{background:#e6e6e6}' +
    '.sbTools button.on{border:2px solid #1d3557;font-weight:700}' +
    '#sbPanel{position:fixed;left:0;right:0;bottom:0;z-index:10001;background:#f6f7fb;border-top:3px solid #1d3557;box-shadow:0 -4px 16px rgba(0,0,0,.2);padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));direction:rtl;font-family:"Noto Sans Arabic","Segoe UI",Tahoma,sans-serif;color:#111}' +
    '#sbPanel .sbHead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}' +
    '#board{width:100%;height:42vh;min-height:220px;touch-action:none;background:#fff;border:2px solid #333;border-radius:10px;display:block}' +
    'body.sbOpen{padding-bottom:calc(42vh + 120px)}' +
    '#spCanvas{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;touch-action:none}' +
    'body.spOn #spCanvas{pointer-events:auto}' +
    '#spBar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));z-index:10002;background:rgba(255,255,255,.96);border:2px solid #9d0208;border-radius:12px;padding:4px 6px;direction:rtl;text-align:center;box-shadow:0 3px 12px rgba(0,0,0,.2)}';
  document.head.appendChild(css);

  var TOOLS =
    '<button type="button" data-color="#111111" class="on">أسود</button>' +
    '<button type="button" data-color="#d32f2f">أحمر</button>' +
    '<button type="button" data-color="#1565c0">أزرق</button>' +
    '<button type="button" data-size="3" class="on">رفيع</button>' +
    '<button type="button" data-size="8">عريض</button>' +
    '<button type="button" data-undo>تراجع</button>' +
    '<button type="button" data-clear>مسح الكل</button>';

  // محرك الرسم من القالب؛ offset يحوّل النقطة لإحداثيات الصفحة عشان الكتابة تبقى فوق السؤال لو تحركت الصفحة
  function makePad(canvas, tools, offset) {
    var ctx = canvas.getContext('2d');
    var color = '#111111', size = 3;
    var strokes = [], current = null, drawing = false;
    offset = offset || function () { return { x: 0, y: 0 }; };
    function resize() {
      var r = canvas.getBoundingClientRect();
      if (!r.width) return;
      var dpr = window.devicePixelRatio || 1;
      canvas.width = r.width * dpr;
      canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function pos(e) {
      var r = canvas.getBoundingClientRect(), o = offset();
      return { x: e.clientX - r.left + o.x, y: e.clientY - r.top + o.y };
    }
    function redraw() {
      var r = canvas.getBoundingClientRect(), o = offset();
      ctx.clearRect(0, 0, r.width, r.height);
      strokes.forEach(function (s) {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        s.pts.forEach(function (p, i) { if (i === 0) { ctx.moveTo(p.x - o.x, p.y - o.y); } else { ctx.lineTo(p.x - o.x, p.y - o.y); } });
        if (s.pts.length === 1) { ctx.lineTo(s.pts[0].x - o.x + 0.1, s.pts[0].y - o.y + 0.1); }
        ctx.stroke();
      });
    }
    canvas.addEventListener('pointerdown', function (e) {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      current = { color: color, size: size, pts: [pos(e)] };
      strokes.push(current);
      redraw();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) { return; }
      current.pts.push(pos(e));
      redraw();
    });
    function stop() { drawing = false; current = null; }
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    function mark(sel, b) { tools.querySelectorAll(sel).forEach(function (x) { x.classList.toggle('on', x === b); }); }
    tools.querySelectorAll('[data-color]').forEach(function (b) {
      b.addEventListener('click', function () { color = b.getAttribute('data-color'); mark('[data-color]', b); });
    });
    tools.querySelectorAll('[data-size]').forEach(function (b) {
      b.addEventListener('click', function () { size = Number(b.getAttribute('data-size')); mark('[data-size]', b); });
    });
    tools.querySelector('[data-undo]').addEventListener('click', function () { strokes.pop(); redraw(); });
    tools.querySelector('[data-clear]').addEventListener('click', function () { strokes = []; redraw(); });
    window.addEventListener('resize', resize);
    return { resize: resize, redraw: redraw, clear: function () { strokes = []; redraw(); }, count: function () { return strokes.length; } };
  }

  // ===== السبورة =====
  var sbToggle = document.createElement('button');
  sbToggle.id = 'sbToggle'; sbToggle.className = 'sbFab'; sbToggle.type = 'button'; sbToggle.textContent = '📝 السبورة';
  var panel = document.createElement('div');
  panel.id = 'sbPanel'; panel.hidden = true;
  panel.innerHTML =
    '<div class="sbHead"><b>سبورتك: حلّي هنا قبل ما تختارين</b><span class="sbTools"><button type="button" id="sbClose">إغلاق ✕</button></span></div>' +
    '<div class="sbTools" id="sbTools">' + TOOLS + '</div>' +
    '<canvas id="board"></canvas>';
  document.body.appendChild(sbToggle);
  document.body.appendChild(panel);
  var board = makePad(document.getElementById('board'), document.getElementById('sbTools'));
  function setBoard(open) {
    panel.hidden = !open;
    sbToggle.hidden = open;
    spToggle.hidden = open;
    document.body.classList.toggle('sbOpen', open);
    if (open) board.resize();
  }
  sbToggle.addEventListener('click', function () { setPen(false); setBoard(true); });
  document.getElementById('sbClose').addEventListener('click', function () { setBoard(false); });

  // ===== القلم على الشاشة =====
  var spToggle = document.createElement('button');
  spToggle.id = 'spToggle'; spToggle.className = 'sbFab'; spToggle.type = 'button'; spToggle.textContent = '🖊️ قلم على الشاشة';
  var spCanvas = document.createElement('canvas');
  spCanvas.id = 'spCanvas';
  var bar = document.createElement('div');
  bar.id = 'spBar'; bar.className = 'sbTools'; bar.hidden = true;
  bar.innerHTML = TOOLS + '<button type="button" id="spOff">✋ إيقاف القلم</button>';
  document.body.appendChild(spCanvas);
  document.body.appendChild(bar);
  document.body.appendChild(spToggle);
  var pen = makePad(spCanvas, bar, function () { return { x: window.scrollX, y: window.scrollY }; });
  pen.resize();
  window.addEventListener('scroll', function () { pen.redraw(); }, { passive: true });
  function setPen(on) {
    document.body.classList.toggle('spOn', on);
    bar.hidden = !on;
    spToggle.hidden = on;
    sbToggle.hidden = on;
    if (on) pen.resize();
  }
  spToggle.addEventListener('click', function () { setPen(true); });
  document.getElementById('spOff').addEventListener('click', function () { setPen(false); });

  // لما ينتقل السؤال (يتغير عنوانه) تنمسح كتابة القلم اللي على الشاشة، والسبورة تبقى لين تمسحها الطالبة
  var lastHead = null;
  function headText() { var h = document.querySelector('.roomhead'); return h ? h.textContent : ''; }
  var app = document.getElementById('app') || document.body;
  try {
    new MutationObserver(function () {
      var t = headText();
      if (lastHead !== null && t !== lastHead && pen.count()) pen.clear();
      lastHead = t;
    }).observe(app, { childList: true, subtree: true });
  } catch (e) {}
  lastHead = headText();
})();
