// ==UserScript==
// @name         Dot Ads
// @namespace    http://tampermonkey.net/
// @version      3.0
// @description  Chặn quảng cáo với một chạm.
// @match        *://*/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.getValue
// @grant        GM.setValue
// @grant        GM_listValues
// @grant        GM.listValues
// @grant        GM_deleteValue
// @grant        GM.deleteValue
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        unsafeWindow
// @connect      fonts.googleapis.com
// @connect      fonts.gstatic.com
// @run-at       document-start
// ==/UserScript==
(async function () {
  'use strict';
  // Có trình quản lý (như Cipahi) đưa vào một window giả, gọi hàm gốc trên đó là lỗi: luôn dùng cửa sổ thật
  const window = document.defaultView;
  const CONFIG = {
    allow: ['microsoft.com', 'windows.com', 'windowsupdate.com', 'wikipedia.org','facebook.com','messenger.com','instagram.com','youtube.com'],
    names: ['smartbanner', 'app-banner', 'cookie-popup', '*adsbygoogle*'],
    texts: ['Tải ứng dụng', 'Quảng cáo'],
    hosts: [],
    links: ['tinyurl', 'bit.ly', 'cutt.ly', 'shorturl', 'bet', 'win', '88', '789', 'nhacai', 'casino', 'jackpot'],
    appAllow: [],
    frames: true,
    antiAdblock: true,
    playerAds: true,
    onboarding: true,
    welcomeReplay: false
  };
  let uiBusy = false, uiMoving = false;
  const every = (ms, fn, always) => setInterval(() => { if (!document.hidden && !uiMoving && (always || !uiBusy)) fn(); }, ms);
  function adSuspect(h, p, q, port, nav) {
    if (!h) return false;
    if (/^(localhost|.+\.(local|lan|internal))$|^(10|127)\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^169\.254\.|^\[(::1|fe80|fc|fd)/.test(h)) return false;
    const GN = /(^|[.\-])(\d*bet\d*|nhacai\w*|casino\w*|jackpot\w*|xoso\w*|soicau\w*|sbobet|1xbet|8xbet|12bet|188bet|fb88|w88|m88|jun88|hi88|vn88|sv88|me88|bong88|kubet\w*|789club|go88|b52club|sunwin|hitclub|rikvip|v9bet|iwin)([.\-]|$)/.test(h);
    const GX = /(^|[.\-])((\d{2,4}(bet|win|club|vip|play))|((bet|vip)\d{2,4}))/.test(h);
    if (nav === 'gamble') return GN || GX;
    if (nav ? (GN || GX) : GN) return true;
    if (/doubleclick|googlesyndication|google(adservices|tagservices)|taboola|outbrain|mgid|revcontent|criteo|pubmatic|rubiconproject|openx\.net|adnxs|adsrvr|casalemedia|indexww|bidswitch|rtbhouse|amazon-adsystem|(^|\.)zedo\.|(^|\.)an\.yandex\.|exo(click|srv)|juicyads|pop(ads|cash|cdn)|propellerads|onclkds|(^|[.\-])ad-?(sterra|cash|maven|skeeper|form|now|tng|stune|spyglass|tima|colony|delivery)|hilltopads|trafficjunky|trafficstars|trafficfactory|tsyndicate|mondiad|rich(push|ads)|push(nami|ails)|bidvertiser|yllix|monetag|acscdn|realsrv|magsrv|tmrjmp|plugrush|eclick\.vn|a-ads|adf\.ly|shorte\.st|ouo\.io|linkvertise|applovin|coinzilla|galaksion|evadav|rollerads|zeropark|dolohen|jads\.co|cpmstar/.test(h)) return true;
    if (!nav) return /\/(pagead|adsbygoogle|aclib|popunder|pop-under|clickunder|popmagic)/.test(p) || /utm_medium=pop/.test(q);
    let s = 0, sf = 0;
    const L = h.split('.'), tld = L[L.length - 1];
    const cc = L.length > 2 && tld.length === 2 && /^(co|com|net|org|gov|edu|ac)$/.test(L[L.length - 2]);
    const sld = L[L.length - (cc ? 3 : 2)] || '';
    const cnt = (str, re) => (str.match(re) || []).length;
    const safe = /(^|\.)(google\.com|googleapis\.com|gstatic\.com|googleusercontent\.com|youtube\.com|youtube-nocookie\.com|ytimg\.com|facebook\.com|fbcdn\.net|instagram\.com|twitter\.com|x\.com|twimg\.com|tiktok\.com|zalo\.me|zaloapp\.com|zdn\.vn|github\.com|githubusercontent\.com|github\.io|wikipedia\.org|wikimedia\.org|cloudflare\.com|jsdelivr\.net|unpkg\.com|jquery\.com|bootstrapcdn\.com|fontawesome\.com|recaptcha\.net|hcaptcha\.com|paypal\.com|stripe\.com|vnpay\.vn|momo\.vn|apple\.com|microsoft\.com|live\.com|discord\.com|gravatar\.com|wp\.com)$/.test(h);
    if (!safe) {
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.charAt(0) === '[') sf += 3;
      else {
        if (/adserv|vertising|pop(under|magic)|onclick|click(adu|adilla|aine|under)|cpm|(performance|creative)format|profitablegate|exchangeclear|bet365|nhacai|casino/.test(h) ||
          /(^|[.\-_])(ads?|adv|advert\w*|adx|adtech|adsrv|banners?|popups?|cpm|rtb|vast|vpaid|prebid)\d*([.\-_]|$)/.test(h)) s += 3;
        if (!/(^|\.)(cloudfront\.net|amazonaws\.com|azureedge\.net|akamaihd\.net|akamaized\.net|fastly\.net|b-cdn\.net|herokuapp\.com|vercel\.app|netlify\.app|pages\.dev|workers\.dev)$/.test(h) &&
          L.slice(0, -1).some(l => l.length >= 10 && !/^xn--/.test(l) && ((cnt(l, /\d/g) >= 3 && /[a-z]/.test(l)) || !/[aeiouy]/.test(l)))) sf += 2;
        if (/(^|\.)xn--/.test(h)) sf += 2;
        if (/^(xyz|top|click|icu|buzz|monster|cfd|sbs|rest|cam|bid|loan|win|stream|download|gq|tk|ml|cf|ga|cyou|quest|pw|su)$/.test(tld)) sf += 1.5;
        if (cnt(sld, /-/g) >= 3) sf += 1;
        if (L.length >= 5) sf += 1;
      }
      if (port && port !== '80' && port !== '443') sf += 1.5;
    }
    if (/\/(pagead|adsbygoogle|aclib|popunder|pop-under|clickunder|popmagic|prebid|adserv|advert|doubleclick)|utm_medium=pop/.test(p + q)) s += 3;
    else if (/\/(ads?|banners?|tracking)([\/._?-]|$)/.test(p + q)) s += 2;
    if (/[?&](zone_?id|campaign_?id|click_?id|sub_?id|pub(lisher)?_?id|ad_?unit|ad_?id|creative_?id|placement_?id|cpm)=/.test(q)) s += 2;
    return (s + sf) >= 4;
  }
  function appSchemeOf(u, allow) {
    if (u == null) return '';
    const s = String(u).replace(/[\t\n\r]/g, '').replace(/^[\u0000-\u0020]+/, '');
    const m = /^([a-z][a-z0-9+.\-]*):/i.exec(s);
    if (!m) return '';
    if (/^[^:]*:\d+([\/?#]|$)/.test(s)) return '';
    const sc = m[1].toLowerCase();
    if (/^(https?|mailto|tel|sms|smsto|javascript|data|blob|about|file|ftp|wss?|view-source|chrome|chrome-extension|moz-extension|safari-web-extension|webcal)$/.test(sc)) return '';
    if (allow && allow.indexOf(sc) >= 0) return '';
    return sc;
  }
  const siteBase = h => {
    h = String(h || '').toLowerCase().replace(/\.$/, '');
    if (!h || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.charAt(0) === '[') return h;
    const L = h.split('.');
    if (L.length < 2) return h;
    const tld = L[L.length - 1];
    const cc = L.length > 2 && tld.length === 2 && /^(co|com|net|org|gov|edu|ac)$/.test(L[L.length - 2]);
    const reg = L.slice(cc ? -3 : -2).join('.');
    const sld = L[L.length - (cc ? 3 : 2)] || '';
    if (sld.length < 4) return reg;
    if (/^(github|githubusercontent|cloudfront|amazonaws|azureedge|akamaihd|akamaized|fastly|herokuapp|vercel|netlify|pages|workers|blogspot|blogger|wordpress|appspot|firebaseapp|weebly|wixsite|googleusercontent|sharepoint|pythonanywhere|glitch|onrender|neocities|000webhostapp|infinityfreeapp)$/.test(sld)) return L.slice(cc ? -4 : -3).join('.');
    return sld;
  };
  const URLISH = /^(https?:)?\/\/|^www\./i;
  const normLink = v => {
    v = String(v == null ? '' : v).trim();
    if (!URLISH.test(v)) return v;
    try {
      const o = new URL(/^www\./i.test(v) ? 'https://' + v : v.replace(/^\/\//, 'https://'));
      let s = o.hostname.replace(/^www\./i, '') + o.pathname + o.search;
      if (!o.search) s = s.replace(/\/+$/, '');
      return s.toLowerCase();
    } catch (e) { return v; }
  };
  const hostKey = h => String(h || '').toLowerCase().replace(/^www\./, '');
  const QC_KEY_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+\/[^\s\/][^\s]*$/i;
  const isQcKey = k => QC_KEY_RE.test(String(k || ''));
  const qcKeyOf = u => {
    try {
      const o = new URL(String(u), location.href);
      if (!/^https?:$/.test(o.protocol)) return '';
      const keepQ = !/\.[a-z0-9]{2,5}$/i.test(o.pathname);
      const k = (o.hostname.replace(/^www\./i, '') + o.pathname + (keepQ ? o.search : '')).toLowerCase();
      return isQcKey(k) ? k : '';
    } catch (e) { return ''; }
  };
  const DOT_SIDE = 'left', DOT_X = 18, DOT_Y = 14;
  const COLOR_GREEN = { hex: '#1fff6a', rgb: '31,255,106', ac: '#34d36b', acRgb: '52,211,107', ink: '#04230f' };
  const COLOR_RANDOM = (() => {
    const HK = 'gdar_hist', HIST_N = 10, MIN_DIST = 140, W_MIN = .5, W_MAX = .65;
    const R = Math.random, shuf = a => a.sort(() => R() - .5);
    const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const mkBase = () => shuf([255, 0, Math.round(R() * 255)]);
    let hist = [];
    try { hist = JSON.parse(localStorage.getItem(HK)) || []; } catch (e) {}
    hist = (Array.isArray(hist) ? hist : []).filter(c => Array.isArray(c) && c.length === 3 && c.every(Number.isFinite)).slice(-HIST_N);
    const far = c => hist.every(h => dist(c, h) >= MIN_DIST);
    let base = null, best = null, bestD = -1;
    for (let i = 0; i < 60 && !base; i++) {
      const c = mkBase();
      if (far(c)) base = c;
      else {
        const d = Math.min(...hist.map(h => dist(c, h)));
        if (d > bestD) { bestD = d; best = c; }
      }
    }
    base = base || best || mkBase();
    try {
      if (window.self === window.top) {
        hist.push(base);
        localStorage.setItem(HK, JSON.stringify(hist.slice(-HIST_N)));
      }
    } catch (e) {}
    const w = W_MIN + R() * (W_MAX - W_MIN);
    const c = base.map(v => Math.round(v + (255 - v) * w));
    const ink = hex(base.map(v => Math.round(v * .12)));
    return { hex: hex(c), rgb: c.join(','), ac: hex(c), acRgb: c.join(','), ink };
  })();
  const IS_FRAME = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  if (IS_FRAME && CONFIG.frames === false) return;
  if (location.protocol === 'about:' || window.__gdarLoaded) return;
  window.__gdarLoaded = true;
  const on0 = EventTarget.prototype.addEventListener, onTap = (t, f, o) => on0.call(window, t, f, o);
  if (!document.documentElement) {
    await new Promise(res => {
      const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); res(); } });
      mo.observe(document, { childList: true });
    });
  }
  const APP_ALLOW = (CONFIG.appAllow || []).map(x => String(x).toLowerCase().replace(/:.*$/, '')).filter(Boolean);
  const LEGACY_SITE_KEY = 'gdar_rules', CACHE_KEY = 'gdar_cache', HOST = location.hostname, SITE_PREFIX = 'site:';
  const BASE = siteBase(HOST);
  const HOLD_MS = 400, RED_MS = 150, MOVE_TOL = 10;
  const ATTR = 'data-gdar', INV_ATTR = 'data-gdar-inv', PICK_ATTR = 'data-gdar-pick', PRESS_ATTR = 'data-gdar-press';
  const LNK_ATTR = 'data-gdar-lk', TOUCH_ATTR = 'data-gdar-t', LNK_HREF = 'data-gdar-href', IMG_ATTR = 'data-gdar-im', GUARD_ATTR = 'data-gdar-g';
  const Q_ATTR = 'data-gdar-q', MARK = 'data-gdar-m', OK_ATTR = 'data-gdar-ok', PA_ATTR = 'data-gdar-pa', PICKED_ATTR = 'data-gdar-picked';
  const QC_ATTR = 'data-gdar-qc', QCL_ATTR = 'data-gdar-qcl', QCW_ATTR = 'data-gdar-qcw';
  const DECIDE_MS = 160, GUARD_MS = 20000, WATCH_MS = 3000, INV_SCAN_MS = 20, MEDIA_SWEEP_MS = 25, LEARN_MAX = 40;
  const AUTO_WORDS = ['ad', 'ads', 'adv', 'popup', 'banner', 'app-download', 'float-ad', 'float-ads', 'floating-ad', 'float-banner', 'floating-banner'];
  const NAME_RE = /^\*?[\w-]+\*?$/;
  const INV_SEL = 'a[href],area[href],iframe';
  const MEDIA_SEL = 'video,audio';
  const MEDIA_IN = 'img,video,canvas,svg,picture,iframe,input,button,textarea,select,audio,object,embed';
  const HIDE = 'display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important';
  const QHIDE = 'clip-path:inset(100%)!important;-webkit-clip-path:inset(100%)!important;pointer-events:none!important';
  const NOT_ME = ':not(html,body,#gdar-host)';
  const NOT_POPUP_TAG = /^(HEAD|BODY|HTML|SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE|MAIN|HEADER|FOOTER|NAV|ARTICLE|FORM)$/;
  const NOT_PICK = /^(HTML|BODY|HEAD)$/;
  const STOP_ID = /^(app|root|main|__next|__nuxt|wrapper|page|content|container)$/i;
  const SKIP_TAG = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/;
  const DYN_RE = /\d{4,}|^gdar/i;
  const ATTRS = ['alt', 'title', 'aria-label'];
  const ATTR_SEL = ATTRS.map(a => `[${a}]`).join(',');
  const MSG = '__dotads';
  const ANTI = CONFIG.antiAdblock !== false;
  const PLAYER_ADS = CONFIG.playerAds !== false;
  const K3 = ['sel', 'txt', 'lnk'];
  const AD_PLAYER = '.jwplayer.jw-flag-ads,.jwplayer.jw-flag-ads-vpaid,.jwplayer.jw-flag-ads-googleima,.video-js.vjs-ad-playing,.video-js.vjs-ad-loading,[class*="ad-playing" i],[class*="ad-showing" i]';
  const AD_SKIP_SEL = '.jw-skip,.jw-skippable,.videoAdUiSkipButton,.ima-skip-button,.vjs-skip-button,[class*="skip-ad" i],[class*="ad-skip" i],[class*="skipad" i],[class*="skip-button" i]';
  const SKIP_TXT = /^\s*(bỏ qua|skip)(\s+(quảng cáo|qc|ad|ads|advertisement))?\s*[›»>▶⏭]*\s*$/i;
  const HAS = (() => { try { document.createDocumentFragment().querySelector(':has(a)'); return true; } catch (e) { return false; } })();
  const PLAYER_IFR = 'iframe[allowfullscreen],iframe[allow*="fullscreen" i],iframe[src*="player" i],iframe[src*="embed" i],iframe[src*="stream" i],iframe[src*="video" i],iframe[src*="m3u8" i],iframe[src*="/play" i]';
  const PLAYER_LIB = '.jwplayer,.plyr,.video-js,.art-video-player,.artplayer-app,.dplayer,.fp-player,.flowplayer,.mejs__container,.shaka-video-container,.oplayer';
  const PLAYER_CLS = PLAYER_LIB + ',.vjs-tech,[class*="player" i],[id*="player" i],[class*="embed" i],[id*="embed" i],' + PLAYER_IFR + ',video';
  const PLAYER_HAS = 'video,' + PLAYER_IFR + ',' + PLAYER_LIB + ',[class*="player" i],[id*="player" i],[class*="embed" i],[id*="embed" i]';
  const PLAYER_CTX = PLAYER_LIB + ',[class*="player" i],[id*="player" i]';
  const inPlayer = el => { try { return !!(el && el.closest && el.closest(PLAYER_CTX)); } catch (e) { return false; } };
  const NOT_PLAYER = ANTI
    ? `:not(${PLAYER_CLS})` + (HAS ? `:not(:has(${PLAYER_HAS}))` : '')
    : ':not(iframe[allowfullscreen],video)';
  const BAIT_RE = /(^|[\s_-])(adsbox|ad-?(banner|box|unit|slot|placement|container|block|zone|holder)s?|banner-?ads?|text-?ads?|textad|pub_\d+x\d+m?|adsbygoogle|ad-?\d+x\d+|google-?ads?|adbox|ads?|adv|advert\w*|sponsor\w*|bait)([\s_-]|$)/i;
  const WALL_RE = /ad[\s-]?block|ads?[\s-]?blocker|anti[\s-]?ad|chặn\s+quảng\s+cáo|trình\s+chặn|tắt\s+(trình\s+)?(chặn|adblock)|(turn|switch)\s+off\s+(your\s+)?ad|disable\s+(your\s+)?ad|whitelist\s+(this|our)\s+site/i;
  const SUSPECT = [
    'dialog', '[role=dialog]', '[role=alertdialog]', '[aria-modal=true]', 'iframe',
    ...['popup', 'pop-up', 'modal', 'overlay', 'lightbox', 'interstitial', 'backdrop', 'dialog']
      .flatMap(w => [`[id*="${w}" i]`, `[class*="${w}" i]`]),
    ...['mask', 'promo', 'welcome', 'announce', 'swal', 'drawer'].map(w => `[class*="${w}" i]`),
    '[class~="fixed"]', '[class*="inset-0"]', '[class*="z-50"]', '[class*="z-["]', '[class*="z-9"]',
    '[style*="fixed" i]', '[style*="2147483" i]'
  ].join(',');
  const hasGM = typeof GM !== 'undefined' && GM;
  const gmGet = (hasGM && typeof GM.getValue === 'function') ? (k, d) => GM.getValue(k, d)
    : (typeof GM_getValue === 'function' ? (k, d) => Promise.resolve(GM_getValue(k, d)) : null);
  const gmSet = (hasGM && typeof GM.setValue === 'function') ? (k, v) => GM.setValue(k, v)
    : (typeof GM_setValue === 'function' ? (k, v) => Promise.resolve(GM_setValue(k, v)) : null);
  const gmDel = (hasGM && typeof GM.deleteValue === 'function') ? k => GM.deleteValue(k)
    : (typeof GM_deleteValue === 'function' ? k => Promise.resolve(GM_deleteValue(k)) : null);
  const gmList = async () => {
    try {
      if (hasGM && typeof GM.listValues === 'function') return (await GM.listValues()) || [];
      if (typeof GM_listValues === 'function') return (await Promise.resolve(GM_listValues())) || [];
    } catch (e) {}
    return [];
  };
  const GMOK = !!(gmGet && gmSet);
  const FONT_FAMILY = 'Dot Ads Sans';
  const FONT_CSS_URL = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@200..800&display=swap';
  const FONT_CACHE_KEY = 'fontcache:pjs3';
  const gmXhr = (typeof GM_xmlhttpRequest === 'function') ? GM_xmlhttpRequest
    : (hasGM && typeof GM.xmlHttpRequest === 'function' ? GM.xmlHttpRequest.bind(GM) : null);
  const xhrGet = (url, type) => new Promise((res, rej) => {
    if (!gmXhr) { rej(new Error('no-xhr')); return; }
    try {
      gmXhr({
        method: 'GET', url, responseType: type || 'text', timeout: 20000,
        onload: r => ((r.status >= 200 && r.status < 300) ? res(r.response) : rej(new Error('http ' + r.status))),
        onerror: () => rej(new Error('net')),
        ontimeout: () => rej(new Error('timeout')),
        onabort: () => rej(new Error('abort'))
      });
    } catch (e) { rej(e); }
  });
  const b64enc = buf => {
    const u = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const b64dec = str => {
    const s = atob(str), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u.buffer;
  };
  const readFontCache = async () => {
    if (!GMOK) return null;
    try {
      let v = await gmGet(FONT_CACHE_KEY, null);
      if (typeof v === 'string') v = JSON.parse(v);
      return (v && fontValid(v.f)) ? v.f : null;
    } catch (e) { return null; }
  };
  const fontKeep = r => !/U\+04(00|60)/i.test(r || '');
  const fontValid = l => Array.isArray(l) && l.some(f => f && /U\+0102/i.test(f.r || '')) && l.some(f => f && /U\+0000/i.test(f.r || ''));
  const fetchFontData = async (url = FONT_CSS_URL) => {
    const css = await xhrGet(url, 'text');
    const out = [];
    for (const b of (String(css).match(/@font-face\s*\{[^}]*\}/g) || [])) {
      const u = /url\(\s*['"]?([^)'"]+)['"]?\s*\)/.exec(b);
      if (!u) continue;
      const ur = /unicode-range:\s*([^;]+);/.exec(b), w = /font-weight:\s*([^;]+);/.exec(b);
      const r = ur ? ur[1].trim() : '';
      if (!fontKeep(r)) continue;
      try { out.push({ r, w: w ? w[1].trim() : '200 800', d: b64enc(await xhrGet(u[1], 'arraybuffer')) }); } catch (e) {}
    }
    return out;
  };
  let fontLinkEl = null;
  const fontFallbackLink = () => {
    try {
      if (fontLinkEl && fontLinkEl.isConnected) return;
      fontLinkEl = document.createElement('link');
      fontLinkEl.rel = 'stylesheet';
      fontLinkEl.href = FONT_CSS_URL;
      (document.head || document.documentElement).appendChild(fontLinkEl);
    } catch (e) {}
  };
  let fontStarted = false, fontOk = false, fontTry = 0;
  const fontFaces = [];
  const fontApply = (list, family = FONT_FAMILY) => {
    let n = 0;
    list.forEach(it => tryQ(() => {
      const d = { weight: it.w || '200 800', style: 'normal', display: 'swap' };
      if (it.r) d.unicodeRange = it.r;
      const f = new FontFace(family, b64dec(it.d), d);
      document.fonts.add(f);
      fontFaces.push(f);
      tryQ(() => f.load().catch(() => {}));
      n++;
    }));
    return n;
  };
  async function loadFont() {
    if (fontStarted || IS_FRAME) return;
    fontStarted = true;
    const go = async () => {
      if (fontOk) return;
      try {
        if (!document.fonts || typeof FontFace !== 'function') throw new Error('nofont');
        let list = await readFontCache();
        if (!fontValid(list)) {
          list = await fetchFontData();
          if (fontValid(list) && GMOK) gmSet(FONT_CACHE_KEY, JSON.stringify({ t: Date.now(), f: list })).catch(() => {});
        }
        if (fontValid(list) && fontApply(list)) fontOk = true;
      } catch (e) {}
      if (!fontOk) {
        fontFallbackLink();
        if (fontTry < 4) setTimeout(go, [2000, 6000, 15000, 40000][fontTry++]);
      }
    };
    go();
  }
  const TITLE_CSS_URL = 'https://fonts.googleapis.com/css2?family=Unbounded:wght@200..900&display=swap';
  let titleFontOk = false;
  async function loadTitleFont() {
    if (titleFontOk) return;
    try {
      const list = await fetchFontData(TITLE_CSS_URL);
      titleFontOk = fontValid(list) && fontApply(list, 'Dot Ads Display') > 0;
      await document.fonts.load("700 24px 'Dot Ads Display'", 'Chào mừng đến');
    } catch (e) {}
  }
  every(3000, () => { if (fontOk) fontFaces.forEach(f => tryQ(() => { if (!document.fonts.has(f)) document.fonts.add(f); })); }, true);
  const gmGetSync = k => {
    try {
      if (typeof GM_getValue !== 'function') return null;
      let v = GM_getValue(k, null);
      if (v && typeof v.then === 'function') return null;
      if (typeof v === 'string') v = JSON.parse(v);
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  };
  const DEF_SET = { on: true, auto: true, pick: true, links: true, pop: true, rnd: true, hold: 1 };
  const DEF_RULES = () => ({ sel: [], txt: [], lnk: [] });
  const DEF_LEARN = () => ({ l: [], p: [] });
  const strArr = a => (Array.isArray(a) ? a.filter(x => typeof x === 'string') : []);
  const count = o => o.sel.length + o.txt.length + o.lnk.length;
  const normSet = o => {
    const s = Object.assign({}, DEF_SET, o);
    if (o && 'ovl' in o) s.pop = !!(s.pop || o.ovl);
    ['ovl', 'light', 'sus', 'deep'].forEach(k => delete s[k]);
    s.hold = Math.min(3.5, Math.max(.5, Math.round(s.hold * 2) / 2 || 1));
    return s;
  };
  // Trang web sửa được localStorage: chỉ dùng làm kho dự phòng khi không có GM
  const lsGet = k => { if (GMOK) return null; try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const lsSet = (k, v) => { if (GMOK) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const normRules = o => {
    const r = DEF_RULES();
    K3.forEach(k => { r[k] = strArr(o && o[k]); });
    r.lnk = [...new Set(r.lnk.map(normLink).filter(Boolean))];
    if (o && o._t) r._t = o._t;
    return r;
  };
  const ts = o => (o && +o._t) || 0;
  const normLearn = o => {
    const r = DEF_LEARN();
    if (o && Array.isArray(o.l)) r.l = o.l.filter(x => x && typeof x.s === 'string' && typeof x.k === 'string' && x.v === 2).slice(-LEARN_MAX);
    r.p = strArr(o && o.p).filter(Boolean).slice(-LEARN_MAX);
    return r;
  };
  const mergeRules = (dst, src, replace) => {
    const n = normRules(src);
    let added = 0;
    K3.forEach(k => {
      if (replace) { dst[k] = n[k].slice(); added++; }
      else n[k].forEach(v => { if (!dst[k].includes(v)) { dst[k].push(v); added++; } });
    });
    return added;
  };
  const mergeLearn = (dst, src) => {
    const n = normLearn(src);
    let added = 0;
    n.l.forEach(x => { if (!dst.l.some(y => y.s === x.s && y.k === x.k)) { dst.l.push(x); added++; } });
    n.p.forEach(x => { if (!dst.p.includes(x)) { dst.p.push(x); added++; } });
    dst.l = dst.l.slice(-LEARN_MAX);
    dst.p = dst.p.slice(-LEARN_MAX);
    return added;
  };
  const isLegacyFor = (k, prefix) => {
    if (typeof k !== 'string' || !k.startsWith(prefix) || k === prefix + BASE) return false;
    const h = k.slice(prefix.length);
    return h.indexOf('.') > 0 && siteBase(h) === BASE;
  };
  const newer = (a, b) => (a && b) ? ((b._t || 0) > (a._t || 0) ? b : a) : (a || b || null);
  let writing = 0, wgen = 0;
  // Trình quản lý đôi khi bỏ sót yêu cầu đọc lúc trang vừa mở: hỏi lại vài lần, câu trả lời nào tới trước thì lấy
  const gmAsk = (k, d) => new Promise((ok, no) => {
    const ask = () => { try { Promise.resolve(gmGet(k, d)).then(ok, no); } catch (e) { no(e); } };
    ask();
    [500, 1500].forEach(ms => setTimeout(ask, ms));
  });
  const gReadRaw = async k => {
    let a = null;
    if (GMOK) {
      try {
        let v = await gmAsk(k, null);
        if (typeof v === 'string') v = JSON.parse(v);
        if (v && typeof v === 'object') a = v;
      } catch (e) {}
    }
    const b = lsGet('gdar_' + k);
    return newer(a, (b && typeof b === 'object') ? b : null);
  };
  const gRead = async (k, d) => { const v = await gReadRaw(k); return v ? Object.assign({}, d, v) : d; };
  const gWrite = (k, o) => {
    o._t = Date.now();
    wgen++;
    writeCache();
    let p;
    try {
      lsSet('gdar_' + k, o);
      p = GMOK ? Promise.resolve(gmSet(k, JSON.stringify(o))) : Promise.resolve();
    } catch (e) { p = Promise.resolve(); }
    writing++;
    return p.catch(() => {}).then(() => { writing--; });
  };
  const siteKey = SITE_PREFIX + BASE, learnKey = 'learn:' + BASE;
  const siteWrite = () => gWrite(siteKey, site);
  const learnWrite = () => gWrite(learnKey, learn);
  const writeCache = () => lsSet(CACHE_KEY, { set, glb, site, learn });
  const gmIsSync = (() => { try { const v = GM_getValue('settings', null); return !(v && typeof v.then === 'function'); } catch (e) { return false; } })();
  const bootKeys = ['settings', 'global', siteKey, learnKey, 'land_trust'];
  const bootAsync = GMOK && !gmIsSync;
  // Trong lúc đợi đọc cài đặt: gắn sẵn lá chắn và tạm giữ script quảng cáo, nếu người dùng đã tắt thì thả ra
  const held = [];
  const hold = n => {
    if (n.tagName !== 'SCRIPT' || !n.src) return;
    try {
      const u = new URL(n.src);
      if (siteBase(u.hostname) === BASE || !adSuspect(u.hostname, u.pathname.toLowerCase(), u.search.toLowerCase(), u.port)) return;
      held.push([n, n.getAttribute('type')]);
      n.type = 'javascript/blocked';
    } catch (e) {}
  };
  const holdAds = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(hold)));
  if (bootAsync) {
    holdAds.observe(document, { childList: true, subtree: true });
    document.querySelectorAll('script[src]').forEach(hold);
    injectShield(null);
  }
  // Gợi ý ẩn sớm: CSS của lần trước, chỉ dùng trong ~0,1 giây đợi đọc cài đặt để quảng cáo không kịp loé.
  // Đây không phải cài đặt: trang web có sửa nó thì cũng chỉ ẩn được chính trang đó trong tích tắc.
  const HINT_KEY = 'gdar_hint';
  const readHint = () => { try { return JSON.parse(localStorage.getItem(HINT_KEY)) || {}; } catch (e) { return {}; } };
  let dropEarly = () => {};
  if (bootAsync) {
    const h = readHint(), known = typeof h.css === 'string';
    if (h.on !== false && (known || !IS_FRAME)) {
      // chưa từng vào trang này thì giữ nội dung lại một nhịp, tối đa 0,35 giây
      const css = known ? h.css : 'body{opacity:0!important}', st = document.createElement('style');
      let sheet = null;
      st.textContent = css;
      document.documentElement.appendChild(st);
      try { sheet = new CSSStyleSheet(); sheet.replaceSync(css); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; } catch (e) {}
      if (known) document.documentElement.setAttribute(GUARD_ATTR, '');
      dropEarly = () => {
        st.remove();
        try { document.adoptedStyleSheets = [...document.adoptedStyleSheets].filter(x => x !== sheet); } catch (e) {}
        dropEarly = () => {};
      };
      if (!known) setTimeout(() => dropEarly(), 350);
    }
  }
  const [syncSet, syncGlb, syncSite, syncLearn, syncTrust] = bootAsync
    ? await Promise.race([Promise.all(bootKeys.map(gReadRaw)), new Promise(ok => setTimeout(ok, 2500, []))]) : bootKeys.map(gmGetSync);
  holdAds.disconnect();
  if (syncSet && syncSet.on === false) held.forEach(([n, type]) => {
    const c = document.createElement('script');
    [...n.attributes].forEach(a => c.setAttribute(a.name, a.value));
    if (type == null) c.removeAttribute('type'); else c.type = type;
    n.replaceWith(c);
  });
  const cache = lsGet(CACHE_KEY) || {};
  let set = normSet(newer(syncSet, cache.set));
  let glb = normRules(newer(syncGlb, cache.glb));
  let site = normRules(newer(syncSite, cache.site) || lsGet(LEGACY_SITE_KEY));
  let learn = normLearn(newer(syncLearn, cache.learn));
  (function legacySync() {
    try {
      const ks = typeof GM_listValues === 'function' ? GM_listValues() : null;
      if (!Array.isArray(ks)) return;
      ks.forEach(k => {
        if (isLegacyFor(k, SITE_PREFIX)) { const v = gmGetSync(k); if (v) mergeRules(site, v); }
        else if (isLegacyFor(k, 'learn:')) { const v = gmGetSync(k); if (v) mergeLearn(learn, v); }
      });
    } catch (e) {}
  })();
  if (syncSet || syncGlb || syncSite || syncLearn) writeCache();
  const killKey = async k => {
    try { if (gmDel) await gmDel(k); else if (gmSet) await gmSet(k, JSON.stringify(k.startsWith('learn:') ? DEF_LEARN() : DEF_RULES())); } catch (e) {}
    try { localStorage.removeItem('gdar_' + k); } catch (e) {}
  };
  async function migrateLegacy() {
    if (!GMOK) return false;
    const ks = await gmList();
    const sp = ks.filter(k => isLegacyFor(k, SITE_PREFIX)), lp = ks.filter(k => isLegacyFor(k, 'learn:'));
    if (sp.length) {
      const cur = normRules(await gRead(siteKey, DEF_RULES()));
      let add = 0;
      for (const k of sp) add += mergeRules(cur, await gReadRaw(k));
      if (add) await gWrite(siteKey, cur);
      for (const k of sp) await killKey(k);
    }
    if (lp.length) {
      const cur = normLearn(await gRead(learnKey, DEF_LEARN()));
      let add = 0;
      for (const k of lp) add += mergeLearn(cur, await gReadRaw(k));
      if (add) await gWrite(learnKey, cur);
      for (const k of lp) await killKey(k);
    }
    return !!(sp.length || lp.length);
  }
  let scope = 'all', tab = 'sel';
  let frameRules = {};
  const pickedHosts = new Set();
  const shieldOn = () => set.on;
  let uiReady = false, hostEl = null, dotEl = null;
  let promote = () => {}, render = () => {};
  let keys = [], lkeys = [], lastRules = null;
  let lnkBlocked = 0, budget = 0;
  const pickOn = () => !!(set.on && set.pick);
  const cur = () => (scope === 'all' ? glb : scope === 'site' ? site : (frameRules[scope.slice(2)] || site));
  const saveCur = () => (scope === 'all' ? gWrite('global', glb)
    : scope === 'site' || !frameRules[scope.slice(2)] ? siteWrite()
    : gWrite(SITE_PREFIX + scope.slice(2), frameRules[scope.slice(2)]));
  const SHIELD = ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerover', 'pointerout',
    'pointerenter', 'pointerleave', 'gotpointercapture', 'lostpointercapture',
    'mousedown', 'mouseup', 'mousemove', 'mouseover', 'mouseout', 'mouseenter', 'mouseleave', 'click',
    'auxclick', 'dblclick', 'contextmenu', 'touchstart', 'touchmove', 'touchend', 'touchcancel',
    'gesturestart', 'gesturechange', 'gestureend', 'selectstart', 'dragstart',
    'keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'focus', 'blur', 'focusin', 'focusout'];
  const MOVE_RE = /^(pointer|mouse)move$/;
  const GHOST = { touchend: 1, mouseup: 1, mousedown: 1, click: 1 };
  const HND = Object.create(null);
  const bind = (el, type, fn) => { (HND[type] || (HND[type] = new WeakMap())).set(el, fn); };
  const inHost = e => !!hostEl && (e.target === hostEl || hostEl.contains(e.target));
  const stamp = () => { try { document.documentElement.setAttribute(TOUCH_ATTR, String(Date.now())); } catch (e) {} };
  let uiPath = [], uiAt = 0;
  // Trang web giả lập được click, nhưng không giả được sự kiện có isTrusted
  const byUser = e => e.isTrusted && Date.now() - uiAt < 2000 && (uiPath.includes(e.target) || uiPath.includes(e.target.closest('label')));
  SHIELD.forEach(t => window.addEventListener(t, e => {
    if (!inHost(e)) return;
    if (!e.isTrusted) { e.stopImmediatePropagation(); return; }
    if (shieldOn() && !MOVE_RE.test(t)) stamp();
    const path = e.composedPath(), tg = path[0];
    if (t === 'pointerdown' || t === 'keydown') { uiPath = path; uiAt = Date.now(); }
    if (dotEl && GHOST[t] && e.cancelable && path.includes(dotEl)) e.preventDefault();
    const m = HND[t];
    if (m) for (const n of path) {
      const f = m.get(n);
      if (f) f.call(n, e, tg);
      if (n === hostEl) break;
    }
    e.stopImmediatePropagation();
  }, { capture: true, passive: false }));
  let gestured = false, rafQ = false;
  const T0 = Date.now();
  const guardOn = () => !IS_FRAME && !gestured && Date.now() - T0 < GUARD_MS;
  const fresh = new Set(), watch = new Map();
  function syncGuard() {
    const de = document.documentElement;
    if (!de) return;
    if (set.on && set.pop && guardOn()) { if (!de.hasAttribute(GUARD_ATTR)) de.setAttribute(GUARD_ATTR, ''); }
    else de.removeAttribute(GUARD_ATTR);
  }
  function endGuard() {
    if (gestured) return;
    gestured = true;
    try { document.querySelectorAll(`[${Q_ATTR}]`).forEach(e => e.removeAttribute(Q_ATTR)); } catch (e) {}
    fresh.clear(); watch.clear();
    syncGuard();
  }
  ['touchstart', 'pointerdown', 'mousedown', 'keydown'].forEach(t =>
    window.addEventListener(t, e => { if (e.isTrusted) endGuard(); }, true));
  setTimeout(() => { fresh.clear(); watch.clear(); syncGuard(); }, GUARD_MS + 50);
  const cssEsc = s => (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^\w-]/g, '\\$&');
  const clsOf = el => {
    const c = typeof el.className === 'string' ? el.className : (el.getAttribute && el.getAttribute('class')) || '';
    return c.trim().replace(/\s+/g, ' ');
  };
  const inHostNode = el => !!(el.closest && el.closest('#gdar-host,#gdar-land'));
  const attrEsc = s => String(s).replace(/["\\]/g, '\\$&');
  const vpSize = () => [window.innerWidth || document.documentElement.clientWidth || 0,
    window.innerHeight || document.documentElement.clientHeight || 0];
  const hideAll = a => a.map(s => `${s}{${HIDE}}`).join('\n');
  const tryQ = (fn, d) => { try { return fn(); } catch (e) { return d; } };
  const eachMatch = (root, sel, fn) => tryQ(() => {
    if (root.nodeType === 1 && root.matches(sel)) fn(root);
    if (root.querySelectorAll) root.querySelectorAll(sel).forEach(fn);
  });
  const classSel = (el, n, strict) => clsOf(el).split(' ')
    .filter(c => c && c.length <= 40 && !DYN_RE.test(c) && (!strict || NAME_RE.test(c)))
    .slice(0, n).map(c => '.' + cssEsc(c)).join('');
  const okId = el => el.id && NAME_RE.test(el.id) && !DYN_RE.test(el.id);
  function nameToSel(n) {
    n = String(n || '').trim();
    if (!n) return '';
    const partial = n.startsWith('*') || n.endsWith('*');
    const v = attrEsc(n.replace(/^\*+|\*+$/g, ''));
    if (!v) return '';
    return partial ? `[id*="${v}" i],[class*="${v}" i],[name*="${v}" i]`
      : `[id="${v}" i],[class~="${v}" i],[name="${v}" i]`;
  }
  const toCss = s => (NAME_RE.test(s) ? nameToSel(s) : s);
  const BUILTIN_SEL = (CONFIG.names || []).map(nameToSel).filter(Boolean);
  const BUILTIN_CSS = hideAll(BUILTIN_SEL) + `\na[${LNK_HREF}][${IMG_ATTR}]{display:none!important}`;
  const SEARCH_REF = /(^|\.)(google|bing|duckduckgo|yahoo|coccoc|baidu|yandex|ecosia|brave)\.[a-z.]+$/;
  // Trang tìm kiếm: chữ "quảng cáo" nằm trong kết quả bình thường, không phải nhãn quảng cáo
  const IS_SEARCH = SEARCH_REF.test(HOST);
  const BUILTIN_TXT = (IS_SEARCH ? [] : CONFIG.texts || []).map(t => String(t).trim().toLowerCase()).filter(Boolean);
  const AUTO_SEL = (() => {
    const out = [];
    ['id', 'class'].forEach(a => AUTO_WORDS.forEach(w => {
      out.push(`[${a}~="${w}" i]`, `[${a}^="${w}-" i]`, `[${a}^="${w}_" i]`,
        `[${a}$="-${w}" i]`, `[${a}$="_${w}" i]`, `[${a}*="-${w}-" i]`, `[${a}*="_${w}_" i]`,
        `[${a}*=" ${w}-" i]`, `[${a}*=" ${w}_" i]`, `[${a}*="-${w} " i]`, `[${a}*="_${w} " i]`);
    }));
    const base = `:is(${out.join(',')})${NOT_ME}`;
    if (!ANTI) return base;
    const np = `:not(:empty):not(${PLAYER_CLS})`;
    const variants = [
      `${base}${np}:not(:has(${PLAYER_HAS})):not(:has(input,textarea,select,a[href^="/"]:not([href^="//"])))`,
      `${base}${np}:not(:has(${PLAYER_HAS}))`,
      `${base}${np}`
    ];
    for (const full of variants) {
      try { document.createDocumentFragment().querySelector(full); return full; } catch (e) {}
    }
    return `${base}:not(:empty)`;
  })();
  const AUTO_CSS = `${AUTO_SEL}{${HIDE}}`;
  const parseMulti = (raw, lnk) => {
    const out = [];
    String(raw || '').split(/[;\n]+/).forEach(x => {
      (lnk ? x.split(/[\s,]+/) : [x]).forEach(y => {
        y = y.trim();
        if (lnk) y = normLink(y);
        if (y && !out.includes(y)) out.push(y);
      });
    });
    return out;
  };
  const PAGE_CSS = `
        [${ATTR}],[${INV_ATTR}]{${HIDE}}
        [${QC_ATTR}]{visibility:hidden!important;opacity:0!important;pointer-events:none!important}
        [${QCL_ATTR}]{${HIDE}}
        html[${PICK_ATTR}] :is(a,img,video,canvas,svg,picture,button,[role=button],iframe){-webkit-touch-callout:none!important}
        html[${PICK_ATTR}] img{-webkit-user-drag:none!important;-webkit-touch-callout:none!important}
        html[${PICK_ATTR}] .jw-rightclick{display:none!important}
        html[${PICKED_ATTR}] :is(img,video,canvas,picture,svg){pointer-events:none!important}
        [${PA_ATTR}] video,[${PA_ATTR}] .jw-media{opacity:0!important}
        html[${PRESS_ATTR}],html[${PRESS_ATTR}] *{-webkit-user-select:none!important;user-select:none!important;
            -webkit-touch-callout:none!important}`;
  const mkStyle = () => document.createElement('style');
  const page = mkStyle(), autoStyle = mkStyle(), ruleStyle = mkStyle();
  page.textContent = PAGE_CSS;
  let adopted = null;
  try { adopted = new CSSStyleSheet(); } catch (e) {}
  const setAdopted = css => { if (adopted) tryQ(() => adopted.replaceSync(css)); };
  const attachAdopted = () => {
    if (!adopted) return;
    tryQ(() => {
      const list = document.adoptedStyleSheets;
      if (!list.includes(adopted)) document.adoptedStyleSheets = [...list, adopted];
    });
  };
  const probe = document.createDocumentFragment();
  const validSel = s => tryQ(() => { probe.querySelector(s); return true; }, false);
  let nthSel = '', killSel = '', popKillSel = '', lastCss = '', lastGuard = '', hintCand = [];
  const hintHits = new Set();
  const noteHit = e => { if (bootAsync && !IS_FRAME && hintHits.size < 80) hintCand.forEach(s => { if (!hintHits.has(s) && tryQ(() => e.matches(s), false)) hintHits.add(s); }); };
  const noteSrc = (e, u) => {
    const h = tryQ(() => new URL(u, location.href).hostname, '');
    if (bootAsync && !IS_FRAME && h && /^(IMG|IFRAME|VIDEO|EMBED)$/.test(e.tagName)) hintHits.add(`${e.tagName.toLowerCase()}[src*="//${attrEsc(h)}/"]`);
  };
  // Chỉ lưu những luật thật sự trúng trên trang này, không lộ danh sách riêng của người dùng
  const writeHint = () => {
    if (!bootAsync || IS_FRAME) return;
    let h = { on: false };
    if (set.on) {
      const still = s => { const m = /\[src\*="\/\/([^"]+)\/"\]$/.exec(s); return m ? adSrcBad('https://' + m[1] + '/') : hintCand.includes(s); };
      const s = [...new Set([...hintHits, ...strArr(readHint().s)])].filter(still).slice(0, 80);
      h = { on: true, s, css: [BUILTIN_CSS, set.auto ? AUTO_CSS : '', hideAll(s), lastGuard].join('\n') };
    }
    tryQ(() => localStorage.setItem(HINT_KEY, JSON.stringify(h)));
  };
  const frameDocs = new Set(), frameStyleOf = new WeakMap();
  let wireFrame = () => {};
  const syncFrameStyle = doc => tryQ(() => {
    const de = doc.documentElement;
    if (!de) return;
    let st = frameStyleOf.get(doc);
    if (!st || !st.isConnected) {
      st = doc.createElement('style');
      frameStyleOf.set(doc, st);
      de.appendChild(st);
    }
    if (st.textContent !== lastCss) st.textContent = lastCss;
    if (pickOn()) de.setAttribute(PICK_ATTR, ''); else de.removeAttribute(PICK_ATTR);
  });
  const publishRules = () => tryQ(() => document.documentElement.setAttribute(LNK_ATTR, JSON.stringify(lastRules)));
  const calcKeys = () => {
    keys = [...BUILTIN_TXT, ...glb.txt, ...site.txt].map(t => t.toLowerCase());
    lkeys = [...(CONFIG.links || []), ...glb.lnk, ...site.lnk].map(t => String(t).trim().toLowerCase()).filter(Boolean);
    const res = [...(CONFIG.hosts || []).map(h => h.toLowerCase()), ...lkeys.filter(k => /[.\/]/.test(k))];
    lastRules = {
      on: shieldOn(), keys: set.links ? lkeys : [], res, pop: !!set.pop, ovl: !!set.pop,
      apps: !!set.links, appAllow: APP_ALLOW, ab: ANTI, pa: PLAYER_ADS,
      qc: lkeys.filter(isQcKey),
      allow: (CONFIG.allow || []).map(x => String(x).toLowerCase()), kill: killSel
    };
    publishRules();
  };
  const learnSels = () => (!set.on ? [] : learn.l.filter(x => keys.includes(x.k) && validSel(x.s)).map(x => x.s));
  const learnPops = () => learn.p.filter(validSel);
  const learnActive = () => learnSels().length + learnPops().length;
  const attrSel = () => {
    if (!set.on || !keys.length) return '';
    const sels = [];
    keys.forEach(k => { const v = attrEsc(k); if (v) ATTRS.forEach(a => sels.push(`[${a}*="${v}" i]`)); });
    return sels.length ? `:is(${sels.join(',')})${NOT_ME}` : '';
  };
  const buildCss = () => {
    autoStyle.textContent = (set.on && set.auto) ? AUTO_CSS : '';
    const userSels = [...glb.sel, ...site.sel].map(toCss).filter(validSel);
    const ls = learnSels(), as = attrSel();
    ruleStyle.textContent = set.on ? [BUILTIN_CSS, hideAll(userSels), hideAll(ls), as ? `${as}{${HIDE}}` : ''].join('\n') : '';
    hintCand = [...userSels, ...ls];
    nthSel = set.on ? userSels.filter(s => s.includes(':nth-')).join(',') : '';
    killSel = set.on ? [...BUILTIN_SEL, ...userSels.filter(s => !s.includes(':nth-')), ...ls, (set.auto ? AUTO_SEL : '')].filter(Boolean).join(',') : '';
    if (lastRules) { lastRules.kill = killSel; publishRules(); }
    let guardCss = '';
    popKillSel = '';
    if (set.on && set.pop) {
      const ps = learnPops();
      if (ps.length) guardCss += `html[${GUARD_ATTR}] :is(${ps.join(',')})${NOT_ME}{${HIDE}}\n`;
      guardCss += `html[${GUARD_ATTR}] :is(${SUSPECT}):not([${OK_ATTR}],html,body,#gdar-host)${NOT_PLAYER}{${QHIDE}}\n`;
      guardCss += `html[${GUARD_ATTR}] [${Q_ATTR}]${NOT_ME}${NOT_PLAYER}{${QHIDE}}`;
      popKillSel = ps.join(',');
    }
    lastGuard = guardCss;
    lastCss = [PAGE_CSS, autoStyle.textContent, ruleStyle.textContent, guardCss].join('\n');
    setAdopted(lastCss);
    frameDocs.forEach(syncFrameStyle);
  };
  const ensureStyles = () => {
    const de = document.documentElement;
    if (!de) return;
    [page, autoStyle, ruleStyle].forEach(s => { if (!s.isConnected) de.appendChild(s); });
    attachAdopted();
    if (hostEl && !hostEl.isConnected) { de.appendChild(hostEl); promote(); }
    if (lastRules && !de.hasAttribute(LNK_ATTR)) publishRules();
    if (set.on && set.pop && guardOn() && !de.hasAttribute(GUARD_ATTR)) de.setAttribute(GUARD_ATTR, '');
  };
  calcKeys(); buildCss(); ensureStyles(); syncGuard();
  dropEarly();
  const hush = m => tryQ(() => {
    m.setAttribute(MARK, '');
    m.muted = true; m.volume = 0; m.autoplay = false;
    m.removeAttribute('autoplay');
    if (!m.paused) { const r = m.pause(); if (r && r.catch) r.catch(() => {}); }
  });
  const stopMedia = el => {
    const f = m => {
      hush(m);
      tryQ(() => {
        m.querySelectorAll('source').forEach(s => s.removeAttribute('src'));
        m.removeAttribute('src');
        if (m.srcObject) m.srcObject = null;
        if (m.load) m.load();
      });
    };
    if (el.matches && el.matches(MEDIA_SEL)) f(el);
    if (el.querySelectorAll) el.querySelectorAll(MEDIA_SEL).forEach(f);
  };
  const playerFrame = f => tryQ(() => {
    if (!f || f.tagName !== 'IFRAME') return false;
    const s = f.getAttribute('src') || '';
    if (s && adSrcBad(s)) return false;
    if (f.hasAttribute('allowfullscreen') || /fullscreen/i.test(f.getAttribute('allow') || '')) return true;
    return !!s && /player|embed|stream|play|video|m3u8|vod|watch/i.test(s);
  }, false);
  const isPlayerish = el => tryQ(() => {
    if (!ANTI || !el || el.nodeType !== 1) return false;
    if (el.tagName === 'IFRAME') return playerFrame(el);
    const s0 = el.getAttribute('src') || el.getAttribute('data') || '';
    if (s0 && adSrcBad(s0)) return false;
    if (el.matches(PLAYER_CLS)) return true;
    for (const v of el.querySelectorAll('video,iframe')) {
      if (v.tagName === 'IFRAME') { if (playerFrame(v)) return true; }
      else {
        const s = v.getAttribute('src') || v.currentSrc || '';
        if (!(s && adSrcBad(s))) return true;
      }
    }
    return !!el.querySelector(PLAYER_CLS);
  }, false);
  const isBaitEmpty = el => tryQ(() => ANTI && /^(DIV|SPAN|P|INS|B|I|SECTION|ASIDE)$/.test(el.tagName) &&
    !el.firstElementChild && !(el.textContent || '').trim() && BAIT_RE.test(clsOf(el) + ' ' + (el.id || '')), false);
  const managed = el => tryQ(() => {
    for (const k of Object.keys(el)) if (k.charCodeAt(0) === 95 && /^(__react|__vue|_vnode|__vnode|_reactRoot|__svelte)/.test(k)) return true;
    return false;
  }, false);
  const KEEP = new WeakSet();
  function kill(el, perm) {
    if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement || inHostNode(el)) return false;
    if (isPlayerish(el) || isBaitEmpty(el)) return false;
    stopMedia(el);
    if (!managed(el)) {
      try {
        el.remove();
        if (!el.isConnected) { [el, ...el.querySelectorAll('a[href]')].forEach(a => a.tagName === 'A' && a.removeAttribute('href')); return true; }
      } catch (e) {}
    }
    el.setAttribute(ATTR, '');
    if (perm) KEEP.add(el);
    return false;
  }
  const purgePop = root => {
    if (!popKillSel || !set.on || !set.pop || !root || !guardOn()) return;
    eachMatch(root, popKillSel, e => { if (kill(e, true)) unlockScroll(); });
  };
  const purgeSel = root => {
    if (!set.on || !root) return;
    if (killSel) eachMatch(root, killSel, e => { noteHit(e); kill(e); });
    if (nthSel) eachMatch(root, nthSel, e => { if (!inHostNode(e)) { stopMedia(e); e.style.setProperty('display', 'none', 'important'); } });
  };
  const sameSite = h => {
    const me = location.hostname.toLowerCase();
    return h === me || h.endsWith('.' + me) || me.endsWith('.' + h) || siteBase(h) === siteBase(me);
  };
  const parseExt = u => {
    if (!u) return null;
    let o;
    try { o = new URL(String(u), location.href); } catch (e) { return null; }
    return (/^https?:$/.test(o.protocol) && !sameSite(o.hostname.toLowerCase())) ? o : null;
  };
  const appUrl = u => !!(set.on && set.links && appSchemeOf(u, APP_ALLOW));
  const HOST_KEYS = (CONFIG.hosts || []).map(h => String(h).toLowerCase());
  const hitKeys = (o, list) => {
    const h = o.hostname.toLowerCase();
    const full = h + o.pathname.toLowerCase() + o.search.toLowerCase();
    return list.some(k => (/[\/?=&]/.test(k) ? full.includes(k) : h.includes(k)));
  };
  const ALLOW = (CONFIG.allow || []).map(x => String(x).toLowerCase());
  const allowed = h => ALLOW.some(k => h === k || h.endsWith('.' + k));
  const susHit = (o, nav) => adSuspect(o.hostname.toLowerCase(), o.pathname.toLowerCase(), o.search.toLowerCase(), o.port, nav);
  const adHost = (o, nav) => !allowed(o.hostname.toLowerCase()) && (hitKeys(o, HOST_KEYS) || susHit(o, nav));
  const urlBad = u => {
    if (!set.on) return false;
    if (appUrl(u)) return true;
    const o = parseExt(u);
    return !!o && (adHost(o, true) || !!(set.links && lkeys.length && !allowed(o.hostname.toLowerCase()) && hitKeys(o, lkeys)));
  };
  (function landingGuard() {
    try {
      if (!set.on || !set.links) return;
      const h = location.hostname.toLowerCase();
      if (!h || !/^https?:$/.test(location.protocol) || allowed(h)) return;
      if (strArr((syncTrust || lsGet('gdar_land_trust') || {}).l).includes(h)) return;
      const o = new URL(location.href);
      const strong = !!adSuspect(h, '', '', '', 'gamble') || (HOST_KEYS.length > 0 && hitKeys(o, HOST_KEYS));
      const weak = !strong && lkeys.length > 0 && hitKeys(o, lkeys);
      if (!strong && !weak) return;
      let refH = '';
      try { refH = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
      if (!IS_FRAME && refH && sameSite(refH)) return;
      const viaLink = (!!refH && !SEARCH_REF.test(refH)) || (!refH && !!window.opener);
      if (IS_FRAME ? !strong : !(strong || viaLink)) return;
      const root = () => document.documentElement;
      const withRoot = fn => {
        if (root()) return fn();
        new MutationObserver((m, ob) => { if (root()) { ob.disconnect(); fn(); } }).observe(document, { childList: true });
      };
      withRoot(() => {
        const st = document.createElement('style');
        st.textContent = IS_FRAME
          ? 'html,body{display:none!important}'
          : 'html>*:not(#gdar-land){display:none!important}html{background:#111!important}';
        root().appendChild(st);
        try { window.stop(); } catch (e) {}
        lnkBlocked++;
        if (IS_FRAME) return;
        const box = document.createElement('div');
        box.id = 'gdar-land';
        box.setAttribute(OK_ATTR, '');
        box.setAttribute('style', 'all:initial;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#111;color:#eee;font:16px/1.5 system-ui,sans-serif;padding:24px;box-sizing:border-box;text-align:center');
        const card = document.createElement('div');
        card.setAttribute('style', 'max-width:420px');
        const t = document.createElement('div');
        t.setAttribute('style', 'font-size:20px;font-weight:700;margin-bottom:8px');
        t.textContent = 'Dot Ads đã chặn trang chuyển hướng';
        const d = document.createElement('div');
        d.setAttribute('style', 'opacity:.8;word-break:break-all;margin-bottom:18px');
        d.textContent = h;
        const mk = (txt, bg, fn) => {
          const b = document.createElement('button');
          b.textContent = txt;
          b.setAttribute('style', 'all:initial;cursor:pointer;margin:4px;padding:10px 18px;border-radius:10px;font:600 15px system-ui,sans-serif;color:#fff;background:' + bg);
          b.addEventListener('click', e => { if (e.isTrusted) fn(); });
          return b;
        };
        const back = () => {
          if (window.opener) { try { window.close(); } catch (e) {} }
          if (history.length > 1) history.back(); else location.replace('about:blank');
        };
        card.append(t, d, mk('Quay lại', '#2e7d32', back), mk('Vẫn mở trang này', '#555', async () => {
          const l = strArr((await gRead('land_trust', {})).l).filter(x => x !== h);
          await gWrite('land_trust', { l: [...l, h].slice(-200) });
          location.reload();
        }));
        box.appendChild(card);
        root().appendChild(box);
        if (strong) {
          if (window.opener) { try { window.close(); } catch (e) {} }
          if (history.length > 1) setTimeout(() => { try { history.back(); } catch (e) {} }, 60);
        }
      });
    } catch (e) {}
  })();
  const AD_SRC_SEL = 'iframe[src],embed[src],object[data],script[src],img[src],video[src],audio[src],source[src]';
  const adSrcBad = u => { if (!set.on || !u) return false; if (appUrl(u)) return true; if (qcHit(u)) return true; const o = parseExt(u); return !!o && adHost(o, false); };
  function finishAdMedia(m) {
    tryQ(() => {
      m.setAttribute(MARK, '');
      m.muted = true; m.volume = 0;
      m.playbackRate = 16;
      const d = m.duration;
      if (d && isFinite(d) && d > 0.2) m.currentTime = Math.max(0, d - 0.05);
      if (!m.__gdE) {
        m.__gdE = 1;
        setTimeout(() => tryQ(() => { m.dispatchEvent(new Event('timeupdate')); m.dispatchEvent(new Event('ended')); }), 40);
      }
    });
  }
  const purgeAdSrc = root => {
    if (!set.on || !root) return;
    eachMatch(root, AD_SRC_SEL, e => {
      const su = e.getAttribute('src') || e.getAttribute('data');
      if (qcHit(su)) {
        const mt = e.tagName === 'SOURCE' ? e.parentElement : e;
        if (mt && mt.matches && mt.matches(MEDIA_SEL)) { qcMark(mt, false); return; }
      }
      if (!adSrcBad(su)) return;
      noteSrc(e, su);
      if (e.tagName === 'SCRIPT') tryQ(() => { e.type = 'javascript/blocked'; });
      const t = e.tagName === 'SOURCE' && e.parentElement && e.parentElement.matches(MEDIA_SEL) ? e.parentElement : e;
      if (PLAYER_ADS && t.matches && t.matches(MEDIA_SEL) && inPlayer(t)) { finishAdMedia(t); return; }
      kill(t);
    });
  };
  const purgeMeta = root => {
    if (!set.on || !(set.pop || set.links) || !root) return;
    eachMatch(root, 'meta[http-equiv="refresh" i]', m => {
      const u = ((m.getAttribute('content') || '').match(/url\s*=\s*['"]?([^'";\s]+)/i) || [])[1];
      if (u && ((set.pop && parseExt(u)) || appUrl(u))) kill(m);
    });
  };
  const markImg = a => a.toggleAttribute(IMG_ATTR, set.auto && !IS_SEARCH && !(a.textContent || '').trim() && !!a.querySelector('img,picture,video,svg'));
  const neutralize = a => {
    const h = a.getAttribute && a.getAttribute('href');
    if (h && urlBad(h) && !inHostNode(a)) { a.setAttribute(LNK_HREF, h); a.removeAttribute('href'); }
    if (a.hasAttribute(LNK_HREF)) markImg(a);
  };
  const neutralizeIn = root => {
    if (!set.on || !root) return;
    eachMatch(root, 'a[href],area[href]', neutralize);
    const a = root.closest && root.closest(`a[${LNK_HREF}]`);
    if (a) markImg(a);
  };
  const linkSweep = () => {
    document.querySelectorAll(`[${LNK_HREF}]`).forEach(a => {
      const o = a.getAttribute(LNK_HREF);
      if (!urlBad(o)) { a.setAttribute('href', o); a.removeAttribute(LNK_HREF); a.removeAttribute(IMG_ATTR); } else if (a.tagName === 'A') markImg(a);
    });
    neutralizeIn(document.documentElement);
  };
  let intent = null;
  const hostOf = u => tryQ(() => new URL(String(u), location.href).hostname.toLowerCase(), '');
  function restoreIntent() {
    const it = intent;
    if (!it || !set.on || !set.pop) return;
    if (Date.now() - it.t > 4000) { intent = null; return; }
    const a = it.a;
    if (!a.isConnected) return;
    tryQ(() => {
      const h = a.getAttribute('href');
      if (h !== it.href && it.href != null && (appUrl(h) || (parseExt(h) && hostOf(h) !== it.host))) {
        a.setAttribute('href', it.href);
        lnkBlocked++;
        if (uiReady) render();
      }
      const tg = a.getAttribute('target');
      if (tg !== it.tgt && /_blank/i.test(tg || '')) {
        if (it.tgt == null) a.removeAttribute('target'); else a.setAttribute('target', it.tgt);
      }
    });
  }
  ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend', 'mouseup', 'click'].forEach(t =>
    onTap(t, e => {
      if (!e.isTrusted || !set.on || !set.pop) return;
      const el = e.target;
      if (!el || el.nodeType !== 1 || inHostNode(el)) return;
      const a = el.closest && el.closest('a[href]');
      if (!a) return;
      const now = Date.now();
      if (!intent || intent.a !== a || now - intent.t > 4000)
        intent = { a, href: a.getAttribute('href'), tgt: a.getAttribute('target'), host: hostOf(a.href), t: now };
      else restoreIntent();
    }, { capture: true, passive: true }));
  const CLICK_URL_ATTRS = ['href', 'onclick', 'data-href', 'data-url', 'data-link', 'data-target-url', 'data-redirect', 'data-click-url', 'data-clickurl', 'xlink:href'];
  const URL_IN_TXT = /(?:https?:)?\/\/[^\s'"<>()\\]+/gi;
  const badInPath = e => {
    let path = [];
    try { path = e.composedPath ? e.composedPath() : []; } catch (x) {}
    if (!path.length) for (let n = e.target; n; n = n.parentNode) path.push(n);
    for (const el of path) {
      if (!el || el.nodeType !== 1 || !el.getAttribute) continue;
      if (el.id === 'gdar-host') return false;
      const tag = el.tagName;
      if (tag === 'BODY' || tag === 'HTML') break;
      if ((tag === 'A' || tag === 'AREA') && urlBad(el.getAttribute('href') || el.getAttribute(LNK_HREF))) return true;
      for (const at of CLICK_URL_ATTRS) {
        const v = el.getAttribute(at);
        if (!v || v.length > 4000) continue;
        if (at === 'href' || at === 'xlink:href') { if (urlBad(v)) return true; continue; }
        const m = v.match(URL_IN_TXT);
        if (m && m.some(u => urlBad(u.charAt(0) === '/' ? 'https:' + u : u))) return true;
      }
    }
    return false;
  };
  ['click', 'auxclick', 'mouseup', 'pointerup', 'touchend'].forEach(t => onTap(t, e => {
    if (!set.on) return;
    if (badInPath(e)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (t === 'click' || t === 'auxclick') { lnkBlocked++; if (uiReady) render(); }
    }
  }, true));
  function pageShield(W, INIT, MARK_PW, SUS, APP, REG) {
    if (W.__gdarShield) return;
    W.__gdarShield = true;
    const D = W.document, de = D.documentElement;
    let raw = '', R = INIT || null;
    const FTS = W.Function.prototype.toString, NATIVE = new W.WeakMap();
    const mask = (w, o) => { try { NATIVE.set(w, o); } catch (e) {} return w; };
    try {
      const ts2 = function toString() { const o = NATIVE.get(this); return FTS.call(o || this); };
      NATIVE.set(ts2, FTS);
      W.Function.prototype.toString = ts2;
    } catch (e) {}
    const rules = () => {
      const e = D.documentElement;
      const s = (e && e.getAttribute('data-gdar-lk')) || '';
      if (s && s !== raw) { raw = s; try { R = JSON.parse(s); } catch (x) {} }
      return R;
    };
    const parse = u => {
      try { const o = new W.URL(String(u), W.location.href); return /^https?:$/.test(o.protocol) ? o : null; }
      catch (e) { return null; }
    };
    const regDom = REG;
    const same = h => { const me = W.location.hostname.toLowerCase(); return h === me || h.endsWith('.' + me) || me.endsWith('.' + h) || regDom(h) === regDom(me); };
    const OKHOST = /(^|\.)(accounts\.google\.com|appleid\.apple\.com|login\.microsoftonline\.com|login\.live\.com|github\.com|discord\.com|paypal\.com|stripe\.com|vnpay\.vn|vnpayment\.vn|momo\.vn|zalopay\.vn|facebook\.com|payos\.vn|onepay\.vn|shopeepay\.vn|nganluong\.vn|baokim\.vn|alepay\.vn|napas\.com\.vn|id\.zalo\.me|oauth\.zaloapp\.com|auth0\.com|okta\.com|amazoncognito\.com|paddle\.com|lemonsqueezy\.com|adyen\.com)$/i;
    const AD_URL = /popunder|clickunder|pop[-_]?under|utm_medium=pop/i;
    const AD_SIG = /popMagic|PopMagic|aclib\.runPop|ExoLoader|atOptions\s*=|popunder|clickunder|pop_under|\brunPop\b|HilltopAds|adsterra|ad-maven|admaven/i;
    const VAST_RE = /(^|[\/_.-])(vast|vmap)([\/_.?-]|\d|$)|\/(preroll|pre-roll|adtag|ad-tag)([\/_.?-]|$)|[?&](vast|vmap|adtag|adtagurl|ad_tag_url|vpaid)=/i;
    const VAST_XML = '<?xml version="1.0" encoding="UTF-8"?><VAST version="3.0"></VAST>';
    const DATA_SCRIPT = /__next_f|__NEXT_DATA__|__NUXT__|__INITIAL_STATE__|self\.__next/;
    const allowedH = h => { const r = rules(); return !!(r && r.allow && r.allow.some(k => h === k || h.endsWith('.' + k))); };
    const okHost = h => OKHOST.test(h) || allowedH(h);
    const hit = (o, list) => {
      const h = o.hostname.toLowerCase();
      const full = h + o.pathname.toLowerCase() + o.search.toLowerCase();
      return list.some(k => /[\/?=&]/.test(k) ? full.includes(k) : h.includes(k));
    };
    const susOf = (o, nav) => {
      const r = rules();
      return !!(r && typeof SUS === 'function' && SUS(o.hostname.toLowerCase(), o.pathname.toLowerCase(), o.search.toLowerCase(), o.port, nav));
    };
    const appBad = u => {
      const r = rules();
      return !!(r && r.on && r.apps && typeof APP === 'function' && u != null && APP(u, r.appAllow));
    };
    const badNav = u => {
      const r = rules();
      if (!r || !r.on || !u) return false;
      if (appBad(u)) return true;
      const o = parse(u);
      if (!o) return false;
      const h = o.hostname.toLowerCase();
      if (same(h) || allowedH(h)) return false;
      return !!((r.keys && r.keys.length && hit(o, r.keys)) || (r.res && r.res.length && hit(o, r.res)) || susOf(o, true));
    };
    const qcHit = u => {
      const r = rules();
      if (!r || !r.on || !r.qc || !r.qc.length || !u) return false;
      const o = parse(u);
      if (!o) return false;
      const full = o.hostname.toLowerCase() + o.pathname.toLowerCase() + o.search.toLowerCase();
      return r.qc.some(k => full.includes(k));
    };
    const qcNote = u => {
      try { if (qcHit(u)) D.documentElement.setAttribute('data-gdar-qcw', String(Date.now())); } catch (e) {}
    };
    const badRes = u => {
      const r = rules();
      if (!r || !r.on || !u) return false;
      if (appBad(u)) return true;
      const o = parse(u);
      if (!o) return false;
      if (qcHit(u)) return true;
      if (r.pa && VAST_RE.test(o.pathname + o.search)) return true;
      const h = o.hostname.toLowerCase();
      if (same(h) || allowedH(h)) return false;
      return !!((r.res && r.res.length && hit(o, r.res)) || susOf(o, false));
    };
    const locked = ms => {
      const r = rules(), e = D.documentElement;
      return !!(r && r.on) && Date.now() - (+(e && e.getAttribute('data-gdar-t')) || 0) < (ms || 3000);
    };
    let gT = 0, gOK = false, gHref = '', gA = null, gForm = null, gDepth = 0, popSig = 0, gIsoT = 0, tapN = 0, hijT = 0, extT = 0;
    ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'].forEach(t => W.addEventListener(t, e => {
      if (!e.isTrusted) return;
      const el = e.target;
      if (el && el.id === 'gdar-host') return;
      const now = Date.now();
      if (now - gT > 800) tapN++;
      gT = now;
      gOK = !!(el && el.closest && el.closest('a[href],button,[role=button],input,select,summary,label'));
      const a = el && el.closest && el.closest('a[href]');
      const rh = a ? (a.getAttribute('href') || '') : '';
      const now2 = (a && rh && !/^(#|javascript:)/i.test(rh)) ? a.href : '';
      // cùng một cú chạm mà link bị tráo sang trang ngoài: trả lại link gốc
      if (a && a === gA && gHref && now2 !== gHref && e.type !== 'pointerdown') {
        const sw = parse(now2);
        if (sw && !same(sw.hostname.toLowerCase())) { try { a.href = gHref; } catch (x) {} } else gHref = now2;
      } else gHref = now2;
      gA = a;
      if (gHref) {
        const gp = parse(gHref);
        if (gp && !same(gp.hostname.toLowerCase())) extT = now;
      }
      if (gHref && !gIsoT) gIsoT = gT;
    }, { capture: true, passive: true }));
    const popOK = () => Date.now() - gT < 1500 && gOK;
    const isolate = ev => {
      const r = rules();
      return !!(r && r.on && r.pop && gIsoT && gHref && ev && ev.isTrusted && Date.now() - gIsoT < 1500);
    };
    const markHijack = () => { if (tapN === 1 && !gOK && !gHref && Date.now() - gT < 1500) hijT = Date.now(); };
    const gestureLink = o => {
      if (!gHref || Date.now() - gT > 3000) return false;
      const g = parse(gHref);
      return !!g && g.origin === o.origin && g.pathname === o.pathname;
    };
    // địa chỉ ngoài giấu trong link trung gian của chính trang, kể cả mã hoá base64
    const inner = o => {
      try {
        let s = decodeURIComponent(o.pathname + o.search + o.hash);
        const b = /(?:^|[\/=])(aHR0c[\w+\/=-]{8,})/.exec(s);
        if (b) s += ' ' + W.atob(b[1].replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, ''));
        const m = /https?:\/\/[^\s"'<>]+/i.exec(s), x = m && parse(m[0]);
        return x && !same(x.hostname.toLowerCase()) ? x : null;
      } catch (e) { return null; }
    };
    W.addEventListener('submit', e => { if (e.isTrusted && Date.now() - gT < 1500) gForm = { o: parse((e.target && e.target.action) || ''), t: Date.now() }; }, true);
    const samePage = o => { const L = W.location; return o.origin === L.origin && o.pathname === L.pathname && o.search === L.search; };
    const navBad = o => {
      const r = rules();
      if (!r || !r.on || !o) return false;
      if (badNav(o.href) || AD_URL.test(o.href) || locked(6000)) return true;
      const h = o.hostname.toLowerCase();
      if (same(h) || okHost(h) || !r.pop) return false;
      return !gestureLink(o);
    };
    const popBlocked = u => {
      const r = rules();
      return !!(r && r.on) && (locked() || badNav(u) || (!!r.pop && !popOK()));
    };
    const fakeWin = () => new Proxy(function () {}, {
      get: (t, k) => (k === 'closed' ? false : (typeof k === 'symbol' || k === 'then') ? undefined : fakeWin()),
      set: () => true, apply: () => undefined
    });
    const BAIT = /(^|[\s_-])(adsbox|ad-?(banner|box|unit|slot|placement|container|block|zone|holder)s?|banner-?ads?|text-?ads?|textad|pub_\d+x\d+m?|adsbygoogle|ad-?\d+x\d+|google-?ads?|adbox|ads?|adv|advert\w*|sponsor\w*|bait)([\s_-]|$)/i;
    const isBait = e => {
      try {
        if (!e || e.nodeType !== 1) return false;
        const r = rules();
        if (!r || !r.on || !r.ab) return false;
        const c = typeof e.className === 'string' ? e.className : (e.getAttribute && e.getAttribute('class')) || '';
        if (!BAIT.test(c + ' ' + (e.id || ''))) return false;
        return !e.firstElementChild && !(e.textContent || '').trim();
      } catch (x) { return false; }
    };
    try {
      const defNum = (P, n, fake) => {
        const d = P && Object.getOwnPropertyDescriptor(P, n);
        if (!d || !d.get) return;
        Object.defineProperty(P, n, {
          configurable: true, enumerable: d.enumerable,
          get: mask(function () {
            const v = d.get.call(this);
            return ((v === 0 || v === null) && isBait(this)) ? (typeof fake === 'function' ? fake() : fake) : v;
          }, d.get)
        });
      };
      const HP = W.HTMLElement && W.HTMLElement.prototype, EP = W.Element && W.Element.prototype;
      ['offsetHeight', 'offsetWidth', 'offsetLeft', 'offsetTop'].forEach(n => defNum(HP, n, 1));
      defNum(HP, 'offsetParent', () => D.body || D.documentElement);
      ['clientHeight', 'clientWidth', 'scrollHeight', 'scrollWidth'].forEach(n => defNum(EP, n, 1));
      const gb = EP.getBoundingClientRect;
      EP.getBoundingClientRect = mask(function () {
        const r = gb.apply(this, arguments);
        try { if (!r.width && !r.height && isBait(this)) return new W.DOMRect(r.x, r.y, 1, 1); } catch (e) {}
        return r;
      }, gb);
      const gcr = EP.getClientRects;
      if (gcr) EP.getClientRects = mask(function () {
        const r = gcr.apply(this, arguments);
        try { if (!r.length && isBait(this)) return [new W.DOMRect(0, 0, 1, 1)]; } catch (e) {}
        return r;
      }, gcr);
      const cvis = EP.checkVisibility;
      if (cvis) EP.checkVisibility = mask(function () {
        const v = cvis.apply(this, arguments);
        return (!v && isBait(this)) ? true : v;
      }, cvis);
      const gcs = W.getComputedStyle;
      W.getComputedStyle = mask(function (el) {
        const cs = gcs.apply(this, arguments);
        try {
          if (el && el.nodeType === 1 && arguments.length < 2 && isBait(el) &&
            (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0')) {
            const F = { display: 'block', visibility: 'visible', opacity: '1' };
            return new W.Proxy(cs, {
              get(t, k) {
                if (typeof k === 'string' && F[k] !== undefined) return F[k];
                if (k === 'getPropertyValue') return n => (F[n] !== undefined ? F[n] : t.getPropertyValue(n));
                const v = t[k];
                return typeof v === 'function' ? v.bind(t) : v;
              }
            });
          }
        } catch (e) {}
        return cs;
      }, gcs);
    } catch (e) {}
    const stubs = () => { try {
      const r0 = rules();
      if (r0 && r0.on && r0.ab) {
        if (typeof W.canRunAds === 'undefined') W.canRunAds = true;
        if (!W.googletag) {
          const mkStub = () => new W.Proxy(function () {}, {
            get: (t, k) => {
              if (k === 'apiReady') return true;
              if (k === 'cmd') return { push: fn => { try { if (typeof fn === 'function') fn(); } catch (e) {} return 1; } };
              if (k === 'toString' || k === 'valueOf' || k === 'toJSON') return () => '';
              if (typeof k === 'symbol' || k === 'then') return undefined;
              return mkStub();
            },
            apply: () => mkStub(),
            construct: () => mkStub()
          });
          const gt = mkStub();
          Object.defineProperty(W, 'googletag', { configurable: true, get: () => gt, set: () => {} });
        }
      }
    } catch (e) {} };
    if (INIT) stubs();
    else new W.MutationObserver((m, ob) => { ob.disconnect(); stubs(); }).observe(de, { attributes: true, attributeFilter: ['data-gdar-lk'] });
    try {
      const wrapped = new W.WeakSet(), patched = new W.WeakSet();
      const paOn = () => { const r = rules(); return !!(r && r.on && r.pa); };
      const stripCfg = c => {
        try {
          if (!c || typeof c !== 'object' || !paOn()) return;
          ['advertising', 'adschedule', 'adSchedule', 'vast', 'ima'].forEach(k => { if (k in c) delete c[k]; });
          if (Array.isArray(c.playlist)) c.playlist.forEach(i => {
            if (i && typeof i === 'object') { delete i.adschedule; delete i.advertising; }
          });
        } catch (e) {}
      };
      const hook = pl => {
        try {
          if (!pl || pl.__gdarH || typeof pl.on !== 'function') return;
          pl.__gdarH = 1;
          ['adImpression', 'adStarted', 'adPlay', 'adRequest'].forEach(ev => {
            try { pl.on(ev, () => { try { if (paOn() && typeof pl.skipAd === 'function') pl.skipAd(); } catch (e) {} }); } catch (e) {}
          });
        } catch (e) {}
      };
      const patch = p => {
        try {
          if (!p || (typeof p !== 'object' && typeof p !== 'function') || patched.has(p)) return p;
          patched.add(p);
          ['setup', 'setConfig'].forEach(k => {
            const f = p[k];
            if (typeof f !== 'function') return;
            p[k] = mask(function (c) {
              stripCfg(c);
              const ret = f.apply(this, arguments);
              if (k === 'setup') hook(ret && typeof ret === 'object' ? ret : this);
              return ret;
            }, f);
          });
        } catch (e) {}
        return p;
      };
      const wrapJw = jw => {
        if (typeof jw !== 'function' || wrapped.has(jw)) return jw;
        try { if (jw.defaults && typeof jw.defaults === 'object' && paOn()) delete jw.defaults.advertising; } catch (e) {}
        const px = new W.Proxy(jw, { apply: (t, th, a) => patch(W.Reflect.apply(t, th, a)) });
        wrapped.add(px); wrapped.add(jw);
        return px;
      };
      const holder = { v: W.jwplayer };
      if (typeof holder.v === 'function') holder.v = wrapJw(holder.v);
      try {
        Object.defineProperty(W, 'jwplayer', {
          configurable: true, enumerable: true,
          get: () => holder.v,
          set: v => { holder.v = wrapJw(v); }
        });
      } catch (e) {}
      let pn = 0;
      const piv = W.setInterval(() => {
        try {
          const j = W.jwplayer;
          if (typeof j === 'function' && !wrapped.has(j)) { try { W.jwplayer = wrapJw(j); } catch (e) {} }
          if (++pn > 200) W.clearInterval(piv);
        } catch (e) {}
      }, 300);
    } catch (e) {}
    const WATCH = { SCRIPT: 1, IFRAME: 1, IMG: 1, LINK: 1, SOURCE: 1, EMBED: 1, OBJECT: 1, VIDEO: 1, AUDIO: 1, TRACK: 1 };
    const qcMedia = el => {
      try {
        D.documentElement.setAttribute('data-gdar-qcw', String(Date.now()));
        const m = el.tagName === 'SOURCE' ? el.parentElement : el;
        if (!m || (m.tagName !== 'VIDEO' && m.tagName !== 'AUDIO')) return;
        if (m.hasAttribute('data-gdar-qc')) return;
        sa.call(m, 'data-gdar-qc', String(Date.now()));
        [0, 350].forEach(ms => W.setTimeout(() => {
          try {
            if (!m.isConnected || !m.hasAttribute('data-gdar-qc')) return;
            m.dispatchEvent(new W.Event('timeupdate'));
            m.dispatchEvent(new W.Event('ended'));
          } catch (e) {}
        }, ms));
      } catch (e) {}
    };
    const blockEl = (el, u) => {
      try { if (el.tagName === 'SCRIPT') el.type = 'javascript/blocked'; } catch (e) {}
      if (u && qcHit(u)) qcMedia(el);
      W.setTimeout(() => { try { el.dispatchEvent(new W.Event('load')); } catch (e) {} }, 0);
    };
    const sa = W.Element.prototype.setAttribute;
    W.Element.prototype.setAttribute = mask(function (n, v) {
      if (WATCH[this.tagName] && typeof n === 'string') {
        const l = n.toLowerCase();
        if ((l === 'src' || l === 'href' || l === 'data') && badRes(v)) { blockEl(this, v); return; }
        if (l === 'src' && (this.tagName === 'VIDEO' || this.tagName === 'AUDIO') && isAdMedia(this)) return;
      }
      return sa.apply(this, arguments);
    }, sa);
    const defSet = (P, p, wrap) => {
      const d = P && Object.getOwnPropertyDescriptor(P, p);
      if (!d || !d.set) return;
      Object.defineProperty(P, p, { configurable: true, enumerable: d.enumerable, get: d.get, set: mask(wrap(d), d.set) });
    };
    [['HTMLScriptElement', 'src'], ['HTMLIFrameElement', 'src'], ['HTMLImageElement', 'src'],
     ['HTMLLinkElement', 'href'], ['HTMLSourceElement', 'src'], ['HTMLEmbedElement', 'src'],
     ['HTMLObjectElement', 'data'], ['HTMLMediaElement', 'src']].forEach(x => {
      const C = W[x[0]];
      defSet(C && C.prototype, x[1], d => function (v) { if (badRes(v)) { blockEl(this, v); return; } return d.set.call(this, v); });
    });
    const MP = W.HTMLMediaElement && W.HTMLMediaElement.prototype;
    const gd = n => MP && Object.getOwnPropertyDescriptor(MP, n);
    const dMu = gd('muted'), dVo = gd('volume'), dAu = gd('autoplay');
    const isAdMedia = m => {
      try {
        const r = rules();
        if (!r || !r.on || !m) return false;
        if (m.hasAttribute('data-gdar-m')) return true;
        const s = m.getAttribute('src') || m.currentSrc || '';
        if (s && badRes(s)) return true;
        if (m.isConnected) {
          if (m.closest('[data-gdar],[data-gdar-inv]')) return true;
          if (m.closest('.jwplayer,.video-js,.plyr,.art-video-player,.dplayer,.fp-player,.flowplayer,.mejs__container,.shaka-video-container,.oplayer,[class*="player" i],[id*="player" i]')) return false;
          if (r.kill && m.closest(r.kill)) return true;
        }
      } catch (e) {}
      return false;
    };
    const hushMedia = m => {
      try { sa.call(m, 'data-gdar-m', ''); } catch (e) {}
      try { if (dMu && dMu.set) dMu.set.call(m, true); } catch (e) {}
      try { if (dVo && dVo.set) dVo.set.call(m, 0); } catch (e) {}
      try { if (dAu && dAu.set) dAu.set.call(m, false); } catch (e) {}
      try { m.removeAttribute('autoplay'); } catch (e) {}
      try { if (!m.paused) m.pause(); } catch (e) {}
    };
    if (MP) {
      const pl0 = MP.play;
      if (pl0) MP.play = mask(function () {
        if (isAdMedia(this)) { hushMedia(this); return W.Promise.resolve(); }
        return pl0.apply(this, arguments);
      }, pl0);
      [['src', () => true], ['srcObject', v => !!v], ['autoplay', v => !!v], ['muted', v => !v], ['volume', v => +v > 0]]
        .forEach(([name, risky]) => defSet(MP, name, d => function (v) {
          if (risky(v) && isAdMedia(this)) { hushMedia(this); return; }
          return d.set.call(this, v);
        }));
    }
    try {
      const A0 = W.Audio;
      if (A0) {
        const A = function (s) {
          const a = new A0();
          if (s != null) {
            if (badRes(s)) { try { sa.call(a, 'data-gdar-m', ''); } catch (e) {} }
            else a.src = s;
          }
          return a;
        };
        A.prototype = A0.prototype;
        W.Audio = mask(A, A0);
      }
    } catch (e) {}
    const GIF = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    const fakeResp = (i, init) => {
      try {
        const raw = String(i && i.url ? i.url : i);
        const u = raw.split(/[?#]/)[0].toLowerCase();
        const nc = !!(init && init.mode === 'no-cors') || !!(i && i.mode === 'no-cors');
        const mk = (b, t) => new W.Response(b, { status: 200, headers: { 'content-type': t } });
        if (VAST_RE.test(raw)) return mk(VAST_XML, 'text/xml');
        if (/\.(gif|png|jpe?g|webp|ico)$/.test(u)) return mk(W.Uint8Array.from(W.atob(GIF), c => c.charCodeAt(0)), 'image/gif');
        if (/\.js$/.test(u)) return mk('', 'application/javascript');
        if (/\.css$/.test(u)) return mk('', 'text/css');
        if (nc) return mk('', 'text/plain');
        return mk('{}', 'application/json');
      } catch (e) { return null; }
    };
    const f0 = W.fetch;
    if (f0) W.fetch = mask(function (i, init) {
      const u = i && i.url ? i.url : i;
      if (badRes(u)) {
        qcNote(u);
        const r = fakeResp(i, init);
        if (r) return W.Promise.resolve(r);
      }
      return f0.apply(this, arguments);
    }, f0);
    const xo = W.XMLHttpRequest && W.XMLHttpRequest.prototype.open;
    if (xo) W.XMLHttpRequest.prototype.open = mask(function () {
      const a = [].slice.call(arguments);
      if (badRes(a[1])) { qcNote(a[1]); a[1] = VAST_RE.test(String(a[1])) ? 'data:text/xml;charset=utf-8,' + encodeURIComponent(VAST_XML) : 'data:application/json,%7B%7D'; }
      return xo.apply(this, a);
    }, xo);
    const sb = W.Navigator && W.Navigator.prototype.sendBeacon;
    if (sb) W.Navigator.prototype.sendBeacon = mask(function (u) { if (badRes(u)) return true; return sb.apply(this, arguments); }, sb);
    const strip = s => {
      if (typeof s !== 'string' || s.length > 300000 || s.indexOf('<') < 0) return s;
      const r = rules();
      if (!r || !r.on) return s;
      return s.replace(/<(script|iframe|img|embed)\b[^>]*?\bsrc\s*=\s*["']?([^"'\s>]+)[^>]*>(\s*<\/\1>)?/gi,
        (m, t, u) => (badRes(u) ? '' : m))
        .replace(/<script\b(?![^>]*\bsrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi, (m, c) => ((AD_SIG.test(c) && !DATA_SCRIPT.test(c)) ? '' : m));
    };
    ['write', 'writeln'].forEach(k => {
      const o = W.Document.prototype[k];
      W.Document.prototype[k] = mask(function () { return o.apply(this, [].map.call(arguments, strip)); }, o);
    });
    const iah = W.Element.prototype.insertAdjacentHTML;
    W.Element.prototype.insertAdjacentHTML = mask(function (p, h) { return iah.call(this, p, strip(h)); }, iah);
    defSet(W.Element.prototype, 'innerHTML', d => function (v) { return d.set.call(this, strip(v)); });
    defSet(W.HTMLIFrameElement && W.HTMLIFrameElement.prototype, 'srcdoc', d => function (v) { return d.set.call(this, strip(v)); });
    const op = W.open;
    const guardedOpen = function (u, t) {
      const r = rules();
      if (r && r.on) {
        const o = u ? parse(u) : null;
        const tg = String(t || '').toLowerCase();
        let bad = popBlocked(u);
        if (!bad && o) {
          if (tg === '_self' || tg === '_top' || tg === '_parent') bad = navBad(o);
          else if (AD_URL.test(o.href)) bad = true;
          else if (r.pop) {
            const hh = o.hostname.toLowerCase();
            const inn = same(hh) && !gestureLink(o) && inner(o);
            if (samePage(o) || (inn && navBad(inn))) bad = true;
            else if (gHref && Date.now() - gT < 1500 && !gestureLink(o) && !okHost(hh)) bad = true;
            else if (!same(hh) && !okHost(hh) && !gestureLink(o)) bad = true;
            else if (gDepth > 0 && !gestureLink(o)) bad = true;
          }
        } else if (!bad && !o && r.pop && (!u || /^about:blank$/i.test(String(u)))) bad = true;
        if (bad) { popSig = Date.now(); return fakeWin(); }
      }
      return op.apply(this, arguments);
    };
    mask(guardedOpen, op);
    try { Object.defineProperty(W, 'open', { configurable: false, enumerable: true, get: () => guardedOpen, set: () => {} }); }
    catch (e) { W.open = guardedOpen; }
    ['showModal', 'show'].forEach(k => {
      const P = W.HTMLDialogElement && W.HTMLDialogElement.prototype, o = P && P[k];
      if (o) P[k] = mask(function () {
        const r = rules();
        if (r && r.on && r.ovl && !gT) return;
        return o.apply(this, arguments);
      }, o);
    });
    const blockA = a => {
      const r = rules();
      if (!r || !r.on) return false;
      if (appBad(a.getAttribute('href'))) return true;
      const o = parse(a.href);
      if (!o) return false;
      if (locked() || badNav(a.href) || AD_URL.test(a.href)) return true;
      if (!r.pop) return false;
      const h = o.hostname.toLowerCase();
      if (!same(h)) return !(okHost(h) || (popOK() && gestureLink(o)));
      return a.target === '_blank' && (!popOK() || samePage(o));
    };
    const hc = W.HTMLElement.prototype.click;
    W.HTMLElement.prototype.click = mask(function () { if (this instanceof W.HTMLAnchorElement && blockA(this)) return; return hc.apply(this, arguments); }, hc);
    const de0 = W.EventTarget.prototype.dispatchEvent;
    W.EventTarget.prototype.dispatchEvent = mask(function (ev) {
      if (ev && ev.type === 'click' && this instanceof W.HTMLAnchorElement && blockA(this)) return false;
      return de0.apply(this, arguments);
    }, de0);
    const ac = W.HTMLAnchorElement.prototype.click;
    W.HTMLAnchorElement.prototype.click = mask(function () { if (blockA(this)) return; return ac.apply(this, arguments); }, ac);
    W.addEventListener('click', e => {
      if (e.isTrusted) return;
      const a = e.target && e.target.closest && e.target.closest('a[href]');
      if (a && blockA(a)) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    const blockForm = f => {
      const r = rules();
      if (!r || !r.on) return false;
      const act = f.getAttribute('action') || W.location.href;
      if (appBad(act)) return true;
      const o = parse(act);
      if (!o) return false;
      if (locked() || badNav(act)) return true;
      const h = o.hostname.toLowerCase();
      return !!r.pop && ((!same(h) && !okHost(h)) || (f.target === '_blank' && !popOK()));
    };
    const FP = W.HTMLFormElement && W.HTMLFormElement.prototype;
    if (FP) ['submit', 'requestSubmit'].forEach(k => {
      const o = FP[k];
      if (o) FP[k] = mask(function () { if (blockForm(this)) return; return o.apply(this, arguments); }, o);
    });
    try {
      const nav = W.navigation;
      if (nav) nav.addEventListener('navigate', e => {
        if (!e.cancelable || e.hashChange || e.downloadRequest != null) return;
        const r = rules();
        if (!r || !r.on) return;
        if (appBad(e.destination.url)) { popSig = Date.now(); e.preventDefault(); return; }
        const o = parse(e.destination.url);
        if (!o) return;
        if (!same(o.hostname.toLowerCase())) extT = Date.now();
        const nt = e.navigationType;
        if (nt === 'traverse' || nt === 'reload') return;
        const stop = () => { popSig = Date.now(); e.preventDefault(); };
        if (o.origin === W.location.origin) {
          const inn = r.pop && !gestureLink(o) && inner(o);
          if (inn && navBad(inn)) stop();
          return;
        }
        // Không tin e.userInitiated: Safari bật cờ này cả khi script tự chuyển trang trong lúc xử lý cú chạm.
        // Chỉ cho qua khi đích đúng là link vừa chạm hoặc form vừa gửi.
        const f = gForm && Date.now() - gForm.t < 3000 && gForm.o;
        if (gestureLink(o) || (f && f.origin === o.origin && f.pathname === o.pathname)) { if (badNav(o.href)) stop(); return; }
        if (!navBad(o)) return;
        stop();
        const g = gHref && Date.now() - gT < 3000 && gHref;
        if (g) W.setTimeout(() => { try { W.location.href = g; } catch (x) {} }, 0);
      });
    } catch (e) {}
    W.addEventListener('beforeunload', e => {
      const r = rules();
      if (!r || !r.on) return;
      if (locked() && Date.now() - extT < 2500) { try { e.preventDefault(); e.returnValue = ''; } catch (x) {} }
      const hij = !!hijT && Date.now() - hijT < 1500 && !gHref;
      if (!W.navigation && r.pop && (Date.now() - popSig < 1200 || gDepth > 0 || hij)) {
        popSig = Date.now();
        [0, 10, 30, 60, 100, 150, 250, 400, 600, 1000, 1500].forEach(ms => W.setTimeout(() => { try { W.stop(); } catch (x) {} }, ms));
      }
    });
    try {
      const GT = { click: 1, auxclick: 1, mousedown: 1, mouseup: 1, pointerdown: 1, pointerup: 1, touchstart: 1, touchend: 1 };
      const wrapMap = new WeakMap();
      const isGlobal = t => t === W || t === D || t === D.documentElement || t === de || t === D.body;
      const ael = W.EventTarget.prototype.addEventListener;
      const rel = W.EventTarget.prototype.removeEventListener;
      const keyOf = (type, o) => type + ((typeof o === 'boolean' ? o : !!(o && o.capture)) ? 'c' : 'b');
      const wrapFn = fn => function (ev) { if (isolate(ev)) return; gDepth++; try { return fn.apply(this, arguments); } finally { gDepth--; markHijack(); } };
      W.EventTarget.prototype.addEventListener = mask(function (type, fn, o) {
        if (GT[type] && fn && isGlobal(this)) {
          try {
            let m = wrapMap.get(fn);
            if (!m) { m = new Map(); wrapMap.set(fn, m); }
            const k = keyOf(type, o);
            let w = m.get(k);
            if (!w) {
              w = typeof fn === 'function' ? wrapFn(fn) : { handleEvent: wrapFn(fn.handleEvent.bind(fn)) };
              m.set(k, w);
            }
            return ael.call(this, type, w, o);
          } catch (x) {}
        }
        return ael.apply(this, arguments);
      }, ael);
      W.EventTarget.prototype.removeEventListener = mask(function (type, fn, o) {
        if (GT[type] && fn && isGlobal(this)) {
          const m = wrapMap.get(fn), w = m && m.get(keyOf(type, o));
          if (w) return rel.call(this, type, w, o);
        }
        return rel.apply(this, arguments);
      }, rel);
    } catch (e) {}
    const blockScript = n => {
      try {
        const r = rules();
        if (!r || !r.on || !n || n.tagName !== 'SCRIPT') return;
        const s = n.getAttribute('src');
        if (s) { if (badRes(s)) n.type = 'javascript/blocked'; return; }
        if (n.id === '__NEXT_DATA__' || /json/i.test(n.type || '')) return;
        const t = n.textContent || '';
        if (DATA_SCRIPT.test(t.slice(0, 400))) return;
        if (t.length < 400000 && AD_SIG.test(t)) n.type = 'javascript/blocked';
      } catch (e) {}
    };
    const vetNode = n => {
      try {
        if (!n) return n;
        if (n.nodeType === 1 && n.tagName === 'SCRIPT') blockScript(n);
        else if ((n.nodeType === 1 || n.nodeType === 11) && n.querySelectorAll) n.querySelectorAll('script').forEach(blockScript);
      } catch (e) {}
      return n;
    };
    try {
      const fixWin = w => {
        try { if (w && !w.__gdarO) { w.__gdarO = 1; Object.defineProperty(w, 'open', { configurable: false, get: () => guardedOpen, set: () => {} }); } } catch (e) {}
        return w;
      };
      const defGet = (P, p, wrap) => {
        const d = Object.getOwnPropertyDescriptor(P, p);
        if (d && d.get) Object.defineProperty(P, p, { configurable: true, enumerable: d.enumerable, get: mask(wrap(d.get), d.get) });
      };
      const IP = W.HTMLIFrameElement.prototype;
      defGet(IP, 'contentWindow', g => function () { return fixWin(g.call(this)); });
      defGet(IP, 'contentDocument', g => function () { const d = g.call(this); try { if (d) fixWin(d.defaultView); } catch (e) {} return d; });
    } catch (e) {}
    try {
      const q = [];
      q.push = function () { return 0; };
      q.loaded = true;
      Object.defineProperty(W, 'adsbygoogle', { configurable: true, get: function () { return q; }, set: function () {} });
    } catch (e) {}
    const ash = W.Element.prototype.attachShadow;
    if (ash) W.Element.prototype.attachShadow = mask(function (o) {
      const r = rules();
      const open = r && r.on && o && o.mode === 'closed' && !D.querySelector('script[src*="challenges.cloudflare.com"]');
      return ash.call(this, open ? Object.assign({}, o, { mode: 'open' }) : o);
    }, ash);
    const rc = W.Node.prototype.removeChild;
    W.Node.prototype.removeChild = mask(function (c) { if (c && c.parentNode !== this) return c; return rc.apply(this, arguments); }, rc);
    const rpc = W.Node.prototype.replaceChild;
    W.Node.prototype.replaceChild = mask(function (n, o) {
      vetNode(n);
      if (o && o.parentNode !== this) { try { this.appendChild(n); } catch (e) {} return o; }
      return rpc.apply(this, arguments);
    }, rpc);
    const ib = W.Node.prototype.insertBefore;
    W.Node.prototype.insertBefore = mask(function (n, r) {
      vetNode(n);
      if (r && r.parentNode !== this) return ib.call(this, n, null);
      return ib.apply(this, arguments);
    }, ib);
    const apc = W.Node.prototype.appendChild;
    W.Node.prototype.appendChild = mask(function (n) { vetNode(n); return apc.apply(this, arguments); }, apc);
    ['append', 'prepend'].forEach(k => {
      const o = W.Element.prototype[k];
      if (o) W.Element.prototype[k] = mask(function () { [].forEach.call(arguments, vetNode); return o.apply(this, arguments); }, o);
    });
    if (de && MARK_PW) de.setAttribute('data-gdar-pw', '1');
  }
  function injectShield(rules) {
    const de = document.documentElement;
    const code = '(' + pageShield.toString() + ')(window,' + JSON.stringify(rules) + ',true,' +
      adSuspect.toString() + ',' + appSchemeOf.toString() + ',' + siteBase.toString() + ');';
    try {
      const sc = document.createElement('script');
      sc.textContent = code;
      de.appendChild(sc);
      sc.remove();
    } catch (e) {}
    if (!de.hasAttribute('data-gdar-pw')) {
      try {
        const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
        const sc = document.createElement('script');
        sc.src = url;
        sc.onload = sc.onerror = () => { try { sc.remove(); URL.revokeObjectURL(url); } catch (e) {} };
        de.appendChild(sc);
      } catch (e) {}
    }
    try { pageShield((typeof unsafeWindow !== 'undefined' && unsafeWindow) || window, rules, false, adSuspect, appSchemeOf, siteBase); } catch (e) {}
  }
  injectShield(lastRules);
  const adOrig = new WeakMap(), adSeen = new WeakMap();
  let lastSkipAt = 0, lastApiAt = 0, lastBtnTick = 0;
  const synthClick = el => tryQ(() => {
    const o = { bubbles: true, cancelable: true, composed: true, view: window };
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(t => {
      const E = (/^pointer/.test(t) && typeof PointerEvent === 'function') ? PointerEvent : MouseEvent;
      el.dispatchEvent(new E(t, o));
    });
  });
  const jwSkipApi = () => tryQ(() => {
    const w = (typeof unsafeWindow !== 'undefined' && unsafeWindow) || window;
    const jw = w.jwplayer;
    if (typeof jw !== 'function') return;
    const p = jw();
    if (p && typeof p.skipAd === 'function') p.skipAd();
  });
  function findSkipBtn(p) {
    let b = tryQ(() => p.querySelector(AD_SKIP_SEL), null);
    if (b) return b;
    tryQ(() => {
      let n = 0;
      for (const e of p.querySelectorAll('button,[role=button],a,div,span')) {
        if (++n > 250) break;
        if (e.children.length > 3) continue;
        const t = (e.textContent || '').trim();
        if (t.length <= 30 && SKIP_TXT.test(t)) { b = e; break; }
      }
    });
    return b;
  }
  function skipAdIn(p, btn) {
    if (!p || p.nodeType !== 1 || inHostNode(p)) return;
    const generic = !!btn;
    let live = !generic;
    p.querySelectorAll('video').forEach(v => tryQ(() => {
      const d = v.duration;
      const short = !d || !isFinite(d) || d <= 180;
      if (generic && !short) return;
      live = true;
      if (!adOrig.has(v)) adOrig.set(v, { m: v.muted, r: v.playbackRate, d: v.defaultPlaybackRate });
      v.muted = true;
      if (v.playbackRate !== 16) v.playbackRate = 16;
      if (d && isFinite(d) && d > 0.5 && v.currentTime < d - 0.3) v.currentTime = d - 0.1;
      if (v.paused && !v.ended) { const r = v.play(); if (r && r.catch) r.catch(() => {}); }
    }));
    if (!live) return;
    p.setAttribute(PA_ATTR, '');
    if (generic) adSeen.set(p, Date.now());
    const now = Date.now();
    if (now - lastSkipAt > 120) {
      lastSkipAt = now;
      const b = btn || findSkipBtn(p);
      if (b) { synthClick(b); tryQ(() => b.click()); }
    }
    if (!generic && now - lastApiAt > 200) { lastApiAt = now; jwSkipApi(); }
  }
  function restoreAdPlayers() {
    const now = Date.now();
    document.querySelectorAll(`[${PA_ATTR}]`).forEach(p => {
      if (set.on && PLAYER_ADS && (tryQ(() => p.matches(AD_PLAYER), false) || now - (adSeen.get(p) || 0) < 700)) return;
      p.removeAttribute(PA_ATTR);
      p.querySelectorAll('video').forEach(v => {
        const o = adOrig.get(v);
        if (!o) return;
        adOrig.delete(v);
        tryQ(() => { v.muted = o.m; v.playbackRate = o.r; v.defaultPlaybackRate = o.d; });
      });
    });
  }
  const SKIP_CAND = 'button,[role=button],a,[class*="skip" i],[id*="skip" i]';
  function playerBoxOf(b) {
    let n = b;
    for (let i = 0; n && i < 10; i++, n = n.parentElement) {
      if (n === document.body || n === document.documentElement) break;
      if (n.querySelector && n.querySelector('video')) return n;
    }
    return null;
  }
  function skipBtnTick() {
    if (!set.on || !PLAYER_ADS) return;
    tryQ(() => {
      let n = 0;
      for (const b of document.querySelectorAll(SKIP_CAND)) {
        if (++n > 150) break;
        if (b.children.length > 4 || inHostNode(b)) continue;
        const t = (b.textContent || '').trim();
        if (!t || t.length > 30 || !SKIP_TXT.test(t)) continue;
        const r = b.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) continue;
        const cs = getComputedStyle(b);
        if (cs.visibility === 'hidden' || cs.display === 'none') continue;
        const box = playerBoxOf(b);
        if (box) skipAdIn(box, b);
      }
    });
  }
  function playerAdTick() {
    if (!set.on) { restoreAdPlayers(); return; }
    tryQ(() => document.querySelectorAll(AD_PLAYER).forEach(p => skipAdIn(p)));
    skipBtnTick();
    restoreAdPlayers();
  }
  if (PLAYER_ADS) {
    every(30, playerAdTick, true);
    ['loadedmetadata', 'durationchange', 'playing', 'play'].forEach(t =>
      window.addEventListener(t, e => {
        if (!set.on) return;
        const v = e.target;
        if (!v || v.nodeType !== 1 || v.tagName !== 'VIDEO') return;
        const p = tryQ(() => v.closest(AD_PLAYER), null);
        if (p) skipAdIn(p);
        else skipBtnTick();
      }, true));
  }
  const QC_SKIP = /^\s*(bỏ qua|skip)(\s+(quảng cáo|qc|ad|ads))?(\s+(sau|in)\s*\d+\s*(s|giây|sec|seconds?)?)?\s*[›»>▶⏭]*\s*$/i;
  const qcLayerOf = new WeakMap(), qcSizes = new WeakMap();
  let qcAt = 0, qcPlayAt = 0, qcClickAt = 0, lastQcTick = 0;
  function qcKeys() { return (set.on && lastRules && Array.isArray(lastRules.qc) && lastRules.qc.length) ? lastRules.qc : null; }
  function qcHit(u) {
    const q = qcKeys();
    if (!q || !u) return false;
    let o;
    try { o = new URL(String(u), location.href); } catch (e) { return false; }
    if (!/^https?:$/.test(o.protocol)) return false;
    const full = o.hostname.toLowerCase() + o.pathname.toLowerCase() + o.search.toLowerCase();
    return q.some(k => full.includes(k));
  }
  function qcSrcOf(m) {
    const a = [m.getAttribute('src'), m.currentSrc];
    tryQ(() => m.querySelectorAll('source[src]').forEach(x => a.push(x.getAttribute('src'))));
    return a.filter(Boolean);
  }
  const qcOther = (n, v) => {
    let o = false;
    tryQ(() => n.querySelectorAll('video,audio,iframe,canvas').forEach(m => { if (m !== v && !v.contains(m)) o = true; }));
    return o;
  };
  function qcClimb(v) {
    let sz = qcSizes.get(v);
    if (!sz) {
      const r = tryQ(() => v.getBoundingClientRect(), null);
      if (r && r.width > 40 && r.height > 40) { sz = { w: r.width, h: r.height }; qcSizes.set(v, sz); }
    }
    let top = v;
    for (let i = 0; i < 4; i++) {
      const p = top.parentElement;
      if (!p || p === document.body || p === document.documentElement || inHostNode(p)) break;
      if (tryQ(() => p.matches(PLAYER_LIB) || !!p.querySelector('input,textarea,select'), true)) break;
      if (qcOther(p, v) || (p.textContent || '').length > 120) break;
      if (sz) {
        const r = tryQ(() => p.getBoundingClientRect(), null);
        if (r && (r.width > sz.w * 1.1 + 8 || r.height > sz.h * 1.1 + 8)) break;
      }
      top = p;
    }
    return top;
  }
  function qcStop(v) {
    tryQ(() => {
      v.muted = true;
      if (!v.paused) v.pause();
      v.querySelectorAll('source').forEach(x => x.removeAttribute('src'));
      v.removeAttribute('src');
      if (v.srcObject) v.srcObject = null;
      v.load();
    });
  }
  function qcEnd(v) {
    [0, 350].forEach(ms => setTimeout(() => tryQ(() => {
      if (!v.isConnected || !v.hasAttribute(QC_ATTR)) return;
      v.dispatchEvent(new Event('timeupdate'));
      v.dispatchEvent(new Event('ended'));
    }), ms));
  }
  function qcMark(v, forced) {
    if (!v || v.nodeType !== 1 || inHostNode(v)) return;
    const fresh = !v.hasAttribute(QC_ATTR);
    qcAt = Date.now();
    if (fresh) v.setAttribute(QC_ATTR, forced ? 'w' : String(qcAt));
    const old = qcLayerOf.get(v);
    if (!old || !old.isConnected) {
      const top = qcClimb(v);
      qcLayerOf.set(v, top);
      if (top !== v) top.setAttribute(QCL_ATTR, '1');
    }
    if (fresh) {
      if (forced) tryQ(() => { v.muted = true; if (!v.paused) v.pause(); });
      else qcStop(v);
      qcEnd(v);
    }
  }
  function qcFree(v) {
    const top = qcLayerOf.get(v);
    qcLayerOf.delete(v);
    tryQ(() => { v.removeAttribute(QC_ATTR); if (top) top.removeAttribute(QCL_ATTR); });
  }
  function qcFindSkip(root) {
    let b = null;
    if (!root) return b;
    for (const sel of ['button,[role=button],a', 'div,span']) {
      let n = 0;
      tryQ(() => {
        for (const e of root.querySelectorAll(sel)) {
          if (++n > 250) break;
          if (e.children.length > 3) continue;
          const t = (e.textContent || '').trim();
          if (t && t.length <= 30 && QC_SKIP.test(t)) { b = e; break; }
        }
      });
      if (b) break;
    }
    return b;
  }
  function qcSkipRoot(v) {
    const top = qcLayerOf.get(v);
    if (top && top !== v) return top;
    let root = v.parentElement, n = root;
    for (let i = 0; n && i < 3; i++, n = n.parentElement) {
      if (n === document.body || n === document.documentElement || qcOther(n, v)) break;
      root = n;
    }
    return root;
  }
  function qcGeneric() {
    let hit = false, n = 0;
    tryQ(() => {
      for (const b of document.querySelectorAll(SKIP_CAND)) {
        if (++n > 150) break;
        if (b.children.length > 4 || inHostNode(b)) continue;
        const t = (b.textContent || '').trim();
        if (!t || t.length > 30 || !QC_SKIP.test(t)) continue;
        const box = playerBoxOf(b);
        const v = box && box.querySelector('video');
        if (!v || v.hasAttribute(QC_ATTR)) continue;
        const d = v.duration;
        if (d && isFinite(d) && d > 180) continue;
        qcMark(v, true);
        hit = true;
      }
    });
    return hit;
  }
  function qcAutoplay(now) {
    if (now - qcPlayAt < 300) return;
    let best = null, ba = 0;
    document.querySelectorAll('video').forEach(v => {
      if (inHostNode(v) || v.closest(`[${QC_ATTR}],[${QCL_ATTR}]`)) return;
      const r = tryQ(() => v.getBoundingClientRect(), null);
      if (!r || r.width < 160 || r.height < 90) return;
      const a = r.width * r.height;
      if (a > ba) { ba = a; best = v; }
    });
    if (!best || best.__qcOK || (best.__qcN | 0) > 40) return;
    if (!best.paused) { best.__qcOK = 1; return; }
    if (best.ended || !(best.currentSrc || best.getAttribute('src') || best.srcObject)) return;
    qcPlayAt = now;
    best.__qcN = (best.__qcN | 0) + 1;
    tryQ(() => {
      const p = best.play();
      if (p && p.then) p.then(() => { best.__qcOK = 1; }, () => tryQ(() => {
        best.muted = true;
        const p2 = best.play();
        if (p2 && p2.then) p2.then(() => { best.__qcOK = 1; }, () => {});
      }));
    });
  }
  function qcTick() {
    const de = document.documentElement;
    if (!de) return;
    const q = qcKeys();
    if (!q) {
      if (de.querySelector(`[${QC_ATTR}],[${QCL_ATTR}]`)) {
        document.querySelectorAll(`[${QC_ATTR}]`).forEach(qcFree);
        document.querySelectorAll(`[${QCL_ATTR}]`).forEach(e => e.removeAttribute(QCL_ATTR));
      }
      return;
    }
    const now = Date.now();
    const w = +de.getAttribute(QCW_ATTR) || 0;
    if (w > qcAt) qcAt = w;
    let any = !!de.querySelector(`[${QC_ATTR}]`);
    document.querySelectorAll(MEDIA_SEL).forEach(m => {
      if (m.hasAttribute(QC_ATTR) || inHostNode(m)) return;
      if (qcSrcOf(m).some(qcHit)) { qcMark(m, false); any = true; }
    });
    if (!any && qcAt && now - qcAt < 12000 && qcGeneric()) any = true;
    document.querySelectorAll(`[${QC_ATTR}]`).forEach(v => {
      if (!v.isConnected) return;
      const forced = v.getAttribute(QC_ATTR) === 'w';
      if (forced) {
        const d = v.duration;
        if (d && isFinite(d) && d > 180) { qcFree(v); return; }
      } else {
        const ss = qcSrcOf(v);
        if (ss.length && !ss.some(qcHit)) { qcFree(v); return; }
      }
      const top = qcLayerOf.get(v);
      if (top && top !== v && top.isConnected) {
        let other = false;
        tryQ(() => top.querySelectorAll('video,audio,iframe').forEach(m => { if (m !== v && !v.contains(m) && !m.hasAttribute(QC_ATTR)) other = true; }));
        if (other) { top.removeAttribute(QCL_ATTR); qcLayerOf.delete(v); qcMark(v, forced); }
      }
      if (now - qcClickAt > 120) {
        const b = qcFindSkip(qcSkipRoot(v));
        if (b) {
          qcClickAt = now;
          synthClick(b);
          tryQ(() => b.click());
          if (qcLayerOf.get(v) === v) b.setAttribute(QCL_ATTR, '1');
        }
      }
    });
    if (any || (qcAt && now - qcAt < 20000)) qcAutoplay(now);
  }
  every(30, qcTick, true);
  ['loadstart', 'loadedmetadata', 'play', 'playing', 'emptied'].forEach(t =>
    window.addEventListener(t, e => {
      const v = e.target;
      if (v && v.nodeType === 1 && v.tagName === 'VIDEO' && qcKeys()) qcTick();
    }, true));
  const invQ = new Set(), invStrike = new WeakMap(), invNeg = new WeakMap();
  const alphaZero = c => !c || c === 'transparent' || /^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(\.0+)?\s*\)$/.test(c);
  const effOpacity = el => {
    let o = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const v = parseFloat(getComputedStyle(n).opacity);
      if (!isNaN(v)) o *= v;
      if (o < 0.03) break;
    }
    return o;
  };
  const coverRatio = (el, vw, vh) => {
    const q = el.getBoundingClientRect();
    const w = Math.max(0, Math.min(q.right, vw) - Math.max(q.left, 0));
    const h = Math.max(0, Math.min(q.bottom, vh) - Math.max(q.top, 0));
    return (w * h) / (vw * vh);
  };
  const isOverlayPos = cs => cs.position === 'fixed' || cs.position === 'absolute';
  const plain = cs => alphaZero(cs.backgroundColor) && cs.backgroundImage === 'none';
  const hasContent = el => !!((el.textContent || '').trim() || el.querySelector(MEDIA_IN));
  function invTarget(el) {
    const isFrame = el.tagName === 'IFRAME';
    if (!isFrame && !parseExt(el.getAttribute('href'))) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') return null;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    const [vw, vh] = vpSize();
    if (!vw || !vh) return null;
    if (isFrame) {
      if (ANTI) {
        if (playerFrame(el) || tryQ(() => !!el.closest(PLAYER_LIB), false)) return null;
        const s = el.getAttribute('src');
        if (s && !/^(about|javascript):/i.test(s) && !adSrcBad(s)) return null;
      }
      return (isOverlayPos(cs) && coverRatio(el, vw, vh) >= 0.1 && effOpacity(el) < 0.03) ? el : null;
    }
    if (!isOverlayPos(cs) && coverRatio(el, vw, vh) >= 0.6 && plain(cs) && !hasContent(el)) return el;
    let box = el, bcs = cs;
    for (let i = 0; i < 4 && !isOverlayPos(bcs); i++) {
      box = box.parentElement;
      if (!box || box === document.body || box === document.documentElement) { box = null; break; }
      bcs = getComputedStyle(box);
    }
    if (!box || !isOverlayPos(bcs)) return null;
    const c = coverRatio(box, vw, vh);
    if (c >= 0.25 && effOpacity(el) < 0.03) return el;
    if (c < 0.4 || hasContent(box)) return null;
    return (plain(cs) && plain(bcs) && isTrap(el, box)) ? box : null;
  }
  // Link phủ trong suốt có thể là kiểu "bấm đâu trên thẻ cũng được" hợp lệ. Nó là bẫy khi phủ thẳng lên trang,
  // phủ lên trình phát, hoặc che mất link hay nút của chính trang mà không ghi nó dẫn đi đâu.
  function isTrap(a, box) {
    const op = box.offsetParent;
    if (!op || op === document.body || op === document.documentElement || op.querySelector('video,' + PLAYER_IFR)) return true;
    if (a.getAttribute('aria-label') || a.title) return false;
    return [...op.querySelectorAll('a[href],button,[role=button],[onclick]')].some(x => !box.contains(x) && !x.contains(box) &&
      (x.tagName !== 'A' || !parseExt(x.getAttribute('href'))));
  }
  function invCheck(el, now) {
    if (!el || el.nodeType !== 1 || el.hasAttribute(INV_ATTR) || inHostNode(el)) return 'no';
    const t = tryQ(() => invTarget(el), null);
    if (!t) { invStrike.delete(el); return 'no'; }
    if (isPlayerish(t)) { invStrike.delete(el); return 'no'; }
    const fr = el.tagName === 'IFRAME';
    if (!now) {
      const n = (invStrike.get(el) || 0) + 1;
      invStrike.set(el, n);
      if (n < (fr ? 2 : 1)) return 'wait';
    }
    kill(t, true);
    t.setAttribute(INV_ATTR, '');
    return 'hit';
  }
  const collectInv = n => {
    if (n.nodeType !== 1) return;
    if (n.matches(INV_SEL)) invQ.add(n);
    if (n.firstElementChild) n.querySelectorAll(INV_SEL).forEach(x => invQ.add(x));
  };
  const invScan = () => {
    if (!set.on || !document.body || !invQ.size) return;
    let n = 0;
    for (const el of invQ) {
      if (!el.isConnected || el.hasAttribute(INV_ATTR)) { invQ.delete(el); continue; }
      if (++n > 80) break;
      const r = invCheck(el, guardOn());
      if (r === 'hit') invQ.delete(el);
      else if (r === 'no') {
        const c = (invNeg.get(el) || 0) + 1;
        invNeg.set(el, c);
        if (c >= 3) invQ.delete(el);
      }
    }
  };
  const invClear = () => document.querySelectorAll(`[${INV_ATTR}]`).forEach(e => e.removeAttribute(INV_ATTR));
  const GHOST_SKIP = /^(HTML|BODY|INPUT|TEXTAREA|SELECT|VIDEO|AUDIO|CANVAS|DIALOG|IMG|SVG|BUTTON|A|LABEL|MAIN|HEADER|FOOTER|NAV)$/;
  function ghostOverlay(el) {
    if (!el || el.nodeType !== 1 || GHOST_SKIP.test(el.tagName.toUpperCase()) || inHostNode(el) || el.hasAttribute(INV_ATTR)) return null;
    if (ANTI && (isPlayerish(el) || tryQ(() => !!el.closest(PLAYER_LIB), false))) return null;
    const cs = getComputedStyle(el);
    const z = parseInt(cs.zIndex, 10) || 0;
    if (!isOverlayPos(cs) || z < 100) return null;
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') return null;
    const [vw, vh] = vpSize();
    if (!vw || !vh || coverRatio(el, vw, vh) < 0.3) return null;
    if (el.closest('dialog[open],[aria-modal=true],[role=dialog],[role=alertdialog]')) return null;
    if (effOpacity(el) >= 0.03) {
      if (z < 1000 || (el.textContent || '').trim() || el.querySelector(MEDIA_IN + ',a,button') || !plain(cs)) return null;
    } else if (el.querySelector('input,select,textarea')) return null;
    return el;
  }
  const ghostSweep = (x, y) => {
    let list = [];
    try { list = document.elementsFromPoint(x, y).slice(0, 8); } catch (err) { return; }
    for (const el of list) {
      const c = el.closest && el.closest(INV_SEL);
      if (c) invCheck(c, true);
      const g = tryQ(() => ghostOverlay(el), null);
      if (g) { kill(g, true); tryQ(() => g.setAttribute(INV_ATTR, '')); }
    }
  };
  // Dò các điểm trên màn hình: bắt lớp vô hình nằm trên cùng, bất kể nó thành vô hình lúc nào và bằng cách nào
  const HIT_MS = 50, HIT_HOLD = 400, hitSeen = new WeakMap();
  const HIT_PTS = [.08, .25, .42, .6, .78, .93].flatMap(y => [.15, .5, .85].map(x => [x, y]));
  let lastClick = 0;
  window.addEventListener('click', e => { if (e.isTrusted) lastClick = Date.now(); }, true);
  const hasIcon = el => ['::before', '::after'].some(p => {
    const c = getComputedStyle(el, p);
    return c.content !== 'none' && c.content !== 'normal' && (c.content !== '""' || !plain(c));
  });
  const blank = el => !hasContent(el) && plain(getComputedStyle(el)) && !hasIcon(el);
  const overlayBox = el => {
    let b = el;
    for (let i = 0; i < 5 && b && b !== document.body && b !== document.documentElement; i++, b = b.parentElement)
      if (isOverlayPos(getComputedStyle(b))) return b;
    return null;
  };
  // địa chỉ ngoài nằm trong link trung gian của trang: /out?u=https://...
  const parseOut = u => parseExt(u) || tryQ(() => { const m = /https?:\/\/.+/i.exec(decodeURIComponent(String(u).replace(/^https?:\/\//i, ''))); return m && parseExt(m[0]); }, null);
  const noPic = el => !(el.innerText === undefined ? el.textContent : el.innerText || '').trim() && ![...el.querySelectorAll(MEDIA_IN)].some(m => m.tagName !== 'IMG' || !m.complete || m.naturalWidth > 2);
  // tap: đang ở đúng điểm người dùng chạm nên nhỏ mấy cũng xét
  function hiddenLink(a, tap) {
    const box = overlayBox(a);
    if (!box) return null;
    const faint = effOpacity(a) < .05;
    if (!faint && !(noPic(a) && plain(getComputedStyle(a)) && !hasIcon(a) && (box === a || (noPic(box) && plain(getComputedStyle(box)) && !hasIcon(box))))) return null;
    const c = coverRatio(box, ...vpSize()), ext = parseOut(a.getAttribute('href') || a.getAttribute(LNK_HREF)), op = box.offsetParent;
    if (!ext) return c >= .3 && (!op || op === document.body) ? box : null;
    return (tap || c >= .02) && isTrap(a, box) ? box : null;
  }
  const hiddenFrame = f => (!playerFrame(f) && !f.closest(PLAYER_LIB) && overlayBox(f) &&
    coverRatio(f, ...vpSize()) >= .1 && effOpacity(f) < .03) ? f : null;
  // Nút hay nhãn trong suốt gửi form ra site khác
  const hiddenSubmit = el => {
    const b = el.closest('button,input,label'), fm = b && (b.form || (b.control && b.control.form)), box = b && overlayBox(b);
    if (!fm || !box || !parseOut((b.getAttribute('formaction') || fm.getAttribute('action')))) return null;
    return effOpacity(b) < .05 || (noPic(b) && blank(b) && !(b.value || '').trim()) ? box : null;
  };
  // Link có ::before/::after dán lên cả màn hình
  const pseudoLink = (a, x, y) => {
    if (!parseOut(a.getAttribute('href') || a.getAttribute(LNK_HREF)) || [a, ...a.querySelectorAll('*')].some(n => [...n.getClientRects()].some(q => x >= q.left && x <= q.right && y >= q.top && y <= q.bottom))) return null;
    const [vw, vh] = vpSize();
    return ['::before', '::after'].some(p => { const c = getComputedStyle(a, p); return c.content !== 'none' && (c.position === 'fixed' || (c.position === 'absolute' && getComputedStyle(a).position === 'static' && (!a.offsetParent || a.offsetParent === document.body))) && parseFloat(c.width) * parseFloat(c.height) >= vw * vh * .5; }) ? a : null;
  };
  function hitAt(x, y, tap) {
    for (let i = 0; i < 4; i++) {
      let el = document.elementFromPoint(x, y);
      while (el && el !== hostEl && el.shadowRoot) {
        const n = el.shadowRoot.elementFromPoint(x, y);
        if (!n || n.getRootNode() !== el.shadowRoot) break;
        el = n;
      }
      if (!el || inHostNode(el)) return;
      const a = el.closest('a');
      let t = a ? (invTarget(a) || hiddenLink(a, tap) || pseudoLink(a, x, y)) : el.tagName === 'IFRAME' ? hiddenFrame(el) : hiddenSubmit(el);
      if (!a && !t) for (let n = el, k = 0; n && k < 4 && !t; n = n.parentElement, k++) t = ghostOverlay(n);
      if (!t) return;
      if (!tap && (!a || effOpacity(a) < .05)) {
        // Hộp thoại thật cũng trong suốt lúc đang hiện dần: đợi một nhịp, và chừa thứ do người dùng vừa bấm mở
        const now = Date.now(), s = hitSeen.get(t);
        const t0 = s && now - s.last < 300 ? s.t0 : now - lastClick < 400 ? Infinity : now;
        hitSeen.set(t, { t0, last: now });
        if (now - t0 < HIT_HOLD) return;
      }
      kill(t, true);
      t.setAttribute(INV_ATTR, '');
      if (t.getRootNode() !== document) t.style.setProperty('display', 'none', 'important');
    }
  }
  const hitSweep = () => {
    if (!set.on || !document.body || IS_SEARCH || allowed(location.hostname.toLowerCase())) return;
    const [vw, vh] = vpSize();
    HIT_PTS.forEach(([x, y]) => tryQ(() => hitAt(vw * x, vh * y)));
  };
  // Đúng lúc chạm: dọn lớp vô hình ngay dưới ngón tay, rồi chặn nốt nếu cú bấm vẫn rơi vào nó
  const tapAt = (x, y) => { if (!allowed(location.hostname.toLowerCase())) tryQ(() => hitAt(x, y, true)); };
  onTap('click', e => {
    if (!set.on || !e.isTrusted || allowed(location.hostname.toLowerCase())) return;
    const el = e.composedPath ? e.composedPath()[0] : e.target, a = el && el.closest && el.closest('a'), t = a && !inHostNode(a) && tryQ(() => hiddenLink(a, true), null);
    if (!t) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    kill(t, true);
    t.setAttribute(INV_ATTR, '');
    lnkBlocked++;
  }, true);
  // Khung nhúng rỗng, trong suốt chỉ để hứng cú chạm: khung tự nhận ra mình rỗng, nuốt cú chạm và báo trang mẹ gỡ nếu nó che link
  const emptyFrame = () => {
    if (!set.on || !document.body || !noPic(document.body) || !plain(getComputedStyle(document.documentElement))) return false;
    const all = [document.body, ...document.body.querySelectorAll('*')].filter(e => !/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(e.tagName));
    return all.length < 40 && all.every(e => !e.shadowRoot && !e.tagName.includes('-') && !/^(IMG|INPUT|TEXTAREA|SELECT|BUTTON|FORM)$/.test(e.tagName) && plain(getComputedStyle(e)) && !hasIcon(e));
  };
  if (IS_FRAME) {
    ['pointerdown', 'touchstart', 'mousedown', 'pointerup', 'touchend', 'mouseup', 'click'].forEach(t => onTap(t, e => {
      if (!e.isTrusted || !emptyFrame()) return;
      e.stopImmediatePropagation();
      if (e.cancelable) e.preventDefault();
      postUp({ t: 'decoy' });
    }, { capture: true, passive: false }));
  }
  onTap('pointerdown', e => { if (set.on) { ghostSweep(e.clientX, e.clientY); tapAt(e.clientX, e.clientY); } }, true);
  onTap('touchstart', e => {
    const t = e.touches && e.touches[0];
    if (set.on && t) { ghostSweep(t.clientX, t.clientY); tapAt(t.clientX, t.clientY); }
  }, { capture: true, passive: true });
  function popupState(el) {
    if (NOT_POPUP_TAG.test(el.tagName) || STOP_ID.test(el.id || '')) return 'no';
    if (ANTI && isPlayerish(el)) return 'no';
    const cs = getComputedStyle(el);
    const dlg = el.tagName === 'DIALOG';
    const role = el.getAttribute('role');
    const isDlg = dlg || role === 'dialog' || role === 'alertdialog' || el.getAttribute('aria-modal') === 'true';
    const z = parseInt(cs.zIndex, 10) || 0, pos = cs.position;
    if (!(pos === 'fixed' || (pos === 'absolute' && z >= 100) || dlg)) return 'no';
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return 'pending';
    const [vw, vh] = vpSize();
    if (!vw || !vh) return 'pending';
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 20) return 'pending';
    const c = coverRatio(el, vw, vh);
    const center = r.left < vw / 2 && r.right > vw / 2 && r.top < vh / 2 && r.bottom > vh / 2;
    const big = c >= 0.2 || (z >= 1000 && c >= 0.12) || (isDlg && c > 0.02) ||
      (center && c >= 0.06 && (z >= 10 || isDlg || pos === 'fixed'));
    if (!big) {
      let loading = false;
      el.querySelectorAll('img').forEach(i => { if (!i.complete) loading = true; });
      return loading ? 'pending' : 'no';
    }
    if (el.querySelector('video,canvas,form,input,textarea,select')) return 'no';
    if ((el.textContent || '').length > 2000) return 'no';
    return 'popup';
  }
  const stateOf = el => tryQ(() => popupState(el), 'no');
  function unlockScroll() {
    requestAnimationFrame(() => {
      [document.documentElement, document.body].forEach(e => {
        if (e && getComputedStyle(e).overflowY === 'hidden') e.style.setProperty('overflow', 'visible', 'important');
      });
    });
  }
  function popSel(el) {
    if (okId(el)) return '#' + cssEsc(el.id);
    const c = classSel(el, 3, true);
    if (!c) return '';
    const s = el.tagName.toLowerCase() + c;
    return tryQ(() => document.querySelectorAll(s).length <= 3 ? s : '', '');
  }
  function popup(el) {
    if (isPlayerish(el)) return;
    const s = popSel(el);
    if (s && !learn.p.includes(s)) {
      learn.p.push(s);
      if (learn.p.length > LEARN_MAX) learn.p.shift();
      learnWrite();
      buildCss();
    }
    kill(el, true);
    unlockScroll();
    if (uiReady) render();
  }
  function wallScan(root) {
    if (!ANTI || !set.on || !set.pop || !document.body) return;
    if (allowed(location.hostname.toLowerCase())) return;
    const list = [];
    if (root && root.nodeType === 1) {
      if (tryQ(() => root.matches(SUSPECT), false)) list.push(root);
      tryQ(() => root.querySelectorAll(SUSPECT).forEach(e => list.push(e)));
    } else tryQ(() => document.querySelectorAll(SUSPECT).forEach(e => list.push(e)));
    let n = 0;
    for (const el of list) {
      if (++n > 150) break;
      if (!el.isConnected || inHostNode(el) || NOT_POPUP_TAG.test(el.tagName) || STOP_ID.test(el.id || '') || el.tagName === 'IFRAME') continue;
      const t = el.textContent || '';
      if (t.length < 12 || t.length > 1500 || !WALL_RE.test(t)) continue;
      const ok = tryQ(() => {
        const cs = getComputedStyle(el);
        if (!isOverlayPos(cs) || cs.display === 'none' || cs.visibility === 'hidden') return false;
        const [vw, vh] = vpSize();
        return !!vw && !!vh && coverRatio(el, vw, vh) >= 0.12;
      }, false);
      if (!ok || isPlayerish(el)) continue;
      popup(el);
    }
  }
  const kick = () => { if (!rafQ) { rafQ = true; requestAnimationFrame(tick); } };
  const release = el => { el.removeAttribute(Q_ATTR); el.setAttribute(OK_ATTR, ''); };
  function freshCheck(el) {
    if (!set.on || !el.isConnected || inHostNode(el)) return;
    if (el.matches(INV_SEL) && invCheck(el, true) === 'hit') return;
    if (!set.pop || !guardOn() || el.hasAttribute(ATTR)) return;
    if (ANTI && isPlayerish(el)) { release(el); return; }
    const st = stateOf(el);
    if (st === 'popup') { watch.delete(el); popup(el); return; }
    if (st === 'pending') {
      el.setAttribute(Q_ATTR, '');
      watch.set(el, Date.now() + DECIDE_MS);
    } else {
      release(el);
      watch.set(el, Date.now() + WATCH_MS);
    }
    kick();
  }
  function tick() {
    rafQ = false;
    if (!guardOn()) { fresh.clear(); watch.clear(); return; }
    let n = 0;
    for (const el of fresh) {
      fresh.delete(el);
      if (++n > 80) break;
      freshCheck(el);
    }
    const now = Date.now();
    let w = 0;
    for (const [el, exp] of watch) {
      if (!el.isConnected || el.hasAttribute(ATTR)) { watch.delete(el); continue; }
      const q = el.hasAttribute(Q_ATTR);
      if (now > exp) { watch.delete(el); if (q) release(el); continue; }
      if (++w > 150) break;
      const st = stateOf(el);
      if (st === 'popup') { watch.delete(el); popup(el); }
      else if (q && st === 'no') { watch.delete(el); release(el); watch.set(el, now + WATCH_MS); }
    }
    if (fresh.size || watch.size) kick();
  }
  const vetSoon = el => {
    if (budget > 0) { budget--; freshCheck(el); }
    else { fresh.add(el); kick(); }
  };
  const overlayish = n => {
    if (budget <= 0 || n.nodeType !== 1 || NOT_POPUP_TAG.test(n.tagName)) return false;
    return tryQ(() => { const cs = getComputedStyle(n); return cs.position === 'fixed' || (cs.position === 'absolute' && (parseInt(cs.zIndex, 10) || 0) >= 100); }, false);
  };
  const watchFresh = n => {
    if (!set.on || !set.pop || !guardOn()) return;
    const b = document.body, de = document.documentElement;
    if ((b && n.parentElement === b) || n.parentElement === de || n.matches(SUSPECT) || overlayish(n)) vetSoon(n);
    if (n.firstElementChild) n.querySelectorAll(SUSPECT).forEach(vetSoon);
  };
  const watchAttr = t => {
    if (!set.on || !set.pop || t.nodeType !== 1 || !guardOn()) return;
    if (t === document.body || t === document.documentElement || inHostNode(t)) return;
    if (tryQ(() => t.matches(SUSPECT), false) || (document.body && t.parentElement === document.body)) vetSoon(t);
  };
  function scanGuard() {
    if (!set.on || !set.pop || !guardOn() || !document.documentElement) return;
    budget = 400;
    purgePop(document.documentElement);
    document.querySelectorAll(SUSPECT).forEach(el => { if (!inHostNode(el)) vetSoon(el); });
    if (document.body) [...document.body.children].forEach(vetSoon);
  }
  const hiddenByUs = m => tryQ(() => m.hasAttribute(MARK) || !!m.closest(`[${ATTR}],[${INV_ATTR}]`) || !!(killSel && m.closest(killSel)), false);
  const killMedia = m => {
    if (!set.on || !m || m.nodeType !== 1 || !hiddenByUs(m)) return;
    if (inPlayer(m) && !tryQ(() => m.closest(`[${ATTR}],[${INV_ATTR}]`), null)) return;
    hush(m);
    if (m.isConnected && !inHostNode(m)) kill(m);
  };
  const killMediaIn = root => { if (set.on && root) eachMatch(root, MEDIA_SEL, killMedia); };
  ['play', 'playing', 'loadedmetadata', 'loadeddata', 'canplay', 'volumechange'].forEach(t =>
    window.addEventListener(t, e => {
      const m = e.target;
      if (m && m.nodeType === 1 && m.matches && m.matches(MEDIA_SEL)) killMedia(m);
    }, true));
  every(MEDIA_SWEEP_MS, () => { if (set.on) killMediaIn(document.documentElement); }, true);
  const STOP_TAG = /^(HTML|BODY|MAIN|HEADER|FOOTER|NAV|ARTICLE|FORM)$/;
  function climb(p, len) {
    if (!set.pop) return p;
    let t = p;
    const lim = len + 60;
    while (t.parentElement) {
      const par = t.parentElement;
      if (par === document.body || par === document.documentElement) break;
      if (STOP_TAG.test(par.tagName) || STOP_ID.test(par.id || '') || par.id === 'gdar-host') break;
      if ((par.textContent || '').trim().length > lim) break;
      if (par.getElementsByTagName('*').length > 40) break;
      if (par.querySelectorAll('img,video,canvas,iframe').length > 4) break;
      t = par;
    }
    return t;
  }
  const hasKey = el => {
    const t = (el.textContent || '').toLowerCase();
    if (keys.some(k => t.includes(k))) return true;
    const as = attrSel();
    return tryQ(() => !!as && (el.matches(as) || !!el.querySelector(as)), false);
  };
  function stableSel(el) {
    const parts = [];
    let n = el;
    for (let d = 0; n && n.nodeType === 1 && d < 6 && n !== document.body && n !== document.documentElement; d++, n = n.parentElement) {
      const p = okId(n) ? '#' + cssEsc(n.id) : n.tagName.toLowerCase() + classSel(n, 2);
      parts.unshift(p);
      if (!/[#.]/.test(parts.join(''))) continue;
      const q = parts.join(' > ');
      try {
        const ms = document.querySelectorAll(q);
        if (ms.length === 1) return q;
        if (ms.length > 1 && ms.length <= 12 && [...ms].every(hasKey)) return q;
      } catch (e) { return ''; }
      if (p[0] === '#') break;
    }
    return '';
  }
  function learnAdd(el, k) {
    if (!k || !set.on) return;
    const s = stableSel(el);
    if (!s || learn.l.some(x => x.s === s && x.k === k)) return;
    learn.l.push({ s, k, v: 2 });
    if (learn.l.length > LEARN_MAX) learn.l.shift();
    learnWrite();
    buildCss();
    if (uiReady) render();
  }
  // Trang đang tải thì khung cha còn thiếu nội dung, dễ bị tưởng là ô quảng cáo.
  // Nên chỉ ẩn trước, có thêm nội dung thì tính lại, tải xong mới xoá và ghi nhớ.
  const SETTLE_MS = 2000, soft = new Map();
  function hideText(p, len, k) {
    const t = climb(p, len), s = soft.get(p);
    const skip = isPlayerish(t) || t.getElementsByTagName('*').length > 40;
    if (s && (skip || s.t !== t)) s.t.removeAttribute(ATTR);
    if (skip) { soft.delete(p); return null; }
    t.setAttribute(ATTR, '');
    soft.set(p, { t, len, k });
    if (!s) setTimeout(() => settle(p), SETTLE_MS);
    return t;
  }
  function settle(p) {
    const s = soft.get(p);
    if (!s) return;
    if (document.readyState !== 'complete') { setTimeout(() => settle(p), SETTLE_MS); return; }
    soft.delete(p);
    if (!set.on || !s.t.isConnected || !keys.includes(s.k)) return;
    learnAdd(s.t, s.k);
    kill(s.t);
  }
  const keyIn = v => keys.find(x => v.includes(x));
  const checkText = n => {
    if (!set.on || !keys.length) return;
    const p = n.parentElement;
    if (!p || SKIP_TAG.test(p.tagName)) return;
    const v = (n.nodeValue || '').toLowerCase();
    const k = v && keyIn(v);
    if (k) return hideText(p, v.trim().length, k);
  };
  const checkEl = el => {
    if (!set.on || !keys.length || el.nodeType !== 1 || SKIP_TAG.test(el.tagName) || inHostNode(el)) return null;
    for (const a of ATTRS) {
      const v = (el.getAttribute(a) || '').toLowerCase();
      const k = v && keyIn(v);
      if (k) return hideText(el, v.trim().length, k);
    }
    return null;
  };
  // ---- Nhận diện quảng cáo theo hình dạng và hành vi, không dựa vào tên class ----
  // Mỗi dấu hiệu cộng điểm, đủ AD_MIN mới ẩn: một dấu hiệu đơn lẻ (như chỉ là ảnh có link ngoài) không đủ
  const AD_MIN = 4, AD_SEL = 'a[href],iframe,[onclick]', adQ = new Map(), adOld = new WeakMap();
  const AD_SIZE = /^(300x(50|100|250|600)|336x280|728x90|970x(90|250)|320x(50|100)|468x60|234x60|1[26]0x600|2[05]0x2[05]0)$/;
  const AD_LABEL = /^\W*(được tài trợ|(nội dung |bài viết )?tài trợ|(nội dung )?quảng cáo|qc|ads?|sponsored( content| links?)?|promoted|advertisements?|ads? by .{2,20})\W*$/i;
  const AD_PATH = /(^|[\/=_.\-])(kubet\w*|\d{1,2}xbet|[a-z]{0,6}bet\d{2,3}|(?!img|pic|page|part|chap|post|item|news)[a-z]{1,4}88|789(club|bet|win)|sunwin|hitclub|go88|b52club|rikvip|nha-?cai\w*|casino\w*|no-?hu\w*|xoso66|iwin\w*|123b)([\/&_.\-]|$)/i;
  // Link ra mạng xã hội, chat, thanh toán, chứng nhận: hay nằm trong nút nổi thật của trang
  const AD_OKHOST = /(^|\.)(facebook|fb|messenger|m|zalo|zaloapp|t|telegram|whatsapp|wa|viber|line|youtube|youtu|instagram|tiktok|twitter|x|threads|linkedin|pinterest|discord|reddit|github|google|paypal|vnpay|onepay|momo|dmca|trustpilot|disqus|skype|spotify|vimeo|soundcloud|openstreetmap|recaptcha|hcaptcha|cloudflare|stripe|typeform|giphy)\.(com?|me|vn|net|org|gg|be|be\.com|com\.vn|page)$|\.(gov|edu)(\.[a-z]{2})?$/;
  const AD_UGC = /(^|\.)(github|gitlab|reddit|medium|stackoverflow|voz|tinhte|quora|tumblr|blogger|wordpress|notion|docs|mail)\./.test(HOST.toLowerCase());
  const adText = el => (el.innerText === undefined ? el.textContent : el.innerText || '').trim();
  // link trung gian trong site: /go/12, /out?id=3
  const AD_HOP = /^\/(go|out|redirect|redir|click|clk|away|qc|ads?)([\/?.]|$)/i;
  const adOut = u => { const o = parseOut(u) || tryQ(() => { const x = new URL(u, location.href); return /^http/.test(x.protocol) && AD_HOP.test(x.pathname) ? x : null; }, null); return o && !allowed(o.hostname.toLowerCase()) && !AD_OKHOST.test(o.hostname.toLowerCase()) ? o : null; };
  // Hộp nổi chỉ chứa quảng cáo: không có ô nhập, link nội bộ hay nhiều chữ
  const adOnly = (b, len = 60) => !b.querySelector('input:not([type=hidden]),textarea,select,audio,nav,article') && adText(b).length <= len &&
    ![...b.querySelectorAll('video')].some(v => !v.closest('a[href]')) &&
    ![...b.querySelectorAll('a[href]')].some(a => !adOut(a.getAttribute('href')) && !/^(#|javascript:)/i.test(a.getAttribute('href')));
  const AD_PROMO = /nhận (ngay|thưởng|quà|\d)|tặng|nạp (lần )?đầu|hoàn (tiền|trả)|cược|nổ hũ|khuyến mãi|\d+k\b|free ?spins?|bonus|jackpot|trúng thưởng|(cài|tải) (app|ngay|đặt ngay)/i;
  function adFloat(el, len) {
    let hit = null;
    for (let n = el, i = 0; n && i < 9 && n !== document.body && n !== document.documentElement; i++) {
      if (/^(HEADER|NAV|MAIN|ARTICLE|FOOTER)$/.test(n.tagName)) return null;
      const cs = getComputedStyle(n);
      if (cs.position === 'fixed' || cs.position === 'sticky' || (cs.position === 'absolute' && (parseInt(cs.zIndex, 10) || 0) >= 100 && (!n.offsetParent || n.offsetParent === document.body))) hit = n;
      n = n.parentElement || (n.getRootNode().host || null);
    }
    return hit && (hit.shadowRoot || adOnly(hit, len)) ? hit : null;
  }
  // Nhãn chỉ tính cho đúng ô của nó: khung chứa cả bài thường thì chỉ bỏ phần đứng sát nhãn
  const isLabel = c => !!c && c.childElementCount < 2 && c.offsetHeight > 0 && c.offsetHeight < 44 && !c.hasAttribute(ATTR) && !c.querySelector('a,img') && (c.textContent || '').length < 40 && AD_LABEL.test((c.textContent || '').trim());
  const adLabeled = (el, o) => {
    for (let c = el, i = 0; i < 4; i++) {
      const p = c.parentElement;
      if (!p || p === document.body || STOP_TAG.test(p.tagName) || STOP_ID.test(p.id || '')) return null;
      const near = isLabel(c.previousElementSibling) || isLabel(c.nextElementSibling);
      const mine = [...c.querySelectorAll('a[href]')].every(a => { const q = adOut(a.getAttribute('href')); return q && q.hostname === o.hostname; });
      if (near) return mine && adText(c).length <= 400 ? c : null;
      if (!mine) return null;
      c = p;
    }
    return null;
  };
  // Trang tự gắn nofollow cho mọi link ngoài thì dấu hiệu đó vô nghĩa
  let nfAt = 0, nfAll = false;
  const nofollowAll = () => {
    if (Date.now() - nfAt > 3000) {
      nfAt = Date.now();
      const l = [...document.querySelectorAll('a[href^="http"]')].slice(0, 300).filter(a => adText(a) && parseExt(a.getAttribute('href')));
      nfAll = l.length >= 3 && l.filter(a => /nofollow|ugc/i.test(a.rel)).length > l.length * .8;
    }
    return nfAll;
  };
  const wide = (w, h) => w >= 230 && h >= 30 && h <= 260 && w / h >= 3.2;
  // trả về phần tử cần bỏ, null là không phải quảng cáo, 'wait' là chưa đủ dữ liệu
  function adLook(el) {
    if (el.tagName === 'A') {
      // đa số link trên trang là link nội bộ: bỏ qua ngay, khỏi đo kích thước
      const u = el.getAttribute('href');
      if (!adOut(u) && !AD_PATH.test(u)) return null;
    }
    const q = el.getBoundingClientRect(), w = Math.round(q.width), h = Math.round(q.height);
    if (el.tagName === 'IFRAME') {
      if (w < 100 || h < 30) return 'wait';
      const s = el.getAttribute('src') || '', at = el.getAttribute('width') + 'x' + el.getAttribute('height'), std = AD_SIZE.test(at) || AD_SIZE.test(w + 'x' + h);
      const o = s && !/^(about|javascript):/i.test(s) ? adOut(s) : null;
      if (s && !o && !/^(about|javascript):/i.test(s)) return null;
      if (o && !playerFrame(el) && /^https?:/.test(o.href) && !/map|embed|player|video|captcha|comment|widget|login|pay|chat|tawk|crisp|consent|cookie|support/i.test(o.href) && w >= 230 && h <= 130 && adFloat(el)) return adFloat(el);
      if (!std || (o && /map|embed|player|video|captcha|comment|widget|login|pay|chat/i.test(o.href))) return null;
      if (playerFrame(el) && !(AD_SIZE.test(at) && el.getAttribute('scrolling') === 'no')) return null;
      return 3 + (el.getAttribute('scrolling') === 'no') + /^0/.test(el.getAttribute('frameborder') || '') + !!adFloat(el) + (s ? 0 : 1) >= AD_MIN ? el : null;
    }
    if (el.parentElement === document.body && el.tagName !== 'A' && !el.hasAttribute('onclick')) {
      // dải ảnh dính mép màn hình, không link không chữ, chỉ bắt chạm bằng mã
      const c = getComputedStyle(el), m = el.querySelector('img');
      return c.position === 'fixed' && wide(w, h) && (q.top < 4 || q.bottom > vpSize()[1] - 4) && !/^(HEADER|NAV|FOOTER|MAIN)$/.test(el.tagName) &&
        adText(el).length <= 3 && !el.querySelector('a[href]') && adOnly(el) && (m ? m.getBoundingClientRect().width > w * .6 : c.backgroundImage !== 'none') &&
        (c.cursor === 'pointer' || (m && getComputedStyle(m).cursor === 'pointer')) ? el : null;
    }
    const oc = el.getAttribute('onclick') || '', isA = el.tagName === 'A';
    const href = isA ? el.getAttribute('href') : (/https?:\/\/[^'"\s)]+/i.exec(oc) || [''])[0];
    const o = adOut(href), bad = !IS_SEARCH && AD_PATH.test(tryQ(() => { const u = new URL(href, location.href); return u.pathname + u.search; }, ''));
    if (!o && !(isA && bad)) return null;
    const lb = o && adLabeled(el, o);
    if (lb && document.readyState === 'loading') return 'wait';
    if (lb && !AD_UGC && !lb.querySelector('input,textarea,video')) return lb;
    const pb = o && adFloat(el, 220);
    if (pb && AD_PROMO.test(adText(pb)) && coverRatio(pb, ...vpSize()) >= .1) return pb;
    if (adText(el).length > 14) return null;
    const im = [...el.querySelectorAll('img,picture,svg,video')].find(m => m.getBoundingClientRect().width > 8);
    const bg = [el, ...el.children].some(n => getComputedStyle(n).backgroundImage !== 'none');
    if (!im && !bg) return el.querySelector('img') ? 'wait' : null;
    const mw = im ? Math.round(im.getBoundingClientRect().width) : w, mh = im ? Math.round(im.getBoundingClientRect().height) : h;
    if (mw < 30 || mh < 20) return 'wait';
    const rel = isA ? el.rel : '', fx = adFloat(el);
    if (!fx && AD_UGC) return null;
    let s = 0;
    if (/sponsored/i.test(rel)) s += 3;
    if (/nofollow/i.test(rel) && !nofollowAll()) s++;
    if (el.target === '_blank' || /open\s*\(/.test(oc)) s++;
    if (!isA && o) s++;
    if (bad) s += 3;
    if (fx) s += 3;
    if (wide(mw, mh) || AD_SIZE.test(mw + 'x' + mh)) s += 2;
    if (im && /\.gif([?#]|$)/i.test(im.currentSrc || im.src || '')) s++;
    if (o && /[?&](aff\w*|ref|click_?id|zone_?id|utm_campaign|sub_?id)=/i.test(o.search)) s++;
    const sib = el.parentElement ? [...el.parentElement.children].filter(c => c !== el && c.tagName === 'A' && adOut(c.getAttribute('href')) && [...c.querySelectorAll('img')].some(m => { const z = m.getBoundingClientRect(); return wide(z.width, z.height); })) : [];
    if (sib.length) s++;
    if (el.closest('figure') && el.closest('figure').querySelector('figcaption')) s -= 2;
    return s >= AD_MIN ? (fx || el) : null;
  }
  function adRemove(t) {
    // bỏ luôn vỏ chỉ bọc mỗi quảng cáo này, để không chừa khoảng trống hay viền
    for (let i = 0; i < 4 && set.pop; i++) {
      const p = t.parentElement;
      if (!p || p === document.body || STOP_TAG.test(p.tagName) || STOP_ID.test(p.id || '') || /^(TD|TR|TBODY|TABLE|FIGURE|LI)$/.test(p.tagName)) break;
      if (adText(p).length - adText(t).length > 14 || [...p.querySelectorAll('a,img,video,iframe,input,button,canvas,svg')].some(x => !t.contains(x) && adText(x).length + x.querySelectorAll('img').length > 1)) break;
      if (p.children.length > 3) break;
      t = p;
    }
    const cover = isOverlayPos(getComputedStyle(t)) && coverRatio(t, ...vpSize()) >= .12;
    stopMedia(t);
    kill(t, true);
    if (t.isConnected) { t.setAttribute(ATTR, ''); KEEP.add(t); t.style.setProperty('display', 'none', 'important'); }
    if (cover) unlockScroll();
  }
  const adCollect = n => {
    if (!set.auto || n.nodeType !== 1 && n.nodeType !== 11) return;
    const add = x => { if (!adQ.has(x)) adQ.set(x, 0); };
    if (n.nodeType === 1 && (n.matches(AD_SEL) || n.tagName.includes('-') || (n.parentElement === document.body && n.tagName !== 'SCRIPT'))) add(n);
    n.querySelectorAll(AD_SEL).forEach(add);
    if (n === document.documentElement && document.body) [...document.body.children].forEach(add);
    if (n.nodeType === 1 && n.shadowRoot && n !== hostEl) adCollect(n.shadowRoot);
  };
  const AD_TRY = 12;
  const adScan = () => {
    if (!adQ.size || !set.on || !set.auto || IS_SEARCH || !document.body || allowed(location.hostname.toLowerCase())) return;
    let n = 0;
    for (const [el, k] of adQ) {
      if (n > 60) break;
      adQ.delete(el);
      if (el.tagName !== 'A' || adOut(el.getAttribute('href'))) n++;
      if (!el.isConnected || inHostNode(el) || el.closest(`[${ATTR}],[${INV_ATTR}]`)) continue;
      if (el.tagName.includes('-')) { if (el.shadowRoot) adCollect(el.shadowRoot); else if (k < 3) adQ.set(el, k + 1); continue; }
      const t = tryQ(() => adLook(el), null);
      if (t === 'wait') { if (k < AD_TRY) adQ.set(el, document.readyState === 'loading' ? k : k + 1); } else if (t) tryQ(() => adRemove(t));
      else adOld.set(el, (el.getAttribute('href') || el.getAttribute('src') || '') + el.childElementCount);
    }
  };
  // Quảng cáo đổi nội dung tại chỗ, hoặc thẻ có sẵn mới được cho nổi lên: xem lại định kỳ
  const adAgain = () => {
    if (!set.on || !set.auto || !document.body) return;
    document.querySelectorAll(AD_SEL).forEach(el => {
      const o = adOld.get(el);
      if (o === undefined || o !== (el.getAttribute('href') || el.getAttribute('src') || '') + el.childElementCount) { if (!adQ.has(el)) adQ.set(el, 0); }
    });
  };
  // popup hiện sau cú chạm: thẻ vừa đổi class/style thì xét lại các link bên trong
  const adWake = t => { if (t.nodeType === 1 && t !== document.body && t !== document.documentElement && !inHostNode(t) && t.childElementCount && t.childElementCount < 12) adCollect(t); };
  function scan(root) {
    if (!set.on) return;
    if (root.nodeType === 3) { checkText(root); return; }
    if (root.nodeType !== 1) return;
    if (keys.length) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) checkText(n);
      checkEl(root);
      root.querySelectorAll(ATTR_SEL).forEach(checkEl);
    }
    killMediaIn(root);
  }
  function sweep() {
    if (!set.on) {
      document.querySelectorAll(`[${ATTR}]`).forEach(e => e.removeAttribute(ATTR));
      document.querySelectorAll(`[${MARK}]`).forEach(e => e.removeAttribute(MARK));
      invClear();
      linkSweep();
      return;
    }
    const stale = new Set(document.querySelectorAll(`[${ATTR}]`));
    purgeSel(document.documentElement);
    purgeAdSrc(document.documentElement);
    purgeMeta(document.documentElement);
    const root = document.body || document.documentElement;
    if (root && keys.length) {
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        const t = checkText(n);
        if (t) { stale.delete(t); stale.delete(n.parentElement); }
      }
      document.querySelectorAll(ATTR_SEL).forEach(el => {
        const t = checkEl(el);
        if (t) { stale.delete(t); stale.delete(el); }
      });
    }
    stale.forEach(e => { if (!KEEP.has(e)) e.removeAttribute(ATTR); });
    document.querySelectorAll(INV_SEL).forEach(x => invQ.add(x));
    adCollect(document.documentElement);
    killMediaIn(document.documentElement);
    linkSweep();
  }
  function applyPick() {
    const de = document.documentElement;
    if (!de) return;
    if (pickOn()) de.setAttribute(PICK_ATTR, '');
    else de.removeAttribute(PICK_ATTR);
    frameDocs.forEach(syncFrameStyle);
  }
  function applyRules() { calcKeys(); buildCss(); ensureStyles(); syncGuard(); applyPick(); sweep(); writeHint(); }
  const TL_SEL = 'dialog,[popover]';
  let promoteQ = false, promoteAt = 0;
  const schedulePromote = () => {
    if (promoteQ) return;
    promoteQ = true;
    Promise.resolve().then(() => {
      promoteQ = false;
      if (Date.now() - promoteAt < 250) return;
      promoteAt = Date.now();
      promote();
    });
  };
  const mo = new MutationObserver(muts => {
    ensureStyles();
    if (!set.on) return;
    soft.forEach((s, p) => { if (muts.some(m => m.type === 'childList' && s.t.contains(m.target))) hideText(p, s.len, s.k); });
    budget = 400;
    for (const m of muts) {
      if (m.type === 'childList') {
        m.addedNodes.forEach(n => {
          if (n.nodeType === 1 && n.id === 'gdar-host') return;
          if (n.nodeType === 1) {
            purgeSel(n); purgePop(n); purgeAdSrc(n); purgeMeta(n);
            if (!n.isConnected) return;
            wallScan(n);
            neutralizeIn(n);
            collectInv(n);
            adCollect(n);
            watchFresh(n);
            if (n.matches(TL_SEL) || (n.firstElementChild && n.querySelector(TL_SEL))) schedulePromote();
          }
          scan(n);
        });
      } else if (m.type === 'characterData') {
        checkText(m.target);
      } else if (m.type === 'attributes') {
        const an = m.attributeName, tg = m.target;
        if ((an === 'href' || an === 'target') && intent && tg === intent.a) restoreIntent();
        if (an === 'src' || an === 'data') { if (tg.nodeType === 1) purgeAdSrc(tg); }
        else if (an === 'href') { neutralize(tg); if (tg.nodeType === 1 && tg.matches(INV_SEL)) invQ.add(tg); }
        else if (an === 'class' || an === 'style' || an === 'hidden' || an === 'open') {
          if (PLAYER_ADS && an === 'class' && tg.nodeType === 1 && tryQ(() => tg.matches(AD_PLAYER), false)) skipAdIn(tg);
          if (tg.nodeType === 1 && tg.matches(INV_SEL)) invQ.add(tg);
          watchAttr(tg);
          adWake(tg);
          if (an === 'open' && tg.nodeType === 1 && tg.matches(TL_SEL)) schedulePromote();
        } else if (an !== 'target') checkEl(tg);
      }
    }
    if (PLAYER_ADS) {
      const t = Date.now();
      if (t - lastBtnTick > 30) { lastBtnTick = t; skipBtnTick(); }
    }
    if (qcKeys()) {
      const t = Date.now();
      if (t - lastQcTick > 10) { lastQcTick = t; qcTick(); }
    }
    invScan();
  });
  const MO_OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRS, 'src', 'data', 'href', 'target', 'class', 'style', 'hidden', 'open'] };
  let moRoot = null;
  const attachMo = () => {
    const d = document.documentElement;
    if (!d || d === moRoot) return;
    const again = !!moRoot;
    moRoot = d;
    mo.observe(d, MO_OPTS);
    if (again) { calcKeys(); buildCss(); ensureStyles(); sweep(); }
  };
  attachMo();
  applyRules();
  scanGuard();
  const guardKick = () => { if (guardOn()) { scanGuard(); kick(); } };
  window.addEventListener('load', guardKick, true);
  document.addEventListener('readystatechange', guardKick);
  every(INV_SCAN_MS, invScan, true);
  every(HIT_MS, hitSweep, true);
  every(80, adScan);
  every(2500, adAgain);
  every(250, () => { ensureStyles(); attachMo(); });
  every(200, () => wallScan(null));
  document.addEventListener('DOMContentLoaded', () => { ensureStyles(); sweep(); invScan(); scanGuard(); }, { once: true });
  window.addEventListener('load', () => { sweep(); setTimeout(sweep, 500); setTimeout(() => { sweep(); writeHint(); }, 2000); }, { once: true });
  window.addEventListener('pagehide', writeHint);
  window.addEventListener('pageshow', e => { if (e.persisted) { ensureStyles(); sweep(); } });
  const syncFromStore = async () => {
    if (writing) return;
    const g0 = wgen;
    const [s, gRaw, stRaw, lrRaw] = await Promise.all([
      gReadRaw('settings'), gRead('global', DEF_RULES()), gRead(siteKey, DEF_RULES()), gRead(learnKey, DEF_LEARN())
    ]);
    const g = normRules(gRaw), st = normRules(stRaw), lr = normLearn(lrRaw);
    if (writing || wgen !== g0) return;
    const before = JSON.stringify([set, glb, site, learn]);
    let pushSet = false, pushG = false, pushS = false;
    if (s && (s._t || 0) >= (set._t || 0)) set = normSet(s);
    else if (set._t) pushSet = true;
    if (ts(g) >= ts(glb)) glb = g; else pushG = true;
    if (ts(st) >= ts(site)) site = st; else pushS = true;
    lr.l.forEach(x => { if (!learn.l.some(y => y.s === x.s && y.k === x.k)) learn.l.push(x); });
    learn.l = learn.l.slice(-LEARN_MAX);
    lr.p.forEach(x => { if (!learn.p.includes(x)) learn.p.push(x); });
    learn.p = learn.p.slice(-LEARN_MAX);
    writeCache();
    if (pushSet) gWrite('settings', set);
    if (pushG) gWrite('global', glb);
    if (pushS) siteWrite();
    if (JSON.stringify([set, glb, site, learn]) !== before) applyRules();
    if (uiReady) render();
  };
  const storeP = syncFromStore().catch(() => {}).then(migrateLegacy).then(m => m && syncFromStore()).catch(() => {});
  const MY_ID = IS_FRAME ? 'f' + Math.random().toString(36).slice(2) + Date.now().toString(36) : '';
  const PK = { list: [], idx: 0, el: null, info: null, owner: MY_ID, x: 0, y: 0, into: [] };
  const routes = Object.create(null);
  let showPick = () => {};
  let stopPress = () => {};
  const postUp = o => {
    tryQ(() => window.parent.postMessage(Object.assign({ [MSG]: 1 }, o), '*'));
    if (o && o.t === 'pick') tryQ(() => { if (window.parent !== window.top) window.top.postMessage(Object.assign({ [MSG]: 1, direct: 1 }, o), '*'); });
  };
  const aliveWins = new WeakSet(), firstSeen = new WeakMap();
  const sendCmd = (id, cmd) => { const w = routes[id]; if (w) tryQ(() => w.postMessage({ [MSG]: 1, t: 'cmd', id, cmd }, '*')); };
  const deepTarget = e => tryQ(() => { const p = e.composedPath(); return (p && p[0] && p[0].nodeType === 1) ? p[0] : e.target; }, e.target);
  function findFrame(win, root) {
    let r = null;
    tryQ(() => {
      for (const f of root.querySelectorAll('iframe,frame')) if (f.contentWindow === win) return void (r = f);
      for (const e of root.querySelectorAll('*')) {
        if (e.shadowRoot) { r = findFrame(win, e.shadowRoot); if (r) return; }
      }
    });
    return r;
  }
  const frameOffset = fr => { const r = fr.getBoundingClientRect(); return { x: r.left + (fr.clientLeft || 0), y: r.top + (fr.clientTop || 0) }; };
  const absRect = el => {
    const r = el.getBoundingClientRect();
    let x = r.left, y = r.top;
    let w = tryQ(() => el.ownerDocument.defaultView, null);
    for (let i = 0; i < 4 && w && w !== window; i++) {
      const fe = tryQ(() => w.frameElement, null);
      if (!fe) break;
      const o = frameOffset(fe);
      x += o.x; y += o.y;
      w = tryQ(() => fe.ownerDocument.defaultView, null);
    }
    return { left: x, top: y, width: r.width, height: r.height };
  };
  function selOf(el) {
    const D = el.ownerDocument || document;
    const path = [];
    let n = el;
    while (n && n.nodeType === 1 && n !== D.documentElement) {
      let p;
      if (n.id) p = '#' + cssEsc(n.id);
      else {
        p = n.tagName.toLowerCase();
        clsOf(n).split(' ').filter(c => c && !/^gdar/.test(c)).slice(0, 2).forEach(c => { p += '.' + cssEsc(c); });
        const par = n.parentElement;
        if (par) {
          const sm = [...par.children].filter(x => x.tagName === n.tagName);
          if (sm.length > 1) p += `:nth-of-type(${sm.indexOf(n) + 1})`;
        }
      }
      path.unshift(p);
      const q = path.join(' > ');
      try { if (D.querySelectorAll(q).length === 1) return q; } catch (e) {}
      if (n.id) break;
      n = n.parentElement;
    }
    return path.join(' > ');
  }
  function collectInfo(el) {
    let host = el, shadow = false;
    for (let g = 0; g < 8; g++) {
      const rt = host.getRootNode && host.getRootNode();
      if (rt && rt.host) { host = rt.host; shadow = true; } else break;
    }
    const link = el.closest ? el.closest('a[href]') : null;
    const hrefV = (link && link.getAttribute('href')) || '';
    const srcEl = el.matches('img,video,iframe,source,audio,embed') ? el : el.querySelector('img,video,iframe,source');
    const info = {
      tag: el.tagName.toLowerCase(), id: el.id || '', cls: clsOf(el), name: el.getAttribute('name') || '',
      sel: selOf(host), href: hrefV,
      src: (srcEl && (srcEl.currentSrc || srcEl.getAttribute('src'))) || '',
      hideSel: '', host: location.hostname, shadow: shadow ? host.tagName.toLowerCase() : ''
    };
    const ho = parseExt(hrefV), so = parseExt(info.src);
    if (link && ho) info.hideSel = `a[href*="${attrEsc(ho.hostname)}" i]`;
    if (!info.hideSel && so && info.tag === 'iframe') info.hideSel = `iframe[src*="${attrEsc(so.hostname)}" i]`;
    if (!info.hideSel && so && info.tag === 'img') info.hideSel = `img[src*="${attrEsc(so.hostname)}" i]`;
    const bo = ho || so;
    info.blkHost = bo ? hostKey(bo.hostname) : '';
    info.qcKey = (srcEl && /^(VIDEO|AUDIO|SOURCE|IFRAME)$/.test(srcEl.tagName) && info.src) ? qcKeyOf(info.src) : '';
    return info;
  }
  // Mọi lớp nằm dưới điểm (x, y): thứ nhận chạm xếp trước, rồi tới thứ vô hình, không nhận chạm hoặc quá nhỏ
  function layersAt(x, y, first, d) {
    const doc = d || (first && first.ownerDocument) || document;
    const out = [], ghosts = [];
    const add = el => { if (el && el.nodeType === 1 && !NOT_PICK.test(el.tagName) && !inHostNode(el) && !out.includes(el)) out.push(el); };
    const addDeep = el => {
      if (el.shadowRoot && !inHostNode(el)) tryQ(() => el.shadowRoot.elementsFromPoint(x, y).forEach(e => { if (e.getRootNode() === el.shadowRoot) addDeep(e); }));
      add(el);
    };
    add(first);
    tryQ(() => doc.elementsFromPoint(x, y).forEach(addDeep));
    let n = 0;
    const walk = root => {
      for (const el of root.querySelectorAll('*')) {
        if (++n > 20000) return;
        if (inHostNode(el)) continue;
        if (el.shadowRoot) walk(el.shadowRoot);
        const q = el.getBoundingClientRect(), px = q.width < 16 ? 8 : 0, py = q.height < 16 ? 8 : 0;
        if (!(q.width + q.height) || x < q.left - px || x > q.right + px || y < q.top - py || y > q.bottom + py) continue;
        if (out.includes(el) || SKIP_TAG.test(el.tagName)) continue;
        const cs = (doc.defaultView || window).getComputedStyle(el);
        if (px || py || cs.pointerEvents === 'none' || cs.visibility === 'hidden') ghosts.push([q.width * q.height, el]);
      }
    };
    tryQ(() => walk(doc));
    ghosts.sort((a, b) => a[0] - b[0]).forEach(g => add(g[1]));
    return out;
  }
  // "Lớp bên dưới" của một khung nhúng là thứ nằm bên trong nó. Trả về true nếu khung tự báo kết quả
  function intoFrame(fr) {
    if (fr.tagName !== 'IFRAME' || PK.into.includes(fr)) return false;
    PK.into.push(fr);
    const o = frameOffset(fr), x = PK.x - o.x, y = PK.y - o.y;
    if (aliveWins.has(fr.contentWindow)) { fr.contentWindow.postMessage({ [MSG]: 1, t: 'probe', x, y }, '*'); return true; }
    const d = tryQ(() => fr.contentDocument, null);
    if (d) PK.list.splice(PK.list.indexOf(fr) + 1, 0, ...layersAt(x, y, null, d));
    return false;
  }
  function emitPick(info, r) {
    if (!IS_FRAME) showPick(info, r, '');
    else postUp({ t: 'pick', id: PK.owner, info, rect: r });
  }
  function pickEmit() {
    const el = PK.el;
    if (!el || !el.isConnected) return;
    const info = tryQ(() => collectInfo(el), null);
    if (!info) return;
    const cs = getComputedStyle(el), at = PK.list.indexOf(el);
    info.note = [cs.visibility === 'hidden' || effOpacity(el) < .05 ? 'vô hình' : noPic(el) && plain(cs) && !/^(IFRAME|VIDEO|EMBED|OBJECT|CANVAS)$/.test(el.tagName) ? 'trong suốt' : '',
      at >= 0 && PK.list.length > 1 ? `lớp ${at + 1}/${PK.list.length}` : ''].filter(Boolean).join(' · ');
    PK.info = info;
    emitPick(info, absRect(el));
  }
  function pickStart(x, y, target) {
    PK.owner = MY_ID;
    PK.list = layersAt(x, y, target);
    PK.idx = 0;
    PK.x = x; PK.y = y; PK.into = [];
    PK.el = PK.list[0] || null;
    pickEmit();
  }
  function takeOver(fr, id) {
    PK.owner = IS_FRAME ? id : MY_ID;
    if (!PK.list.includes(fr)) PK.list = [fr];
    PK.idx = PK.list.indexOf(fr); PK.el = fr;
    pickEmit();
  }
  function qcSave(k) {
    if (!k) return;
    const ix = site.lnk.indexOf(k);
    if (ix >= 0) site.lnk.splice(ix, 1);
    site.lnk.push(k);
    siteWrite();
    applyRules();
    qcTick();
    if (uiReady) render();
  }
  function handlePickCmd(c) {
    const el = PK.el;
    if (!el) return;
    if (c === 'up') {
      let p = el.parentElement;
      if (!p) { const rt = el.getRootNode && el.getRootNode(); p = (rt && rt.host) || null; }
      if (p && !NOT_PICK.test(p.tagName)) { PK.el = p; pickEmit(); }
      else {
        const fe = el.ownerDocument !== document ? tryQ(() => el.ownerDocument.defaultView.frameElement, null) : null;
        if (fe) { PK.el = fe; pickEmit(); }
        else if (IS_FRAME) postUp({ t: 'upframe', id: PK.owner });
      }
    } else if (c === 'under') {
      if (intoFrame(el)) return;
      const i = PK.list.indexOf(PK.el);
      const n = (i < 0 ? PK.idx : i) + 1;
      if (n < PK.list.length) { PK.idx = n; PK.el = PK.list[n]; pickEmit(); }
    } else if (c === 'hide' && PK.info) {
      const i = PK.info;
      [i.sel, i.hideSel].forEach(s => {
        if (!s) return;
        const ix = site.sel.indexOf(s);
        if (ix >= 0) site.sel.splice(ix, 1);
        site.sel.push(s);
      });
      siteWrite();
      applyRules();
      if (uiReady) render();
    } else if (c === 'qc' && PK.info && PK.info.qcKey) {
      qcSave(PK.info.qcKey);
    } else if (c === 'blk' && PK.info && PK.info.blkHost) {
      const ix = site.lnk.indexOf(PK.info.blkHost);
      if (ix >= 0) site.lnk.splice(ix, 1);
      site.lnk.push(PK.info.blkHost);
      siteWrite();
      applyRules();
      if (uiReady) render();
    }
  }
  async function storedSites(only) {
    const out = {};
    try {
      const ks = await gmList();
      for (const k of ks) {
        if (typeof k !== 'string' || !k.startsWith(SITE_PREFIX)) continue;
        const b = siteBase(k.slice(SITE_PREFIX.length));
        if (!b || b === BASE || (only && !only.has(b))) continue;
        const r = normRules(await gRead(k, DEF_RULES()));
        if (!out[b]) out[b] = DEF_RULES();
        mergeRules(out[b], r);
      }
    } catch (e) {}
    return out;
  }
  async function loadFrameHost(h) {
    const b = siteBase(h);
    if (!b || b === BASE) return;
    const all = await storedSites(new Set([b]));
    if (all[b] && count(all[b])) frameRules[b] = all[b]; else delete frameRules[b];
    if (uiReady) render();
  }
  async function scanFrameRules() {
    const known = new Set();
    pickedHosts.forEach(h => { const b = siteBase(h); if (b) known.add(b); });
    document.querySelectorAll('iframe[src]').forEach(f => { const b = siteBase(hostOf(f.src)); if (b) known.add(b); });
    const all = await storedSites(known);
    Object.keys(all).forEach(h => { if (count(all[h])) frameRules[h] = all[h]; else delete frameRules[h]; });
  }
  function scanFrames(root, depth) {
    if (depth > 3) return;
    tryQ(() => root.querySelectorAll('iframe,frame').forEach(f => {
      let doc = null;
      try { doc = f.contentDocument; } catch (e) {}
      if (!doc || !doc.documentElement) return;
      const win = tryQ(() => doc.defaultView, null);
      if (!win) return;
      if (doc.documentElement.hasAttribute(LNK_ATTR) && !aliveWins.has(win)) {
        const t0 = firstSeen.get(win) || Date.now();
        firstSeen.set(win, t0);
        if (Date.now() - t0 < 3000) return;
      } else if (aliveWins.has(win)) return;
      frameDocs.add(doc);
      wireFrame(win);
      syncFrameStyle(doc);
      scanFrames(doc, depth + 1);
    }));
  }
  function pruneFrames() {
    frameDocs.forEach(d => { if (!tryQ(() => d.defaultView && d.defaultView.frameElement && d.defaultView.frameElement.isConnected, false)) frameDocs.delete(d); });
  }
  function initPicker() {
    let pressTimer = null, pressing = false, blockUntil = 0, sx = 0, sy = 0, pTarget = null, wdT = null, pWin = window;
    let calloutSaved = [];
    const wireCache = new WeakMap();
    const isBlocked = () => pressing || Date.now() < blockUntil;
    const clearSelIn = w => tryQ(() => w.getSelection().removeAllRanges());
    const clearSel = () => clearSelIn(pWin);
    const setPress = on => tryQ(() => {
      const de = pWin.document.documentElement;
      if (on) de.setAttribute(PRESS_ATTR, '');
      else { de.removeAttribute(PRESS_ATTR); de.removeAttribute(PICKED_ATTR); }
    });
    const calloutOff = el => {
      let n = el;
      for (let i = 0; n && n.nodeType === 1 && i < 3; i++, n = n.parentElement) {
        const node = n;
        tryQ(() => {
          calloutSaved.push([node, node.style.getPropertyValue('-webkit-touch-callout'), node.style.getPropertyPriority('-webkit-touch-callout')]);
          node.style.setProperty('-webkit-touch-callout', 'none', 'important');
        });
      }
    };
    const calloutRestore = () => {
      calloutSaved.forEach(([n, v, p]) => tryQ(() => {
        if (v) n.style.setProperty('-webkit-touch-callout', v, p);
        else n.style.removeProperty('-webkit-touch-callout');
      }));
      calloutSaved = [];
    };
    stopPress = function () {
      clearTimeout(pressTimer); clearTimeout(wdT);
      pressTimer = null; pressing = false; blockUntil = 0;
      setPress(false);
      calloutRestore();
    };
    const overText = (win, x, y, t) => {
      try {
        const doc = win.document;
        for (const v of doc.querySelectorAll('video')) {
          const vr = v.getBoundingClientRect();
          if (vr.width > 40 && vr.height > 40 && x >= vr.left && x <= vr.right && y >= vr.top && y <= vr.bottom) return false;
        }
        if (t.closest && t.closest(PLAYER_CTX)) return false;
        if (t.closest && t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]')) return true;
        if (t.closest && t.closest('a[href],button,[role=button],summary,img,video,audio,canvas,svg,picture,iframe,object,embed')) return false;
        let node = null;
        if (doc.caretPositionFromPoint) { const cp = doc.caretPositionFromPoint(x, y); node = cp && cp.offsetNode; }
        else if (doc.caretRangeFromPoint) { const cr = doc.caretRangeFromPoint(x, y); node = cr && cr.startContainer; }
        if (!node || node.nodeType !== 3 || !(node.nodeValue || '').trim()) return false;
        const par = node.parentElement;
        if (!par) return false;
        const cs = win.getComputedStyle(par);
        if ((cs.userSelect || cs.webkitUserSelect) === 'none') return false;
        if (cs.visibility === 'hidden' || cs.display === 'none' || alphaZero(cs.color) || alphaZero(cs.webkitTextFillColor) || effOpacity(par) < 0.1) return false;
        if (t !== par && !par.contains(t) && !t.contains(par)) return false;
        const rg = doc.createRange();
        rg.selectNodeContents(node);
        for (const q of rg.getClientRects()) {
          if (x >= q.left - 2 && x <= q.right + 2 && y >= q.top - 2 && y <= q.bottom + 2) return true;
        }
      } catch (err) {}
      return false;
    };
    const wire = win => {
      let h = wireCache.get(win);
      if (!h) {
        const upPress = () => {
          const fired = pressTimer === null && pressing && Date.now() < blockUntil;
          clearTimeout(pressTimer); clearTimeout(wdT); pressTimer = null;
          if (fired) {
            blockUntil = Date.now() + 500;
            clearSel();
            setTimeout(() => { setPress(false); calloutRestore(); }, 700);
          } else { setPress(false); calloutRestore(); }
          pressing = false;
        };
        const on = [];
        const add = (t, f, o) => on.push([t, f, o === undefined ? true : o]);
        add('pointerdown', e => {
          if (!pickOn() || !e.isPrimary) return;
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          pTarget = deepTarget(e);
          if (!pTarget || pTarget.nodeType !== 1 || inHostNode(pTarget)) return;
          if (overText(win, e.clientX, e.clientY, pTarget)) { stopPress(); return; }
          pWin = win;
          sx = e.clientX; sy = e.clientY;
          pressing = true;
          setPress(true);
          calloutRestore();
          calloutOff(pTarget);
          clearTimeout(pressTimer);
          clearTimeout(wdT);
          pressTimer = setTimeout(() => {
            pressTimer = null;
            if (!pickOn()) { stopPress(); return; }
            blockUntil = Date.now() + 900;
            clearSel();
            tryQ(() => pWin.document.documentElement.setAttribute(PICKED_ATTR, ''));
            if (pTarget && pTarget.isConnected) pickStart(sx, sy, pTarget);
          }, set.hold * 1000);
        });
        add('pointermove', e => {
          if (!pressTimer) return;
          if (Math.abs(e.clientX - sx) > MOVE_TOL || Math.abs(e.clientY - sy) > MOVE_TOL) stopPress();
        });
        add('touchmove', e => {
          if (!pressTimer) return;
          const t = e.touches && e.touches[0];
          if (t && (Math.abs(t.clientX - sx) > MOVE_TOL || Math.abs(t.clientY - sy) > MOVE_TOL)) stopPress();
        }, { capture: true, passive: true });
        add('pointerup', upPress);
        add('touchend', () => { if (pressing) upPress(); });
        add('touchcancel', () => { if (pressing) upPress(); });
        add('pointercancel', () => {
          if (!pressing) return;
          if (pressTimer) return;
          blockUntil = Date.now() + 1200;
          clearSel();
          clearTimeout(wdT);
          wdT = setTimeout(() => { if (pressing) upPress(); }, 1500);
        });
        add('scroll', () => { if (pressTimer) stopPress(); });
        ['click', 'auxclick', 'dblclick', 'contextmenu', 'selectstart', 'dragstart'].forEach(t =>
          add(t, e => {
            if (!pickOn()) return;
            const needBlock = (t === 'selectstart' || t === 'dragstart' || t === 'contextmenu') ? isBlocked() : Date.now() < blockUntil;
            if (needBlock) { e.preventDefault(); e.stopImmediatePropagation(); }
          }));
        add('touchend', e => {
          if (pickOn() && Date.now() < blockUntil && e.cancelable) e.preventDefault();
        }, { capture: true, passive: false });
        h = { on, onSel: () => { if (pickOn() && isBlocked()) clearSelIn(win); } };
        wireCache.set(win, h);
      }
      h.on.forEach(([t, f, o]) => tryQ(() => win.addEventListener(t, f, o)));
      tryQ(() => win.document.addEventListener('selectionchange', h.onSel));
    };
    wire(window);
    wireFrame = wire;
    if (IS_FRAME) { const hi = () => postUp({ t: 'hi' }); hi(); setInterval(hi, 1500); }
    window.addEventListener('message', ev => {
      const d = ev.data;
      if (!d || typeof d !== 'object' || d[MSG] !== 1 || ev.source === window) return;
      if (d.t === 'hi') { if (ev.source) aliveWins.add(ev.source); return; }
      if (d.t === 'probe') { if (IS_FRAME && set.on && ev.source === window.parent) pickStart(d.x, d.y, null); return; }
      if (d.t === 'decoy') {
        const fr = set.on && findFrame(ev.source, document);
        if (fr && !playerFrame(fr) && tryQ(() => { const b = overlayBox(fr); return b && isTrap(fr, b); }, false)) { kill(fr, true); fr.setAttribute(INV_ATTR, ''); }
        return;
      }
      if (d.t === 'pick' && d.direct) {
        if (IS_FRAME) return;
        const src = ev.source;
        setTimeout(() => {
          if (routes[d.id]) return;
          let w = src, fr = null;
          for (let i = 0; w && i < 12; i++) {
            const par = tryQ(() => w.parent, null);
            if (par === window) { fr = findFrame(w, document); break; }
            if (!par || par === w) break;
            w = par;
          }
          if (!fr) return;
          routes[d.id] = src;
          const o = frameOffset(fr);
          const rect = { left: o.x, top: o.y, width: fr.clientWidth, height: fr.clientHeight };
          if (d.info && d.info.host) pickedHosts.add(d.info.host);
          showPick(d.info, rect, d.id);
        }, 300);
        return;
      }
      if (d.t === 'pick' || d.t === 'upframe') {
        const fr = findFrame(ev.source, document);
        if (!fr) return;
        if (d.t === 'upframe') { takeOver(fr, d.id); return; }
        routes[d.id] = ev.source;
        if (PK.owner === d.id) PK.owner = '';
        const o = frameOffset(fr), r = d.rect || { left: 0, top: 0, width: 0, height: 0 };
        const rect = { left: r.left + o.x, top: r.top + o.y, width: r.width, height: r.height };
        if (IS_FRAME) postUp({ t: 'pick', id: d.id, info: d.info, rect });
        else { if (d.info && d.info.host) pickedHosts.add(d.info.host); showPick(d.info, rect, d.id); }
      } else if (d.t === 'cmd') {
        if (d.id === PK.owner) handlePickCmd(d.cmd);
        else if (routes[d.id]) tryQ(() => routes[d.id].postMessage(d, '*'));
      }
    });
    scanFrames(document, 0);
    setInterval(() => { if (document.hidden) return; pruneFrames(); scanFrames(document, 0); }, 800);
  }
  // Có trang cấm gán innerHTML (Trusted Types) hoặc cấm style nội tuyến (CSP): tự dựng thẻ và đưa CSS qua adoptedStyleSheets
  const VOID_TAG = /^(input|br|img|hr)$/i, SVG_NS = 'http://www.w3.org/2000/svg';
  function putHTML(el, html) {
    try { el.innerHTML = html; } catch (e) {
      el.replaceChildren();
      let cur = el.content || el;
      const top = cur, re = /<(\/?)([a-z][\w-]*)((?:"[^"]*"|[^"<>])*)>|([^<]+)/gi;
      for (let m; (m = re.exec(html));) {
        if (m[4]) { cur.append(m[4].replace(/&amp;/g, '&').replace(/&lt;/g, '<')); continue; }
        if (m[1]) { if (cur !== top) cur = cur.parentNode; continue; }
        const svg = m[2] === 'svg' || cur.namespaceURI === SVG_NS, n = svg ? document.createElementNS(SVG_NS, m[2]) : document.createElement(m[2]);
        m[3].replace(/([\w:-]+)(?:="([^"]*)")?/g, (_, k, v) => n.setAttribute(k, (v || '').replace(/&amp;/g, '&')));
        cur.append(n);
        if (!VOID_TAG.test(m[2]) && !/\/$/.test(m[3])) cur = n;
      }
    }
    (el.content || el).querySelectorAll('[style]').forEach(n => { n.style.cssText = n.getAttribute('style'); });
  }
  const adoptBlocked = root => root.querySelectorAll('style').forEach(s => {
    if (s.sheet) return;
    tryQ(() => { const c = new CSSStyleSheet(); c.replaceSync(s.textContent); root.adoptedStyleSheets = [...root.adoptedStyleSheets, c]; s.remove(); });
  });
  function initUI() {
    if (document.getElementById('gdar-host') || !document.documentElement) return;
    loadFont();
    const TL = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';
    const toTop = el => {
      if (!TL || !el || !el.isConnected) return;
      tryQ(() => el.hidePopover());
      tryQ(() => el.showPopover());
    };
    const hideLater = el => {
      if (!TL) return;
      setTimeout(() => { if (!el.classList.contains('show')) tryQ(() => el.hidePopover()); }, 500);
    };
    const reveal = (el, cb) => {
      toTop(el);
      void el.offsetWidth;
      requestAnimationFrame(() => { el.classList.add('show'); if (cb) cb(); });
    };
    function syncBusy() {
      uiBusy = !!((built && (ov.classList.contains('show') || ov2.classList.contains('show'))) || obEl);
    }
    const ICONS = {
      x: '<path d="M6 6l12 12M18 6L6 18"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H16"/>',
      check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
      swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
      list: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
      eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A16.6 16.6 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
      up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
      layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
      chev: '<path d="M9 6l6 6-6 6"/>',
      shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
      bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>'
    };
    const ic = (n, s = 16) =>
      `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex:none">${ICONS[n]}</svg>`;
    const fic = (d, s) =>
      `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor" aria-hidden="true" style="display:block;flex:none">${d}</svg>`;
    const ready = ms => new Promise(res => {
      const go0 = () => setTimeout(() => {
        if (!document.hidden) return res();
        const f = () => { if (!document.hidden) { document.removeEventListener('visibilitychange', f); res(); } };
        document.addEventListener('visibilitychange', f);
      }, ms);
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go0, { once: true });
      else go0();
    });
    const host = document.createElement('div');
    hostEl = host;
    host.id = 'gdar-host';
    host.style.cssText = 'display:block!important;position:static!important;width:0!important;height:0!important;' +
      'margin:0!important;padding:0!important;border:0!important;opacity:1!important;visibility:visible!important;' +
      'transform:none!important;filter:none!important;overflow:visible!important;';
    const root = host.attachShadow({ mode: 'open' });
    const SIDE = DOT_SIDE === 'left' ? 'left' : 'right';
    putHTML(root, `
    <style>
:host{all:initial;--ne:#1fff6a;--nr:31,255,106;--ac:#34d36b;--ar:52,211,107;--ink:#04230f;--fg:#f5f5f7;--gy:#8b8b93;--gy2:#C7C7CB;--bad:#f87171;--w06:rgba(255,255,255,.06);--w08:rgba(255,255,255,.08);--w12:rgba(255,255,255,.12);--t42:rgba(255,255,255,.42);--t45:rgba(255,255,255,.45);--t55:rgba(255,255,255,.55);--sheet:#1c1c1e;--grab:rgba(255,255,255,.28);--cl:rgba(255,255,255,.75);--tabbg:rgba(255,255,255,.07);--tabact:rgba(255,255,255,.14);--ph:rgba(255,255,255,.28);--stbg:rgba(var(--nr),.14);--R:32px;--r:10px;--fc:rgba(var(--ar),.7);--glow:0 0 5px 1px rgba(var(--nr),.85);--ff:'Dot Ads Sans','Plus Jakarta Sans',-apple-system,system-ui,'Segoe UI',Roboto,sans-serif!important;font:400 16px/1.3 var(--ff)!important;color:var(--fg)!important;letter-spacing:normal!important;word-spacing:normal!important;text-transform:none!important;text-indent:0!important;text-align:start!important;text-shadow:none!important;white-space:normal!important;direction:ltr!important;-webkit-tap-highlight-color:transparent}
*,*::before,*::after{box-sizing:border-box;margin:0;letter-spacing:normal;text-transform:none;line-height:1.3;-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent}
button{font:inherit;font-size:15px;color:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;text-align:center}
label{display:flex;-webkit-tap-highlight-color:transparent}
.g-dot{position:fixed;inset:auto;${SIDE}:${DOT_X}px;bottom:${DOT_Y}px;margin:0;padding:0;border:0;overflow:visible;width:6px;height:6px;border-radius:50%;background:var(--ne);box-shadow:0 0 5px 2px rgba(var(--nr),.8);z-index:2147483646;touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;will-change:opacity,transform;-webkit-backface-visibility:hidden;backface-visibility:hidden;transform:translateZ(0);animation:gdarBlink 3.4s cubic-bezier(.45,0,.55,1) infinite;transition:transform .25s ease}
.g-dot::backdrop{display:none}
.g-dot::before{content:"";position:absolute;inset:-16px}
.g-dot.wait{visibility:hidden}
.g-dot.off{background:var(--gy);box-shadow:none;animation:none;opacity:.55}
.g-dot.hold{background:linear-gradient(180deg,#F20021 0%,#FF404D 100%);box-shadow:0 0 12px #F8132C,inset 0 .5px .2px #ED5967;animation:none;opacity:1;transform:scale(1.5) translateZ(0)}
@keyframes gdarBlink{0%,100%{opacity:.55;transform:scale(.92) translateZ(0)}
50%{opacity:1;transform:scale(1.12) translateZ(0)}}
.g-shd{display:none;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;cursor:crosshair;z-index:2147483644}
.g-shd.show{display:block}
.g-shb{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;height:44px;padding:0 6px 0 16px;border-radius:22px;background:rgba(24,24,28,.94);box-shadow:0 6px 20px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.12);color:#fff;font:500 14px/1 var(--ff);white-space:nowrap;cursor:default}
.g-shb button{height:32px;padding:0 14px;border-radius:16px;background:var(--ac);color:var(--ink);font-size:14px;font-weight:600}
.g-hl{position:fixed;display:none;pointer-events:none;z-index:2147483645;border:2px solid var(--ne);border-radius:3px;background:rgba(var(--nr),.12);box-shadow:0 0 0 1px rgba(0,0,0,.35)}
    </style>
    <div class="g-dot" popover="manual"></div>
    <div class="g-shd" popover="manual"><div class="g-shb"><span>Chạm vào thứ muốn ẩn</span><button>Xong</button></div></div>
    <div class="g-hl"></div>`);
    const applyColor = () => {
      const c = set.rnd ? COLOR_RANDOM : COLOR_GREEN, st = host.style;
      st.setProperty('--ne', c.hex);
      st.setProperty('--nr', c.rgb);
      st.setProperty('--ac', c.ac);
      st.setProperty('--ar', c.acRgb);
      st.setProperty('--ink', c.ink);
    };
    applyColor();
    document.documentElement.appendChild(host);
    adoptBlocked(root);
    const $ = id => root.querySelector('#' + id);
    const dot = root.querySelector('.g-dot');
    const hl = root.querySelector('.g-hl');
    dotEl = dot;
    toTop(dot);
    let built = false;
    let ov, ov2, kindBtns, ctl1, ctl2;
    let obEl = null;
    promote = () => {
      if (!TL) return;
      toTop(dot);
      [built && ov, built && ov2, obEl].forEach(e => { if (e && e.isConnected && e.classList.contains('show')) toTop(e); });
    };
    every(1000, () => {
      if (!dot.isConnected) return;
      const r = dot.getBoundingClientRect();
      if (!r.width) { promote(); return; }
      const t = tryQ(() => document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), null);
      if (!t || t === host) return;
      if (TL) promote();
      else { const c = t.closest && t.closest(INV_SEL); if (c) invCheck(c, true); }
    });
    const PH = { sel: 'smartbanner hoặc .banner, #popup', txt: 'Quảng cáo, tải ứng dụng', lnk: 'Dán URL quảng cáo, tinyurl, bet hoặc appname://' };
    const PH_BULK = {
      sel: 'Mỗi mục cách nhau bằng ; hoặc xuống dòng',
      txt: 'Mỗi từ khoá cách nhau bằng ; hoặc xuống dòng',
      lnk: 'Dán một hoặc nhiều URL / tên miền, cách nhau bằng xuống dòng, ; hoặc dấu cách'
    };
    async function copyText(text) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
      try {
        const t = document.createElement('textarea');
        t.value = text;
        t.setAttribute('readonly', '');
        t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.documentElement.appendChild(t);
        t.focus(); t.select(); t.setSelectionRange(0, text.length);
        const ok = document.execCommand('copy');
        t.remove();
        return ok;
      } catch (e) { return false; }
    }
    const flash = (b, ok, idleHTML) => {
      putHTML(b, (ok ? ic('check', 14) : ic('x', 14)) + `<span>${ok ? 'Đã chép' : 'Lỗi'}</span>`);
      b.classList.toggle('ok', ok);
      setTimeout(() => { putHTML(b, idleHTML); b.classList.remove('ok'); }, 1200);
    };
    const shd = root.querySelector('.g-shd');
    const pickMode = on => {
      shd.classList.toggle('show', on);
      if (on) { toTop(shd); toTop(dot); } else tryQ(() => shd.hidePopover());
    };
    let renderSheet = () => {}, closeInfo = () => {}, showInfoImpl = () => {};
    const ROWS_A = [
      ['g-on', 'on', 'Chặn quảng cáo', 'Bật hoặc tắt toàn bộ Dot Ads'],
      ['g-auto', 'auto', 'Tự động nhận diện', 'Tìm và ẩn banner, khung quảng cáo'],
      ['g-pop', 'pop', 'Chặn popup và tab lạ', 'Gỡ lớp phủ, ngăn tab tự mở'],
      ['g-links', 'links', 'Chặn chuyển hướng', '', 'g-lnk-s']
    ];
    const ROW_PICK = ['g-pick', 'pick', 'Nhấn giữ để chọn', '', 'g-pick-s'];
    const ROW_RND = ['g-rnd', 'rnd', 'Màu ngẫu nhiên', 'Đổi màu chấm mỗi lần tải trang'];
    const SW_KEYS = [...ROWS_A, ROW_PICK, ROW_RND].map(r => [r[0], r[1]]);
    function mkSwitch(id, horiz, onTxt, offTxt) {
      const mk = (tag, cls, txt) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (txt) e.textContent = txt;
        return e;
      };
      const wrap = mk('div', 'g-sw' + (horiz ? ' h' : ''));
      const input = mk('input');
      input.type = 'checkbox';
      input.id = id;
      wrap.append(input, mk('div', 'on', onTxt || 'Bật'), mk('div', 'off', offTxt || 'Tắt'), mk('span'));
      return wrap;
    }
    const EASE_OPEN = 'cubic-bezier(.16,1,.3,1)', EASE_CLOSE = 'cubic-bezier(.32,.72,0,1)';
    const EASE_SHRINK = 'cubic-bezier(.5,0,.2,1)';
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const CLOSE_MS = 480;
    const springK = (t, T) => {
      const z = .66, w = 4.6 / (z * T), wd = w * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
    };
    const lerp = (a, b, k) => a + (b - a) * k;
    const RAD = 28, DOTW = 6;
    const reduced = () => tryQ(() => matchMedia('(prefers-reduced-motion: reduce)').matches, false);
    // Bảng trượt. Kéo giãn chỉ dịch chuyển lớp .g-mv bên trong khung .g-sheet đứng yên (khung cắt phần thừa),
    // nên trình duyệt không phải tính lại bố cục ở mỗi khung hình.
    function mkSheet(el, o) {
      const q = s => el.querySelector(s);
      const sh = q('.g-sheet'), mv = q('.g-mv'), bd = q('.g-bd'), fill = q('.g-fill'), glass = q('.g-glass'), rim = q('.g-rim'), sc = q('.g-scroll'), grab = q('.g-grab');
      const layers = [glass, fill, rim], HEAD = 12;
      let Sx = 1, Sy = 1, X = 0, Y = 0, B = 0, p = 0, M = null, RR = '', CO = 1, LF = 1;
      let anim = null, kids = [], spring = null, flow = false, closing = false, tr = null;
      if (o.dot) sh.style.transformOrigin = '50% 50%';
      // nền kính luôn giữ độ mờ, chỉ phủ dần lớp nền đặc lên trên để chữ của trang không lộ qua
      const lay = () => [LF, (o.xp ? clamp(p, 0, 1) : 0) * LF, (o.xp ? 1 - clamp(p, 0, 1) : 1) * LF];
      const tf = () => `translate3d(${X}px,${Y}px,0) scale(${Sx},${Sy})`;
      const paint = () => {
        sh.style.transform = tf();
        sh.style.borderRadius = RR;
        sc.style.opacity = CO === 1 ? '' : CO;
        bd.style.opacity = B;
        const l = lay();
        layers.forEach((x, i) => { x.style.opacity = l[i]; });
      };
      const metrics = () => {
        const h = el.clientHeight || window.innerHeight, lo = h * .54;
        return { lo, tr: Math.max(60, h * .46 - 43) };
      };
      const setH = () => { if (o.xp) sh.style.height = M.lo + clamp(p, 0, 1) * M.tr + 'px'; };
      const mvTf = d => `translate3d(0,${(HEAD + d).toFixed(2)}px,0)`;
      const drawD = () => {
        mv.style.transform = mvTf((1 - p) * M.tr);
        const l = lay();
        fill.style.opacity = l[1];
        rim.style.opacity = l[2];
      };
      const enter = () => {
        if (!o.xp || flow) return;
        flow = true;
        sh.style.height = M.lo + M.tr + HEAD + 'px';
        mv.style.flex = 'none';
        mv.style.height = M.lo + M.tr + 'px';
        drawD();
      };
      const leave = () => {
        if (!flow) return;
        flow = false;
        mv.style.flex = mv.style.height = mv.style.transform = '';
        setH();
      };
      const geom = () => {
        const w = sh.offsetWidth || 1, hh = sh.offsetHeight || 1;
        const orc = el.getBoundingClientRect(), dr = dot.getBoundingClientRect();
        const cx = orc.left + sh.offsetLeft + w / 2, cy = orc.top + sh.offsetTop + hh / 2;
        return { sx: Math.min(1, DOTW / w), sy: Math.min(1, DOTW / hh), rx: w / 2, ry: hh / 2,
          dx: +(dr.left + dr.width / 2 - cx).toFixed(2), dy: +(dr.top + dr.height / 2 - cy).toFixed(2) };
      };
      const moving = on => { uiMoving = on; el.classList.toggle('moving', on); };
      const killAnims = () => {
        kids.forEach(a => tryQ(() => a.cancel()));
        kids = [];
        if (anim) { anim.onfinish = null; tryQ(() => anim.cancel()); anim = null; }
      };
      const go = (t, ms, ease, done) => {
        killAnims();
        moving(true);
        const f = { transform: tf(), borderRadius: RR || RAD + 'px' }, fc = CO, l0 = lay();
        Sx = t.Sx; Sy = t.Sy; X = t.X || 0; Y = t.Y; B = t.B; RR = t.RR || ''; CO = t.CO == null ? 1 : t.CO; LF = t.LF == null ? 1 : t.LF;
        const l1 = lay();
        bd.style.transition = `opacity ${Math.round(ms * .85)}ms ease`;
        paint();
        const a = sh.animate([f, { transform: tf(), borderRadius: RR || RAD + 'px' }], { duration: ms, easing: ease, fill: 'both' });
        anim = a;
        const fd = Math.min(ms, 320);
        kids = [sc.animate([{ opacity: fc }, { opacity: CO }], { duration: fd, easing: 'ease-out', fill: 'both' })];
        layers.forEach((x, i) => kids.push(x.animate([{ opacity: l0[i] }, { opacity: l1[i] }], { duration: fd, easing: 'ease-out', fill: 'both' })));
        a.onfinish = () => { if (anim !== a) return; killAnims(); moving(false); if (done) done(); };
      };
      // Lò xo tắt dần, nhận luôn vận tốc của ngón tay; chạy bằng Web Animations nên máy bận vẫn mượt
      const settle = (to, v) => {
        const d0 = (1 - p) * M.tr, d1 = to ? 0 : M.tr, w = 15.5, A = d0 - d1, C = v * 1000 + w * A, kf = [], op = [];
        for (let i = 0; i <= 66; i++) {
          const t = i / 60, x = Math.max(-HEAD * .8, d1 + (A + C * t) * Math.exp(-w * t)), end = i > 8 && Math.abs(x - d1) < .25;
          const d = end || i === 66 ? d1 : x;
          kf.push({ transform: mvTf(d) });
          op.push(clamp(1 - d / M.tr, 0, 1));
          if (end) break;
        }
        const opt = { duration: (kf.length - 1) * 1000 / 60, easing: 'linear', fill: 'both' };
        moving(true);
        if (!to && sc.scrollTop) sc.scrollTo({ top: 0, behavior: 'smooth' });
        const a = mv.animate(kf, opt);
        spring = [a, fill.animate(op.map(x => ({ opacity: x })), opt), rim.animate(op.map(x => ({ opacity: 1 - x })), opt)];
        a.onfinish = () => {
          p = to;
          drawD();
          spring.forEach(x => x.cancel());
          spring = null;
          moving(false);
          el.classList.toggle('full', !!to);
        };
      };
      // Chạm vào lúc bảng đang chạy: giữ ngay tại chỗ rồi kéo tiếp
      const hold = () => {
        if (!spring) return false;
        const m = new DOMMatrixReadOnly(getComputedStyle(mv).transform).m42;
        spring[0].onfinish = null;
        p = 1 - (m - HEAD) / M.tr;
        drawD();
        spring.forEach(x => x.cancel());
        spring = null;
        return true;
      };
      const fin = () => {
        closing = false;
        killAnims();
        moving(false);
        el.classList.remove('show', 'full');
        Sx = 1; Sy = 1; X = 0; Y = 0; B = 0; RR = ''; CO = 1; LF = 1;
        paint();
        hideLater(el);
        syncBusy();
      };
      const open = () => {
        killAnims(); hold(); closing = false; tr = null;
        toTop(el);
        M = metrics();
        p = 0;
        leave();
        setH();
        el.classList.remove('full');
        Sx = Sy = 1; RR = ''; CO = 1; LF = 1; X = 0;
        Y = (o.xp ? M.lo : (sh.offsetHeight || 360)) + 32;
        B = 0;
        bd.style.transition = 'none';
        paint();
        el.classList.add('show');
        syncBusy();
        void sh.offsetWidth;
        go({ Sx: 1, Sy: 1, Y: 0, B: o.bd0, CO: 1, LF: 1 }, 460, EASE_OPEN, enter);
      };
      const close = () => {
        if (closing) return;
        closing = true; tr = null;
        hold();
        leave();
        if (o.before) o.before();
        el.classList.remove('full');
        if (!(o.dot && !reduced())) {
          go({ Sx: .94, Sy: .94, Y: Y + 60, B: 0, CO: 0, LF: 0 }, 280, EASE_CLOSE, fin);
          return;
        }
        const lv = lay(), x0 = X, y0 = Y, sx0 = Sx, sy0 = Sy;
        const rm = /([\d.]+)px\s*\/\s*([\d.]+)px/.exec(RR || '');
        const rx0 = rm ? +rm[1] : RAD, ry0 = rm ? +rm[2] : RAD;
        killAnims();
        const g = geom();
        moving(true);
        const dur = CLOSE_MS, N = 48;
        const sk = Math.pow, kfs = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N, k = i === N ? 1 : springK(t * dur / 1000, dur / 1000);
          const ks = clamp(k, 0, 1.12);
          const kr = clamp(k, 0, 1);
          const kx = lerp(x0, g.dx, k), ky = lerp(y0, g.dy, k);
          const kSx = sx0 * sk(g.sx / sx0, ks), kSy = sy0 * sk(g.sy / sy0, ks);
          kfs.push({ offset: t,
            transform: `translate3d(${kx.toFixed(2)}px,${ky.toFixed(2)}px,0) scale(${kSx.toFixed(5)},${kSy.toFixed(5)})`,
            borderRadius: `${lerp(rx0, g.rx, kr).toFixed(1)}px / ${lerp(ry0, g.ry, kr).toFixed(1)}px`,
            easing: 'linear' });
        }
        const a1 = sh.animate(kfs, { duration: dur, easing: 'linear', fill: 'forwards' });
        kids = [];
        layers.forEach((x, i) => kids.push(x.animate([{ opacity: lv[i] }, { opacity: lv[i], offset: .6 }, { opacity: 0 }],
          { duration: dur, easing: 'linear', fill: 'forwards' })));
        [...sc.children].forEach(c => {
          if (c.animate) kids.push(c.animate([{ opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0 }],
            { duration: 120, easing: 'ease-in', fill: 'forwards' }));
        });
        bd.style.transition = `opacity ${dur - 20}ms ease`;
        B = 0;
        bd.style.opacity = 0;
        anim = a1;
        a1.onfinish = fin;
      };
      const pull = ex => {
        if (o.dot && !reduced()) {
          if (ex > 0 && !tr.g) tr.g = geom();
          const k = clamp(ex / 280, 0, 1), g = tr.g;
          if (g && k > 0) {
            Sx = lerp(1, g.sx, k); Sy = lerp(1, g.sy, k);
            X = lerp(0, g.dx, k); Y = lerp(0, g.dy, k);
            RR = `${lerp(RAD, g.rx, k).toFixed(1)}px / ${lerp(RAD, g.ry, k).toFixed(1)}px`;
          } else { Sx = Sy = 1; X = 0; Y = 0; RR = ''; }
          LF = 1 - .3 * k;
          CO = Math.max(0, 1 - k * 1.8);
          B = o.bd0 * (1 - k);
        } else {
          X = 0; Y = ex; Sx = Sy = Math.max(.85, 1 - ex / 1600);
          LF = 1;
          B = o.bd0 * (1 - Math.min(1, ex / 500));
        }
      };
      const start = (x, y, t) => {
        if (anim || closing || (t.closest && t.closest('.g-rg'))) return;
        const held = hold();
        tr = { x0: x, y0: y, grab: grab.contains(t), held, drag: false, ex: 0, d0: 0, g: null, log: [[Date.now(), y]] };
      };
      const move = (x, y, ev) => {
        if (!tr) return;
        if (!tr.drag) {
          const dx = Math.abs(x - tr.x0), dy = y - tr.y0;
          // kéo xuống khi đang ở đầu trang, kéo lên khi bảng chưa mở hết, hoặc nắm thanh kéo: bảng nhận; còn lại để cuộn
          const ours = tr.grab || tr.held || (dy > 0 ? sc.scrollTop <= 0 : flow && p < .999);
          if (ours && Math.abs(dy) >= dx && ev && ev.cancelable) ev.preventDefault();
          if (dx < 4 && Math.abs(dy) < 4) return;
          if (dx > Math.abs(dy) || !ours) { const held = tr.held; tr = null; if (held) settle(p > .5 ? 1 : 0, 0); return; }
          Object.assign(tr, { drag: true, d0: flow ? (1 - p) * M.tr : 0, y0: y });
          moving(true);
          bd.style.transition = 'none';
        }
        if (ev && ev.cancelable) ev.preventDefault();
        const now = Date.now(), raw = tr.d0 + y - tr.y0;
        tr.log.push([now, y]);
        while (tr.log.length > 2 && now - tr.log[0][0] > 90) tr.log.shift();
        const max = o.xp ? M.tr : 0;
        tr.ex = Math.max(0, raw - max);
        if (tr.ex > 0) {
          if (o.xp) { p = 0; leave(); }
          pull(tr.ex);
          paint();
        } else if (o.xp) {
          if (!flow) { pull(0); paint(); enter(); }
          // quá mép trên thì ì dần như dây cao su
          p = 1 - (raw < 0 ? -HEAD * .8 * (1 - Math.exp(raw / 70)) : raw) / M.tr;
          drawD();
        } else { pull(0); paint(); }
      };
      const end = () => {
        const t = tr; tr = null;
        if (!t) return;
        if (!t.drag) { if (t.held) settle(p > .5 ? 1 : 0, 0); return; }
        const a = t.log[0], b = t.log[t.log.length - 1];
        const v = Date.now() - b[0] > 70 || b[0] === a[0] ? 0 : (b[1] - a[1]) / (b[0] - a[0]);
        if (t.ex > 0) {
          if (t.ex > 80 || v > .6) { close(); return; }
          go({ Sx: 1, Sy: 1, X: 0, Y: 0, B: o.bd0, RR: '', CO: 1, LF: 1 }, 380, EASE_OPEN, enter);
        } else if (o.xp) settle(Math.abs(v) > .3 ? (v < 0 ? 1 : 0) : p > (t.d0 > M.tr / 2 ? .26 : .74) ? 1 : 0, v);
        else moving(false);
      };
      bind(sh, 'touchstart', (e, tg) => { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, tg); });
      bind(sh, 'touchmove', e => { if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY, e); });
      bind(sh, 'touchend', end);
      bind(sh, 'touchcancel', end);
      bind(el, 'touchmove', (e, tg) => { if (tg === el && e.cancelable) e.preventDefault(); });
      bind(el, 'click', (e, tg) => { if (tg === el) close(); });
      if (o.xp) mv.addEventListener('wheel', e => { if (flow && !spring && !tr && p < .5 && e.deltaY > 0) settle(1, 0); }, { passive: true });
      bind(grab, 'pointerdown', (e, tg) => {
        if (e.pointerType !== 'mouse') return;
        start(e.clientX, e.clientY, tg);
        tryQ(() => grab.setPointerCapture(e.pointerId));
      });
      bind(grab, 'pointermove', e => { if (e.pointerType === 'mouse') move(e.clientX, e.clientY, e); });
      bind(grab, 'pointerup', e => { if (e.pointerType === 'mouse') end(); });
      return { open, close, isOpen: () => el.classList.contains('show') && !closing };
    }
    function build() {
      if (built) return;
      built = true;
      const SW = (id, h) => `<span class="g-swh" data-id="${id}"${h ? ' data-h="1"' : ''}></span>`;
      const rowHtml = ([id, , title, sub, subId]) =>
        `<label class="g-set"><div>${title}<small${subId ? ` id="${subId}"` : ''}>${sub}</small></div>${SW(id)}</label>`;
      const tpl = document.createElement('template');
      putHTML(tpl, `
    <style>
:host{--ez:cubic-bezier(.16,1,.3,1);--t2:.2s;--t3:.3s;--ctl:inline-flex;--ctr:center}
*,*::before,*::after{-webkit-tap-highlight-color:transparent!important}
label,.g-set,.g-sw,.g-sw input,button,input[type=checkbox]{-webkit-tap-highlight-color:transparent!important;outline:none!important;-webkit-focus-ring-color:transparent!important}
.g-sw input:focus,.g-sw input:focus-visible,.g-sw input:active{outline:none!important;box-shadow:none!important;background:none!important}
.g-sw span:after,.g-ld::before,.g-tab.has .g-lb::after{content:"";position:absolute}
.g-od,.g-state i,.g-ld i,.g-sw span,.g-sw span:after,.g-close,.g-chip button,.g-tab.has .g-lb::after{border-radius:50%}
.g-ov{position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:visible;z-index:2147483647;background:transparent!important;visibility:hidden;touch-action:none}
.g-ov.show{visibility:visible}
.g-ov::backdrop{display:none;background:transparent!important}
.g-bd{position:absolute;inset:0;background:transparent!important;opacity:0;pointer-events:none;display:none!important}
.g-sheet{position:absolute;display:flex;flex-direction:column;left:8px;right:8px;bottom:8px;margin:0 auto;max-width:520px;max-height:80vh;max-height:80dvh;color:var(--fg);touch-action:pan-y;pointer-events:none;border-radius:var(--R);overflow:hidden;background:transparent;box-shadow:none;transform-origin:50% 100%;will-change:transform;-webkit-backface-visibility:hidden;backface-visibility:hidden;transform:translateZ(0)}
.g-ov.xp .g-sheet{height:54%;max-height:none}
.g-mv{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;border-radius:var(--R);overflow:hidden;pointer-events:auto;will-change:transform;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.g-ov.xp:not(.full) .g-sheet{touch-action:none}
.g-ov.xp:not(.full) .g-scroll{overflow-y:hidden}
.g-rimb{position:absolute;left:0;right:0;bottom:0;height:64px;border-radius:0 0 var(--R) var(--R);pointer-events:none;box-shadow:inset 0 -1px 0 rgba(255,255,255,.1)}
.g-fill,.g-rim,.g-glass{position:absolute;inset:0;border-radius:inherit;pointer-events:none}
.g-fill{background:var(--sheet);opacity:0;will-change:opacity}
.g-glass{background:linear-gradient(165deg,rgba(40,42,56,.42) 0%,rgba(26,28,38,.54) 100%);-webkit-backdrop-filter:blur(12px) saturate(1.9) brightness(1.06);backdrop-filter:blur(12px) saturate(1.9) brightness(1.06);opacity:1}
.g-glass::before,.g-glass::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none}
.g-glass::before{box-shadow:inset 0 0 0 1px rgba(255,255,255,.04),inset 1px 2px 4px -2px rgba(255,255,255,.14),inset -1px -2px 5px -3px rgba(255,255,255,.07)}
.g-glass::after{background:radial-gradient(120% 40% at 18% 0%,rgba(255,255,255,.06),rgba(255,255,255,0) 62%)}
.g-rim{z-index:4;padding:1px;background:linear-gradient(155deg,rgba(255,255,255,.14) 0%,rgba(255,255,255,.03) 28%,rgba(255,255,255,.015) 60%,rgba(255,255,255,.08) 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;will-change:opacity}
.g-scroll{position:relative;flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:44px 16px calc(16px + env(safe-area-inset-bottom,0px));will-change:opacity}
*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}
input[type=text],textarea{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default!important}
.g-close,.g-add,.g-chip button,.g-tab,.g-cp,.g-act,.g-bulk-btn{display:var(--ctl);align-items:center;justify-content:var(--ctr)}
.g-close,.g-chip button,.g-cp,.g-bulk-btn.sec,.g-act{background:var(--w12)}
.g-add,.g-bulk-btn,.g-cp.ok,.g-act.ok,.g-act.pri{background:var(--ac);color:var(--ink)}
.g-bulk-btn.sec{color:var(--fg)}
.g-add:active,.g-cp:active,.g-bulk-btn:active,.g-act:active{transform:scale(.94)}
.g-add,.g-cp,.g-bulk-btn,.g-act{transition:transform .18s var(--ez),background var(--t2)}
.g-card{background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.045));border-radius:16px;overflow:hidden;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),inset 0 0 0 1px rgba(255,255,255,.04)}
.g-close{box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 0 0 1px rgba(255,255,255,.04)}
.g-set + .g-set,.g-info + .g-info{border-top:1px solid var(--w06)}
.g-sub,.g-set small,.g-hint,.g-empty{color:var(--t45)}
.g-grab{position:absolute;top:0;left:0;right:0;z-index:2;height:34px;margin:0;display:flex;justify-content:center;align-items:flex-start;padding-top:12px;touch-action:none;cursor:grab;background:transparent;-webkit-transform:translate3d(0,0,0);transform:translate3d(0,0,0)}
.g-grab i{display:block;width:36px;height:4px;border-radius:2px;background:var(--grab)}
.g-close{position:absolute;top:12px;right:14px;z-index:3;width:30px;height:30px;color:var(--cl);transition:background var(--t2),transform var(--t2) ease}
.g-close:active{transform:scale(.88) rotate(90deg)}
.g-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:4px 0 14px}
.g-title{font-size:20px;font-weight:700;white-space:nowrap}
.g-sub{font-size:13px;margin-top:2px}
.g-od{display:inline-block;width:.34em;height:.34em;margin:0 .08em 0 .06em;vertical-align:.1em;background:var(--ne);box-shadow:0 0 6px 1px rgba(var(--nr),.85)}
.g-state{flex:none;display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;white-space:nowrap;background:var(--stbg);color:var(--ne);transition:background .35s ease,color .35s ease}
.g-state i{display:block;width:6px;height:6px;background:currentColor}
.g-state.off{background:var(--w08);color:var(--t55)}
.g-set{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;font-size:15px}
.g-set small{display:block;font-size:12px;margin-top:2px;transition:color .25s}
.g-rg{--v:1;--n:1;flex:none;position:relative;display:flex;align-items:center;justify-content:space-between;width:98px;height:44px;margin:-10px -8px -10px auto;padding:0 10px;touch-action:none;cursor:pointer}
.g-rg u{position:relative;flex:1;margin:0 2px;height:4px;border-radius:2px;background:rgba(199,199,203,.3)}
.g-rg u::before{content:"";position:absolute;left:0;top:0;height:4px;width:calc(var(--v)*100%/7);border-radius:2px;background:var(--ne)}
.g-rg b{position:absolute;left:calc(12px + (100% - 24px)*var(--n)/7);bottom:calc(50% + 5px);width:30px;margin-left:-15px;text-align:center;font-size:10px;font-weight:600;line-height:1;color:var(--ne);opacity:0;transition:opacity .25s .5s}
.g-rg.on b{opacity:1;transition:none}
.g-rg span{position:absolute;inset:0;overflow:hidden}
.g-rg input{-webkit-appearance:auto;appearance:auto;position:absolute;left:0;top:0;width:100%;height:100%;margin:0;padding:0;opacity:0;direction:ltr;touch-action:none;cursor:pointer}
.g-tut{width:100%;text-align:left;color:var(--fg);transition:background var(--t2)}
.g-tut:active{background:var(--w06)}
.g-tut svg{color:var(--t42)}
.g-sw{position:relative;flex:none;height:24px;width:46px;font-family:var(--ff);-webkit-font-smoothing:antialiased;font-synthesis:none}
.g-sw input{display:block;-webkit-appearance:none;appearance:none;position:absolute;top:0;left:0;width:100%;height:24px;border:0;padding:0;margin:0;cursor:pointer;background:none;-webkit-tap-highlight-color:transparent;z-index:1}
.g-sw .on,.g-sw .off{position:absolute;top:0;right:12px;display:block;font-size:12.8px;font-weight:500;line-height:24px;width:100%;text-align:right;color:var(--ne);transform-origin:right 12px;-webkit-user-select:none;user-select:none;transition:transform var(--t3) ease,opacity var(--t3) ease;pointer-events:none;will-change:transform,opacity}
.g-sw .on{transform:translate3d(0,12px,0) scale(.8);opacity:0}
.g-sw .off{transform:translate3d(0,0,0) scale(1);opacity:1}
.g-sw span{position:absolute;top:6.5px;right:0;width:4px;height:4px;background:var(--gy2);box-shadow:0 7px 0 var(--gy2);pointer-events:none}
.g-sw span:after{top:0;left:0;width:100%;height:100%;background:var(--ne);transform:translate3d(0,0,0);transition:transform var(--t2) ease;will-change:transform}
.g-sw input:checked ~ .on{transform:translate3d(0,0,0) scale(1);opacity:1}
.g-sw input:checked ~ span:after{transform:translate3d(0,7px,0)}
.g-sw input:checked ~ .off{transform:translate3d(0,-12px,0) scale(.8);opacity:0}
.g-sw.h{width:40px}
.g-sw.h .on,.g-sw.h .off{right:17px;font-size:11px}
.g-sw.h span{top:10px;right:0;box-shadow:-7px 0 0 var(--gy2)}
.g-sw.h span:after{transform:translate3d(-7px,0,0)}
.g-sw.h input:checked ~ span:after{transform:translate3d(0,0,0)}
.g-ld{flex:none;position:relative;width:46px;height:24px;display:flex;align-items:center;justify-content:flex-end}
.g-ld::before{inset:-10px -4px}
.g-ld i{display:block;width:6px;height:6px;margin-right:-1px;background:var(--gy2);transition:background .25s,transform .15s}
.g-ld.has i{background:var(--ne)}
.g-ld:active i{transform:scale(1.6)}
.g-bar{display:flex;gap:8px;align-items:center;margin:12px 0 8px}
.g-tabs{display:flex;flex:1;min-width:0;gap:2px;padding:2px;border-radius:var(--r);background:var(--tabbg)}
.g-tab{flex:1;min-width:0;padding:7px 4px;border-radius:8px;font-size:13px;font-weight:500;white-space:nowrap;color:var(--t55);transition:background var(--t2),color var(--t2),box-shadow var(--t2)}
.g-tab.act{background:var(--tabact);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.25)}
.g-lb{position:relative;display:inline-block}
.g-tab.has .g-lb::after{top:-3px;right:-7px;width:5px;height:5px;background:var(--ne);box-shadow:var(--glow)}
.g-scope{flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 10px;border-radius:var(--r);background:var(--w08);font-size:13px;font-weight:600;color:var(--fg);transition:transform .15s,background var(--t2)}
.g-scope:active{transform:scale(.95)}
.g-scope #g-sc-t{max-width:104px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.g-scope b{padding:1px 6px;border-radius:8px;font-size:11px;font-weight:600;background:var(--ac);color:var(--ink)}
.g-scope svg{color:var(--t55)}
.g-hint,.g-warn{margin:8px 2px 0;font-size:12px;font-style:italic}
.g-warn{color:#d99a0b;display:none}
.g-row{display:flex;gap:8px;align-items:center}
input[type=text],textarea{flex:1;min-width:0;width:100%;padding:0 12px;border-radius:var(--r);color:var(--fg);border:1px solid transparent;background:var(--w08);font:inherit;font-size:16px;outline:none;-webkit-appearance:none;appearance:none;transition:border-color var(--t2)}
input[type=text]{height:36px}
textarea{display:block;height:auto;min-height:48px;padding:8px 12px;resize:none;line-height:1.35}
input[type=text]::placeholder,textarea::placeholder{color:var(--ph);font-size:12.5px}
input[type=text]:focus,textarea:focus{border-color:var(--fc)}
.g-add{flex:none;width:36px;height:36px;border-radius:var(--r)}
.g-cols{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;align-items:start}
.g-bulk{padding:8px;border-radius:14px;min-width:0;min-height:0;display:flex;flex-direction:column;aspect-ratio:1/1;overflow:hidden;background:linear-gradient(180deg,var(--w08) 0%,var(--w06) 100%);border:1px solid var(--w06)}
.g-bulk-h{flex:none;display:flex;align-items:center;gap:5px;margin-bottom:6px;font-size:11.5px;font-weight:600;white-space:nowrap}
.g-bulk-h svg{color:var(--ac);width:12px;height:12px}
.g-bulk-h span{overflow:hidden;text-overflow:ellipsis}
.g-ta{position:relative;flex:1 1 0;min-height:0;overflow:hidden;border-radius:9px;background:var(--w08)}
.g-ta textarea{position:absolute;top:0;left:0;width:133.34%;height:133.34%;min-height:0;padding:7px 9px;font-size:16px;line-height:1.3;border:0;border-radius:0;background:transparent;transform:scale(.75);transform-origin:0 0}
.g-ta textarea::placeholder{font-size:14px}
.g-ta textarea:focus{box-shadow:inset 0 0 0 1.5px var(--fc)}
.g-bulk-b{flex:none;display:flex;flex-direction:column;align-items:stretch;gap:3px;margin-top:6px}
.g-bulk-btn{flex:none;gap:4px;width:100%;height:28px;padding:0 6px;border-radius:9px;font-size:11.5px;font-weight:600;white-space:nowrap}
.g-bulk-btn svg{width:12px;height:12px}
.g-io-o{flex:none;display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:6px;font-size:11px;color:var(--t55)}
.g-io-o > span{line-height:1.2}
.g-io-r{flex:none;display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:6px}
.g-io-r .g-bulk-btn{height:26px;padding:0 3px;font-size:11px}
.g-io-r .g-bulk-btn svg{display:none}
.g-msg{flex:none;min-width:0;text-align:center;font-size:10.5px;color:var(--t55)}
.g-msg:empty{display:none}
.g-msg.ok{color:var(--ne)}
.g-msg.err{color:var(--bad)}
#g-io-msg{margin-top:3px}
@media (max-width:340px){.g-cols{grid-template-columns:1fr}}
.g-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.g-chip{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:4px 4px 4px 10px;border-radius:999px;background:var(--w08);font-size:13px;word-break:break-all;animation:gdarIn .25s ease}
.g-chip button{flex:none;width:18px;height:18px;color:var(--cl);transition:background var(--t2)}
.g-chip button:active{background:var(--w12)}
.g-empty{width:100%;padding:8px 0 2px;text-align:center;font-size:13px;opacity:.8}
@keyframes gdarIn{from{opacity:0;transform:scale(.85)}
to{opacity:1;transform:scale(1)}}
.g-info{display:flex;align-items:flex-start;gap:10px;padding:10px 14px}
.g-info > div{flex:1;min-width:0}
.g-info small{display:block;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--t42);margin-bottom:2px}
.g-info code{display:block;font:500 13px/1.4 var(--ff);color:var(--fg);word-break:break-all}
.g-cp{flex:none;gap:5px;padding:6px 10px;border-radius:var(--r);font-size:13px;font-weight:600}
.g-acts{display:flex;gap:8px;margin-top:12px}
.g-acts + .g-acts{margin-top:8px}
.g-act{flex:1;min-width:0;gap:7px;padding:11px 8px;border-radius:12px;font-size:14px;font-weight:600}
#g-blk span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.g-rcol{flex:none;display:flex;flex-direction:column;align-items:stretch;gap:6px}
.g-qc{background:var(--ac);color:var(--ink);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.g-chip{animation-duration:.01s!important}}
    </style>

    <div class="g-ov xp" id="g-ov1" popover="manual">
        <i class="g-bd"></i>
        <div class="g-sheet"><div class="g-mv">
            <i class="g-glass"></i><i class="g-fill"></i><i class="g-rim"></i>
            <div class="g-scroll">
            <div class="g-grab" id="g-grab1"><i></i></div>
            <button class="g-close" id="g-close" aria-label="Đóng">${ic('x', 14)}</button>
            <div class="g-head">
                <div>
                    <div class="g-title" aria-label="Dot Ads">D<span class="g-od" aria-hidden="true"></span>t Ads</div>
                    <div class="g-sub" id="g-tag">Chặn quảng cáo với một chạm</div>
                </div>
                <div class="g-state" id="g-state"><i></i><span id="g-state-t"></span></div>
            </div>

            <div class="g-card">
                ${ROWS_A.map(rowHtml).join('')}
                <div class="g-set"><div>Ghi nhớ<small id="g-learn-s"></small></div><button class="g-ld" id="g-learn-clr" aria-label="Xoá các mục đã nhớ"><i></i></button></div>
                <div class="g-set"><div>${ROW_PICK[2]}<small id="g-pick-s"></small></div><div class="g-rg" id="g-rg" role="slider" aria-label="Thời gian giữ" aria-valuemin="0" aria-valuemax="3.5"><u></u><b></b><span><input type="checkbox" switch tabindex="-1" aria-hidden="true"></span></div>${SW('g-pick')}</div>
                ${rowHtml(ROW_RND)}
                <button class="g-set g-tut" id="g-tut"><div>Hướng dẫn<small>Xem lại phần giới thiệu</small></div>${ic('chev', 16)}</button>
            </div>

            <div class="g-bar">
                <div class="g-tabs" id="g-kind">
                    <button class="g-tab act" data-tab="sel"><span class="g-lb">Phần tử</span></button>
                    <button class="g-tab" data-tab="txt"><span class="g-lb">Từ khoá</span></button>
                    <button class="g-tab" data-tab="lnk"><span class="g-lb">Liên kết</span></button>
                </div>
                <button class="g-scope" id="g-scope"><span id="g-sc-t"></span><b id="g-sc-n">0</b>${ic('swap', 13)}</button>
            </div>

            <div class="g-row">
                <input type="text" id="g-in" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
                <button class="g-add" id="g-add" aria-label="Thêm">${ic('plus', 18)}</button>
            </div>

            <div class="g-hint" id="g-hint"></div>
            <div class="g-warn" id="g-warn">Không có GM.setValue: luật có thể mất khi xoá dữ liệu Safari</div>
            <div class="g-chips" id="g-list"></div>

            <div class="g-cols">
                <div class="g-bulk">
                    <div class="g-bulk-h">${ic('list', 14)}<span>Thêm hàng loạt</span></div>
                    <div class="g-ta"><textarea id="g-bulk" autocapitalize="off" autocorrect="off" spellcheck="false" rows="4"></textarea></div>
                    <div class="g-bulk-b">
                        <button class="g-bulk-btn" id="g-bulk-go">${ic('plus', 14)}<span>Thêm tất cả</span></button>
                        <div class="g-msg" id="g-msg"></div>
                    </div>
                </div>

                <div class="g-bulk">
                    <div class="g-bulk-h">${ic('copy', 14)}<span>Sao lưu, khôi phục</span></div>
                    <div class="g-ta"><textarea id="g-io" autocapitalize="off" autocorrect="off" spellcheck="false" rows="4" placeholder="Dán JSON để nhập"></textarea></div>
                    <label class="g-io-o"><span>Ghi đè</span>${SW('g-replace', true)}</label>
                    <div class="g-io-r">
                        <button class="g-bulk-btn sec" id="g-exp">${ic('copy', 14)}<span>Xuất</span></button>
                        <button class="g-bulk-btn" id="g-expf"><span>Lưu tệp</span></button>
                        <button class="g-bulk-btn sec" id="g-imp"><span>Nhập</span></button>
                        <button class="g-bulk-btn" id="g-impf"><span>Chọn tệp</span></button>
                        <input type="file" id="g-file" accept=".json,.txt,application/json,text/plain" style="display:none">
                    </div>
                    <div class="g-msg" id="g-io-msg"></div>
                </div>
            </div>
            </div></div><i class="g-rimb"></i>
        </div>
    </div>

    <div class="g-ov" id="g-ov2" popover="manual">
        <i class="g-bd"></i>
        <div class="g-sheet"><div class="g-mv">
            <i class="g-glass"></i><i class="g-fill"></i><i class="g-rim"></i>
            <div class="g-scroll">
            <div class="g-grab" id="g-grab2"><i></i></div>
            <button class="g-close" id="g-close2" aria-label="Đóng">${ic('x', 14)}</button>
            <div class="g-head"><div><div class="g-title">Phần tử</div><div class="g-sub" id="g-sub2"></div></div></div>
            <div class="g-card" id="g-info"></div>
            <div class="g-acts">
                <button class="g-act" id="g-up">${ic('up', 15)}<span>Phần tử cha</span></button>
                <button class="g-act" id="g-under">${ic('layers', 15)}<span>Lớp bên dưới</span></button>
            </div>
            <div class="g-acts">
                <button class="g-act" id="g-copyall">${ic('copy', 15)}<span>Sao chép tất cả</span></button>
                <button class="g-act pri" id="g-hideit">${ic('eyeoff', 15)}<span>Ẩn phần tử này</span></button>
            </div>
            <div class="g-acts">
                <button class="g-act pri" id="g-blk" style="display:none">${ic('shield', 15)}<span></span></button>
            </div>
            </div></div>
        </div>
    </div>`);
      root.appendChild(tpl.content);
      adoptBlocked(root);
      root.querySelectorAll('.g-swh').forEach(h => h.replaceWith(
        mkSwitch(h.dataset.id, h.dataset.h === '1', h.dataset.on, h.dataset.off)));
      ov = $('g-ov1');
      ov2 = $('g-ov2');
      kindBtns = root.querySelectorAll('[data-tab]');
      if (!GMOK) $('g-warn').style.display = 'block';
      ctl1 = mkSheet(ov, { xp: true, dot: true, bd0: 0, before: () => { $('g-in').blur(); $('g-bulk').blur(); } });
      ctl2 = mkSheet(ov2, { bd0: 0, before: () => { hl.style.display = 'none'; } });
      const setMsg = (id, text, cls) => { const m = $(id); m.textContent = text || ''; m.className = 'g-msg' + (cls ? ' ' + cls : ''); };
      const msg = (t, c) => setMsg('g-msg', t, c);
      const ioMsg = (t, c) => setMsg('g-io-msg', t, c);
      const rg = $('g-rg');
      let rgV = -1;
      const sec = v => String(v).replace('.', ',') + 's';
      const showHold = v => {
        rg.style.setProperty('--v', v * 2);
        rg.setAttribute('aria-valuenow', v);
        rg.style.setProperty('--n', v * 2);
        rg.querySelector('b').textContent = sec(v);
        $('g-pick-s').textContent = v ? `Giữ ${sec(v)} vào thứ muốn ẩn` : 'Thả tay, rồi chạm để chọn';
      };
      renderSheet = function () {
        SW_KEYS.forEach(([id, k]) => { $(id).checked = !!set[k]; });
        showHold(set.hold);
        $('g-lnk-s').textContent = lnkBlocked ? `Đã chặn ${lnkBlocked} lần trên trang này` : 'Trang lạ, cá cược, tự mở ứng dụng';
        const nLearn = learnActive();
        $('g-learn-s').textContent = nLearn ? `Đã nhớ ${nLearn} vị trí, ẩn ngay khi tải` : 'Ẩn sẵn quảng cáo cho lần ghé sau';
        $('g-learn-s').classList.toggle('on', nLearn > 0);
        $('g-learn-clr').classList.toggle('has', nLearn > 0);
        $('g-state').classList.toggle('off', !set.on);
        $('g-state-t').textContent = set.on ? 'Đang bật' : 'Đang tắt';
        if (scope.startsWith('f:') && !frameRules[scope.slice(2)]) scope = 'site';
        $('g-sc-t').textContent = scope === 'all' ? 'Mọi trang' : scope === 'site' ? 'Trang này' : 'Khung ' + scope.slice(2);
        $('g-sc-n').textContent = count(cur());
        const siteLabel = BASE.indexOf('.') < 0 ? BASE + '.*' : BASE;
        $('g-hint').textContent = scope === 'all' ? 'Áp dụng cho mọi trang'
          : scope === 'site' ? 'Áp dụng cho ' + siteLabel
          : 'Khung nhúng ' + scope.slice(2) + ' · tải lại để áp dụng';
        $('g-in').placeholder = PH[tab];
        $('g-bulk').placeholder = PH_BULK[tab];
        kindBtns.forEach(b => {
          b.classList.toggle('act', b.dataset.tab === tab);
          b.classList.toggle('has', cur()[b.dataset.tab].length > 0);
        });
        const list = $('g-list'), arr = cur()[tab];
        list.replaceChildren();
        if (!arr.length) { putHTML(list, '<div class="g-empty">Chưa có mục nào</div>'); return; }
        arr.forEach((v, i) => {
          const chip = document.createElement('span');
          chip.className = 'g-chip';
          const s = document.createElement('span');
          s.textContent = v;
          const b = document.createElement('button');
          b.setAttribute('aria-label', 'Xoá');
          putHTML(b, ic('x', 10));
          bind(b, 'click', () => { arr.splice(i, 1); saveCur(); render(); applyRules(); });
          chip.append(s, b);
          list.appendChild(chip);
        });
      };
      function addMany(raw) {
        const items = parseMulti(raw, tab === 'lnk'), arr = cur()[tab];
        let added = 0, dup = 0, bad = 0;
        items.forEach(v => {
          if (tab === 'sel' && !NAME_RE.test(v) && !validSel(v)) { bad++; return; }
          const ix = arr.indexOf(v);
          if (ix >= 0) { arr.splice(ix, 1); arr.push(v); dup++; return; }
          arr.push(v);
          added++;
        });
        if (added || dup) { saveCur(); render(); applyRules(); }
        return { total: items.length, added, dup, bad };
      }
      const summary = r => [r.added && `Đã thêm ${r.added}`, r.dup && `${r.dup} trùng (đưa xuống cuối)`, r.bad && `${r.bad} không hợp lệ`].filter(Boolean).join(' · ');
      function add() {
        const input = $('g-in');
        if (!input.value.trim()) return;
        const r = addMany(input.value);
        if (r.added || r.dup) { input.value = ''; input.style.borderColor = ''; }
        else if (r.bad) input.style.borderColor = '#f87171';
      }
      function addBulk() {
        const ta = $('g-bulk'), r = addMany(ta.value);
        if (!r.total) { msg('Chưa nhập gì', 'err'); return; }
        if (r.added || r.dup) ta.value = '';
        msg(summary(r), (r.added || r.dup) ? 'ok' : 'err');
      }
      const listSites = async () => {
        const all = await storedSites(), out = {};
        if (count(site)) out[BASE] = site;
        Object.keys(all).forEach(h => { if (count(all[h])) out[h] = all[h]; });
        return out;
      };
      const buildExport = async () => JSON.stringify({
        app: 'dot-ads', version: 2, exported: new Date().toISOString(),
        settings: set, global: glb, sites: await listSites()
      }, null, 2);
      async function importData(text) {
        let d;
        let raw = String(text || '').replace(/^\uFEFF/, '').trim();
        const i0 = raw.indexOf('{'), i1 = raw.lastIndexOf('}');
        if (i0 > 0 && i1 > i0) raw = raw.slice(i0, i1 + 1);
        try { d = JSON.parse(raw); } catch (e) { ioMsg('JSON không hợp lệ', 'err'); return; }
        if (!d || typeof d !== 'object' || (d.app !== 'dot-ads' && !d.global && !d.sites && !d.settings)) {
          ioMsg('Không phải tệp sao lưu Dot Ads', 'err'); return;
        }
        const replace = $('g-replace').checked;
        let nSites = 0;
        const jobs = [];
        ioMsg('Đang lưu…');
        if (d.settings && typeof d.settings === 'object') { set = normSet(d.settings); jobs.push(gWrite('settings', set)); }
        if (d.global) { mergeRules(glb, d.global, replace); jobs.push(gWrite('global', glb)); }
        if (d.sites && typeof d.sites === 'object') {
          const grouped = {};
          Object.keys(d.sites).forEach(h => {
            const b = siteBase(h);
            if (!b) return;
            if (!grouped[b]) grouped[b] = DEF_RULES();
            mergeRules(grouped[b], d.sites[h]);
          });
          for (const b of Object.keys(grouped)) {
            nSites++;
            if (b === BASE) { mergeRules(site, grouped[b], replace); jobs.push(siteWrite()); }
            else {
              const c2 = replace ? DEF_RULES() : normRules(await gRead(SITE_PREFIX + b, DEF_RULES()));
              mergeRules(c2, grouped[b], replace);
              jobs.push(gWrite(SITE_PREFIX + b, c2));
            }
          }
        }
        applyRules();
        render();
        await Promise.all(jobs);
        ioMsg(`Đã nhập & lưu (${replace ? 'ghi đè' : 'gộp'}) · ${nSites} trang`, 'ok');
      }
      bind($('g-exp'), 'click', async () => {
        const text = await buildExport();
        $('g-io').value = text;
        const ok = await copyText(text);
        ioMsg(ok ? 'Đã sao chép JSON sao lưu' : 'Không chép được, hãy chép thủ công từ ô trên', ok ? 'ok' : 'err');
      });
      bind($('g-expf'), 'click', async () => {
        const text = await buildExport();
        $('g-io').value = text;
        try {
          const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = 'dot-ads-backup.json';
          document.documentElement.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 10000);
          ioMsg('Đã tạo tệp dot-ads-backup.json', 'ok');
        } catch (e) { ioMsg('Không lưu được tệp, hãy chép từ ô trên', 'err'); }
      });
      bind($('g-imp'), 'click', () => {
        const t = $('g-io').value;
        if (!t.trim()) { ioMsg('Chưa dán JSON', 'err'); return; }
        importData(t);
      });
      bind($('g-impf'), 'click', () => {
        const fi = $('g-file');
        fi.removeAttribute('capture');
        fi.multiple = false;
        fi.accept = '.json,.txt,application/json,text/plain';
        fi.click();
      });
      $('g-file').onchange = async e => {
        if (!e.isTrusted) return;
        const f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (!f) return;
        try {
          const t = f.text ? await f.text() : await new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(String(fr.result));
            fr.onerror = () => rej(fr.error);
            fr.readAsText(f);
          });
          $('g-io').value = t;
          await importData(t);
        }
        catch (err) { ioMsg('Không đọc được tệp', 'err'); }
      };
      bind($('g-io'), 'input', () => ioMsg(''));
      bind($('g-add'), 'click', add);
      bind($('g-in'), 'keydown', e => { if (e.key === 'Enter') add(); });
      bind($('g-in'), 'input', (e, tg) => { tg.style.borderColor = ''; });
      bind($('g-bulk-go'), 'click', addBulk);
      bind($('g-bulk'), 'input', () => msg(''));
      const AFTER = {
        on: () => { render(); applyRules(); },
        auto: applyRules,
        pop: () => { learn.l = []; learnWrite(); applyRules(); render(); },
        links: () => { applyRules(); render(); },
        pick: applyPick,
        rnd: applyColor
      };
      SW_KEYS.forEach(([id, k]) => {
        $(id).onchange = e => { if (!byUser(e)) { render(); return; } set[k] = e.target.checked; gWrite('settings', set); AFTER[k](); };
      });
      bind($('g-learn-clr'), 'click', () => { learn.l = []; learn.p = []; learnWrite(); applyRules(); render(); });
      bind($('g-scope'), 'click', () => {
        const names = ['all', 'site', ...Object.keys(frameRules).map(h => 'f:' + h)];
        const i = names.indexOf(scope);
        scope = names[(i + 1) % names.length];
        $('g-in').value = ''; msg(''); render();
      });
      kindBtns.forEach(b => bind(b, 'click', () => { tab = b.dataset.tab; $('g-in').value = ''; msg(''); render(); }));
      bind($('g-close'), 'click', () => close());
      const rgB = rg.querySelector('b'), rgS = rg.querySelector('input');
      let rgT = 0, rgSide = false;
      const rgMove = e => {
        const q = rg.getBoundingClientRect(), t = clamp((e.clientX - q.left - 12) / (q.width - 24) * 7, 0, 7), n = Math.round(t), d = 2 * (t - n);
        if (n !== rgV) {
          if (rgV >= 0) {
            rgSide = !rgSide;
            tryQ(() => navigator.vibrate && navigator.vibrate(8));
            tryQ(() => rgB.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }));
          }
          rgV = n;
          showHold(n / 2);
        }
        // dính vào điểm, gần tới giữa hai điểm mới bật sang điểm kế
        rg.style.setProperty('--v', (n + Math.sign(d) * d ** 4 / 2).toFixed(3));
      };
      // iPhone không có lệnh rung, chỉ rung khi ngón tay kéo qua giữa công tắc gốc của hệ thống.
      // Công tắc trong suốt nằm dưới ngón tay, qua mỗi điểm thì dời sang bên kia ngón tay để rung một nhịp.
      const rgPut = (x, right) => {
        const q = rg.getBoundingClientRect();
        rgS.style.left = x - q.left - q.width * (right ? .9 : .1) + 'px';
        rgS.getBoundingClientRect();
      };
      bind(rg, 'touchstart', e => { rgT = Date.now(); rgSide = false; rgS.checked = false; rgPut(e.touches[0].clientX, false); });
      // Safari đợi 200ms mới bắt đầu theo dõi ngón tay
      bind(rg, 'touchmove', e => { if (Date.now() - rgT > 240) rgPut(e.touches[0].clientX, rgSide); });
      bind(rg, 'touchend', () => { setTimeout(() => { rgS.style.left = ''; }, 50); });
      bind(rg, 'pointerdown', e => { tryQ(() => rg.setPointerCapture(e.pointerId)); rgV = -1; rg.classList.add('on'); rgMove(e); });
      bind(rg, 'pointermove', e => { if (rgV >= 0) rgMove(e); });
      bind(rg, 'pointercancel', () => { rgV = -1; rg.classList.remove('on'); render(); });
      // 0s: vào chế độ chạm để chọn, xong thì trở lại số giây cũ
      bind(rg, 'pointerup', () => {
        if (rgV < 0) return;
        const v = rgV / 2;
        rgV = -1;
        rg.classList.remove('on');
        if (v) { set.hold = v; set.pick = true; } else set.on = true;
        gWrite('settings', set);
        applyRules();
        render();
        if (!v) { close(); pickMode(true); }
      });
      bind(shd, 'click', (e, tg) => {
        if (tg.closest('button')) pickMode(false);
        else if (!tg.closest('.g-shb')) pickStart(e.clientX, e.clientY, null);
      });
      bind($('g-tut'), 'click', () => {
        close();
        setTimeout(() => startOnboarding(120), 440);
      });
      let pickedInfo = null, pickedRid = '';
      const placeHl = r => {
        hl.style.cssText = `display:block;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      };
      showInfoImpl = function (info, rect, rid) {
        pickedInfo = info;
        pickedRid = rid || '';
        placeHl(rect);
        $('g-sub2').textContent = '<' + info.tag + '>' + (info.note ? ' · ' + info.note : '') + (info.host && info.host !== HOST ? ' · ' + info.host : '');
        const rows = [['ID', info.id], ['Class', info.cls], ['Name', info.name],
          ['Selector', info.sel], ['Href', info.href], ['Src', info.src],
          ['Shadow DOM', info.shadow ? 'Ẩn qua phần tử chủ <' + info.shadow + '>' : ''],
          ['Khung nhúng', info.host && info.host !== HOST ? info.host : ''],
          ['Chặn theo tên miền', info.hideSel]];
        const box = $('g-info');
        box.replaceChildren();
        const idleCp = ic('copy', 14) + '<span>Sao chép</span>';
        rows.forEach(([label, val]) => {
          if (!val) return;
          const row = document.createElement('div');
          row.className = 'g-info';
          const left = document.createElement('div');
          const sm = document.createElement('small');
          sm.textContent = label;
          const code = document.createElement('code');
          code.textContent = val;
          left.append(sm, code);
          const b = document.createElement('button');
          b.className = 'g-cp';
          putHTML(b, idleCp);
          bind(b, 'click', async () => flash(b, await copyText(val), idleCp));
          if (label === 'Src' && info.qcKey) {
            const q = document.createElement('button');
            q.className = 'g-cp g-qc';
            putHTML(q, ic('shield', 14) + '<span>Chặn lớp QC</span>');
            bind(q, 'click', applyCmd('qc'));
            const col = document.createElement('span');
            col.className = 'g-rcol';
            col.append(b, q);
            row.append(left, col);
          } else row.append(left, b);
          box.appendChild(row);
        });
        if (!box.children.length) putHTML(box, '<div class="g-empty" style="padding:14px">Phần tử không có id / class / name</div>');
        const bb = $('g-blk');
        bb.style.display = info.blkHost ? '' : 'none';
        bb.lastElementChild.textContent = 'Chặn ' + info.blkHost;
        if (!ctl2.isOpen()) ctl2.open();
      };
      closeInfo = () => ctl2.close();
      bind($('g-close2'), 'click', () => closeInfo());
      const navCmd = c => () => {
        if (!pickedInfo) return;
        if (pickedRid) sendCmd(pickedRid, c); else handlePickCmd(c);
      };
      bind($('g-up'), 'click', navCmd('up'));
      bind($('g-under'), 'click', navCmd('under'));
      const idleAll = ic('copy', 15) + '<span>Sao chép tất cả</span>';
      bind($('g-copyall'), 'click', async (e, tg) => {
        if (!pickedInfo) return;
        const p = pickedInfo;
        const txt = [`tag: ${p.tag}`, p.id && `id: ${p.id}`, p.cls && `class: ${p.cls}`, p.name && `name: ${p.name}`,
          `selector: ${p.sel}`, p.href && `href: ${p.href}`, p.src && `src: ${p.src}`,
          p.host !== HOST && `frame: ${p.host}`].filter(Boolean).join('\n');
        flash(tg.closest('button') || $('g-copyall'), await copyText(txt), idleAll);
      });
      const applyCmd = c => () => {
        if (!pickedInfo) return;
        if (pickedRid) {
          sendCmd(pickedRid, c);
          if (c === 'qc' && pickedInfo.qcKey) qcSave(pickedInfo.qcKey);
          const h = pickedInfo.host;
          setTimeout(() => loadFrameHost(h), 800);
        } else handlePickCmd(c);
        render();
        closeInfo();
      };
      bind($('g-hideit'), 'click', applyCmd('hide'));
      bind($('g-blk'), 'click', applyCmd('blk'));
    }
    render = function () {
      dot.classList.toggle('off', !set.on);
      applyColor();
      applyPick();
      if (!set.on) {
        stopPress();
        pickMode(false);
        if (built && ctl2.isOpen()) closeInfo();
      }
      if (built) renderSheet();
    };
    showPick = (info, rect, rid) => { build(); showInfoImpl(info, rect, rid); };
    const close = () => { if (ctl1) ctl1.close(); };
    const open = () => {
      build();
      render();
      ctl1.open();
      setTimeout(() => {
        syncFromStore();
        const redraw = () => { if (uiMoving) setTimeout(redraw, 250); else if (built) renderSheet(); };
        scanFrameRules().then(redraw);
      }, 650);
    };
    let hold = null, redT = null, opened = false;
    const cancel = () => {
      clearTimeout(hold); clearTimeout(redT);
      hold = null; redT = null;
      dot.classList.remove('hold');
    };
    bind(dot, 'pointerdown', e => {
      e.preventDefault();
      cancel();
      opened = false;
      redT = setTimeout(() => { redT = null; dot.classList.add('hold'); }, RED_MS);
      hold = setTimeout(() => { opened = true; cancel(); open(); }, HOLD_MS);
    });
    bind(dot, 'pointerup', () => {
      const was = hold !== null;
      cancel();
      if (was && !opened) {
        set.on = !set.on;
        gWrite('settings', set);
        render();
        applyRules();
      }
    });
    bind(dot, 'pointercancel', cancel);
    bind(dot, 'pointerleave', cancel);
    bind(dot, 'contextmenu', e => e.preventDefault());
    // Màn giới thiệu: vòng kính xoắn ôm chấm sáng; lúc đóng, vòng kính co lại rồi bay về đúng chấm thật ở góc màn hình
    const OB_GLSL = `precision highp float;
uniform vec2 r;uniform float t,k,s,a;uniform vec3 c;
mat2 R(float a){float q=sin(a),e=cos(a);return mat2(e,-q,q,e);}
mat2 m1,m2,m3;
float M(vec3 p){
p.yz*=m1;p.xz*=m2;p.xy*=m3;
float a=atan(p.y,p.x),z=1.-k;
vec2 d=R(a*.75+.6)*vec2(length(p.xy)-.65*z,p.z);
vec2 q=abs(d)-.115*z;
return length(max(q,0.))+min(max(q.x,q.y),0.)-.11;
}
vec3 N(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*M(p+e.xyy)+e.yyx*M(p+e.yyx)+e.yxy*M(p+e.yxy)+e.xxx*M(p+e.xxx));}
vec3 tint(vec2 p){
float a=atan(p.y,p.x);
vec4 w=pow(.5+.5*cos(a-vec4(-.05,1.75,3.35,4.75)),vec4(4.));
return (w.x*vec3(1.,.04,.3)+w.y*vec3(.08,.26,1.)+w.z*vec3(.42,.12,1.)+w.w*vec3(1.,.66,.34))/(w.x+w.y+w.z+w.w);
}
float E(vec3 d){
float u=d.x*.66-d.y*.72+d.z*.22;
return .1+1.1*exp(-pow((u-.42)*5.,2.))+.8*exp(-pow((u+.5)*7.,2.))
+.9*pow(.5+.5*sin(u*13.+1.),24.)+.55*pow(.5+.5*sin(u*29.),40.)+.7*smoothstep(.5,1.,d.y);
}
void main(){
m1=R(.42+.1*sin(t*.5));m2=R(-.3+.16*sin(t*.37));m3=R(t*.12);
vec2 u=(gl_FragCoord.xy*2.-r)/r.y;
vec3 o=vec3(0,0,4.2),d=normalize(vec3(u*1.01,-4.2)),col=vec3(0);
float px=2.2/r.y,l=2.9,h=1.,al=0.;bool hit=false;
if(dot(u,u)<1.1)for(int i=0;i<56;i++){h=M(o+d*l);if(h<.0012){hit=true;break;}l+=h*.8;if(l>5.6)break;}
if(hit){
vec3 p=o+d*l,n=N(p);
al=smoothstep(.02,.24,dot(-d,n));
vec3 f=refract(d,n,.7),q=p-n*.02;
float g=0.;
for(int i=0;i<26;i++){float e=-M(q);if(e<.0015&&i>1)break;q+=f*max(e,.012);g+=max(e,.012);}
vec3 n2=-N(q),x=refract(f,n2,1.36);
if(dot(x,x)<.01)x=reflect(f,n2);
vec3 T=tint(p.xy),T2=tint(q.xy+x.xy*.25);
vec3 e=vec3(E(x+n2*.05),E(x),E(x-n2*.05));
float fr=pow(1.-max(dot(-d,n),0.),3.);
vec3 film=.5+.5*cos(6.283*(vec3(0.,.33,.67)+fr*1.6+p.x*.7+p.y*.5));
col=mix(T,T2,.45)*(.46+.8*e)*exp(-g*.28);
col+=pow(e,vec3(2.4))*.28*mix(vec3(1),T,.45);
float rf=E(reflect(d,n));
col+=(.07+.95*fr)*rf*mix(vec3(1.,.93,1.),film,.55)*.95;
col+=smoothstep(.45,.95,fr)*mix(T,vec3(1),.55)*.55;
float b=exp(-pow((p.x*.7-p.y*.7-s)*4.,2.));
col+=b*(.25+.9*e)*mix(T,vec3(1),.6);
col=mix(col,c,smoothstep(.1,.7,k));
}
col*=al;
float A=al*(1.-smoothstep(.55,.85,k));col*=1.-smoothstep(.55,.85,k);
float rr=mix(.2,.5,smoothstep(.0,.8,k)),L=length(u),B=1.-smoothstep(rr-px,rr+px,L);
vec3 sn=vec3(u/rr,sqrt(max(0.,1.-L*L/rr/rr)));
vec3 sc=c*(.8+.42*max(dot(sn,normalize(vec3(-.4,.7,.7))),0.))+vec3(1)*(pow(max(dot(sn,normalize(vec3(-.42,.62,.75))),0.),22.)*.7+pow(sn.z,4.)*.16+pow(1.-sn.z,2.5)*.5);
sc=mix(sc,c,smoothstep(.5,1.,k));
float H=exp(-max(L-rr,0.)*7.)*(1.-B)*(.55+.08*sin(t*1.9))*(1.-k);
col=col*(1.-B)+sc*B+c*H*(1.-.75*A);A=max(A,B)+H*.35*(1.-A);
col=col*(1.+col*.12)/(1.+col*.42)*1.18;
col=mix(vec3(dot(col,vec3(.32,.5,.18)))*.62,col,a);
gl_FragColor=vec4(col,clamp(A,0.,1.));
}`;
    const OB_CSS = `
.ob,.ob *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;box-sizing:border-box}
.ob{--y:37%;--x:50%;--s:min(77vw,43vh,380px);--ft:'Dot Ads Display','Unbounded',var(--ff);
    --rim:conic-gradient(from 0deg,#a9b8ff,#ff9ac0 40deg,#ff3f7c 90deg,#ff8a66 140deg,#ffe0b8 170deg,#ffb27a 200deg,#a05cff 262deg,#6b6bff 305deg,#ffffff 332deg,#a9b8ff);
    position:fixed;inset:0;width:auto;height:auto;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;
    z-index:2147483647;background:transparent;color:#fff;font-family:var(--ff);touch-action:none;overscroll-behavior:none;visibility:hidden;-webkit-font-smoothing:antialiased}
.ob.show{visibility:visible}
.ob.done{pointer-events:none}
.ob::backdrop{display:none}
.ob>*{opacity:0}
.ob-bl{position:absolute;inset:0;-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px)}
.ob-bg{position:absolute;inset:0;overflow:hidden;background:linear-gradient(180deg,#151517 0%,#0f0f11 46%,#050506 78%,#000 100%)}
.ob-bg::before,.ob-hole::before{content:"";position:absolute}
.ob-bg::before{left:var(--x);top:var(--y);width:calc(var(--s)*2.5);height:calc(var(--s)*2.5);margin:calc(var(--s)*-1.25) 0 0 calc(var(--s)*-1.25);
    background:radial-gradient(33% 33% at 37% 39%,rgba(44,52,190,.32),transparent),radial-gradient(33% 33% at 62% 39%,rgba(170,14,120,.29),transparent),
    radial-gradient(31% 31% at 66% 56%,rgba(160,24,34,.24),transparent),radial-gradient(34% 34% at 39% 61%,rgba(84,40,150,.27),transparent),radial-gradient(31% 29% at 59% 66%,rgba(120,74,30,.2),transparent)}
.ob-hole{position:absolute;left:var(--x);top:var(--y);width:0;height:0}
.ob-hole::before{left:-130vmax;top:-130vmax;width:260vmax;height:260vmax;background:radial-gradient(circle,rgba(8,8,11,0) 3%,rgba(8,8,11,.55) 13%,#08080b 24%)}
.ob-veil{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),rgba(var(--nr),.2),rgba(10,11,14,.62) 60%)}
.ob-orb{position:absolute;left:var(--x);top:var(--y);width:var(--s);height:var(--s);margin:calc(var(--s)/-2) 0 0 calc(var(--s)/-2);pointer-events:none;will-change:transform,opacity}
.ob-orb canvas{display:block;width:100%;height:100%}
.ob-orb.fb::before,.ob-orb.fb::after{content:"";position:absolute;border-radius:50%}
.ob-orb.fb::before{inset:4%;background:conic-gradient(from 90deg,#ff2458,#ffb060,#7a2bff,#2a4cff,#ff2458);-webkit-mask:radial-gradient(circle,transparent 42%,#000 43%);mask:radial-gradient(circle,transparent 42%,#000 43%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
.ob-orb.fb::after{inset:40%;background:var(--ne);box-shadow:0 0 32px rgba(var(--nr),.7)}
.ob-orb.fb canvas{display:none}
.ob-tx{position:absolute;left:0;right:0;bottom:0;max-width:440px;margin:0 auto;padding:0 24px calc(env(safe-area-inset-bottom,0px) + 16px)}
.ob-lg{position:absolute;left:var(--x);top:calc(var(--y) + var(--s)*.455);width:160px;margin-left:-80px;text-align:center;font:italic 500 13px/18px var(--ff);color:rgba(255,255,255,.62);pointer-events:none}
.ob-t{padding:0 4px;font:700 clamp(24px,7.3vw,32px)/1.28 var(--ft);letter-spacing:-.035em}
.ob-t span{display:block}
.ob-s{padding:0 4px;margin-top:12px;font:400 15px/22px var(--ff);color:#a0a0a8}
.ob-b{display:block;width:100%;height:54px;border-radius:27px;background:#fafafa;color:#0b0b0c;font:600 16px/54px var(--ff);transition:background-color .16s ease,transform .24s cubic-bezier(.2,.8,.2,1)}
.ob-tx .ob-b{margin-top:28px}
.ob-b.pr{background:#cfcfd2;transform:scale(.975)}
.ob-k{display:block;width:100%;height:44px;margin-top:4px;color:#a0a0a8;font:500 15px/44px var(--ff);transition:color .16s ease}
.ob-k.pr{color:#fff}
.ob-b:focus-visible,.ob-k:focus-visible,.ob-x:focus-visible{outline:2px solid var(--ne);outline-offset:3px}
.ob-rp{position:absolute;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,transparent 52%,rgba(var(--nr),.55) 66%,transparent 70%)}

.ob-sl{position:absolute;inset:0;max-width:440px;margin:0 auto;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 48px) 24px calc(env(safe-area-inset-bottom,0px) + 12px);visibility:hidden}
.ob-sl.on{visibility:visible}
.ob-x{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);right:8px;padding:6px;font:500 12px/26px var(--ff);visibility:hidden}
.ob-x.on{visibility:visible}
.ob-x span{display:block;height:26px;padding:0 11px;border-radius:13px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);color:rgba(255,255,255,.82);font:500 12px/26px var(--ff);transition:background-color .16s ease}
.ob-x.pr span{background:rgba(255,255,255,.24)}
.ob-st{flex:1 1 0;min-height:0}
.ob-w{flex:none;min-height:186px;padding:0 4px 16px}
.ob-eb{display:flex;align-items:center;gap:8px;font:600 13px/16px var(--ff);color:#b9b9c2}
.ob-eb::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--ne)}
.ob-h{margin-top:10px;font:700 clamp(18px,5.6vw,24px)/1.32 var(--ft);letter-spacing:-.035em;text-wrap:balance}
.ob-h em{font-style:normal;color:#ff8fa6;background:linear-gradient(95deg,#8f9bff,#c98bff 30%,#ff7ab0 68%,#ffb98a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.ob-sl .ob-s{padding:0;margin-top:10px;text-wrap:pretty}
.ob-sg{flex:none;display:flex;justify-content:center;gap:5px;margin-top:14px}
.ob-sg i{display:block;width:5px;height:4px;border-radius:2px;background:rgba(255,255,255,.22);overflow:hidden}
.ob-sg b{display:block;height:100%;background:#fff;transform:scaleX(0);transform-origin:0 50%}

/* Cảnh minh hoạ: mọi thứ xoay quanh khối kính. Gốc toạ độ là tâm khối kính; .sb nằm sau, .sf nằm trước nó */
.sc{position:absolute;width:0;height:0;transform:scale(var(--k,1));pointer-events:none}
.sc *{position:absolute}
.gl{left:var(--x);top:var(--v);width:var(--w);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--w)/-2);border-radius:var(--rd,16px);background:linear-gradient(112deg,rgba(74,72,240,.62),rgba(150,40,190,.55) 48%,rgba(255,60,110,.55));
    box-shadow:0 16px 34px -12px rgba(110,30,210,.75),inset 0 9px 14px -9px rgba(255,255,255,.75),inset 0 -8px 16px -10px rgba(255,170,120,.6);font:700 12px/1.2 var(--ff);color:#fff;text-shadow:0 1px 6px rgba(20,0,40,.55)}
.gl::after{content:"";position:absolute;inset:0;padding:1.4px;border-radius:inherit;background:var(--rim);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.gl canvas{inset:0;width:100%;height:100%;border-radius:inherit;opacity:.92}
.gl .t{inset:0;display:flex;align-items:center;justify-content:center;gap:7px;padding:0 10px;text-align:center;white-space:nowrap}
.gl .t>*{position:static}
.hz{left:-150px;top:-150px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(150,90,255,.34),rgba(255,40,110,.12) 46%,transparent 68%)}
.cp{left:0;top:var(--v,122px);width:max-content;transform:translateX(-50%)}
.cp>span{position:static;display:flex;align-items:center;gap:8px;height:36px;padding:0 15px;border-radius:18px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),inset 0 8px 12px -9px rgba(255,255,255,.6);font:600 13px/36px var(--ff);color:#fff;white-space:nowrap}
.cp svg{position:static}
.fg{width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;background:radial-gradient(circle at 36% 30%,rgba(255,255,255,.62),rgba(255,255,255,.2) 60%);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75),0 8px 18px -6px rgba(0,0,0,.6);opacity:0}
.wv{left:-80px;top:-80px;width:160px;height:160px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(200,170,255,.75),inset 0 0 18px rgba(255,90,170,.4);opacity:0}

/* 1. quảng cáo bị hút vào khối kính */
.q1{animation:q1 6.4s cubic-bezier(.5,0,.3,1) var(--d) infinite backwards}
@keyframes q1{0%{opacity:0;transform:translate(calc(var(--x)*.55),calc(var(--v)*.55)) rotate(var(--r)) scale(.8)}12%{opacity:1;transform:rotate(var(--r))}24%{transform:translateY(-6px) rotate(calc(var(--r)*.7))}36%{opacity:1;transform:rotate(var(--r))}54%{opacity:1;transform:translate(calc(var(--x)*-.62),calc(var(--v)*-.62)) rotate(calc(var(--r)*-3)) scale(.42)}60%,100%{opacity:0;transform:translate(calc(var(--x)*-1),calc(var(--v)*-1)) rotate(calc(var(--r)*-6)) scale(.04)}}
.q1w{animation:qw 6.4s ease-out 3.5s infinite backwards}
@keyframes qw{0%{opacity:0;transform:scale(.9)}4%{opacity:1}22%,100%{opacity:0;transform:scale(1.75)}}
.q1c{animation:qc 6.4s ease-in-out infinite}
@keyframes qc{0%,60%{opacity:0;margin-top:10px}67%,93%{opacity:1;margin-top:0}98%,100%{opacity:0;margin-top:0}}

/* 2. chạm để bật, tắt */
.q2w{animation:q2w 6.4s ease-out infinite}
.q2v{animation:q2w 6.4s ease-out .55s infinite backwards}
@keyframes q2w{0%{opacity:0;transform:scale(.95)}5%{opacity:.9}22%{opacity:0;transform:scale(1.8)}23%,72%{opacity:0;transform:scale(.95)}76%{opacity:.9}96%,100%{opacity:0;transform:scale(1.8)}}
.q2f{left:14px;top:18px;animation:q2f 6.4s ease-in-out infinite}
@keyframes q2f{0%,20%{opacity:0;transform:translate(16px,26px)}27%{opacity:1;transform:none}31%{opacity:1;transform:scale(.8)}35%{opacity:1;transform:none}42%,58%{opacity:0;transform:translate(16px,26px)}65%{opacity:1;transform:none}69%{opacity:1;transform:scale(.8)}73%{opacity:1;transform:none}80%,100%{opacity:0;transform:translate(16px,26px)}}
.tg{left:-39px;top:104px;width:78px;height:38px;border-radius:19px;background:linear-gradient(95deg,#6a5cff,#ff3f86 62%,#ff9a5c);box-shadow:0 12px 26px -8px rgba(255,40,120,.8),inset 0 6px 10px -6px rgba(255,255,255,.7);animation:tg 6.4s ease infinite}
.tg i{left:4px;top:4px;width:38px;height:30px;border-radius:15px;background:linear-gradient(180deg,#fff,#e4dcff);box-shadow:0 4px 10px rgba(0,0,0,.4);transform:translateX(32px);animation:tk 6.4s cubic-bezier(.5,0,.2,1) infinite}
@keyframes tg{0%,32%{filter:none}38%,68%{filter:grayscale(1) brightness(.5)}74%,100%{filter:none}}
@keyframes tk{0%,32%{transform:translateX(32px)}38%,68%{transform:none}74%,100%{transform:translateX(32px)}}
.lb{top:115px;width:90px;font:600 13px/16px var(--ff);color:#fff}
.lb.l{left:-142px;text-align:right;opacity:.35;animation:lo 6.4s ease infinite}
.lb.r{left:52px;animation:ln 6.4s ease infinite}
@keyframes ln{0%,32%{opacity:1}38%,68%{opacity:.3}74%,100%{opacity:1}}
@keyframes lo{0%,32%{opacity:.3}38%,68%{opacity:1}74%,100%{opacity:.3}}

/* 3. giữ để mở bảng */
.rg{left:-100px;top:-100px;width:200px;height:200px;overflow:visible;transform:rotate(-90deg);animation:rgo 7s ease infinite}
.rg circle{fill:none;stroke-width:3.5;stroke:rgba(255,255,255,.1)}
.rg .p{stroke:url(#obg);stroke-linecap:round;stroke-dasharray:578;stroke-dashoffset:578;animation:rgp 7s cubic-bezier(.4,0,.6,1) infinite}
@keyframes rgp{0%,10%{stroke-dashoffset:578}34%,100%{stroke-dashoffset:0}}
@keyframes rgo{0%,6%{opacity:0}11%,36%{opacity:1}44%,100%{opacity:0}}
.q3f{left:14px;top:18px;animation:q3f 7s ease-in-out infinite}
@keyframes q3f{0%,3%{opacity:0;transform:translate(16px,26px)}8%{opacity:1;transform:none}11%,34%{opacity:1;transform:scale(.8)}42%,100%{opacity:0;transform:translate(16px,26px)}}
.q3{animation:q3 7s cubic-bezier(.2,.9,.25,1) var(--d) infinite backwards}
@keyframes q3{0%,35%{opacity:0;transform:translate(calc(var(--x)*-.8),calc(var(--v)*-.8)) scale(.2)}46%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:translate(calc(var(--x)*-.8),calc(var(--v)*-.8)) scale(.2)}}
.gl u{position:static;flex:none;width:26px;height:15px;border-radius:8px;background:linear-gradient(95deg,#7d6bff,#ff4a8d);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.gl u::after{content:"";display:block;width:11px;height:11px;margin:2px 0 0 13px;border-radius:50%;background:#fff}
.gl u.o{background:rgba(10,4,24,.5)}.gl u.o::after{margin-left:2px;animation:q3k 7s ease infinite}
@keyframes q3k{0%,64%{transform:none}69%,100%{transform:translateX(11px)}}

/* 4. chấm lướt tới là khung biến mất */
.q4{animation:q4 6.4s linear infinite}
@keyframes q4{0%{opacity:0;transform:none}8%,45%{opacity:1;transform:none}52%{opacity:0;transform:scale(.94)}53%,100%{opacity:0;transform:none}}
.q4 .t{font:700 17px/1.25 var(--ft);letter-spacing:-.03em}
.q4t{left:-104px;top:-94px;height:22px;padding:0 9px;border-radius:9px;background:#fff;color:#180b2e;font:700 11px/22px var(--ff);animation:q4 6.4s linear infinite}
.q4c{animation:q4c 6.4s ease-in-out infinite}
@keyframes q4c{0%,64%{opacity:0;margin-top:10px}71%,93%{opacity:1;margin-top:0}98%,100%{opacity:0;margin-top:0}}

/* 5. mỗi ống là một lần ghé trang, quảng cáo bên trong cạn dần tới hết */
.tb,.tf{left:calc(var(--x) - 42px);top:-92px;width:84px;height:196px;border-radius:18px 18px 42px 42px}
.tb{overflow:hidden;background:linear-gradient(90deg,rgba(255,255,255,.13),rgba(255,255,255,.03) 30%,rgba(255,255,255,.03) 72%,rgba(255,255,255,.1))}
.tf::before{content:"";position:absolute;inset:0;padding:1.4px;border-radius:inherit;background:var(--rim);opacity:.75;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude}
.tf::after{content:"";position:absolute;left:9px;top:14px;width:5px;height:112px;border-radius:3px;background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,.04))}
.lq{left:0;top:0;width:84px;height:196px;background:linear-gradient(180deg,#ff5a8e,#8a3cf0 55%,#4a48f0);transform:translateY(var(--l));animation:var(--n) 6.4s ease-in-out infinite}
.lq canvas{left:0;top:0;width:84px;height:196px}
.lq::after{content:"";position:absolute;left:-2px;top:-5px;width:88px;height:11px;border-radius:50%;background:linear-gradient(90deg,#ffc4dc,#fff 45%,#d9c4ff);opacity:.9}
@keyframes l1{0%,3%{transform:translateY(68px)}6%{transform:translateY(76px)}11%,17%{transform:translateY(68px)}23%{transform:translateY(63px)}29%,100%{transform:translateY(68px)}}
@keyframes l2{0%,29%{transform:translateY(130px)}33%{transform:translateY(139px)}38%,43%{transform:translateY(130px)}49%{transform:translateY(125px)}55%,100%{transform:translateY(130px)}}
@keyframes l3{0%,54%{transform:translateY(156px)}64%,90%{transform:translateY(204px)}98%,100%{transform:translateY(156px)}}
.tl{left:calc(var(--x) - 52px);top:115px;width:104px;text-align:center;font:600 13px/17px var(--ff);color:#fff}
.tl *{position:static;display:block;font:500 12px/16px var(--ff);color:#a0a0a8}
.tl .n{position:absolute;left:0;right:0;top:17px;color:var(--ne);font-weight:600;animation:t3 6.4s ease infinite}
.tl .m{animation:t4 6.4s ease infinite}
.tg3{left:62px;top:-92px;width:84px;height:196px;border-radius:18px 18px 42px 42px;box-shadow:0 0 34px rgba(var(--nr),.42),inset 0 0 26px rgba(var(--nr),.3);animation:t3 6.4s ease infinite}
@keyframes t3{0%,58%{opacity:0}66%,88%{opacity:1}95%,100%{opacity:0}}
@keyframes t4{0%,56%{opacity:1}62%,90%{opacity:0}98%,100%{opacity:1}}
@media (max-height:600px){.ob{--y:29%;--s:min(66vw,42vh)}.ob-w{min-height:164px;padding-bottom:12px}}
@media (max-height:480px){.ob{--x:72%;--y:50%;--s:min(40vw,84vh)}.ob-tx{right:auto;width:52%;margin:0}.ob-tx .ob-b{margin-top:16px}
.ob-sl{display:block;max-width:none}.ob-st{position:absolute;left:52%;right:0;top:0;bottom:0}.ob-w{position:absolute;left:28px;width:44%;top:44px}.ob-sl .ob-b{position:absolute;left:24px;width:44%;bottom:34px}.ob-sg{position:absolute;left:24px;width:44%;bottom:14px}}
@media (prefers-reduced-motion:reduce){.sc *,.sc *::before,.sc *::after{animation:none!important}.tl .m{opacity:0}.lq[style*=l3]{transform:translateY(204px)}}`;
    const glass = (cls, x, v, w, h, at, html, more) => `<div class="gl ${cls}" style="--x:${x}px;--v:${v}px;--w:${w}px;--h:${h}px;${more || ''}">${at ? `<canvas data-g="${at}"></canvas>` : ''}${html}</div>`;
    const gt = s => `<span class="t">${s}</span>`;
    const cap = (cls, html, v) => `<div class="cp ${cls}"${v ? ` style="--v:${v}px"` : ''}><span>${html}</span></div>`;
    // look(p): trạng thái khối kính theo tiến độ vòng lặp p (0-1): a = độ rực màu, r = lõi đỏ, z = phồng nhẹ
    const ramp = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
    const PAGES = [
      {
        e: 'Tự động', t: 'Quảng cáo *tan biến* trước khi kịp thấy', dur: 6.4, size: 150,
        s: 'Banner, popup, tab lạ đều bị hút sạch ngay lúc trang đang tải. Bạn không cần chỉnh gì cả.',
        back: '<i class="hz"></i>' +
          glass('q1', -104, -92, 122, 46, '.17,.1,.5', gt('Banner'), '--r:-9deg;--d:0s') + glass('q1', 104, -78, 96, 78, '.66,.3,.28', gt('Popup'), '--r:8deg;--d:.18s') +
          glass('q1', -112, 58, 92, 42, '.1,.5,.3', gt('Tab lạ'), '--r:7deg;--d:.34s') + glass('q1', 98, 74, 128, 44, '.44,.72,.46', gt('Tải ứng dụng'), '--r:-6deg;--d:.5s') + '<i class="wv q1w"></i>',
        front: cap('q1c', ic('check', 14) + 'Đã dọn sạch 4 quảng cáo'),
        look: p => ({ a: 1, r: 0, z: 1 + .07 * ramp(p, .5, .6) - .07 * ramp(p, .6, .72) })
      },
      {
        e: 'Một chạm', t: 'Chạm để *bật*, chạm để *nghỉ*', dur: 6.4, size: 172,
        s: 'Trang nào hiển thị sai? Chạm vào chấm để tạm nghỉ, chạm lần nữa là chặn trở lại.',
        back: '<i class="hz"></i><i class="wv q2w"></i><i class="wv q2v"></i>',
        front: '<i class="fg q2f"></i><div class="lb l">Tạm nghỉ</div><div class="tg"><i></i></div><div class="lb r">Đang chặn</div>',
        look: p => ({ a: 1 - ramp(p, .31, .38) + ramp(p, .69, .75), r: 0, z: 1 - .06 * ramp(p, .28, .31) + .06 * ramp(p, .32, .37) - .06 * ramp(p, .66, .69) + .06 * ramp(p, .7, .75) })
      },
      {
        e: 'Nhấn giữ', t: 'Giữ chấm, mở *bảng điều khiển*', dur: 7, size: 150,
        s: 'Chấm chuyển đỏ là bảng mở ra: bật tắt từng tính năng, thêm từ khoá hay liên kết cần chặn.',
        back: '<i class="hz"></i>',
        front: '<svg class="rg" viewBox="0 0 200 200"><defs><linearGradient id="obg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff9a5c"/><stop offset=".5" stop-color="#ff2f6d"/><stop offset="1" stop-color="#8a5cff"/></linearGradient></defs><circle cx="100" cy="100" r="92"/><circle class="p" cx="100" cy="100" r="92"/></svg><i class="fg q3f"></i>' +
          glass('q3', -96, -104, 132, 42, '', gt('Tự động<u></u>'), '--rd:21px;--d:0s') + glass('q3', 100, -64, 116, 42, '', gt('Popup<u></u>'), '--rd:21px;--d:.07s') +
          glass('q3', -104, 72, 118, 42, '', gt('Từ khoá<u class="o"></u>'), '--rd:21px;--d:.14s') + glass('q3', 88, 108, 126, 42, '', gt('Liên kết<u></u>'), '--rd:21px;--d:.21s'),
        look: p => ({ a: 1, r: ramp(p, .3, .36) - ramp(p, .88, .96), z: 1 - .07 * ramp(p, .08, .3) + .07 * ramp(p, .34, .4) })
      },
      {
        e: 'Ẩn phần tử', t: 'Vướng mắt thì *xoá* luôn', dur: 6.4, size: 132,
        s: 'Nhấn giữ vào bất cứ thứ gì trên trang rồi chọn Ẩn. Nó biến mất ngay và không hiện lại.',
        back: '<i class="hz"></i>' + glass('q4', 0, 0, 252, 148, '.44,.6,.5', gt('Khung phiền phức'), '--rd:26px') + '<em class="q4t" style="font-style:normal">div.banner</em>',
        front: cap('q4c', ic('check', 14) + 'Đã ẩn, không hiện lại nữa'),
        look: p => ({ a: 1, r: 0, z: .62 + .38 * ramp(p, .3, .44) + .18 * ramp(p, .44, .5) - .18 * ramp(p, .52, .64) - .38 * ramp(p, .95, 1), x: 92 * (1 - ramp(p, .22, .42)) + 92 * ramp(p, .95, 1), y: 66 * (1 - ramp(p, .22, .42)) + 66 * ramp(p, .95, 1) })
      },
      {
        e: 'Ghi nhớ', t: 'Mỗi lần ghé lại, web lại *sạch* hơn', dur: 6.4, size: 72, dy: 6,
        s: 'Lần đầu Dot Ads ghi nhớ chỗ có quảng cáo. Lần sau chỗ đó được ẩn sẵn ngay từ đầu.',
        back: '<i class="hz"></i><i class="tg3"></i>' + [[-104, 68, '.13,.27,.18'], [0, 130, '.7,.3,.2'], [104, 156, '.36,.7,.24']].map(([x, l, at], i) =>
          `<div class="tb" style="--x:${x}px"><div class="lq" style="--l:${l}px;--n:l${i + 1}"><canvas data-g="${at}"></canvas></div></div>`).join(''),
        front: [-104, 0, 104].map(x => `<i class="tf" style="--x:${x}px"></i>`).join('') +
          '<div class="tl" style="--x:-104px">Lần 1<b>10 quảng cáo</b></div><div class="tl" style="--x:0px">Lần 2<b>3 quảng cáo</b></div><div class="tl" style="--x:104px">Lần 3<b class="m">1 quảng cáo</b><b class="n">Sạch bóng</b></div>',
        look: p => {
          // nhảy khỏi miệng ống này, rơi vào ống kia
          const hop = (a, b, x0, y0, x1, y1, h) => { const q = (p - a) / (b - a); return { a: 1, r: 0, z: 1, x: x0 + (x1 - x0) * ramp(q, .2, .8), y: q < .5 ? y0 + (h - y0) * (1 - Math.pow(1 - q * 2, 2)) : h + (y1 - h) * Math.pow(q * 2 - 1, 2) }; };
          if (p < .16) return { a: 1, r: 0, z: 1, x: -104, y: -52 };
          if (p < .3) return hop(.16, .3, -104, -52, 0, 10, -132);
          if (p < .42) return { a: 1, r: 0, z: 1, x: 0, y: 10 };
          if (p < .56) return hop(.42, .56, 0, 10, 104, 62, -132);
          if (p < .86) return { a: 1, r: 0, z: 1, x: 104, y: 62 };
          return hop(.86, 1, 104, 62, -104, -52, -138);
        }
      }
    ];
    function glassRing(cv, rgb) {
      const g = tryQ(() => cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }), null);
      if (!g) return null;
      const mk = (type, src) => { const o = g.createShader(type); g.shaderSource(o, src); g.compileShader(o); return o; };
      const p = g.createProgram();
      g.attachShader(p, mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
      g.attachShader(p, mk(g.FRAGMENT_SHADER, OB_GLSL));
      g.linkProgram(p);
      if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
      g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const at = g.getAttribLocation(p, 'a');
      g.enableVertexAttribArray(at);
      g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
      const u = n => g.getUniformLocation(p, n), ur = u('r'), ut = u('t'), uk = u('k'), us = u('s'), ua = u('a'), uc = u('c');
      const core = rgb.split(',').map(v => v / 255), RED = [1, .13, .2];
      return {
        // t: giây, k: độ co lại 0-1, s: vị trí vệt sáng quét qua
        draw(t, k, s, qual, L) {
          const n = Math.round(Math.min(cv.clientWidth * Math.min(window.devicePixelRatio || 1, 2), 760) * qual);
          if (n && cv.width !== n) { cv.width = cv.height = n; g.viewport(0, 0, n, n); }
          g.uniform2f(ur, n, n); g.uniform1f(ut, t); g.uniform1f(uk, k); g.uniform1f(us, s);
          g.uniform1f(ua, L.a); g.uniform3fv(uc, core.map((v, i) => v + (RED[i] - v) * L.r));
          g.drawArrays(g.TRIANGLES, 0, 3);
        },
        // chụp khối kính ra một ảnh tĩnh để làm chất liệu cho các minh hoạ
        snap() {
          const n = 720, c = document.createElement('canvas');
          c.width = c.height = n;
          cv.width = cv.height = n;
          g.viewport(0, 0, n, n);
          g.uniform2f(ur, n, n); g.uniform1f(ut, 3); g.uniform1f(uk, 0); g.uniform1f(us, 9); g.uniform1f(ua, 1);
          g.drawArrays(g.TRIANGLES, 0, 3);
          c.getContext('2d').drawImage(cv, 0, 0);
          return c;
        },
        free() { tryQ(() => g.getExtension('WEBGL_lose_context').loseContext()); }
      };
    }
    async function startWelcome() {
      if (!CONFIG.welcomeReplay) {
        const d = await gReadRaw('welcome');
        if (d && d.done) return;
      }
      startOnboarding(900);
    }
    async function startOnboarding(delay) {
      if (obEl) return;
      const RM = reduced(), OUT = 'cubic-bezier(.2,.8,.2,1)', PAGE_MS = 8500, N = PAGES.length;
      const css = document.createElement('style');
      css.textContent = OB_CSS;
      const el = document.createElement('div');
      el.className = 'ob';
      el.setAttribute('popover', 'manual');
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Giới thiệu Dot Ads');
      putHTML(el, `<div class="ob-bl"></div><div class="ob-veil"></div><div class="ob-hole"></div><div class="ob-bg"></div>
                <div class="sc sb"></div><div class="ob-orb"><canvas></canvas></div><div class="sc sf"></div>
                <div class="ob-sl"><div class="ob-st"></div>
                    <div class="ob-w"><div class="ob-eb"></div><div class="ob-h"></div><div class="ob-s"></div></div>
                    <button class="ob-b">Tiếp tục</button>
                    <div class="ob-sg">${'<i><b></b></i>'.repeat(N)}</div></div>
                <button class="ob-x"><span>Bỏ qua</span></button>
                <div class="ob-lg">Logo: Chroma</div>
                <div class="ob-tx"><div class="ob-t"><span>Chào mừng đến</span><span>với Dot Ads</span></div>
                    <div class="ob-s">Chạm chấm để bật tắt, giữ để mở cài đặt.</div>
                    <button class="ob-b">Xem hướng dẫn</button><button class="ob-k">Bỏ qua</button></div>`);
      obEl = el;
      await ready(delay);
      // đợi phông tiêu đề một nhịp để chữ không nhảy, quá lâu thì hiện luôn
      await Promise.race([loadTitleFont(), new Promise(r => setTimeout(r, 1500))]);
      if (document.getElementById('gdar-land')) { obEl = null; return; }
      root.append(css, el);
      adoptBlocked(root);
      syncBusy();
      const q = s => el.querySelector(s);
      const orb = q('.ob-orb'), gem3d = q('.ob-orb canvas'), tx = q('.ob-tx'), lg = q('.ob-lg'), sl = q('.ob-sl'), back = q('.sb'), front = q('.sf'), skip = q('.ob-x'), next = q('.ob-sl .ob-b'), stage = q('.ob-st');
      const ring = glassRing(gem3d, (set.rnd ? COLOR_RANDOM : COLOR_GREEN).rgb);
      if (!ring) orb.classList.add('fb');
      const anim = (e, kf, ms, wait, ease) => e.animate(kf, { duration: ms, delay: wait || 0, easing: ease || OUT, fill: 'both' });
      const fade = (e, a, b, ms, wait) => anim(e, [{ opacity: a }, { opacity: b }], ms, wait, 'ease-out');
      const wait = ms => new Promise(r => setTimeout(r, ms));
      // --- khối kính. K: độ co lại (0 = vòng kính, 1 = thành chấm)
      let raf = 0, last = 0, slow = 0, qual = 1, K = { t: 0, ms: 0 }, cur = -1, pageT = 0, unit = 1, L = { a: 1, r: 0, z: 1, x: 0, y: 0 };
      const t0 = performance.now();
      const frame = now => {
        const t = (now - t0) / 1000, k = K.ms ? ramp((now - K.t) / K.ms, 0, 1) : 0;
        // trạng thái theo kịch bản của từng trang, đi dần tới đích để lúc đổi trang không bị giật
        const P = PAGES[cur], T = P && !K.ms && !RM ? P.look(((now - pageT) / 1000 / P.dur) % 1) : { a: 1, r: 0, z: 1 };
        const m = Math.min(1, (now - last) / 90);
        ['a', 'r', 'z', 'x', 'y'].forEach(n => { L[n] += ((T[n] || 0) - L[n]) * m; });
        if (P || K.ms) gem3d.style.transform = `translate(${(L.x * unit).toFixed(2)}px,${(L.y * unit).toFixed(2)}px) scale(${L.z.toFixed(4)})`;
        // vệt sáng quét qua lúc mới hiện, rồi cứ 7 giây một lần
        if (ring) ring.draw(t, k, -1.6 + ((t - .7) % 7) * 1.7, qual, L);
        // máy vẽ không kịp thì giảm độ phân giải của khối kính
        slow = now - last > 24 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 14 && qual > .45) { qual *= .75; slow = 0; }
        last = now;
        if (!RM) raf = requestAnimationFrame(frame);
      };
      // --- vị trí: khối kính đứng giữa sân khấu, cảnh trước và sau bám theo tâm của nó
      let pose = { x: 0, y: 0, s: 1 };
      const tfOf = (p, r) => `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${(r || 0).toFixed(2)}deg) scale(${p.s.toFixed(5)})`;
      const poseTo = (cx, cy, s) => ({ x: cx - orb.offsetLeft - orb.offsetWidth / 2, y: cy - orb.offsetTop - orb.offsetWidth / 2, s });
      const place = i => {
        const r = stage.getBoundingClientRect(), b = el.getBoundingClientRect();
        const cx = r.left + r.width / 2 - b.left, k = clamp(Math.min(r.width / 340, r.height / 318), .4, 1.3), cy = r.top + r.height / 2 - b.top + ((PAGES[i].dy || 0) - 8) * k;
        [back, front].forEach(e => { e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.setProperty('--k', k.toFixed(3)); });
        const p = poseTo(cx, cy, PAGES[i].size * k / .92 / orb.offsetWidth);
        unit = k / p.s;
        return p;
      };
      // bay từ chỗ này sang chỗ khác: nhích lên lấy đà, ngang đi trước, dọc theo sau
      const fly = (a, b, ms, tilt) => {
        const io = (t, n) => (t < .5 ? Math.pow(2 * t, n) / 2 : 1 - Math.pow(2 - 2 * t, n) / 2), kf = [];
        for (let i = 0; i <= 46; i++) {
          const t = i / 46, f = clamp((t - .1) / .9, 0, 1), up = Math.sin(Math.min(1, t / .26) * Math.PI);
          const kx = 1 - Math.pow(1 - io(f, 1.7), 1.5), ky = io(f, 2.1), ks = 1 - Math.pow(1 - io(f, 1.6), 1.15);
          kf.push({ opacity: 1, transform: tfOf({ x: lerp(a.x, b.x, kx), y: lerp(a.y, b.y, ky) - 9 * up, s: a.s * Math.pow(b.s / a.s, ks) * (1 + .035 * up) }, tilt * Math.sin(f * Math.PI)) });
        }
        pose = b;
        return anim(orb, kf, ms, 0, 'linear');
      };
      // --- chất liệu cho các mảnh kính: cắt ra từ chính khối kính
      let gem = null;
      const paintGlass = box => box.querySelectorAll('canvas[data-g]').forEach(c => {
        const [x, y, w] = c.dataset.g.split(',').map(Number), cw = c.clientWidth, ch = c.clientHeight;
        if (!gem || !cw) return;
        c.width = cw * 2; c.height = ch * 2;
        const n = gem.width;
        c.getContext('2d').drawImage(gem, x * n, y * n, w * n, w * n * ch / cw, 0, 0, c.width, c.height);
      });
      // --- các trang
      let turn = 0, prog = null, closing = false;
      const segs = [...el.querySelectorAll('.ob-sg b')];
      const fill = i => {
        const P = PAGES[i], h = q('.ob-h');
        cur = i;
        putHTML(back, P.back);
        putHTML(front, P.front);
        pageT = performance.now();
        q('.ob-eb').textContent = P.e;
        h.textContent = '';
        P.t.split('*').forEach((x, j) => { const n = document.createElement(j % 2 ? 'em' : 'span'); n.textContent = x; h.appendChild(n); });
        q('.ob-w .ob-s').textContent = P.s;
        paintGlass(back); paintGlass(front);
        next.textContent = i === N - 1 ? 'Bắt đầu' : 'Tiếp tục';
        skip.firstChild.textContent = i === N - 1 ? 'Đóng' : 'Bỏ qua';
      };
      const texts = () => ['.ob-eb', '.ob-h', '.ob-w .ob-s'].map(q);
      const textIn = dl => texts().forEach((e, j) => anim(e, RM ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(14px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }], 520, dl + j * 70));
      const run = i => {
        if (prog) { prog.onfinish = null; prog.cancel(); }
        segs.forEach((b, j) => { b.style.transform = `scaleX(${j < i ? 1 : 0})`; });
        prog = segs[i].animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: PAGE_MS, easing: 'linear', fill: 'forwards' });
        prog.onfinish = () => { if (!closing && i < N - 1) go(i + 1); };
      };
      const go = async i => {
        const me = ++turn, first = cur < 0;
        run(i);
        if (first) {
          [tx, lg].forEach(e => fade(e, 1, 0, 200));
          tx.style.pointerEvents = 'none';
          sl.classList.add('on');
          skip.classList.add('on');
          if (ring) gem = tryQ(() => ring.snap(), null);
          fade(sl, 0, 1, 260, 140);
          fade(skip, 0, 1, 260, 140);
        } else {
          [...texts(), back, front].forEach(e => fade(e, 1, 0, 180));
          await wait(190);
          if (me !== turn || closing) return;
        }
        fill(i);
        const from = pose, to = place(i);
        if (RM) { pose = to; orb.style.transform = tfOf(to); }
        else if (first) fly(from, to, 720, 8);
        else { pose = to; anim(orb, [{ opacity: 1, transform: tfOf(from) }, { opacity: 1, transform: tfOf(to) }], 620); }
        [back, front].forEach(e => fade(e, 0, 1, 360, first ? 420 : 60));
        textIn(first ? 340 : 0);
      };
      // --- mở
      toTop(el);
      el.classList.add('show');
      last = t0;
      if (ring || !RM) frame(t0);
      fade(q('.ob-bl'), 0, 1, 260);
      fade(q('.ob-bg'), 0, 1, 380);
      if (RM) fade(orb, 0, 1, 300, 200);
      else anim(orb, [{ opacity: 0, transform: 'scale(.86) rotate(-10deg)' }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], 1100, 220);
      fade(tx, 0, 1, 1, 0);
      fade(lg, 0, 1, 620, 700);
      [...q('.ob-t').children, tx.querySelector('.ob-s'), tx.querySelector('.ob-b'), q('.ob-k')].forEach((e, i) =>
        anim(e, [{ opacity: 0, transform: RM ? 'none' : 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 620, 480 + i * 80).finished.then(a => a.cancel(), () => {}));
      const onVis = () => { if (prog && !closing) tryQ(() => (document.hidden ? prog.pause() : prog.play())); };
      const onSize = () => { if (cur >= 0 && !closing) { pose = place(cur); anim(orb, [{ opacity: 1, transform: tfOf(pose) }], 1); } };
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('resize', onSize);
      const end = () => {
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('resize', onSize);
        if (ring) ring.free();
        dot.classList.remove('wait');
        tryQ(() => el.hidePopover());
        el.remove(); css.remove();
        obEl = null;
        syncBusy();
      };
      // --- đóng: khối kính bay về đúng chấm thật, vừa bay vừa co thành chấm; trang hiện dần từ mờ sang nét
      const finish = async () => {
        if (closing) return;
        closing = true;
        if (prog) { prog.onfinish = null; prog.pause(); }
        gWrite('welcome', { done: 1 });
        const parts = cur >= 0 ? [sl, back, front, skip] : [tx, lg];
        if (RM) {
          [...parts, orb, q('.ob-bl'), q('.ob-bg')].forEach(e => fade(e, 1, 0, 300));
          setTimeout(end, 320);
          return;
        }
        dot.classList.add('wait');
        parts.forEach(e => fade(e, 1, 0, 200));
        const FLY = 920, b = dot.getBoundingClientRect(), box = el.getBoundingClientRect(), dx = b.left + b.width / 2 - box.left, dy = b.top + b.height / 2 - box.top;
        // đường kính chấm lúc co hết bằng nửa khung vẽ
        fly(pose, poseTo(dx, dy, b.width * 2 / orb.offsetWidth), FLY, -14);
        K = { t: performance.now() + FLY * .2, ms: FLY * .62 };
        anim(q('.ob-hole'), [{ opacity: 1, transform: 'scale(.6)' }, { opacity: 1, offset: .45 }, { opacity: 0, transform: 'scale(5)' }], 820, 150, 'cubic-bezier(.45,0,.55,1)');
        fade(q('.ob-bg'), 1, 0, 300, 150);
        fade(q('.ob-veil'), 1, 0, 900, 420);
        anim(q('.ob-bl'), [{ backdropFilter: 'blur(22px)', webkitBackdropFilter: 'blur(22px)', opacity: 1 }, { backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)', opacity: 1 }], 620, 240, 'ease-out');
        await wait(FLY);
        el.classList.add('done');
        dot.classList.remove('wait');
        fade(orb, 1, 0, 90);
        const rp = document.createElement('div');
        rp.className = 'ob-rp';
        rp.style.left = dx + 'px';
        rp.style.top = dy + 'px';
        el.appendChild(rp);
        anim(rp, [{ opacity: 0, transform: 'scale(.06)' }, { opacity: 1, offset: .2 }, { opacity: 0, transform: 'scale(1)' }], 760);
        setTimeout(end, 780);
      };
      el.querySelectorAll('button').forEach(b => {
        bind(b, 'pointerdown', () => b.classList.add('pr'));
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => bind(b, t, () => b.classList.remove('pr')));
      });
      bind(tx.querySelector('.ob-b'), 'click', () => { if (cur < 0 && !closing) go(0); });
      bind(q('.ob-k'), 'click', finish);
      bind(skip, 'click', finish);
      bind(next, 'click', () => { if (closing) return; if (cur >= N - 1) finish(); else go(cur + 1); });
      bind(el, 'touchmove', e => { if (e.cancelable) e.preventDefault(); });
    }
    uiReady = true;
    render();
    const prebuild = () => { try { build(); render(); } catch (e) {} };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(prebuild, { timeout: 3000 });
    else setTimeout(prebuild, 1500);
    if (CONFIG.onboarding !== false) startWelcome();
  }
  tryQ(initPicker);
  if (!IS_FRAME) initUI();
  await storeP;
  if (!IS_FRAME && gmDel) (await gmList()).filter(k => /^fontcache:(pfd|unb)/.test(k)).forEach(k => tryQ(() => gmDel(k)));
})();
