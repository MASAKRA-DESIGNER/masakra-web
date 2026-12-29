/* MASAKRA — site behaviour. Everything here is an enhancement: the pages work without it. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  w.__masakra = 1;   // tells the inline head script that this file arrived
  var reduce = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  var ease = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var tryPlay = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };

  // One scroll/resize listener; every feature adds a job that runs at most once per frame.
  var jobs = [], queued = false;
  function frame() { queued = false; for (var i = 0; i < jobs.length; i++) jobs[i](); }
  function request() { if (!queued) { queued = true; w.requestAnimationFrame(frame); } }
  w.addEventListener('scroll', request, { passive: true });
  w.addEventListener('resize', request);
  w.addEventListener('load', request);

  // ---------- header takes the colours of the section under it ----------
  var hdr = $('[data-hdr]');
  var tones = $$('[data-tone]');
  var toneNow;
  function luminance(rgb) {
    var m = (rgb || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return 1;
    var c = m.slice(0, 3).map(function (v) { v = v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function setTone() {
    if (!hdr) return;
    var y = hdr.offsetHeight / 2, el = null;
    for (var i = 0; i < tones.length; i++) {
      var r = tones[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) el = tones[i];
    }
    if (el === toneNow) return;
    toneNow = el;
    var s = hdr.style;
    if (!el) { ['--h-bg', '--h-fg', '--h-sq', '--h-on'].forEach(function (k) { s.removeProperty(k); }); return; }
    var cs = w.getComputedStyle(el), bg = cs.backgroundColor, fg = cs.color;
    if (/rgba\(.*,\s*0\)$/.test(bg) || bg === 'transparent') bg = w.getComputedStyle(d.body).backgroundColor;
    var dark = luminance(bg) < 0.3;
    s.setProperty('--h-bg', bg);
    s.setProperty('--h-fg', fg);
    s.setProperty('--h-sq', dark ? 'var(--volt)' : fg);
    s.setProperty('--h-on', dark ? 'var(--black)' : bg);
  }
  jobs.push(setTone);

  // ---------- home: the reel opens from the square that ends the headline ----------
  var open = $('[data-open]');
  if (open) (function () {
    var stage = $('.stage', open), hero = $('.hero', open), win = $('[data-win]', open), dot = $('[data-dot]', open);
    var vid = $('video', win), toggle = $('[data-reel-toggle]', win);
    var pinned = false, cut = false, rect = null, userPaused = reduce;
    // The reel comes in several widths. Take the smallest one that still fills this screen's own pixels
    // (a quarter of upscaling is not visible); on a metered or slow connection take the smallest.
    var sizes = (vid.getAttribute('data-sizes') || '').split(',').map(Number).filter(Boolean);
    if (sizes.length) {
      var net = w.navigator.connection || {};
      var need = net.saveData || /2g|3g/.test(net.effectiveType || '') ? 0
        : Math.min(w.innerWidth, w.innerHeight * 16 / 9) * (w.devicePixelRatio || 1);
      var pick = sizes[sizes.length - 1];
      for (var i = 0; i < sizes.length; i++) if (sizes[i] * 1.25 >= need) { pick = sizes[i]; break; }
      vid.src = vid.getAttribute('data-reel') + pick + '.mp4';   // nothing was fetched yet: preload is "none"
    }
    vid.removeAttribute('controls');
    toggle.hidden = false;
    function label() { toggle.textContent = vid.paused ? toggle.getAttribute('data-play') : toggle.getAttribute('data-pause'); }
    function play() { if (!userPaused) tryPlay(vid); }
    toggle.addEventListener('click', function () {
      if (vid.paused) { userPaused = false; tryPlay(vid); } else { userPaused = true; vid.pause(); }
    });
    vid.addEventListener('play', label);
    vid.addEventListener('pause', label);
    label();

    function measure() {
      var s = stage.getBoundingClientRect(), r = dot.getBoundingClientRect();
      rect = { t: r.top - s.top, r: s.right - r.right, b: s.bottom - r.bottom, l: r.left - s.left };
    }
    function layout() {
      // Pin only when motion is welcome and the whole hero fits on one screen.
      var want = !reduce;
      if (want) {
        open.classList.add('pin');
        if (hero.scrollHeight > hero.clientHeight + 2) want = false;
      }
      open.classList.toggle('pin', want);
      pinned = want;
      if (pinned) measure();
      else { cut = false; win.classList.remove('is-cut'); if (hdr) hdr.classList.remove('is-off'); }
      update();
    }
    function update() {
      if (!pinned || !rect) return;
      var o = open.getBoundingClientRect(), span = o.height - stage.offsetHeight;
      var p = span > 0 ? clamp(-o.top / span, 0, 1) : 0;
      var k = 1 - ease(clamp(p / 0.46, 0, 1));          // 1 = the square, 0 = the whole screen
      var s = win.style;
      s.setProperty('--t', (rect.t * k).toFixed(2) + 'px');
      s.setProperty('--r', (rect.r * k).toFixed(2) + 'px');
      s.setProperty('--b', (rect.b * k).toFixed(2) + 'px');
      s.setProperty('--l', (rect.l * k).toFixed(2) + 'px');
      var now = p >= 0.5;                                 // hard cut from the Volt plane to the reel
      if (now !== cut) {
        cut = now;
        win.classList.toggle('is-cut', cut);
        if (cut) { try { vid.currentTime = 0; } catch (e) { /* not loaded yet */ } play(); } else vid.pause();
      }
      if (cut) { if (o.bottom <= 0) vid.pause(); else if (vid.paused) play(); }
      if (hdr) hdr.classList.toggle('is-off', p > 0.012 && o.bottom > hdr.offsetHeight);
    }
    // Not pinned (small screens, reduced motion): the reel is a plain block that plays while on screen.
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (entries) {
        if (pinned) return;
        entries.forEach(function (x) { if (x.isIntersecting) play(); else vid.pause(); });
      }, { threshold: 0.5 }).observe(win);
    }
    var timer;
    w.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(layout, 140); });
    w.addEventListener('load', function () { layout(); if (!reduce) { vid.preload = 'auto'; try { vid.load(); } catch (e) { /* ignore */ } } });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(layout);
    layout();
    jobs.push(update);
  })();

  // ---------- images: the Volt plane closes into the corner when a block comes on screen ----------
  var rv = $$('[data-rv]');
  if (reduce || !('IntersectionObserver' in w)) rv.forEach(function (el) { el.classList.add('in'); });
  else {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    rv.forEach(function (el) { seen.observe(el); });
  }

  // ---------- more identities: logo on one side, pattern on the other ----------
  var ids = $('[data-ids]');
  if (ids) {
    var flips = $$('[data-flip]', ids);
    var noHover = function () { return !!(w.matchMedia && w.matchMedia('(hover: none)').matches); };
    flips.forEach(function (f) { f.addEventListener('click', function () { if (noHover()) f.classList.toggle('on'); }); });
    if (!reduce && 'IntersectionObserver' in w) {
      var wave = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        wave.disconnect();
        // one pass: every tile shows its pattern and turns back, so people see there is a second side
        flips.forEach(function (f, i) {
          setTimeout(function () { f.classList.add('on'); }, 1100 + i * 110);
          setTimeout(function () { f.classList.remove('on'); }, 1100 + flips.length * 110 + 900 + i * 110);
        });
      }, { threshold: 0.3 });
      wave.observe(ids);
    }
  }

  // ---------- project pages: clips load and play only while on screen ----------
  var clips = $$('video[data-src]');
  if (clips.length) {
    if (reduce || !('IntersectionObserver' in w)) clips.forEach(function (v) { v.src = v.getAttribute('data-src'); v.controls = true; });
    else {
      var lazy = new IntersectionObserver(function (entries) {
        entries.forEach(function (x) {
          var v = x.target;
          if (x.isIntersecting) { if (!v.src) v.src = v.getAttribute('data-src'); tryPlay(v); } else if (v.src) v.pause();
        });
      }, { rootMargin: '200px 0px', threshold: 0.01 });
      clips.forEach(function (v) { lazy.observe(v); });
    }
  }
  if (reduce) $$('.cs-film video').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; });

  // ---------- pictures that build themselves (project pages, and a project's square on the home page) ----------
  // A picture can have a moving version: an SVG laid over it (data-anim) whose parts carry their own timing, or further
  // pictures stacked on it (data-loop: a cover, or stories in the gallery). Both run on one clock and only while they are on screen.
  //   data-dur    length of one pass in seconds         data-from  where a pass starts: a moment that shows the finished picture
  //   data-loops  number of passes, then it rests       data-a     "in,out" seconds between which a part is shown (a hard cut)
  //   data-d      "start,end,length": a line draws itself      data-r  "start,end,cx,cy,degrees": a part turns around a point
  //               (a fourth number sets its pace: 1 = one steady speed, 2 = gently in and out; without it the line starts fast and slows)
  //   data-flow   "start,dx,dy,seconds" on the SVG itself: from that second on the whole drawing drifts by (dx, dy) of its own
  //               units every so many seconds and then jumps back. A pattern that repeats after (dx, dy) flows without end.
  var movers = $$('[data-anim],[data-loop]');
  if (movers.length && !reduce && 'IntersectionObserver' in w && !(w.navigator.connection && w.navigator.connection.saveData)) (function () {
    var running = [], clock = false;
    function tick(now) {
      clock = false;
      for (var i = running.length - 1; i >= 0; i--) running[i].step(now);
      if (running.length) { clock = true; w.requestAnimationFrame(tick); }
    }
    function timeline(root) {
      var num = function (k) { return parseFloat(root.getAttribute(k)) || 0; };
      var list = function (el, k) { return el.getAttribute(k).split(';').map(function (x) { return x.split(',').map(Number); }); };
      var dur = num('data-dur'), from = num('data-from'), passes = num('data-loops');
      var cuts = $$('[data-a]', root).map(function (el) { return { el: el, at: list(el, 'data-a'), on: null }; });
      var draws = $$('[data-d]', root).map(function (el) {
        var v = list(el, 'data-d')[0];
        el.style.strokeDasharray = v[2] + ' ' + (v[2] + 2);
        return { el: el, v: v, p: -1 };
      });
      var turns = $$('[data-r]', root).map(function (el) { return { el: el, v: list(el, 'data-r')[0], p: -1 }; });
      // The drawing moves as one layer, so the browser slides a finished picture instead of painting every frame anew.
      var flow = root.getAttribute('data-flow') ? list(root, 'data-flow')[0] : null, drift = 0;
      if (flow) root.style.willChange = 'transform';
      var t0 = 0, at = from, on = false, me;
      function show(t) {          // the picture at second t; only what changed since the last call is written
        var i, j, c, x, p;
        for (i = 0; i < cuts.length; i++) {
          c = cuts[i]; x = false;
          for (j = 0; j < c.at.length; j++) if (t >= c.at[j][0] && t < c.at[j][1]) x = true;
          if (x !== c.on) { c.on = x; c.el.style.visibility = x ? 'visible' : 'hidden'; }
        }
        for (i = 0; i < draws.length; i++) {
          c = draws[i]; x = clamp((t - c.v[0]) / (c.v[1] - c.v[0]), 0, 1);
          p = c.v[3] === 1 ? x : c.v[3] === 2 ? x * x * (3 - 2 * x) : 1 - Math.pow(1 - x, 3);
          if (p !== c.p) { c.p = p; c.el.style.strokeDashoffset = (c.v[2] * (1 - p)).toFixed(2); }
        }
        for (i = 0; i < turns.length; i++) {
          c = turns[i]; p = ease(clamp((t - c.v[0]) / (c.v[1] - c.v[0]), 0, 1));
          if (p !== c.p) { c.p = p; c.el.setAttribute('transform', 'rotate(' + (c.v[4] * p).toFixed(2) + ' ' + c.v[2] + ' ' + c.v[3] + ')'); }
        }
        if (flow) {               // a whole step is the same picture again, so it counts as no step at all: the drawing rests unmoved
          x = t < flow[0] ? 0 : Math.round((t - flow[0]) / flow[3] * 1e4) % 1e4 / 1e4;
          if (x !== drift) { drift = x; p = root._px || 1; root.style.transform = x ? 'translate(' + (flow[1] * x / p).toFixed(2) + 'px,' + (flow[2] * x / p).toFixed(2) + 'px)' : ''; }
        }
      }
      me = {
        show: show,
        // It starts where the finished picture is and ends there. `start` 0 skips that wait: the build-up begins at once.
        play: function (start) { if (on) return; on = true; t0 = 0; at = start == null ? from : start; running.push(me); if (!clock) { clock = true; w.requestAnimationFrame(tick); } },
        stop: function () { if (!on) return; on = false; running.splice(running.indexOf(me), 1); show(from); },
        step: function (now) {
          if (!t0) t0 = now;
          var e = (now - t0) / 1000;
          if (passes && e >= passes * dur - (at - from + dur) % dur) me.stop(); else show((at + e) % dur);
        }
      };
      show(from);
      return me;
    }
    // Pictures side by side do not start in the same instant: one further to the right waits a little longer (at most half
    // a second), so a row of them answers as a wave.
    function start(el) {
      clearTimeout(el._wait);
      el._wait = setTimeout(function () { if (el._see && el._line) el._line.play(); }, Math.round(500 * clamp(el.getBoundingClientRect().left / (w.innerWidth || 1), 0, 1)));
    }
    // It plays while at least half of the picture, or half of the screen's height, shows it, and starts over when it comes back.
    var eye = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) {
        var el = x.target, vh = x.rootBounds ? x.rootBounds.height : w.innerHeight, was = el._see;
        el._see = x.isIntersecting && (x.intersectionRatio >= 0.5 || x.intersectionRect.height >= vh * 0.5);
        if (el._line && el._see !== was) { if (el._see) start(el); else { clearTimeout(el._wait); el._line.stop(); } }
      });
    }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] });
    // A picture inside a link plays once more when the pointer comes over the link, from its first second, so it answers at once.
    var hover = !!(w.matchMedia && w.matchMedia('(hover: hover)').matches);
    function ready(el, root) {
      var link = hover && el.closest ? el.closest('a') : null;
      el._line = timeline(root);
      if (el._see) start(el);
      if (link) link.addEventListener('mouseenter', function () { el._line.play(0); });
    }
    // --px = how many of the drawing's own units one screen pixel covers; a hairline uses it so it never gets thinner than the screen can show.
    var drawings = [];
    function unit(svg) {
      var v = svg.viewBox.baseVal, r = svg.getBoundingClientRect();
      if (r.width && r.height && v.width) { svg._px = Math.min(v.width / r.width, v.height / r.height); svg.style.setProperty('--px', svg._px.toFixed(3)); }
    }
    w.addEventListener('resize', function () { drawings.forEach(unit); });
    // The SVG is fetched when its picture is about a screen away and laid over it.
    var near = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target, r = new XMLHttpRequest();
        near.unobserve(el);
        r.open('GET', el.getAttribute('data-anim'));
        r.onload = function () {
          var svg = r.status === 200 && new DOMParser().parseFromString(r.responseText, 'image/svg+xml').documentElement;
          if (!svg || svg.nodeName !== 'svg') return;
          svg = d.importNode(svg, true);
          svg.setAttribute('aria-hidden', 'true');
          svg.setAttribute('focusable', 'false');
          el.appendChild(svg);
          drawings.push(svg);
          unit(svg);
          ready(el, svg);
        };
        r.send();
      });
    }, { rootMargin: '100% 0px' });
    // A loop of pictures waits for the page and for its first picture, then takes in the others and starts when every one is
    // ready. A cover fetches them here (data-src); in the gallery they are lazy images that load once they are laid in place.
    // A frame is a picture, or a box with two pictures side by side.
    function stack(el) {
      var frames = $$('[data-a]', el), imgs = $$('img[data-a],[data-a] img', el), left = imgs.length, base = $('img', el);
      function load() {
        imgs.forEach(function (im) {
          var done = function () { if (!--left) ready(el, el); };
          im.onload = function () { im.onload = null; if (im.decode) im.decode().then(done, done); else done(); };
        });
        frames.forEach(function (f) { f.style.visibility = 'hidden'; f.hidden = false; });
        imgs.forEach(function (im) {
          if (im.getAttribute('data-srcset')) im.srcset = im.getAttribute('data-srcset');
          if (im.getAttribute('data-src')) im.src = im.getAttribute('data-src');
          else if (im.complete && im.naturalWidth && im.onload) im.onload();
        });
      }
      if (base.complete && base.naturalWidth) load(); else base.addEventListener('load', load);
    }
    movers.forEach(function (el) {
      eye.observe(el);
      if (el.hasAttribute('data-anim')) near.observe(el);
      else if (d.readyState === 'complete') stack(el);
      else w.addEventListener('load', function () { stack(el); });
    });
    w.__masakraMovers = movers;   // lets a test set any picture to an exact second: el._line.show(t)
  })();

  // ---------- reference: the story plays with sound on request ----------
  $$('[data-story]').forEach(function (s) {
    var v = $('video', s), b = $('button', s);
    function label() { b.textContent = v.paused ? b.getAttribute('data-play') : b.getAttribute('data-stop'); }
    b.addEventListener('click', function () { if (v.paused) { v.muted = false; tryPlay(v); } else v.pause(); });
    v.addEventListener('play', label);
    v.addEventListener('pause', label);
    v.addEventListener('ended', function () { v.load(); label(); });   // back to the poster
  });

  // ---------- contact: the sentence becomes an e-mail ----------
  var form = $('[data-form]');
  if (form) (function () {
    var say = $('.say', form), msg = $('[data-msg]', form), low = $('[data-low]', form), budget = $('[data-budget]', form);
    var to = form.getAttribute('data-to');
    function sentence() {
      var out = [];
      (function walk(node) {
        for (var c = node.firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3) { out.push(c.nodeValue); continue; }
          if (c.nodeType !== 1) continue;
          if (c.hasAttribute('data-opt')) { var f = $('.fi', c); if (f && f.value.trim()) walk(c); continue; }
          out.push(c.classList.contains('fi') ? c.value.trim() : c.textContent);
        }
      })(say);
      return out.join('').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').replace(/ \./g, '.').replace(/([^.])\.\.(?!\.)/g, '$1.').trim();
    }
    function compose() {
      var s = sentence(), hello = form.getAttribute('data-hello');
      if (/,$/.test(hello) && html.lang === 'sk') s = s.charAt(0).toLowerCase() + s.slice(1);
      var more = form.elements.more.value.trim();
      return hello + '\n\n' + s + (more ? '\n\n' + more : '');
    }
    function tell(text, strong) {
      msg.textContent = text + (strong ? ' ' : '');
      if (strong) { var b = d.createElement('b'); b.textContent = strong; msg.appendChild(b); msg.appendChild(d.createTextNode('.')); }
    }
    function valid() {
      var first = null;
      ['name', 'contact'].forEach(function (n) {
        var f = form.elements[n], bad = !f.value.trim();
        f.classList.toggle('bad', bad);
        if (bad && !first) first = f;
      });
      if (first) { tell(form.getAttribute('data-missing')); first.focus(); }
      return !first;
    }
    if (budget) budget.addEventListener('change', function () { low.hidden = !/^1$/.test(String(budget.selectedIndex)); });
    form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid()) return;
      var company = form.elements.company.value.trim();
      var subject = form.getAttribute('data-subject') + (company ? ': ' + company : '');
      w.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(compose().replace(/\n/g, '\r\n'));
      tell(form.getAttribute('data-opened'), to);
    });
    $('[data-copy]', form).addEventListener('click', function () {
      if (!valid()) return;
      var text = compose(), done = function () { tell(form.getAttribute('data-copied'), to); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
      function fallback() {
        var ta = d.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        d.body.appendChild(ta); ta.select();
        try { d.execCommand('copy'); done(); } catch (err) { tell(text); }
        d.body.removeChild(ta);
      }
    });
  })();

  // ---------- footer: the plane closes into the square of the logo ----------
  var close = $('[data-close]');
  if (close && !reduce) {
    var END = [79.9, 0.09, 2.45, 97.04];   // the logo's square inside the wordmark, as top/right/bottom/left insets in %
    var keys = ['--ct', '--cr', '--cb', '--cl'];
    close.classList.add('is-live');
    jobs.push(function () {
      var r = close.getBoundingClientRect(), vh = w.innerHeight;
      var tail = html.scrollHeight - (w.pageYOffset + r.top);       // from the wordmark's top to the end of the page
      var e = ease(clamp((vh - r.top) / (tail * 0.94), 0, 1));
      for (var i = 0; i < 4; i++) close.style.setProperty(keys[i], (END[i] * e).toFixed(3) + '%');
    });
  }

  request();
})();
