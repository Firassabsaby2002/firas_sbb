/* Asma'a Nader — portfolio interactions */
(function () {
  'use strict';

  var CFG = window.SITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = reduceMQ.matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- toast ---------------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------------- gallery (visual journal) ---------------- */
  var jItems = (CFG.gallery || []).filter(function (g) { return g && g.src; });
  var jGrid = $('#journalGrid'), jFilters = $('#jFilters');
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  if (jGrid) {
    if (jItems.length) {
      jGrid.innerHTML = jItems.map(function (g, i) {
        return '<figure class="frame reveal" data-cat="' + esc(g.cat) + '" data-label="' + esc(g.cat || 'Photo') + '" data-cap="' + esc(g.alt) + '" data-jsrc="' + esc(g.src) + '" data-jalt="' + esc(g.alt) + '" style="--rd:' + ((i % 3) * 0.08) + 's"></figure>';
      }).join('');
      var cats = [];
      jItems.forEach(function (g) { if (g.cat && cats.indexOf(g.cat) < 0) cats.push(g.cat); });
      if (cats.length > 1) {
        jFilters.hidden = false;
        jFilters.innerHTML = ['All'].concat(cats).map(function (c, i) {
          return '<button type="button" data-f="' + esc(c) + '" aria-pressed="' + (i === 0) + '">' + esc(c) + '</button>';
        }).join('');
        jFilters.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var f = b.getAttribute('data-f');
          $$('button', jFilters).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          $$('.frame', jGrid).forEach(function (fig) { fig.classList.toggle('hide', f !== 'All' && fig.getAttribute('data-cat') !== f); });
        });
      }
    } else {
      var ars = ['3/4', '4/5', '1/1', '4/3', '3/4', '2/3', '4/5', '1/1', '3/4'];
      jGrid.innerHTML = ars.map(function (a) { return '<figure class="frame ph reveal" data-label="Photo coming soon" style="--ar:' + a + '"></figure>'; }).join('');
    }
  }

  /* ---------------- images from config ---------------- */
  var images = CFG.images || {};
  $$('.frame[data-jsrc]').forEach(function (fig) {
    var img = new Image();
    img.alt = fig.getAttribute('data-jalt') || '';
    img.loading = 'lazy'; img.decoding = 'async';
    img.onload = function () { fig.classList.add('loaded'); };
    img.onerror = function () { fig.remove(); };
    img.src = fig.getAttribute('data-jsrc');
    fig.insertBefore(img, fig.firstChild);
    var c = document.createElement('span'); c.className = 'cap'; c.textContent = img.alt || fig.getAttribute('data-label'); fig.appendChild(c);
    fig.setAttribute('tabindex', '0'); fig.setAttribute('role', 'button'); fig.setAttribute('aria-label', 'Open photo: ' + (img.alt || 'gallery image'));
  });
  $$('.frame[data-img]').forEach(function (fig) {
    var key = fig.getAttribute('data-img');
    var data = images[key] || {};
    var cap = fig.getAttribute('data-cap');
    if (cap) {
      var c = document.createElement('span');
      c.className = 'cap';
      c.innerHTML = cap;
      fig.appendChild(c);
    }
    if (fig.closest('[data-gallery]')) {
      fig.setAttribute('tabindex', '0');
      fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', 'Open ' + (fig.getAttribute('data-label') || 'image'));
    }
    if (!data.src) {
      fig.setAttribute('role', fig.getAttribute('role') || 'img');
      if (!fig.hasAttribute('aria-label')) fig.setAttribute('aria-label', (fig.getAttribute('data-label') || 'Photo') + ' (photo coming soon)');
      if (CFG.hideEmptyGalleryItems && fig.closest('[data-gallery]')) fig.remove();
      return;
    }
    var img = new Image();
    img.alt = data.alt || '';
    img.decoding = 'async';
    if (!fig.hasAttribute('data-eager')) img.loading = 'lazy'; else img.setAttribute('fetchpriority', 'high');
    if (data.pos) img.style.objectPosition = data.pos;
    img.onload = function () { fig.classList.add('loaded'); };
    img.onerror = function () { img.remove(); };
    img.src = data.src;
    fig.insertBefore(img, fig.firstChild);
  });

  /* ---------------- loader ---------------- */
  var loader = $('#loader');
  var started = false;
  function start() {
    if (started) return;
    started = true;
    if (loader) loader.classList.add('done');
    root.classList.add('ready');
  }
  window.addEventListener('load', function () { setTimeout(start, reduced ? 0 : 900); });
  setTimeout(start, 3500); // safety net

  /* ---------------- split headings into words ---------------- */
  $$('[data-split]').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
  });

  /* ---------------- reveal on scroll ---------------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.reveal, [data-split]').forEach(function (el) { revealIO.observe(el); });

  /* ---------------- nav: hide on scroll, active link ---------------- */
  var nav = $('#nav'), lastY = window.scrollY, toTop = $('#toTop');
  var navLinks = $$('.nav-links a');
  var sectionMap = { home: 'home', about: 'about', chapters: 'about', journey: 'journey', teaching: 'journey', 'by-asmaa': 'by-asmaa', photography: 'photography', recognition: 'photography', community: 'photography', skills: 'photography', gallery: 'gallery', contact: 'contact' };
  var navIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var key = sectionMap[e.target.id];
      navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === key); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(function (s) { navIO.observe(s); });

  /* ---------------- burger / mobile menu ---------------- */
  var burger = $('#burger'), mmenu = $('#mobileMenu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mmenu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('hide');
  }
  burger.addEventListener('click', function () { setMenu(mmenu.hidden); });
  $$('#mobileMenu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* ---------------- falling petals in hero ---------------- */
  var petalBox = $('#petals');
  if (petalBox && !reduced) {
    for (var p = 0; p < 14; p++) {
      var pe = document.createElement('span');
      pe.className = 'petal';
      pe.style.left = (Math.random() * 100) + '%';
      pe.style.animationDuration = (9 + Math.random() * 10) + 's';
      pe.style.animationDelay = (-Math.random() * 18) + 's';
      pe.style.setProperty('--dx', (Math.random() * 160 - 60) + 'px');
      var sc = 0.5 + Math.random() * 0.8;
      pe.style.width = (14 * sc) + 'px'; pe.style.height = (18 * sc) + 'px';
      petalBox.appendChild(pe);
    }
  }

  /* ---------------- chapters: pinned horizontal scroll ---------------- */
  var chapters = $('#chapters'), track = $('#chTrack'), chBar = $('#chBar');
  var pinned = false, travel = 0;
  function layoutChapters() {
    var wantPin = window.innerWidth > 900 && !reduced && window.innerHeight > 620;
    chapters.classList.toggle('free', !wantPin);
    pinned = wantPin;
    if (!pinned) { chapters.style.height = ''; track.style.transform = ''; return; }
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    chapters.style.height = (window.innerHeight + travel) + 'px';
  }
  function updateChapters() {
    var r = chapters.getBoundingClientRect();
    var prog;
    if (pinned) {
      prog = Math.min(1, Math.max(0, -r.top / (travel || 1)));
      track.style.transform = 'translate3d(' + (-prog * travel) + 'px,0,0)';
    } else {
      var max = track.scrollWidth - track.clientWidth;
      prog = max > 0 ? track.scrollLeft / max : 0;
    }
    if (chBar) chBar.style.transform = 'scaleX(' + prog + ')';
  }
  track.addEventListener('scroll', function () { if (!pinned) updateChapters(); }, { passive: true });

  /* ---------------- vine timeline draw ---------------- */
  var vine = $('#vinePath'), timeline = $('#timeline'), vineLen = 0;
  if (vine) {
    vineLen = vine.getTotalLength();
    vine.style.strokeDasharray = vineLen;
    vine.style.strokeDashoffset = reduced ? 0 : vineLen;
  }
  function updateVine() {
    if (!vine || reduced) return;
    var r = timeline.getBoundingClientRect();
    var vh = window.innerHeight;
    var prog = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height)));
    vine.style.strokeDashoffset = vineLen * (1 - prog);
  }

  /* ---------------- parallax ---------------- */
  var para = $$('[data-speed]');
  function updateParallax() {
    if (reduced || window.innerWidth < 700) { para.forEach(function (el) { el.style.translate = ''; }); return; }
    var vh = window.innerHeight;
    para.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var d = (r.top + r.height / 2 - vh / 2) * parseFloat(el.getAttribute('data-speed'));
      el.style.translate = '0 ' + d.toFixed(1) + 'px';
    });
  }

  /* ---------------- scroll loop ---------------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      nav.classList.toggle('scrolled', y > 30);
      if (mmenu.hidden && ($('#player').hidden || $('#player').classList.contains('dock'))) nav.classList.toggle('hide', y > lastY && y > 400);
      if (y < lastY) nav.classList.remove('hide');
      lastY = y;
      toTop.classList.toggle('show', y > 700);
      updateChapters(); updateVine(); updateParallax();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { layoutChapters(); onScroll(); }, 120);
  });
  layoutChapters(); onScroll();
  window.addEventListener('load', function () { layoutChapters(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutChapters(); onScroll(); });

  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });

  /* ---------------- 3D blooming rose (footer) ---------------- */
  var bloom = $('#bloom');
  if (bloom) {
    var rings = [
      { cls: 'leaf', n: 5, w: 40, h: 100, off: 16, lift: 10, rot: 18 },
      { cls: 'r1', n: 7, w: 66, h: 76, off: 8, lift: -28, rot: 0 },
      { cls: 'r2', n: 6, w: 54, h: 62, off: 3, lift: -50, rot: 26 },
      { cls: 'r3', n: 5, w: 42, h: 48, off: 0, lift: -66, rot: 8 },
      { cls: 'r4', n: 4, w: 28, h: 34, off: 0, lift: -80, rot: 40 }
    ];
    var html = '';
    rings.forEach(function (ring) {
      var cls = ring.cls === 'leaf' ? 'ring r0' : 'ring ' + ring.cls;
      html += '<div class="' + cls + '">';
      for (var k = 0; k < ring.n; k++) {
        var a = ring.rot + k * (360 / ring.n);
        html += '<i class="bp' + (ring.cls === 'leaf' ? ' leaf' : '') + '" style="width:' + ring.w + 'px;height:' + ring.h +
          'px;margin-left:' + (-ring.w / 2) + 'px;transform:rotateZ(' + a + 'deg) translateY(' + (-ring.off) + 'px) rotateX(' + ring.lift + 'deg)"></i>';
      }
      html += '</div>';
    });
    html += '<span class="heart"></span>';
    bloom.innerHTML = html;
    bloom.classList.add('breathe');
  }

  /* ---------------- contact links & WhatsApp ---------------- */
  var C = CFG.contact || {}, WA = CFG.whatsapp || {};
  var waNumber = String(WA.number || '').replace(/\D/g, '');
  var waUrl = waNumber ? 'https://wa.me/' + waNumber + (WA.message ? '?text=' + encodeURIComponent(WA.message) : '') : '';

  function linkOut(a, href) {
    a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
  }
  function pending(a, label) {
    a.removeAttribute('href');
    a.classList.add('pending');
    a.setAttribute('aria-disabled', 'true');
    a.addEventListener('click', function (e) { e.preventDefault(); toast(label + ' — coming soon'); });
  }
  var kinds = {
    email: { url: C.email ? 'mailto:' + C.email : '', text: C.email, name: 'Email' },
    whatsapp: { url: waUrl, text: waNumber ? (WA.display || '+' + waNumber) : '', name: 'WhatsApp' },
    instagram: { url: C.instagram, text: C.instagramHandle || 'Instagram', name: 'Instagram' }
  };
  $$('.clink').forEach(function (a) {
    var k = kinds[a.getAttribute('data-kind')];
    var small = a.querySelector('small');
    if (k && k.url) { linkOut(a, k.url); small.textContent = k.text; a.setAttribute('aria-label', k.name + ' — ' + k.text); }
    else if (k) { small.textContent = 'Coming soon'; pending(a, k.name); }
  });
  $$('[data-ig]').forEach(function (a) { if (C.instagram) a.href = C.instagram; });

  var waFloat = $('#waFloat'), waTip = $('#waTip'), footWa = $('#footWa'), footMail = $('#footMail');
  if (waUrl) {
    linkOut(waFloat, waUrl); linkOut(footWa, waUrl);
  } else {
    waTip.textContent = 'WhatsApp — coming soon';
    [waFloat, footWa].forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); toast('WhatsApp number coming soon — find Asma’a on Instagram meanwhile'); });
    });
  }
  if (C.email) { footMail.href = 'mailto:' + C.email; }
  else { footMail.addEventListener('click', function (e) { e.preventDefault(); toast('Email — coming soon'); }); }

  var yr = $('#year'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- music player ----------------
     Sources per track: local file (src) -> official YouTube video (youtube) -> Spotify link.
     Nothing plays until the visitor presses play. */
  var tracks = ((CFG.music || {}).tracks || []).slice(0, 2);
  var audio = new Audio();
  audio.preload = 'none';
  var idx = 0, isPlaying = false, mode = 'none', busy = false;
  var player = $('#player'), soundBtn = $('#soundBtn'), soundLabel = $('#soundLabel'), soundState = $('#soundState');
  var pPlay = $('#pPlay'), pList = $('#pList'), pNote = $('#pNote'), ytWrap = $('#ytWrap');
  var yt = null, ytId = '', ytApi = 'idle', ytWaiters = [], ytTimer = null, ytStartTimer = null;

  pList.innerHTML = tracks.map(function (t, i) {
    return '<li><button type="button" data-i="' + i + '"><span>' + t.title + '</span><small>' + t.artist + '</small></button></li>';
  }).join('');

  function note(html) { pNote.innerHTML = html || ''; pNote.hidden = !html; }
  function spotifyLink(t) {
    return t && t.link ? '<a href="' + t.link + '" target="_blank" rel="noopener">Listen to “' + t.title + '” on Spotify ↗</a>' : '';
  }
  function render() {
    var t = tracks[idx] || {};
    $('#ptTitle').textContent = t.title || '';
    $('#ptArtist').textContent = t.artist || '';
    $$('#pList button').forEach(function (b) { b.setAttribute('aria-current', String(+b.getAttribute('data-i') === idx)); });
    var on = isPlaying || busy;
    soundState.textContent = on ? '[ on ]' : '[ off ]';
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    soundBtn.classList.toggle('playing', isPlaying);
    soundBtn.classList.toggle('busy', busy && !isPlaying);
    player.classList.toggle('playing', isPlaying);
    pPlay.setAttribute('aria-label', on ? 'Pause' : 'Play');
    pPlay.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
  }
  function setPlaying(v) { isPlaying = v; if (v) busy = false; render(); }

  /* --- YouTube IFrame API (loaded only after the first click) --- */
  function ytFail(reason) {
    ytApi = 'failed'; busy = false; isPlaying = false; render();
    ytWrap.hidden = true; player.classList.remove('has-video');
    note((reason || 'The music player couldn’t connect to YouTube here.') + ' ' + spotifyLink(tracks[idx]));
  }
  function withYT(cb) {
    if (ytApi === 'ready') return cb();
    if (ytApi === 'failed') return ytFail();
    ytWaiters.push(cb);
    if (ytApi === 'loading') return;
    ytApi = 'loading';
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prev === 'function') { try { prev(); } catch (e) {} }
      clearTimeout(ytTimer); ytApi = 'ready';
      var w = ytWaiters; ytWaiters = []; w.forEach(function (f) { f(); });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = function () { clearTimeout(ytTimer); ytWaiters = []; ytFail(); };
    document.head.appendChild(s);
    ytTimer = setTimeout(function () { if (ytApi !== 'ready') { ytWaiters = []; ytFail(); } }, 10000);
  }
  function ytPlay(id) {
    if (location.protocol === 'file:') {
      openPlayer();
      note('Music plays once the website is online (YouTube doesn\u2019t allow playback from a file opened on a computer). ' + spotifyLink(tracks[idx]));
      return;
    }
    mode = 'yt'; busy = true; render();
    ytWrap.hidden = false; player.classList.add('has-video');
    note('');
    withYT(function () {
      clearTimeout(ytStartTimer);
      ytStartTimer = setTimeout(function () {
        if (!isPlaying && busy) note('If the song doesn’t start on its own, tap play on the video above.');
      }, 3500);
      if (!yt) {
        ytId = id;
        yt = new window.YT.Player('ytPlayer', {
          videoId: id, width: '100%', height: '100%',
          playerVars: (function () {
            var v = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 };
            if (/^https?:$/.test(location.protocol)) v.origin = location.origin;
            return v;
          })(),
          events: {
            onReady: function (e) { if (busy) e.target.playVideo(); },
            onStateChange: function (e) {
              var S = window.YT.PlayerState;
              if (e.data === S.PLAYING) { mode = 'yt'; note(''); setPlaying(true); }
              else if (e.data === S.PAUSED) { if (!busy) setPlaying(false); }
              else if (e.data === S.ENDED) { setPlaying(false); load(idx + 1); play(); }
            },
            onError: function () {
              clearTimeout(ytStartTimer);
              busy = false; setPlaying(false);
              note('YouTube couldn’t play this song here. ' + spotifyLink(tracks[idx]));
            }
          }
        });
      } else if (ytId !== id) { ytId = id; yt.loadVideoById(id); }
      else { yt.playVideo(); }
    });
  }

  function load(i) {
    idx = (i + tracks.length) % tracks.length;
    var t = tracks[idx];
    note('');
    if (t.src) audio.src = t.src; else audio.removeAttribute('src');
    render();
  }
  function play() {
    var t = tracks[idx];
    if (!t) return;
    if (t.src) {
      mode = 'audio'; busy = true; render();
      if (yt && yt.pauseVideo) { try { yt.pauseVideo(); } catch (e) {} }
      if (audio.getAttribute('src') !== t.src) audio.src = t.src;
      var pr = audio.play();
      if (pr && pr.then) {
        pr.then(function () { setPlaying(true); })
          .catch(function () {
            busy = false; setPlaying(false);
            if (t.youtube) { openPlayer(); ytPlay(t.youtube); }
            else { openPlayer(); note('This song couldn’t be played. ' + spotifyLink(t)); }
          });
      }
      return;
    }
    if (t.youtube) { openPlayer(); ytPlay(t.youtube); return; }
    openPlayer(); note('No audio is set for this song yet. ' + spotifyLink(t));
  }
  function pause() {
    busy = false;
    clearTimeout(ytStartTimer);
    if (mode === 'yt' && yt && yt.pauseVideo) { try { yt.pauseVideo(); } catch (e) {} }
    audio.pause();
    setPlaying(false);
  }
  function toggle() { if (isPlaying || busy) pause(); else play(); }
  function switchTo(i) { var was = isPlaying || busy; pause(); load(i); if (was) play(); }

  audio.addEventListener('playing', function () { if (mode === 'audio') setPlaying(true); });
  audio.addEventListener('pause', function () { if (mode === 'audio' && !busy) setPlaying(false); });
  audio.addEventListener('ended', function () { load(idx + 1); play(); });
  audio.addEventListener('error', function () {
    if (!audio.getAttribute('src') || mode !== 'audio') return;
    busy = false; setPlaying(false);
    var t = tracks[idx];
    if (t && t.youtube) { openPlayer(); ytPlay(t.youtube); }
    else note('Couldn’t load the audio file. ' + spotifyLink(t));
  });

  /* panel: full view, or a small docked player while a video plays (the video stays visible) */
  function openPlayer() { player.hidden = false; player.classList.remove('dock'); soundLabel.setAttribute('aria-expanded', 'true'); nav.classList.remove('hide'); }
  function closePlayer() {
    soundLabel.setAttribute('aria-expanded', 'false');
    if (mode === 'yt' && (isPlaying || busy)) { player.classList.add('dock'); return; }
    player.hidden = true; player.classList.remove('dock');
  }

  soundBtn.addEventListener('click', toggle);
  soundLabel.addEventListener('click', function () { if (player.hidden || player.classList.contains('dock')) openPlayer(); else closePlayer(); });
  $('#playerClose').addEventListener('click', closePlayer);
  $('#dockExpand').addEventListener('click', openPlayer);
  $('#dockClose').addEventListener('click', function () { pause(); player.hidden = true; player.classList.remove('dock'); });
  pPlay.addEventListener('click', toggle);
  $('#pNext').addEventListener('click', function () { switchTo(idx + 1); });
  $('#pPrev').addEventListener('click', function () { switchTo(idx - 1); });
  pList.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.getAttribute('data-i');
    if (i === idx && (isPlaying || busy)) return;
    pause(); load(i); play();
  });
  soundBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); openPlayer(); });
  document.addEventListener('click', function (e) {
    if (!player.hidden && !player.classList.contains('dock') && !player.contains(e.target) && !e.target.closest('.sound')) closePlayer();
  });
  if (tracks.length) load(0);

  /* ---------------- lightbox ---------------- */
  var lb = $('#lightbox'), lbMedia = $('#lbMedia'), lbCap = $('#lbCap'), group = [], gi = 0, lastFocus = null;
  function showLb() {
    var fig = group[gi];
    var img = fig.querySelector('img');
    var label = (img && img.alt) || fig.getAttribute('data-cap') || fig.getAttribute('data-label') || '';
    lbMedia.innerHTML = '';
    if (img && fig.classList.contains('loaded')) {
      var big = new Image(); big.src = img.src; big.alt = img.alt; lbMedia.appendChild(big);
    } else {
      var ph = document.createElement('div'); ph.className = 'frame'; ph.setAttribute('data-label', (fig.getAttribute('data-label') || '') + ' — photo coming soon');
      lbMedia.appendChild(ph);
    }
    lbMedia.style.animation = 'none'; void lbMedia.offsetWidth; lbMedia.style.animation = '';
    var tmp = document.createElement('div'); tmp.innerHTML = label;
    lbCap.textContent = tmp.textContent + '  ·  ' + (gi + 1) + ' / ' + group.length;
  }
  function openLb(fig) {
    var gal = fig.closest('[data-gallery]');
    group = $$('.frame', gal).filter(function (f) { return !f.classList.contains('hide'); });
    gi = group.indexOf(fig);
    lastFocus = document.activeElement;
    lb.hidden = false; document.body.style.overflow = 'hidden';
    showLb();
    $('#lbClose').focus();
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  function stepLb(d) { gi = (gi + d + group.length) % group.length; showLb(); }
  $$('[data-gallery]').forEach(function (g) {
    g.addEventListener('click', function (e) { var f = e.target.closest('.frame'); if (f) openLb(f); });
    g.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('frame')) { e.preventDefault(); openLb(e.target); }
    });
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', function () { stepLb(-1); });
  $('#lbNext').addEventListener('click', function () { stepLb(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  var touchX = null;
  lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
    touchX = null;
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'Tab') {
        var f = $$('.lb-btn', lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (e.key === 'Escape') { if (!player.hidden) closePlayer(); if (!mmenu.hidden) setMenu(false); }
  });

  /* ---------------- flower cursor (desktop only) ---------------- */
  if (finePointer) {
    var cur = document.createElement('div');
    cur.className = 'cursor';
    cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<div class="cursor-in"><svg viewBox="0 0 40 40"><use href="#blossom"/></svg></div>';
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur); document.body.appendChild(dot);
    root.classList.add('has-cursor');
    var mx = -100, my = -100, cx = -100, cy = -100, running = false;
    var hoverSel = 'a, button, [role="button"], .frame, .pills li, .tags li, .clink, input, textarea, select, label';
    function loop() {
      var k = reduced ? 1 : 0.2;
      cx += (mx - cx) * k; cy += (my - cy) * k;
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      if (Math.abs(mx - cx) > 0.1 || Math.abs(my - cy) > 0.1) requestAnimationFrame(loop); else running = false;
    }
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      cur.classList.add('on'); dot.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      cur.classList.toggle('hover', !!(e.target.closest && e.target.closest(hoverSel)));
    });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); dot.classList.remove('on'); });
    document.addEventListener('mousedown', function (e) {
      cur.classList.add('down');
      if (reduced) return;
      for (var b = 0; b < 6; b++) {
        var s = document.createElement('i'); s.className = 'burst';
        var ang = (Math.PI * 2 * b) / 6 + Math.random() * 0.5, dist = 26 + Math.random() * 22;
        s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
        s.style.setProperty('--bx', (Math.cos(ang) * dist) + 'px');
        s.style.setProperty('--by', (Math.sin(ang) * dist) + 'px');
        document.body.appendChild(s);
        setTimeout(function (el) { el.remove(); }, 950, s);
      }
    });
    document.addEventListener('mouseup', function () { cur.classList.remove('down'); });
  }

  reduceMQ.addEventListener && reduceMQ.addEventListener('change', function (e) { reduced = e.matches; layoutChapters(); onScroll(); });
})();
