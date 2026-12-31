/* ==========================================================================
   WARHEAD '85 (v1.1.0) — Interactive Boss Radar, OS Hydration & OST Player
   Zero Dependencies · Progressive Enhancement
   ========================================================================== */

(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  // --------------------------------------------------------------------------
  // 1. Copy SHA-256 Buttons
  // --------------------------------------------------------------------------
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('.copy-btn');
    if (!btn) return;
    var val = btn.getAttribute('data-copy') || '';
    var label = btn.getAttribute('data-label') || 'Checksum';
    if (!val) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () {
        showToast(label + ' copied');
      }).catch(function () {
        showToast('SHA-256: ' + val.slice(0, 16) + '...');
      });
    } else {
      showToast('SHA-256: ' + val.slice(0, 16) + '...');
    }
  });

  // --------------------------------------------------------------------------
  // 2. Interactive 3-Phase Boss Threat Radar (Selection-Follows-Focus Tabs)
  // --------------------------------------------------------------------------
  var PHASES = {
    '1': {
      tabId: 'tabPhase1',
      src: 'assets/bosses/omega-p1.webp',
      alt: 'Omega-Mech Dreadnought Phase 1 sprite in full heavy armor',
      hp: 100,
      subtitle: 'P1: ARMORED ASSAULT',
      badge: 'HULL ARMORED · BLAST DOORS LOCKED',
      badgeClass: 'threat-badge threat-badge--p1',
      attacks: 'Twin Plasma Volley · Jump-Slam Shockwave',
      glow: 'radial-gradient(circle at 50% 52%, rgba(38,230,255,0.22), transparent 64%)'
    },
    '2': {
      tabId: 'tabPhase2',
      src: 'assets/bosses/omega-p2.webp',
      alt: 'Omega-Mech Dreadnought Phase 2 sprite with exposed glowing red nuclear core',
      hp: 64,
      subtitle: 'P2: NUCLEAR CORE EXPOSED',
      badge: 'RED CORE EXPOSED · 1.8x CRIT',
      badgeClass: 'threat-badge threat-badge--p2',
      attacks: 'Danger-Zone Barrage · Laser Lock-On',
      glow: 'radial-gradient(circle at 50% 52%, rgba(211,47,47,0.30), transparent 64%)'
    },
    '3': {
      tabId: 'tabPhase3',
      src: 'assets/bosses/omega-p3.webp',
      alt: 'Omega-Mech Dreadnought Phase 3 sprite in critical warhead overdrive meltdown',
      hp: 28,
      subtitle: 'P3: WARHEAD OVERDRIVE',
      badge: 'MELTDOWN · 2.0x OVERHEAT WINDOW',
      badgeClass: 'threat-badge threat-badge--p3',
      attacks: 'Sweeping Orbital Beam · Critical Core',
      glow: 'radial-gradient(circle at 50% 52%, rgba(255,179,0,0.30), transparent 64%)'
    }
  };

  var bossTabs = Array.prototype.slice.call(document.querySelectorAll('.boss-tab'));
  var spriteEl = document.getElementById('bossSprite');
  var subtitleEl = document.getElementById('bossPhaseSubtitle');
  var badgeEl = document.getElementById('bossThreatBadge');
  var hpLabelEl = document.getElementById('bossHpLabel');
  var hpFillEl = document.getElementById('bossHpFill');
  var hpWrapEl = document.getElementById('bossHpBarWrap');
  var attacksEl = document.getElementById('bossAttacks');
  var glowEl = document.getElementById('bossCoreGlow');
  var panelEl = document.getElementById('bossRadarPanel');

  function selectBossPhase(tab, moveFocus) {
    var key = tab.getAttribute('data-phase');
    var data = PHASES[key];
    if (!data || !spriteEl) return;

    bossTabs.forEach(function (t) {
      var active = t === tab;
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
    });

    spriteEl.src = data.src;
    spriteEl.alt = data.alt;
    subtitleEl.textContent = data.subtitle;
    badgeEl.textContent = data.badge;
    badgeEl.className = data.badgeClass;
    hpLabelEl.textContent = 'HP ' + data.hp + '%';
    hpFillEl.style.width = data.hp + '%';
    hpWrapEl.setAttribute('aria-valuenow', String(data.hp));
    attacksEl.textContent = data.attacks;
    glowEl.style.background = data.glow;
    panelEl.setAttribute('aria-labelledby', data.tabId);

    if (moveFocus) tab.focus();
  }

  bossTabs.forEach(function (tab, idx) {
    tab.addEventListener('click', function () {
      selectBossPhase(tab, false);
    });
    tab.addEventListener('keydown', function (ev) {
      var nextIdx = -1;
      if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % bossTabs.length;
      else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + bossTabs.length) % bossTabs.length;
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = bossTabs.length - 1;
      if (nextIdx >= 0) {
        ev.preventDefault();
        selectBossPhase(bossTabs[nextIdx], true);
      }
    });
  });

  // Preload Phase 1 & 3 sprites quietly after load so phase switching is instant
  window.addEventListener('load', function () {
    ['assets/bosses/omega-p1.webp', 'assets/bosses/omega-p3.webp'].forEach(function (src) {
      var img = new Image();
      img.src = src;
    });
  });

  // --------------------------------------------------------------------------
  // 3. Smart OS Detection & downloads.json Progressive Hydration
  // --------------------------------------------------------------------------
  function detectOS() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = (navigator.platform || '').toLowerCase();
    if (ua.indexOf('mac') !== -1 || plat.indexOf('mac') !== -1) return 'macos';
    if (ua.indexOf('win') !== -1 || plat.indexOf('win') !== -1) return 'windows';
    if (ua.indexOf('linux') !== -1 || ua.indexOf('x11') !== -1 || ua.indexOf('steamos') !== -1) return 'linux';
    return 'macos';
  }

  var detectedOS = detectOS();
  var osCards = document.querySelectorAll('.dl-card[data-os]');
  osCards.forEach(function (card) {
    var match = card.getAttribute('data-os') === detectedOS;
    card.classList.toggle('is-recommended', match);
    var tag = card.querySelector('.dl-detected-tag');
    if (tag) tag.hidden = !match;
  });

  var heroCta = document.getElementById('heroDownloadCta');
  var heroTitle = document.getElementById('heroCtaTitle');
  var heroSub = document.getElementById('heroCtaSub');

  fetch('downloads.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (manifest) {
      if (!manifest || !manifest.platforms) return;

      ['macos', 'windows', 'linux'].forEach(function (osKey) {
        var info = manifest.platforms[osKey];
        var card = document.querySelector('.dl-card[data-os="' + osKey + '"]');
        if (!info || !card || !info.primary) return;

        var sizeBadge = card.querySelector('[data-field="size"]');
        if (sizeBadge) sizeBadge.textContent = info.primary.size;

        var primaryLink = card.querySelector('[data-field="primary"]');
        if (primaryLink) {
          primaryLink.href = info.primary.file;
          var span = primaryLink.querySelector('span');
          if (span) span.textContent = info.primary.label;
        }

        var secondaryLink = card.querySelector('[data-field="secondary"]');
        if (secondaryLink && info.secondary) {
          secondaryLink.href = info.secondary.file;
          secondaryLink.textContent = info.secondary.label;
        }

        var shaShort = card.querySelector('[data-field="sha-short"]');
        var copyBtn = card.querySelector('.copy-btn');
        if (info.primary.sha256) {
          var s = info.primary.sha256;
          if (shaShort) shaShort.textContent = 'sha256: ' + s.slice(0, 12) + '...' + s.slice(-7);
          if (copyBtn) copyBtn.setAttribute('data-copy', s);
        }
      });

      var rec = manifest.platforms[detectedOS];
      if (rec && rec.primary && heroCta && heroTitle && heroSub) {
        heroCta.href = rec.primary.file;
        heroTitle.textContent = 'DOWNLOAD FOR ' + rec.name.toUpperCase().split(' ')[0];
        heroSub.textContent = 'v' + manifest.version + ' · ' + rec.primary.size + ' · Free & Zero DRM';
      }
    })
    .catch(function () {
      // Static HTML fallback cards remain 100% functional
    });

  // --------------------------------------------------------------------------
  // 4. Optional Lazy-Loaded 80s Metal OST Player (Never Autoplays)
  // --------------------------------------------------------------------------
  var TRACKS = [
    { title: '01 · WARHEAD THEME', src: 'assets/audio/ost_menu.m4a' },
    { title: '02 · JUNGLE THUNDER', src: 'assets/audio/ost_jungle.m4a' },
    { title: '03 · IRON PEAK', src: 'assets/audio/ost_mountain.m4a' },
    { title: '04 · VOLCANIC CITADEL', src: 'assets/audio/ost_citadel.m4a' },
    { title: '05 · OMEGA-MECH BOSS', src: 'assets/audio/ost_boss.m4a' }
  ];

  var ostToggleBtn = document.getElementById('ostToggleBtn');
  var ostBar = document.getElementById('ostBar');
  var ostPlayPause = document.getElementById('ostPlayPause');
  var ostNext = document.getElementById('ostNext');
  var ostClose = document.getElementById('ostClose');
  var ostTrackName = document.getElementById('ostTrackName');
  var audio = null;
  var trackIdx = 0;

  function ensureAudio() {
    if (!audio) {
      audio = new Audio();
      audio.volume = 0.55;
      audio.addEventListener('ended', function () {
        loadTrack((trackIdx + 1) % TRACKS.length, true);
      });
    }
  }

  function loadTrack(idx, playNow) {
    ensureAudio();
    trackIdx = idx;
    var tr = TRACKS[trackIdx];
    audio.src = tr.src;
    if (ostTrackName) ostTrackName.textContent = tr.title;
    if (playNow) {
      audio.play().then(function () {
        if (ostPlayPause) ostPlayPause.textContent = 'PAUSE';
      }).catch(function () {});
    }
  }

  if (ostToggleBtn && ostBar) {
    ostToggleBtn.addEventListener('click', function () {
      var opening = ostBar.hidden;
      ostBar.hidden = !opening;
      ostToggleBtn.setAttribute('aria-pressed', String(opening));
      if (opening) {
        loadTrack(trackIdx, true);
      } else if (audio) {
        audio.pause();
        if (ostPlayPause) ostPlayPause.textContent = 'PLAY';
      }
    });
  }

  if (ostPlayPause) {
    ostPlayPause.addEventListener('click', function () {
      ensureAudio();
      if (!audio.src) {
        loadTrack(trackIdx, true);
        return;
      }
      if (audio.paused) {
        audio.play().then(function () { ostPlayPause.textContent = 'PAUSE'; }).catch(function () {});
      } else {
        audio.pause();
        ostPlayPause.textContent = 'PLAY';
      }
    });
  }

  if (ostNext) {
    ostNext.addEventListener('click', function () {
      loadTrack((trackIdx + 1) % TRACKS.length, true);
    });
  }

  if (ostClose && ostBar && ostToggleBtn) {
    ostClose.addEventListener('click', function () {
      ostBar.hidden = true;
      ostToggleBtn.setAttribute('aria-pressed', 'false');
      if (audio) audio.pause();
      if (ostPlayPause) ostPlayPause.textContent = 'PLAY';
    });
  }
})();
