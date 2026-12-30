/* ==========================================================================
   CNXHKH · Ôn tập (SP1035) — app.js
   Ứng dụng tĩnh, không phụ thuộc thư viện ngoài. Dữ liệu nằm trong assets/data/.
   ========================================================================== */
(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // Hằng số & tiện ích
  // ---------------------------------------------------------------------------
  const STORE_KEY = 'cnxhkh:store:v1';
  const SESSION_KEY = 'cnxhkh:session:v1';
  const RESULT_KEY = 'cnxhkh:result:v1';
  const PASS_DEFAULT = 50;
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const DIFF_LABELS = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };
  const MODE_LABELS = { practice: 'Luyện tập', exam: 'Thi thử' };
  const ROUTES = ['home', 'practice', 'exam', 'quiz', 'result', 'handbook', 'map', 'progress', 'review'];
  const SOURCE_LABELS = {
    all: 'Tất cả câu hỏi',
    unmastered: 'Câu chưa nắm',
    wrong: 'Câu sai gần nhất',
    bookmarked: 'Câu đã đánh dấu',
  };
  const BANK_SOURCE_LABELS = {
    HK261: 'HK261',
    HK221: 'HK221',
    HK211: 'HK211',
    Chuong: 'Quiz chương',
    BienSoan: 'Biên soạn',
  };
  const ORIGIN_LABELS = {
    all: 'Tất cả nguồn',
    HK261: 'HK261 · kì này',
    HK221: 'HK221',
    HK211: 'HK211',
    Chuong: 'Quiz chương',
    BienSoan: 'Biên soạn',
  };
  const ORIGINS = ['all', 'HK261', 'HK221', 'HK211', 'Chuong', 'BienSoan'];

  // ---- Trò chơi hoá: điểm, chuỗi, vật phẩm hỗ trợ (power-ups) ----
  const POWERUPS = {
    double: {
      key: 'double', name: '2x', label: 'Nhân đôi điểm',
      desc: 'Nhân đôi điểm của câu trả lời đúng tiếp theo (kể cả điểm tốc độ).',
      icon: '⚡', kind: 'buff',
    },
    fifty: {
      key: 'fifty', name: '50-50', label: 'Loại bỏ nửa đáp án sai',
      desc: 'Loại bỏ một nửa số phương án sai của câu hiện tại.',
      icon: '✂️', kind: 'now',
    },
    powerplay: {
      key: 'powerplay', name: 'Power Play', label: 'Tăng sức mạnh',
      desc: 'Cộng ngay 150 điểm thưởng vào tổng điểm.',
      icon: '🎁', kind: 'instant',
    },
    saver: {
      key: 'saver', name: 'Streak Saver', label: 'Bảo vệ chuỗi',
      desc: 'Tự động kích hoạt: giữ nguyên chuỗi đúng khi bạn trả lời sai 1 câu.',
      icon: '🛡️', kind: 'passive',
    },
    freeze: {
      key: 'freeze', name: 'Time Freeze', label: 'Đóng băng thời gian',
      desc: 'Cộng thêm 30 giây vào đồng hồ đếm ngược (chỉ dùng khi làm bài có giới hạn giờ).',
      icon: '❄️', kind: 'instant', examOnly: true,
    },
    eraser: {
      key: 'eraser', name: 'Eraser', label: 'Tẩy đáp án sai',
      desc: 'Tự động loại bỏ 1 phương án sai của câu hiện tại.',
      icon: '🧽', kind: 'now',
    },
    supersonic: {
      key: 'supersonic', name: 'Supersonic', label: 'Siêu thanh',
      desc: 'Nạp cho câu chưa xem kế tiếp: trả lời đúng trong 5 giây đầu +100 điểm; trong 10 giây +50 điểm tốc độ.',
      icon: '🚀', kind: 'buff',
    },
  };
  const POWERUP_ORDER = ['double', 'fifty', 'powerplay', 'saver', 'freeze', 'eraser', 'supersonic'];
  const STREAK_STEP = 3;
  const MAX_INVENTORY = 5;
  const BASE_POINTS = 100;
  const STREAK_FALLBACK_POINTS = 50;
  const POWERPLAY_BONUS = 150;
  const FREEZE_BONUS_SEC = 30;
  const SUPERSONIC_WINDOW_SEC = 10;
  const SUPERSONIC_FAST_SEC = 5;
  const SUPERSONIC_WINDOW_MS = SUPERSONIC_WINDOW_SEC * 1000;
  const SUPERSONIC_FAST_MS = SUPERSONIC_FAST_SEC * 1000;
  const REDEMPTION_POINTS = 50;
  const RANK_TABLE = [
    { min: 95, code: 'S+', label: 'Huyền thoại', tone: 'rank-legend' },
    { min: 90, code: 'S', label: 'Xuất sắc', tone: 'rank-s' },
    { min: 80, code: 'A', label: 'Rất tốt', tone: 'rank-a' },
    { min: 70, code: 'B', label: 'Tốt', tone: 'rank-b' },
    { min: 60, code: 'C', label: 'Khá', tone: 'rank-c' },
    { min: 50, code: 'D', label: 'Đạt', tone: 'rank-d' },
    { min: 0, code: 'F', label: 'Cần ôn thêm', tone: 'rank-f' },
  ];
  const ICONS = {
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.6Z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>',
    grid: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>',
  };

  // ---------------------------------------------------------------------------
  // Bộ nhớ dữ liệu & trạng thái
  // ---------------------------------------------------------------------------
  const DATA = {
    chapters: [],
    available: [],
    questions: [],
    byId: new Map(),
    byChapter: new Map(),
    handbook: new Map(),
    blueprint: null,
    blueprintItems: new Map(),
    presets: [],
    mindmap: null,
    totalQuestions: 0,
  };

  let session = normalizeSession(loadJson(sessionStorage, SESSION_KEY));
  let lastResult = loadJson(sessionStorage, RESULT_KEY);
  if (!lastResult || !Array.isArray(lastResult.items)) lastResult = null;

  let setupStates = { practice: null, exam: null };
  let currentRoute = null;
  let renderedRoute = null;
  let enterTimer = null;
  let timerId = null;
  let toastTimer = null;
  let handbookTab = null;
  let handbookQuery = '';
  let resultFilter = 'all';
  let paletteOpen = false;
  let modalResolve = null;
  let redemptionOpen = false;
  let redemptionPick = new Set();
  let redemptionForId = null;
  // Mindmap 7 chương
  let mapChapter = null;
  let mapView = { scale: 1, x: 0, y: 0 };
  let mapDrag = null;
  let suppressMapClick = false;
  // Ôn lại câu đã làm
  const REVIEW_PAGE_SIZE = 30;
  let reviewFilter = 'all';
  let reviewChapter = 'all';
  let reviewQuery = '';
  let reviewLimit = REVIEW_PAGE_SIZE;

  // ---------------------------------------------------------------------------
  // Lưu trữ cục bộ
  // ---------------------------------------------------------------------------
  const DEFAULT_SETTINGS = {
    theme: 'auto',
    sound: true,
    music: true,
    sfxVolume: 0.8,
    musicVolume: 0.16,
  };

  function clampVolume(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : fallback;
  }

  function normalizeSettings(raw) {
    const merged = { ...DEFAULT_SETTINGS, ...(raw && typeof raw === 'object' ? raw : {}) };
    return {
      theme: merged.theme === 'light' || merged.theme === 'dark' ? merged.theme : 'auto',
      sound: merged.sound !== false,
      music: merged.music !== false,
      sfxVolume: clampVolume(merged.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      musicVolume: clampVolume(merged.musicVolume, DEFAULT_SETTINGS.musicVolume),
    };
  }

  function defaultStore() {
    return { progress: {}, bookmarks: {}, attempts: [], settings: { ...DEFAULT_SETTINGS } };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultStore();
      const parsed = JSON.parse(raw);
      return {
        ...defaultStore(),
        ...parsed,
        progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
        bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        settings: normalizeSettings(parsed.settings),
      };
    } catch (err) {
      return defaultStore();
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (err) { /* bỏ qua */ }
  }

  let store = loadStore();

  function loadJson(storage, key) {
    try {
      const raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function saveSession() {
    try {
      if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (err) { /* bỏ qua */ }
  }

  function saveResult() {
    try {
      if (lastResult) sessionStorage.setItem(RESULT_KEY, JSON.stringify(lastResult));
      else sessionStorage.removeItem(RESULT_KEY);
    } catch (err) { /* bỏ qua */ }
  }

  // ---------------------------------------------------------------------------
  // Tiện ích chung
  // ---------------------------------------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pct(part, whole) {
    return whole ? Math.round((part / whole) * 100) : 0;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatClock(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0 ? `${h}:${pad2(m)}:${pad2(sec)}` : `${pad2(m)}:${pad2(sec)}`;
  }

  function formatCountdown(totalSec) {
    const s = Math.max(0, Math.floor(totalSec));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function formatDuration(totalSec) {
    if (totalSec == null) return '—';
    if (totalSec < 60) return `${totalSec} giây`;
    return formatClock(totalSec);
  }

  function formatDateTime(iso) {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      }).format(new Date(iso));
    } catch (err) {
      return String(iso);
    }
  }

  function normalizeText(str) {
    return String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function chapterById(id) {
    return DATA.chapters.find((c) => c.id === id);
  }

  function chapterOrdinal(ch) {
    if (!ch) return 'Chương';
    return `Chương ${ch.number}`;
  }

  function chapterName(id) {
    const ch = chapterById(id);
    return ch ? `Chương ${ch.number}` : `Chương ${id}`;
  }

  function chapterFullName(id) {
    const ch = chapterById(id);
    return ch ? `Chương ${ch.number} — ${ch.title}` : `Chương ${id}`;
  }

  function chapterChipLabel(ch) {
    return `Chương ${ch.number} · ${ch.title}`;
  }

  function chapterTag(ch) {
    if (!ch) return '';
    return `Chương ${ch.number} · ${ch.title}`;
  }

  function assessedBlueprintItems() {
    return Array.from(DATA.blueprintItems.values()).filter((it) => it.assessed !== false && (it.count || 0) > 0);
  }

  function isFinalAttempt(a) {
    return !!(a && (a.final || (a.mode === 'exam' && a.total === DATA.blueprint?.totalQuestions && a.threshold === DATA.blueprint?.passThreshold && (a.chapters || []).length >= 6)));
  }

  function modeLabelFor(a) {
    if (!a) return '';
    if (a.final) return 'Thi cuối kỳ';
    if (a.presetTitle) return a.presetTitle;
    return MODE_LABELS[a.mode] || a.mode;
  }

  function correctIndices(q) {
    return (q.type === 'multi' ? q.answer.slice() : [q.answer]).sort((a, b) => a - b);
  }

  function isCorrectSelection(q, selected) {
    const correct = correctIndices(q);
    const chosen = Array.from(new Set(selected)).sort((a, b) => a - b);
    return correct.length === chosen.length && correct.every((v, i) => v === chosen[i]);
  }

  function formatCorrectAnswer(q) {
    return correctIndices(q).map((i) => `${LETTERS[i]}. ${q.options[i]}`).join(' · ');
  }

  function lettersOf(indices) {
    return indices.length ? indices.map((i) => LETTERS[i]).join(', ') : '—';
  }

  // ---------------------------------------------------------------------------
  // Trò chơi hoá: chuẩn hoá phiên, xếp hạng, vật phẩm
  // ---------------------------------------------------------------------------
  function emptyInventory() {
    const inv = {};
    for (const key of POWERUP_ORDER) inv[key] = 0;
    return inv;
  }

  function normalizeEntry(e) {
    if (!e || typeof e !== 'object') e = {};
    if (!Array.isArray(e.selected)) e.selected = [];
    if (!Array.isArray(e.eliminated)) e.eliminated = [];
    if (!e.buffs || typeof e.buffs !== 'object') e.buffs = {};
    if (!e.buffAt || typeof e.buffAt !== 'object') e.buffAt = {};
    e.checked = !!e.checked;
    if (e.correct === undefined) e.correct = null;
    if (e.finalized === undefined) e.finalized = false;
    if (e.locked === undefined) e.locked = false;
    if (!Number.isFinite(e.viewAt)) e.viewAt = null;
    if (!Number.isFinite(e.answeredAt)) e.answeredAt = null;
    if (!Number.isFinite(e.pointsAwarded)) e.pointsAwarded = 0;
    return e;
  }

  function normalizeSession(s) {
    if (!s || !Array.isArray(s.qids) || !s.qids.length) return null;
    s.entries = s.entries && typeof s.entries === 'object' ? s.entries : {};
    for (const id of Object.keys(s.entries)) normalizeEntry(s.entries[id]);
    s.config = s.config && typeof s.config === 'object' ? s.config : {};
    s.points = Number.isFinite(s.points) ? s.points : 0;
    s.streak = Number.isFinite(s.streak) ? s.streak : 0;
    s.maxStreak = Number.isFinite(s.maxStreak) ? s.maxStreak : 0;
    s.inventory = s.inventory && typeof s.inventory === 'object' ? s.inventory : {};
    for (const key of POWERUP_ORDER) {
      s.inventory[key] = Number.isFinite(Number(s.inventory[key])) ? Number(s.inventory[key]) : 0;
    }
    s.usedPowerups = s.usedPowerups && typeof s.usedPowerups === 'object' ? s.usedPowerups : {};
    s.earnedPowerups = s.earnedPowerups && typeof s.earnedPowerups === 'object' ? s.earnedPowerups : {};
    if (!s.viewQid) { s.viewQid = s.qids[s.index] || s.qids[0]; s.viewAt = Date.now(); }
    if (!Number.isFinite(s.viewAt)) s.viewAt = Date.now();
    s.superArmed = !!s.superArmed;
    s.seen = s.seen && typeof s.seen === 'object' ? s.seen : {};
    return s;
  }

  function canDropPowerup(s, key) {
    const def = POWERUPS[key];
    if (!def) return false;
    if (def.examOnly) return s.mode === 'exam' && s.deadlineAt != null;
    return true;
  }

  function inventoryTotal(s = session) {
    if (!s) return 0;
    return POWERUP_ORDER.reduce((sum, key) => sum + (s.inventory?.[key] || 0), 0);
  }

  function hasUnseenQuestions(s = session) {
    if (!s || !Array.isArray(s.qids)) return false;
    return s.qids.some((id) => !s.seen || !s.seen[id]);
  }

  function rankFor(scorePct) {
    const p = Math.max(0, Math.min(100, Number(scorePct) || 0));
    return RANK_TABLE.find((r) => p >= r.min) || RANK_TABLE[RANK_TABLE.length - 1];
  }

  function powerupSummary(obj) {
    const parts = [];
    for (const key of POWERUP_ORDER) {
      const n = Number(obj?.[key] || 0);
      if (n > 0) parts.push(`${POWERUPS[key].icon} ${POWERUPS[key].name} ×${n}`);
    }
    return parts.join(' · ');
  }

  function showRewardPop({ icon = '🎁', title = '', sub = '', tone = 'reward' } = {}) {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('.reward-pop').forEach((el) => el.remove());
    const el = document.createElement('div');
    el.className = `reward-pop tone-${tone}`;
    el.setAttribute('role', 'status');
    el.innerHTML = `<span class="reward-pop-icon" aria-hidden="true">${esc(icon)}</span><span class="reward-pop-body"><strong>${esc(title)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('is-out'), 1900);
    setTimeout(() => el.remove(), 2300);
  }

  // ---------------------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------------------
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function resolveTheme() {
    const pref = store.settings.theme || 'auto';
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return darkQuery.matches ? 'dark' : 'light';
  }

  function applyTheme() {
    const theme = resolveTheme();
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b0d1c' : '#f5f6fc');
  }

  function toggleTheme() {
    store.settings.theme = resolveTheme() === 'dark' ? 'light' : 'dark';
    saveStore();
    applyTheme();
  }

  // ---------------------------------------------------------------------------
  // Âm thanh (tổng hợp bằng Web Audio API trong assets/js/sound.js)
  // ---------------------------------------------------------------------------
  function isSoundOn() {
    return store.settings.sound !== false;
  }

  function isMusicOn() {
    return store.settings.music !== false;
  }

  function sfxVolumeValue() {
    return clampVolume(store.settings.sfxVolume, DEFAULT_SETTINGS.sfxVolume);
  }

  function musicVolumeValue() {
    return clampVolume(store.settings.musicVolume, DEFAULT_SETTINGS.musicVolume);
  }

  function pushAudioToEngine() {
    const qs = window.QuizSound;
    if (!qs) return;
    if (typeof qs.setSfxEnabled === 'function') qs.setSfxEnabled(isSoundOn());
    else if (typeof qs.setEnabled === 'function') qs.setEnabled(isSoundOn());
    if (typeof qs.setSfxVolume === 'function') qs.setSfxVolume(sfxVolumeValue());
    if (typeof qs.setMusicEnabled === 'function') qs.setMusicEnabled(isMusicOn());
    if (typeof qs.setMusicVolume === 'function') qs.setMusicVolume(musicVolumeValue());
  }

  function updateAudioUi() {
    const sfxOn = isSoundOn();
    const musicOn = isMusicOn();
    const sfxPct = Math.round(sfxVolumeValue() * 100);
    const musicPct = Math.round(musicVolumeValue() * 100);

    const soundBtn = $('#sound-toggle');
    if (soundBtn) {
      soundBtn.classList.toggle('is-off', !sfxOn);
      soundBtn.setAttribute('aria-pressed', sfxOn ? 'true' : 'false');
      soundBtn.setAttribute('aria-label', sfxOn ? 'Tắt âm thanh' : 'Bật âm thanh');
      soundBtn.title = sfxOn ? 'Tắt âm thanh (S)' : 'Bật âm thanh (S)';
    }

    const musicBtn = $('#music-toggle');
    if (musicBtn) {
      musicBtn.classList.toggle('is-off', !musicOn);
      musicBtn.setAttribute('aria-pressed', musicOn ? 'true' : 'false');
      musicBtn.setAttribute('aria-label', musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền');
      musicBtn.title = musicOn ? 'Tắt nhạc nền (N)' : 'Bật nhạc nền (N)';
    }

    const sfxRange = $('#sfx-volume');
    if (sfxRange) sfxRange.value = String(sfxPct);
    const musicRange = $('#music-volume');
    if (musicRange) musicRange.value = String(musicPct);
    const sfxLabel = $('#sfx-volume-label');
    if (sfxLabel) sfxLabel.textContent = `Hiệu ứng · ${sfxPct}%`;
    const musicLabel = $('#music-volume-label');
    if (musicLabel) musicLabel.textContent = `Nhạc nền · ${musicPct}%`;
    const sfxState = $('#sfx-state');
    if (sfxState) {
      sfxState.textContent = sfxOn ? 'Đang bật' : 'Đang tắt';
      sfxState.classList.toggle('is-off', !sfxOn);
    }
    const musicState = $('#music-state');
    if (musicState) {
      musicState.textContent = musicOn ? 'Đang bật' : 'Đang tắt';
      musicState.classList.toggle('is-off', !musicOn);
    }
    $('#sfx-control')?.classList.toggle('is-off', !sfxOn);
    $('#music-control')?.classList.toggle('is-off', !musicOn);
  }

  function applyAudioSettings() {
    pushAudioToEngine();
    updateAudioUi();
  }

  function playSound(name) {
    if (!isSoundOn() || !window.QuizSound) return;
    window.QuizSound.play(name);
  }

  function toggleSound() {
    const next = !isSoundOn();
    store.settings.sound = next;
    saveStore();
    applyAudioSettings();
    if (next) playSound('bookmark');
    showToast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh');
  }

  function toggleMusic() {
    const next = !isMusicOn();
    store.settings.music = next;
    saveStore();
    applyAudioSettings();
    showToast(next ? 'Đã bật nhạc nền' : 'Đã tắt nhạc nền');
  }

  let lastVolumePreview = 0;
  function setChannelVolume(kind, value, preview = false) {
    const fallback = kind === 'sfx' ? DEFAULT_SETTINGS.sfxVolume : DEFAULT_SETTINGS.musicVolume;
    const next = clampVolume(value, fallback);
    if (kind === 'sfx') {
      store.settings.sfxVolume = next;
      if (window.QuizSound && typeof window.QuizSound.setSfxVolume === 'function') window.QuizSound.setSfxVolume(next);
      if (preview && isSoundOn()) {
        const now = Date.now();
        if (now - lastVolumePreview > 110) {
          lastVolumePreview = now;
          playSound('select');
        }
      }
    } else {
      store.settings.musicVolume = next;
      if (window.QuizSound && typeof window.QuizSound.setMusicVolume === 'function') window.QuizSound.setMusicVolume(next);
    }
    saveStore();
    updateAudioUi();
  }

  function setAudioPanel(open) {
    const panel = $('#audio-panel');
    const btn = $('#audio-settings-toggle');
    if (!panel || !btn) return;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('is-active', open);
    if (open) updateAudioUi();
  }

  function closeAudioPanel() {
    const panel = $('#audio-panel');
    if (panel && !panel.hidden) setAudioPanel(false);
  }

  darkQuery.addEventListener('change', () => {
    if ((store.settings.theme || 'auto') === 'auto') applyTheme();
  });

  // ---------------------------------------------------------------------------
  // Tải dữ liệu
  // ---------------------------------------------------------------------------
  async function fetchJson(url) {
    let res;
    // Thêm tem thời gian + no-store để trình duyệt/CDN không trả bản JSON cũ sau khi cập nhật dữ liệu.
    const bust = `${url}${url.includes('?') ? '&' : '?'}_=${Date.now()}`;
    try {
      res = await fetch(bust, { cache: 'no-store' });
    } catch (err) {
      throw new Error(`Không đọc được ${url} (${err.message})`);
    }
    if (!res.ok) throw new Error(`HTTP ${res.status} khi tải ${url}`);
    return res.json();
  }

  async function loadData() {
    const [manifest, blueprint, presetFile, mindmapFile] = await Promise.all([
      fetchJson('assets/data/chapters.json'),
      fetchJson('assets/data/blueprint.json'),
      fetchJson('assets/data/presets.json').catch(() => null),
      fetchJson('assets/data/mindmap.json').catch(() => null),
    ]);
    if (!manifest || !Array.isArray(manifest.chapters)) throw new Error('chapters.json không đúng định dạng.');
    if (!blueprint || !Array.isArray(blueprint.groups)) throw new Error('blueprint.json không đúng định dạng.');
    DATA.chapters = manifest.chapters;
    DATA.available = DATA.chapters.filter((c) => c.status === 'available');
    DATA.blueprint = blueprint;
    DATA.blueprintItems = new Map();
    for (const group of blueprint.groups) {
      for (const item of group.items || []) DATA.blueprintItems.set(item.code, { ...item, groupCode: group.code, groupShort: group.short, groupTitle: group.title });
    }

    await Promise.all(DATA.available.map(async (ch) => {
      const [qFile, hFile] = await Promise.all([
        fetchJson(ch.questionsFile),
        fetchJson(ch.handbookFile),
      ]);
      const questions = (qFile.questions || []).map((q) => ({ ...q, chapter: ch.id }));
      ch.questionCount = questions.length;
      DATA.byChapter.set(ch.id, questions);
      for (const q of questions) DATA.byId.set(q.id, q);
      DATA.handbook.set(ch.id, hFile);
    }));

    for (const ch of DATA.chapters) {
      if (ch.status !== 'available') ch.questionCount = 0;
    }
    DATA.questions = Array.from(DATA.byId.values());
    DATA.totalQuestions = DATA.questions.length;
    DATA.presets = (presetFile && Array.isArray(presetFile.sets) ? presetFile.sets : [])
      .map((p) => ({ ...p, qids: (p.qids || []).filter((id) => DATA.byId.has(id)) }))
      .filter((p) => p.qids.length > 0);
    DATA.mindmap = mindmapFile && Array.isArray(mindmapFile.chapters) ? mindmapFile : null;
  }

  // ---------------------------------------------------------------------------
  // Bộ câu hỏi & tiến độ
  // ---------------------------------------------------------------------------
  function progressOf(qid) {
    return store.progress[qid] || null;
  }

  function isMastered(qid) {
    const p = progressOf(qid);
    return !!p && p.last === 'correct';
  }

  function isBookmarked(qid) {
    return !!store.bookmarks[qid];
  }

  function chapterStats(chapterId) {
    const list = DATA.byChapter.get(chapterId) || [];
    const mastered = list.filter((q) => isMastered(q.id)).length;
    return { total: list.length, mastered, pct: pct(mastered, list.length) };
  }

  function overallStats() {
    let mastered = 0;
    let answered = 0;
    let seen = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of DATA.questions) {
      const p = progressOf(q.id);
      if (!p) continue;
      answered += 1;
      seen += p.seen || 0;
      correct += p.correct || 0;
      wrong += p.wrong || 0;
      if (p.last === 'correct') mastered += 1;
    }
    return {
      total: DATA.totalQuestions,
      answered,
      mastered,
      seen,
      correct,
      wrong,
      accuracy: seen ? Math.round((correct / seen) * 100) : null,
      bookmarks: DATA.questions.filter((q) => isBookmarked(q.id)).length,
      wrongLast: DATA.questions.filter((q) => progressOf(q.id)?.last === 'wrong').length,
      attempts: store.attempts.length,
    };
  }

  function recordAnswer(qid, correct, selected) {
    const prev = progressOf(qid) || { seen: 0, correct: 0, wrong: 0, last: null, lastAt: null };
    prev.seen += 1;
    if (correct) prev.correct += 1;
    else prev.wrong += 1;
    prev.last = correct ? 'correct' : 'wrong';
    prev.lastAt = new Date().toISOString();
    prev.lastSelected = Array.isArray(selected) && selected.length
      ? Array.from(new Set(selected)).sort((a, b) => a - b)
      : null;
    store.progress[qid] = prev;
    saveStore();
  }

  function sourceMatch(q, source) {
    const p = progressOf(q.id);
    switch (source) {
      case 'unmastered': return !p || p.last !== 'correct';
      case 'wrong': return !!p && p.last === 'wrong';
      case 'bookmarked': return isBookmarked(q.id);
      default: return true;
    }
  }

  // ---------------------------------------------------------------------------
  // Điều hướng
  // ---------------------------------------------------------------------------
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '').split('?')[0] || 'home';
    return ROUTES.includes(raw) ? raw : 'home';
  }

  function navigate(route) {
    const target = `#/${route}`;
    if (location.hash === target) handleRoute();
    else location.hash = target;
  }

  function handleRoute() {
    closeAudioPanel();
    const route = parseRoute();
    if (route === 'quiz' && !session) { location.replace('#/home'); return; }
    if (route === 'result' && !lastResult) { location.replace('#/home'); return; }
    if (route !== 'quiz') stopTimer();

    currentRoute = route;
    if (route !== 'quiz') {
      paletteOpen = false;
      document.body.classList.remove('palette-open');
    }
    document.body.dataset.route = route;
    const routeChanged = renderedRoute !== route;
    renderedRoute = route;
    $$('.view').forEach((v) => {
      v.hidden = true;
      v.classList.remove('is-active', 'is-entering');
    });
    const view = document.getElementById(`view-${route}`);
    if (view) {
      view.hidden = false;
      view.classList.add('is-active');
      if (routeChanged) {
        view.classList.add('is-entering');
        clearTimeout(enterTimer);
        enterTimer = setTimeout(() => view.classList.remove('is-entering'), 420);
      }
    }

    $$('.main-nav a').forEach((a) => {
      const nav = a.dataset.nav;
      const active = nav === route
        || (route === 'quiz' && session && nav === session.mode)
        || (route === 'result' && lastResult && nav === lastResult.mode)
        || (route === 'review' && nav === 'progress');
      a.classList.toggle('is-active', !!active);
      if (active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    switch (route) {
      case 'home': renderHome(); break;
      case 'practice': renderSetup('practice'); break;
      case 'exam': renderSetup('exam'); break;
      case 'quiz': renderQuiz(); break;
      case 'result': renderResult(); break;
      case 'handbook': renderHandbook(); break;
      case 'map': renderMap(); break;
      case 'progress': renderProgress(); break;
      case 'review': renderReview(); break;
      default: renderHome();
    }
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (err) { window.scrollTo(0, 0); }
  }

  // ---------------------------------------------------------------------------
  // Modal & toast
  // ---------------------------------------------------------------------------
  function confirmDialog({ title, body, confirmLabel = 'Đồng ý', cancelLabel = 'Hủy', danger = false }) {
    return new Promise((resolve) => {
      const dlg = $('#modal');
      if (!dlg || typeof dlg.showModal !== 'function') {
        resolve(window.confirm(`${title}\n\n${body}`));
        return;
      }
      $('#modal-title').textContent = title;
      $('#modal-body').textContent = body;
      const okBtn = $('#modal-confirm');
      const cancelBtn = $('#modal-cancel');
      okBtn.textContent = confirmLabel;
      cancelBtn.textContent = cancelLabel;
      okBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
      cancelBtn.className = 'btn btn-ghost';
      modalResolve = resolve;
      dlg.returnValue = '';
      dlg.showModal();
    });
  }

  function bindModal() {
    const dlg = $('#modal');
    if (!dlg) return;
    $('#modal-confirm').addEventListener('click', () => dlg.close('confirm'));
    $('#modal-cancel').addEventListener('click', () => dlg.close('cancel'));
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close('cancel');
    });
    dlg.addEventListener('close', () => {
      const resolver = modalResolve;
      modalResolve = null;
      if (resolver) resolver(dlg.returnValue === 'confirm');
    });
  }

  function showToast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  // ---------------------------------------------------------------------------
  // Banner phiên làm dở
  // ---------------------------------------------------------------------------
  function resumeBannerHtml() {
    if (!session) return '';
    const total = session.qids.length;
    const answered = session.qids.filter((id) => (session.entries[id]?.selected?.length || 0) > 0).length;
    const isExam = session.mode === 'exam';
    return `
      <div class="resume-banner">
        <p>Bạn có bài ${isExam ? 'thi thử' : 'luyện tập'} đang làm dở — đã trả lời ${answered}/${total} câu.</p>
        <div class="resume-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="resume-session">Tiếp tục làm bài</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="discard-session">Bỏ bài này</button>
        </div>
      </div>`;
  }

  async function handleBannerAction(action) {
    if (action === 'resume-session') {
      navigate('quiz');
      return true;
    }
    if (action === 'discard-session') {
      const ok = await confirmDialog({
        title: 'Bỏ bài đang làm dở?',
        body: 'Tiến độ của bài làm hiện tại sẽ bị xóa và không thể khôi phục.',
        confirmLabel: 'Bỏ bài',
        cancelLabel: 'Làm tiếp',
        danger: true,
      });
      if (ok) {
        stopTimer();
        session = null;
        saveSession();
        showToast('Đã bỏ bài đang làm dở.');
        handleRoute();
      }
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Trang chủ
  // ---------------------------------------------------------------------------
  function renderChapterCard(ch) {
    if (ch.status === 'available') {
      const stats = chapterStats(ch.id);
      return `
        <article class="chapter-card">
          <div class="chapter-card-top">
            <div>
              <div class="chapter-num">${pad2(Number(ch.number) || ch.id)}</div>
              <p class="chapter-kicker">${chapterOrdinal(ch)} · ${ch.questionCount} câu hỏi</p>
            </div>
            <span class="badge badge-available">Đã mở</span>
          </div>
          <h3 class="chapter-title">${esc(ch.title)}</h3>
          <p class="chapter-desc">${esc(ch.description)}</p>
          <div class="chapter-progress">
            <div class="bar"><span style="width:${stats.pct}%"></span></div>
            <div class="chapter-progress-meta"><span>Đã nắm ${stats.mastered}/${stats.total} câu</span><span>${stats.pct}%</span></div>
          </div>
          <div class="chapter-actions">
            <button type="button" class="btn btn-primary btn-sm" data-action="practice-chapter" data-chapter="${ch.id}">Luyện chương này</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="exam-chapter" data-chapter="${ch.id}">Thi thử</button>
          </div>
        </article>`;
    }
    return `
      <article class="chapter-card is-planned">
        <div class="chapter-card-top">
          <div>
            <div class="chapter-num">${pad2(Number(ch.number) || ch.id)}</div>
            <p class="chapter-kicker">Chương ${esc(ch.number)} · Sắp biên soạn</p>
          </div>
          <span class="badge badge-planned">Đang biên soạn</span>
        </div>
        <h3 class="chapter-title">${esc(ch.title)}</h3>
        <p class="chapter-desc">${esc(ch.description)}</p>
        <div class="chapter-actions">
          <a class="btn btn-ghost btn-sm" href="${esc(ch.pdf)}" target="_blank" rel="noopener">Đọc PDF gốc ↗</a>
        </div>
      </article>`;
  }

  function blueprintMatrixHtml() {
    if (!DATA.blueprint) return '';
    return `<div class="blueprint-grid">${DATA.blueprint.groups.map((group) => {
      const rows = (group.items || []).map((item) => {
        const bank = DATA.questions.filter((q) => q.lo === item.code).length;
        const assessed = item.assessed !== false && (item.count || 0) > 0;
        return `<li class="bp-row ${assessed ? '' : 'is-off'}">
          <div class="bp-row-main"><span class="bp-code">${esc(item.code)}</span><span>${esc(item.short || item.title)}</span></div>
          <span class="bp-count">${assessed ? `${item.count} câu` : '0 câu'}<small> · kho ${bank}</small></span>
        </li>`;
      }).join('');
      const shortTitle = (group.short || '').replace(/^[A-Z0-9.]+\s*·\s*/, '') || group.title;
      return `<article class="bp-card${group.count ? '' : ' is-off'}">
        <div class="bp-card-head"><span class="bp-group-code">${esc(group.code)}</span><span class="bp-total">${group.count ? `${group.count} câu` : 'Ngoài đề thi'}</span></div>
        <h3 class="bp-title">${esc(shortTitle)}</h3>
        <ul class="bp-rows">${rows}</ul>
      </article>`;
    }).join('')}</div>`;
  }

  function presetCardHtml(p, compact = false) {
    const count = p.qids.length;
    const mins = p.durationMin || Math.round(count * 1.25);
    return `<article class="preset-card${compact ? ' is-compact' : ''}">
      <div class="preset-card-head">
        <span class="badge badge-preset">${esc(p.badge || 'Bộ đề')}</span>
        <span class="preset-meta">${count} câu · ${mins} phút</span>
      </div>
      <h3 class="preset-title">${esc(p.title)}</h3>
      <p class="preset-desc">${esc(p.description || '')}</p>
      <div class="preset-actions">
        <button type="button" class="btn btn-accent btn-sm" data-action="preset-exam" data-preset="${esc(p.id)}">Thi tính giờ</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="preset-practice" data-preset="${esc(p.id)}">Luyện có giải thích</button>
      </div>
    </article>`;
  }

  function presetListHtml(compact = false) {
    if (!DATA.presets.length) return '';
    return `<div class="preset-grid">${DATA.presets.map((p) => presetCardHtml(p, compact)).join('')}</div>`;
  }

  function dcmhFactsHtml() {
    return `<section class="dcmh-strip" aria-label="Thông tin đề cương SP1035">
      <div class="dcmh-item">
        <span class="dcmh-kicker">Thi kết thúc môn</span>
        <strong>Trắc nghiệm · 50 phút</strong>
        <small>Chấm máy, không sử dụng tài liệu — trọng số 50%</small>
      </div>
      <div class="dcmh-item">
        <span class="dcmh-kicker">Cấu trúc điểm</span>
        <strong>20% · 30% · 50%</strong>
        <small>Khác (Chuyên cần 10% + Tự luận 10%) · BTL 30% · Thi 50%</small>
      </div>
      <div class="dcmh-item">
        <span class="dcmh-kicker">Điều kiện dự thi</span>
        <strong>BTL &gt; 0 · Chuyên cần ≥ 80%</strong>
        <small>Điểm đạt học phần từ 4,0/10 (khóa từ 2021) · hoàn thành LMS</small>
      </div>
      <div class="dcmh-item">
        <span class="dcmh-kicker">Phân bổ lý thuyết</span>
        <strong>24 tiết · 7 chương</strong>
        <small>C1 3 · C2 4 · C3 4 · C4 4 · C5 2 · C6 4 · C7 3 tiết</small>
      </div>
    </section>`;
  }

  function renderHome() {
    const view = $('#view-home');
    const stats = overallStats();
    const acc = stats.accuracy == null ? '—' : `${stats.accuracy}%`;
    const accHint = stats.seen ? `${stats.correct}/${stats.seen} lượt trả lời đúng` : 'Chưa có dữ liệu';
    const recent = store.attempts.slice(0, 4);
    const bp = DATA.blueprint;
    const totalQuestions = DATA.totalQuestions;
    const passMark = bp ? (bp.passThreshold || PASS_DEFAULT) : PASS_DEFAULT;

    const recentHtml = recent.length
      ? `<div class="recent-list">${recent.map((a) => {
          const good = a.passed != null ? a.passed : a.scorePct >= passMark;
          return `<div class="recent-item">
            <div class="recent-main">
              <strong>${esc(modeLabelFor(a))} · ${a.correct}/${a.total} câu đúng</strong>
              <small>${formatDateTime(a.date)} · ${(a.chapters || []).map((id) => chapterName(id)).join(', ') || 'Nhiều chương'}</small>
            </div>
            <span class="recent-score ${good ? 'is-good' : 'is-bad'}">${a.scorePct}%</span>
          </div>`;
        }).join('')}</div>`
      : '<p class="empty-state">Chưa có lượt làm bài nào. Hãy bắt đầu với một bộ luyện tập ngắn hoặc bài thi cuối kỳ mô phỏng để xem tiến độ tại đây.</p>';

    view.innerHTML = `
      <div class="view-inner">
        <section class="hero">
          <div class="hero-copy">
            <p class="eyebrow">Chủ nghĩa xã hội khoa học · SP1035</p>
            <h1 id="home-title">Ôn đúng trọng tâm.<br><em>Nắm chắc từng chương.</em></h1>
            <p class="lead">Ngân hàng <strong>${totalQuestions} câu hỏi trắc nghiệm</strong> bám sát đề cương &amp; chuẩn đầu ra môn <strong>Chủ nghĩa xã hội khoa học</strong> (HCMUT – SP1035): gồm <strong>bộ đề HK261</strong>, đề các kì trước và câu biên soạn theo 7 chương, giải thích chi tiết. Luyện theo chương, ôn câu sai, xem mindmap, tra sổ tay và mô phỏng <strong>bài thi cuối kỳ ${bp ? bp.totalQuestions : 40} câu / ${bp ? bp.durationMin : 50} phút</strong>.</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-primary btn-lg" data-action="go" data-route="exam">Thi cuối kỳ mô phỏng →</button>
              <button type="button" class="btn btn-ghost btn-lg" data-action="go" data-route="practice">Luyện theo chương</button>
            </div>
            <div class="hero-meta">
              <span>${totalQuestions} câu · 7 chương</span>
              <span>Thi cuối kỳ ${bp ? bp.totalQuestions : 40} câu / ${bp ? bp.durationMin : 50} phút</span>
              <span>Giải thích chi tiết, lưu tiến độ trên thiết bị</span>
            </div>
          </div>
          <div class="soar-wrap" aria-hidden="true">
            <div class="soar-card">
              <div class="soar-head">
                <span>Đề cương SP1035 · HK261</span>
                <span class="badge badge-neutral">50 phút</span>
              </div>
              <ol class="soar-steps">
                <li><span class="soar-letter is-pct">20%</span><div><strong>Bài tập (Khác)</strong><small>Chuyên cần 10% · Tự luận 10%</small></div><span class="soar-chapter">Cột 1</span></li>
                <li><span class="soar-letter is-pct">30%</span><div><strong>Bài tập lớn</strong><small>Tiểu luận nhóm · nộp trước kết thúc 1–2 tuần</small></div><span class="soar-chapter">Cột 2</span></li>
                <li><span class="soar-letter is-pct">50%</span><div><strong>Thi kết thúc môn</strong><small>Trắc nghiệm 50 phút · không tài liệu</small></div><span class="soar-chapter">Cột 3</span></li>
                <li><span class="soar-letter">7</span><div><strong>Chương · 24 tiết</strong><small>C1 3 · C2 4 · C3 4 · C4 4 · C5 2 · C6 4 · C7 3</small></div><span class="soar-chapter">Ôn tập</span></li>
              </ol>
              <p class="soar-foot">Thi thử mô phỏng 40 câu / 50 phút, bám ma trận chuẩn đầu ra từng chương (CĐR).</p>
            </div>
            <div class="soar-chip"><b>${totalQuestions}</b> câu · 7 chương</div>
          </div>
        </section>

        <section class="stats-strip" aria-label="Thống kê học tập của bạn">
          <div class="stat-card">
            <div class="stat-value">${totalQuestions}<small> câu</small></div>
            <div class="stat-label">Ngân hàng câu hỏi</div>
            <div class="stat-hint">${DATA.available.length}/${DATA.chapters.length} chương đã mở</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.mastered}<small>/${totalQuestions}</small></div>
            <div class="stat-label">Câu đã nắm</div>
            <div class="stat-hint">Trả lời đúng ở lần làm gần nhất</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${acc}</div>
            <div class="stat-label">Độ chính xác</div>
            <div class="stat-hint">${accHint}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.attempts}<small> lượt</small></div>
            <div class="stat-label">Bài đã hoàn thành</div>
            <div class="stat-hint">Luyện tập, thi thử &amp; thi cuối kỳ</div>
          </div>
        </section>

        ${resumeBannerHtml()}
        ${dcmhFactsHtml()}

        ${DATA.presets.length ? `
        <section class="section">
          <div class="section-head">
            <div>
              <p class="eyebrow" style="margin-bottom:6px">Đề thật kì này</p>
              <h2 class="section-title">Bộ đề HK261 gốc</h2>
              <p class="section-sub">Các bài kiểm tra trắc nghiệm đã thu thập từ HK261 (3 đề 20 câu / 25 phút + bài giới thiệu môn học). Thi tính giờ như trên lớp hoặc luyện có giải thích ngay.</p>
            </div>
            <a class="section-link" href="#/exam">Thi đề tự chọn →</a>
          </div>
          ${presetListHtml()}
        </section>` : ''}

        <section class="section">
          <div class="section-head">
            <div>
              <p class="eyebrow" style="margin-bottom:6px">Ma trận ôn thi</p>
              <h2 class="section-title">Ma trận đề thi cuối kỳ</h2>
              <p class="section-sub">${esc(bp ? bp.examFormat : '')} Đề mô phỏng bốc ngẫu nhiên đúng số câu mỗi mục tiêu chuẩn đầu ra (CĐR) từ ngân hàng ${totalQuestions} câu, bảo đảm bao quát mọi phần của đề cương.</p>
            </div>
            <button type="button" class="btn btn-accent" data-action="go" data-route="exam">Vào thi cuối kỳ →</button>
          </div>
          ${blueprintMatrixHtml()}
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">Chương học</h2>
              <p class="section-sub">7 chương theo đề cương (C1–C7). Mỗi chương có ngân hàng câu hỏi riêng, thanh tiến độ “đã nắm” và lối tắt luyện tập / thi thử.</p>
            </div>
            <a class="section-link" href="#/handbook">Mở sổ tay ôn tập →</a>
          </div>
          <div class="chapter-grid">${DATA.chapters.map(renderChapterCard).join('')}</div>
        </section>

        <section class="section home-lower">
          <div>
            <div class="section-head">
              <div>
                <h2 class="section-title">Ôn nhanh</h2>
                <p class="section-sub">Các lối tắt dựa trên tiến độ học của bạn.</p>
              </div>
            </div>
            <div class="quick-grid">
              <button type="button" class="quick-card" data-action="go" data-route="review">
                <span><strong>Đọc lại câu đã làm</strong><small>${stats.answered ? 'Xem lại câu đúng / sai, đáp án đúng và giải thích' : 'Làm vài câu rồi quay lại đây để đọc lại nhé'}</small></span>
                <span class="quick-count">${stats.answered}</span>
              </button>
              <button type="button" class="quick-card" data-action="quick-wrong" ${stats.wrongLast ? '' : 'disabled'}>
                <span><strong>Ôn câu làm sai</strong><small>${stats.wrongLast ? 'Làm lại các câu trả lời sai ở lần gần nhất' : 'Chưa có câu nào sai — hãy luyện một bộ trước nhé'}</small></span>
                <span class="quick-count">${stats.wrongLast}</span>
              </button>
              <button type="button" class="quick-card" data-action="quick-bookmarks" ${stats.bookmarks ? '' : 'disabled'}>
                <span><strong>Câu đã đánh dấu</strong><small>${stats.bookmarks ? 'Ôn lại những câu bạn đã gắn cờ ★' : 'Đánh dấu câu hỏi khi làm bài để xem lại sau'}</small></span>
                <span class="quick-count">${stats.bookmarks}</span>
              </button>
              <button type="button" class="quick-card" data-action="go" data-route="map">
                <span><strong>Mindmap 7 chương</strong><small>Sơ đồ tư duy tương tác: toàn cảnh → chi tiết từng chương</small></span>
                <span class="quick-count">↗</span>
              </button>
              <button type="button" class="quick-card" data-action="go" data-route="handbook">
                <span><strong>Sổ tay ôn tập</strong><small>Tóm tắt ý chính, quy tắc nhanh, cạm bẫy và thuật ngữ của 7 chương</small></span>
                <span class="quick-count">↗</span>
              </button>
            </div>
          </div>
          <div>
            <div class="section-head">
              <div>
                <h2 class="section-title">Lượt làm gần đây</h2>
                <p class="section-sub">Lịch sử được lưu trên trình duyệt này.</p>
              </div>
              <a class="section-link" href="#/progress">Xem tất cả →</a>
            </div>
            ${recentHtml}
          </div>
        </section>
      </div>`;
  }

  function quickPracticeFromPool(pool, source) {
    if (!pool.length) {
      showToast('Không có câu hỏi phù hợp.');
      return;
    }
    const qids = shuffle(pool.map((q) => q.id));
    const chapters = Array.from(new Set(qids.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);
    beginNewSession(buildSession('practice', qids, {
      chapters, source: source || 'all', difficulty: 'all', threshold: PASS_DEFAULT, timeLimitSec: null,
    }));
  }

  function startPreset(presetId, mode) {
    const p = DATA.presets.find((x) => x.id === presetId);
    if (!p) { showToast('Không tìm thấy bộ đề.'); return; }
    const qids = mode === 'exam' ? p.qids.slice() : shuffle(p.qids.slice());
    const chapters = p.chapters && p.chapters.length
      ? p.chapters.slice()
      : Array.from(new Set(qids.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);
    const timeLimitSec = mode === 'exam' ? (p.durationMin || Math.round(qids.length * 1.25)) * 60 : null;
    beginNewSession(buildSession(mode, qids, {
      chapters, source: 'preset', difficulty: 'all',
      threshold: p.passThreshold ?? PASS_DEFAULT, timeLimitSec,
      presetId: p.id, presetTitle: p.title,
    }));
  }

  async function handleHomeAction(action, btn) {
    if (await handleBannerAction(action)) return;
    if (action === 'go') {
      navigate(btn.dataset.route);
      return;
    }
    if (action === 'preset-exam' || action === 'preset-practice') {
      startPreset(btn.dataset.preset, action === 'preset-exam' ? 'exam' : 'practice');
      return;
    }
    if (action === 'practice-chapter') {
      const chId = Number(btn.dataset.chapter);
      const pool = (DATA.byChapter.get(chId) || []).slice();
      quickPracticeFromPool(pool, 'all');
      return;
    }
    if (action === 'exam-chapter') {
      const chId = Number(btn.dataset.chapter);
      const pool = shuffle((DATA.byChapter.get(chId) || []).slice());
      const picked = pool.slice(0, Math.min(30, pool.length));
      if (!picked.length) return;
      const qids = picked.map((q) => q.id);
      beginNewSession(buildSession('exam', qids, {
        chapters: [chId], source: 'all', difficulty: 'all', threshold: PASS_DEFAULT, timeLimitSec: Math.round(qids.length * 75),
      }));
      return;
    }
    if (action === 'quick-wrong') {
      const pool = DATA.questions.filter((q) => progressOf(q.id)?.last === 'wrong');
      quickPracticeFromPool(pool, 'wrong');
      return;
    }
    if (action === 'quick-bookmarks') {
      const pool = DATA.questions.filter((q) => isBookmarked(q.id));
      quickPracticeFromPool(pool, 'bookmarked');
    }
  }

  // ---------------------------------------------------------------------------
  // Thiết lập luyện tập / thi thử
  // ---------------------------------------------------------------------------
  const COUNT_CHOICES = {
    practice: [10, 20, 30, 50, 'all'],
    exam: [20, 30, 40, 50, 'all'],
  };
  const TIME_CHOICES = [
    { value: 'auto', label: 'Tự động' },
    { value: '15', label: '15 phút' },
    { value: '25', label: '25 phút' },
    { value: '40', label: '40 phút' },
    { value: '50', label: '50 phút' },
    { value: '60', label: '60 phút' },
    { value: 'none', label: 'Không giới hạn' },
  ];
  const THRESHOLD_CHOICES = [50, 60, 70, 80];
  const SOURCES = ['all', 'unmastered', 'wrong', 'bookmarked'];
  const DIFFICULTIES = ['all', 'easy', 'medium', 'hard'];
  const AUTO_SEC_PER_QUESTION = 75; // 20 câu = 25 phút, 40 câu = 50 phút — theo nhịp đề BKEL/đề thi

  function setupState(mode) {
    if (!setupStates[mode]) {
      setupStates[mode] = {
        source: 'all',
        origin: 'all',
        chapters: new Set(DATA.available.map((c) => c.id)),
        difficulty: 'all',
        count: mode === 'practice' ? 20 : 40,
        time: 'auto',
        threshold: PASS_DEFAULT,
        shuffle: true,
      };
    }
    const st = setupStates[mode];
    for (const id of Array.from(st.chapters)) {
      if (!DATA.available.some((c) => c.id === id)) st.chapters.delete(id);
    }
    return st;
  }

  function baseFilter(st, overrides = {}) {
    const source = overrides.source ?? st.source;
    const origin = overrides.origin ?? st.origin ?? 'all';
    const difficulty = overrides.difficulty ?? st.difficulty;
    const chapters = overrides.chapters ?? st.chapters;
    return DATA.questions.filter((q) => {
      if (!chapters.has(q.chapter)) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      if (origin && origin !== 'all' && q.source !== origin) return false;
      return sourceMatch(q, source);
    });
  }

  function countFor(setKey, value, st) {
    if (setKey === 'source') return baseFilter(st, { source: value }).length;
    if (setKey === 'origin') return baseFilter(st, { origin: value }).length;
    if (setKey === 'difficulty') return baseFilter(st, { difficulty: value }).length;
    return 0;
  }

  function finalExamCardHtml() {
    const bp = DATA.blueprint;
    if (!bp) return '';
    const items = assessedBlueprintItems();
    const groups = (bp.groups || []).filter((g) => g.count > 0);
    return `<section class="final-card" aria-labelledby="final-card-title">
      <div class="final-card-main">
        <p class="eyebrow">Đề chuẩn · Thi cuối kỳ</p>
        <h2 id="final-card-title" class="final-card-title">Thi cuối kỳ mô phỏng: ${bp.totalQuestions} câu / ${bp.durationMin} phút</h2>
        <p class="final-card-desc">${esc(bp.examFormat)}</p>
        <div class="final-facts">
          <span class="fact"><b>${bp.totalQuestions}</b> câu hỏi</span>
          <span class="fact"><b>${bp.durationMin}</b> phút</span>
          <span class="fact"><b>${items.length}</b> mục tiêu CĐR</span>
          <span class="fact">Rút từ <b>${DATA.totalQuestions}</b> câu trong ngân hàng</span>
        </div>
        <div class="final-actions">
          <button type="button" class="btn btn-accent btn-lg" data-action="start-final">Bắt đầu thi cuối kỳ →</button>
          <span class="final-note">Đồng hồ ${bp.durationMin}:00 chạy ngay khi bắt đầu; hết giờ tự động nộp bài. Trong lúc làm không hiện đáp án.</span>
        </div>
      </div>
      <div class="final-card-side" aria-hidden="true">
        <div class="final-big">${bp.totalQuestions}<small> câu</small></div>
        <div class="final-time">${pad2(bp.durationMin)}:00</div>
        <p>${esc(groups.map((g) => `${g.code} ×${g.count}`).join(' · '))}</p>
      </div>
    </section>`;
  }

  function renderSetup(mode) {
    const view = document.getElementById(`view-${mode}`);
    const isPractice = mode === 'practice';
    view.innerHTML = `
      <div class="view-inner">
        <header class="page-head">
          <p class="eyebrow">${isPractice ? 'Luyện tập' : 'Thi thử'}</p>
          <h1 id="${mode}-title" class="page-title">${isPractice ? 'Thiết kế buổi luyện tập' : 'Thi cuối kỳ &amp; thi thử'}</h1>
          <p class="page-lead">${isPractice
            ? `Chọn nguồn câu hỏi, chương, nguồn gốc câu và độ khó từ ngân hàng ${DATA.totalQuestions} câu. Ở chế độ luyện tập, mỗi câu được chấm ngay kèm đáp án đúng và giải thích chi tiết.`
            : `Mô phỏng bài thi cuối kỳ theo đúng ma trận chuẩn đầu ra (${DATA.blueprint ? DATA.blueprint.totalQuestions : 40} câu / ${DATA.blueprint ? DATA.blueprint.durationMin : 50} phút), làm bộ đề HK261 gốc, hoặc tự thiết kế một bài thi thử với số câu, chương và thời gian tùy chọn.`}</p>
        </header>
        ${resumeBannerHtml()}
        ${isPractice ? '' : `${finalExamCardHtml()}
        ${DATA.presets.length ? `<section class="section preset-section">
          <div class="section-head">
            <div>
              <p class="eyebrow" style="margin-bottom:6px">Đề đã thu thập · HK261</p>
              <h2 class="section-title" style="font-size:1.5rem">Làm bộ đề HK261 gốc</h2>
              <p class="section-sub">3 đề 20 câu / 25 phút và bài giới thiệu môn học — thi tính giờ hoặc luyện có giải thích ngay.</p>
            </div>
          </div>
          ${presetListHtml(true)}
        </section>` : ''}
        <div class="setup-divider"><span>Tự thiết kế bài thi thử khác</span></div>`}
        <div class="setup-layout">
          <div class="setup-main" id="setup-form-${mode}"></div>
          <aside class="summary-card" id="setup-summary-${mode}" aria-live="polite"></aside>
        </div>
        <div class="setup-bar" id="setup-bar-${mode}" aria-live="polite"></div>
      </div>`;
    renderSetupForm(mode);
  }

  function chip(label, active, attrs, extra = '') {
    return `<button type="button" class="chip ${active ? 'is-active' : ''}" aria-pressed="${active}" ${attrs}>${label}${extra ? ` <span class="chip-count">${extra}</span>` : ''}</button>`;
  }

  function renderSetupForm(mode) {
    const st = setupState(mode);
    const isPractice = mode === 'practice';
    const form = document.getElementById(`setup-form-${mode}`);
    const summaryEl = document.getElementById(`setup-summary-${mode}`);
    if (!form || !summaryEl) return;

    const sourceChips = SOURCES.map((s) => chip(esc(SOURCE_LABELS[s]), st.source === s,
      `data-set="source" data-value="${s}"`, countFor('source', s, st))).join('');

    const originChips = ORIGINS.map((o) => chip(esc(ORIGIN_LABELS[o]), st.origin === o,
      `data-set="origin" data-value="${o}"`, countFor('origin', o, st))).join('');

    const chapterChips = DATA.available.map((ch) => chip(
      esc(chapterChipLabel(ch)), st.chapters.has(ch.id),
      `data-set="chapter" data-value="${ch.id}"`, (DATA.byChapter.get(ch.id) || []).length,
    )).join('');

    const difficultyChips = DIFFICULTIES.map((d) => chip(
      d === 'all' ? 'Tất cả' : DIFF_LABELS[d], st.difficulty === d,
      `data-set="difficulty" data-value="${d}"`, countFor('difficulty', d, st),
    )).join('');

    const countChips = COUNT_CHOICES[mode].map((c) => chip(
      c === 'all' ? 'Tất cả' : `${c} câu`, st.count === c,
      `data-set="count" data-value="${c}"`,
    )).join('');

    const timeChips = TIME_CHOICES.map((t) => chip(esc(t.label), st.time === t.value,
      `data-set="time" data-value="${t.value}"`)).join('');

    const thresholdChips = THRESHOLD_CHOICES.map((v) => chip(`${v}%`, st.threshold === v,
      `data-set="threshold" data-value="${v}"`)).join('');

    const planned = DATA.chapters.filter((c) => c.status !== 'available');

    form.innerHTML = `
      <section class="form-block">
        <h2 class="form-label"><span class="form-label-left"><span class="step-num">1</span>Nguồn câu hỏi</span></h2>
        <p class="form-help">Ưu tiên ôn lại những câu bạn chưa nắm hoặc hay làm sai.</p>
        <div class="chip-row">${sourceChips}</div>
        <h2 class="form-label" style="margin-top:18px"><span class="form-label-left"><span class="step-num">1b</span>Nguồn gốc câu</span></h2>
        <p class="form-help">Lọc theo nơi câu hỏi được thu thập: đề HK261 kì này, đề các kì trước (HK221, HK211) hoặc câu biên soạn thêm.</p>
        <div class="chip-row">${originChips}</div>
      </section>

      <section class="form-block">
        <h2 class="form-label"><span class="form-label-left"><span class="step-num">2</span>Chương học</span></h2>
        <p class="form-help">${planned.length ? `${planned.map((c) => chapterChipLabel(c)).join(', ')} chưa có ngân hàng câu hỏi và sẽ xuất hiện khi được biên soạn xong.` : `Chọn một hoặc nhiều chương trong ${DATA.available.length} chương theo đề cương.`}</p>
        <div class="chip-row">
          ${chapterChips}
          <button type="button" class="chip chip-util" data-set="chapters-all">Chọn tất cả</button>
          <button type="button" class="chip chip-util" data-set="chapters-none">Bỏ chọn</button>
        </div>
      </section>

      <section class="form-block">
        <h2 class="form-label"><span class="form-label-left"><span class="step-num">3</span>Độ khó</span></h2>
        <p class="form-help">Lọc câu hỏi theo mức độ: dễ, trung bình hoặc khó.</p>
        <div class="chip-row">${difficultyChips}</div>
      </section>

      <section class="form-block">
        <h2 class="form-label"><span class="form-label-left"><span class="step-num">4</span>Số câu hỏi</span></h2>
        <p class="form-help">Nếu số câu chọn nhiều hơn số câu phù hợp, hệ thống sẽ dùng toàn bộ số câu hiện có.</p>
        <div class="chip-row">${countChips}</div>
        ${isPractice ? '' : `
          <h2 class="form-label" style="margin-top:18px"><span class="form-label-left"><span class="step-num">5</span>Thời gian làm bài</span></h2>
          <p class="form-help">“Tự động” tương ứng 1,25 phút/câu: 20 câu = 25 phút, 40 câu = 50 phút (giống nhịp đề thi).</p>
          <div class="chip-row">${timeChips}</div>
          <h2 class="form-label" style="margin-top:18px"><span class="form-label-left"><span class="step-num">6</span>Ngưỡng đạt</span></h2>
          <p class="form-help">Bài thi được xem là đạt khi tỷ lệ câu đúng đạt ngưỡng này.</p>
          <div class="chip-row">${thresholdChips}</div>`}
        <label class="switch-row" for="shuffle-toggle-${mode}">
          <span>Trộn thứ tự câu hỏi</span>
          <input type="checkbox" class="shuffle-toggle" id="shuffle-toggle-${mode}" ${st.shuffle ? 'checked' : ''}>
          <span class="switch" aria-hidden="true"></span>
        </label>
      </section>`;

    renderSetupSummary(mode);
  }

  function renderSetupSummary(mode) {
    const st = setupState(mode);
    const isPractice = mode === 'practice';
    const summary = document.getElementById(`setup-summary-${mode}`);
    if (!summary) return;

    const pool = baseFilter(st);
    const actual = st.count === 'all' ? pool.length : Math.min(st.count, pool.length);
    const chapterText = st.chapters.size
      ? DATA.chapters.filter((c) => st.chapters.has(c.id)).map((c) => c.number).join(', ')
      : 'Chưa chọn';

    let timeText = '';
    if (!isPractice) {
      const limit = st.time === 'auto' ? actual * AUTO_SEC_PER_QUESTION : st.time === 'none' ? null : Number(st.time) * 60;
      timeText = limit == null ? 'Không giới hạn' : formatCountdown(limit);
    }

    const body = actual
      ? `<ul class="summary-list">
          <li><span>Chương</span><b>${esc(chapterText)}</b></li>
          <li><span>Nguồn câu</span><b>${esc(SOURCE_LABELS[st.source])}</b></li>
          <li><span>Gốc câu</span><b>${esc(ORIGIN_LABELS[st.origin || 'all'])}</b></li>
          <li><span>Độ khó</span><b>${st.difficulty === 'all' ? 'Tất cả' : DIFF_LABELS[st.difficulty]}</b></li>
          <li><span>Rút từ</span><b>${pool.length} câu phù hợp</b></li>
          ${isPractice ? '' : `<li><span>Thời gian</span><b>${esc(timeText)}</b></li>
          <li><span>Ngưỡng đạt</span><b>${st.threshold}%</b></li>`}
        </ul>
        <button type="button" class="btn btn-accent btn-lg btn-block" data-action="start-quiz">${isPractice ? 'Bắt đầu luyện tập →' : 'Bắt đầu thi →'}</button>
        <p class="setup-note">${isPractice
          ? 'Mỗi câu được chấm ngay sau khi bạn chọn đáp án. Bạn có thể đánh dấu ★ câu hỏi để xem lại sau.'
          : 'Trong lúc làm bài sẽ không hiện đáp án. Hết giờ hệ thống tự động nộp bài; kết quả và giải thích hiện sau khi nộp.'}</p>`
      : `<p class="empty-state">Không có câu hỏi nào khớp bộ lọc hiện tại. Hãy thử chọn nguồn “Tất cả câu hỏi”, bỏ lọc độ khó hoặc chọn thêm chương.</p>
        <button type="button" class="btn btn-accent btn-lg btn-block" data-action="start-quiz" disabled>${isPractice ? 'Bắt đầu luyện tập' : 'Bắt đầu thi'}</button>`;

    summary.innerHTML = `
      <p class="eyebrow">Sẵn sàng</p>
      <div class="summary-num">${actual}<small>/${pool.length} câu</small></div>
      <p class="summary-sub">${actual ? `${MODE_LABELS[mode]} · ${st.shuffle ? 'câu hỏi được trộn ngẫu nhiên' : 'giữ nguyên thứ tự giáo trình'}` : 'Chưa có câu hỏi phù hợp'}</p>
      ${body}`;

    const bar = document.getElementById(`setup-bar-${mode}`);
    if (bar) {
      bar.innerHTML = `
        <div class="setup-bar-info">
          <span>Sẵn sàng</span>
          <strong>${actual}<small>/${pool.length} câu</small></strong>
        </div>
        <button type="button" class="btn btn-accent" data-action="start-quiz" ${actual ? '' : 'disabled'}>${isPractice ? 'Bắt đầu luyện tập →' : 'Bắt đầu thi →'}</button>`;
    }
  }

  async function handleSetupAction(mode, action, btn) {
    if (await handleBannerAction(action)) return;
    const st = setupState(mode);
    if (action === 'start-quiz') {
      startFromSetup(mode);
    } else if (action === 'start-final') {
      startFinalExam();
    } else if (action === 'preset-exam' || action === 'preset-practice') {
      startPreset(btn.dataset.preset, action === 'preset-exam' ? 'exam' : 'practice');
    } else if (action === 'reset-filters') {
      setupStates[mode] = null;
      renderSetup(mode);
    }
    void st;
  }

  function bindSetupEvents(mode) {
    const view = document.getElementById(`view-${mode}`);
    view.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set], [data-action]');
      if (!btn || btn.disabled) return;
      const st = setupState(mode);
      if (btn.dataset.set) {
        const { set, value } = btn.dataset;
        if (set === 'source') st.source = value;
        else if (set === 'origin') st.origin = value;
        else if (set === 'difficulty') st.difficulty = value;
        else if (set === 'count') st.count = value === 'all' ? 'all' : Number(value);
        else if (set === 'time') st.time = value;
        else if (set === 'threshold') st.threshold = Number(value);
        else if (set === 'chapter') {
          const id = Number(value);
          if (st.chapters.has(id)) st.chapters.delete(id);
          else st.chapters.add(id);
        } else if (set === 'chapters-all') {
          st.chapters = new Set(DATA.available.map((c) => c.id));
        } else if (set === 'chapters-none') {
          st.chapters = new Set();
        }
        renderSetupForm(mode);
        return;
      }
      handleSetupAction(mode, btn.dataset.action, btn);
    });
    view.addEventListener('change', (e) => {
      if (e.target && e.target.classList && e.target.classList.contains('shuffle-toggle')) {
        setupState(mode).shuffle = e.target.checked;
        renderSetupSummary(mode);
      }
    });
  }

  function startFromSetup(mode) {
    const st = setupState(mode);
    const pool = baseFilter(st);
    if (!pool.length) return;
    let arr = st.shuffle ? shuffle(pool) : pool.slice();
    if (st.count !== 'all') arr = arr.slice(0, st.count);
    const qids = arr.map((q) => q.id);
    const chapters = Array.from(new Set(qids.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);

    if (mode === 'practice') {
      beginNewSession(buildSession('practice', qids, {
        chapters, source: st.source, difficulty: st.difficulty, threshold: PASS_DEFAULT, timeLimitSec: null,
      }));
    } else {
      const timeLimitSec = st.time === 'auto' ? Math.round(qids.length * AUTO_SEC_PER_QUESTION) : st.time === 'none' ? null : Number(st.time) * 60;
      beginNewSession(buildSession('exam', qids, {
        chapters, source: st.source, difficulty: st.difficulty, threshold: st.threshold, timeLimitSec,
      }));
    }
  }

  // ---------------------------------------------------------------------------
  // Phiên làm bài
  // ---------------------------------------------------------------------------
  function startFinalExam() {
    const bp = DATA.blueprint;
    if (!bp) { showToast('Chưa tải được ma trận đề thi.'); return; }
    const picked = [];
    for (const item of assessedBlueprintItems()) {
      const pool = DATA.questions.filter((q) => q.lo === item.code);
      if (pool.length < item.count) {
        showToast(`Ngân hàng chưa đủ câu cho ${item.code} (${pool.length}/${item.count}).`);
        return;
      }
      picked.push(...shuffle(pool).slice(0, item.count).map((q) => q.id));
    }
    const qids = shuffle(picked);
    const chapters = Array.from(new Set(qids.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);
    beginNewSession(buildSession('exam', qids, {
      chapters,
      source: 'blueprint',
      difficulty: 'all',
      threshold: bp.passThreshold ?? PASS_DEFAULT,
      timeLimitSec: bp.durationMin * 60,
      final: true,
    }));
  }

  function buildSession(mode, qids, cfg) {
    const now = Date.now();
    const timeLimitSec = cfg.timeLimitSec ?? null;
    const final = !!cfg.final;
    const threshold = cfg.threshold ?? PASS_DEFAULT;
    const s = {
      id: `s${now}${Math.random().toString(36).slice(2, 6)}`,
      mode,
      createdAt: now,
      startedAt: now,
      deadlineAt: timeLimitSec ? now + timeLimitSec * 1000 : null,
      qids,
      index: 0,
      entries: {},
      lastTickSec: null,
      points: 0,
      streak: 0,
      maxStreak: 0,
      inventory: emptyInventory(),
      usedPowerups: {},
      earnedPowerups: {},
      viewQid: qids[0] || null,
      viewAt: now,
      seen: {},
      superArmed: false,
      config: {
        chapters: cfg.chapters || [],
        source: cfg.source || 'all',
        difficulty: cfg.difficulty || 'all',
        threshold,
        timeLimitSec,
        final,
        presetId: cfg.presetId || null,
        presetTitle: cfg.presetTitle || null,
        redemption: !!cfg.redemption,
        redeemOf: cfg.redeemOf || null,
        finalTotal: final ? qids.length : null,
        finalThreshold: final ? threshold : null,
        finalChapters: final ? (cfg.chapters || []).slice() : null,
      },
    };
    // Tặng 1 vật phẩm khởi đầu ngẫu nhiên cho buổi luyện/thi (không áp dụng cho lượt cứu trợ)
    if (!cfg.redemption) {
      const pool = POWERUP_ORDER.filter((key) => canDropPowerup(s, key));
      if (pool.length) {
        const starter = pool[Math.floor(Math.random() * pool.length)];
        s.inventory[starter] = 1;
        s.earnedPowerups[starter] = 1;
      }
    }
    return s;
  }

  function activateSession(newSession) {
    session = normalizeSession(newSession);
    saveSession();
    if (parseRoute() === 'quiz') handleRoute();
    else location.hash = '#/quiz';
  }

  async function beginNewSession(newSession) {
    if (session) {
      const ok = await confirmDialog({
        title: 'Thay thế bài đang làm dở?',
        body: 'Bạn có một bài làm dở chưa hoàn thành. Bắt đầu bài mới sẽ xóa tiến độ của bài cũ.',
        confirmLabel: 'Bắt đầu bài mới',
        cancelLabel: 'Giữ bài cũ',
      });
      if (!ok) return;
    }
    activateSession(newSession);
  }

  function getEntry(qid) {
    if (!session) return null;
    if (!session.entries[qid]) {
      session.entries[qid] = normalizeEntry({ selected: [], checked: false, correct: null });
    }
    return normalizeEntry(session.entries[qid]);
  }

  function currentQuestion() {
    if (!session) return null;
    return DATA.byId.get(session.qids[session.index]) || null;
  }

  function sessionCounts() {
    if (!session) return { answered: 0, correct: 0, wrong: 0, checked: 0 };
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let checked = 0;
    for (const id of session.qids) {
      const e = session.entries[id];
      if (!e) continue;
      if (e.selected && e.selected.length) answered += 1;
      if (e.checked) {
        checked += 1;
        if (e.correct) correct += 1;
        else wrong += 1;
      }
    }
    return { answered, correct, wrong, checked };
  }

  // ---------------------------------------------------------------------------
  // Cơ chế trò chơi: chấm điểm, chuỗi, vật phẩm, cứu trợ
  // ---------------------------------------------------------------------------
  function markPowerupUsed(key) {
    if (!session) return;
    session.usedPowerups[key] = (session.usedPowerups[key] || 0) + 1;
  }

  function grantRandomPowerup(s = session) {
    const pool = POWERUP_ORDER.filter((key) => canDropPowerup(s, key));
    if (!pool.length) return null;
    if (inventoryTotal(s) >= MAX_INVENTORY) {
      s.points += STREAK_FALLBACK_POINTS;
      showRewardPop({ icon: '💰', title: `Kho đã đầy → +${STREAK_FALLBACK_POINTS} điểm`, sub: `Chuỗi 🔥 ${s.streak} · vật phẩm thưởng quy đổi thành điểm`, tone: 'bonus' });
      playSound('powerup');
      return null;
    }
    const key = pool[Math.floor(Math.random() * pool.length)];
    s.inventory[key] += 1;
    s.earnedPowerups[key] = (s.earnedPowerups[key] || 0) + 1;
    const def = POWERUPS[key];
    showRewardPop({ icon: def.icon, title: `Nhận vật phẩm: ${def.name}`, sub: def.label, tone: 'reward' });
    playSound('powerup');
    return key;
  }

  function finalizeEntry(q, entry) {
    if (!session) return;
    entry = normalizeEntry(entry);
    if (entry.finalized) return;
    const selected = Array.from(new Set(entry.selected || [])).sort((a, b) => a - b);
    if (!selected.length) return;
    const correct = isCorrectSelection(q, selected);
    entry.selected = selected;
    entry.finalized = true;
    entry.locked = true;
    entry.correct = correct;

    if (correct) {
      const base = session.config.redemption ? REDEMPTION_POINTS : BASE_POINTS;
      let pts = base;
      if (entry.buffs && entry.buffs.supersonic) {
        const answeredAt = entry.answeredAt || Date.now();
        const startedAt = entry.buffAt && Number.isFinite(entry.buffAt.supersonic)
          ? entry.buffAt.supersonic
          : (entry.viewAt || session.viewAt || answeredAt);
        const seconds = Math.max(0, answeredAt - startedAt) / 1000;
        if (seconds <= SUPERSONIC_FAST_SEC) pts += base;
        else if (seconds <= SUPERSONIC_WINDOW_SEC) pts += Math.round(base * 0.5);
      }
      if (entry.buffs && entry.buffs.double) pts *= 2;
      entry.pointsAwarded = pts;
      session.points += pts;
      session.streak = (session.streak || 0) + 1;
      session.maxStreak = Math.max(session.maxStreak || 0, session.streak);
      if (session.streak % STREAK_STEP === 0) grantRandomPowerup(session);
      playSound('correct');
    } else {
      entry.pointsAwarded = 0;
      if ((session.streak || 0) > 0 && (session.inventory.saver || 0) > 0) {
        session.inventory.saver -= 1;
        session.usedPowerups.saver = (session.usedPowerups.saver || 0) + 1;
        entry.saverUsed = true;
        showRewardPop({ icon: '🛡️', title: 'Streak Saver đã bảo vệ chuỗi!', sub: `Giữ chuỗi 🔥 ${session.streak}`, tone: 'shield' });
        playSound('powerup');
      } else {
        session.streak = 0;
      }
      playSound('wrong');
    }
    recordAnswer(q.id, correct, selected);
    saveSession();
  }

  function lockCurrentEntryForExam() {
    if (!session || session.mode !== 'exam') return;
    const q = currentQuestion();
    if (!q) return;
    const entry = getEntry(q.id);
    if (entry.selected.length && !entry.finalized) finalizeEntry(q, entry);
  }

  function usePowerUp(key) {
    if (!session) return;
    const def = POWERUPS[key];
    if (!def) return;
    if ((session.inventory[key] || 0) <= 0) return;
    const q = currentQuestion();
    const entry = q ? getEntry(q.id) : null;
    const finished = !entry || (session.mode === 'practice' ? entry.checked : entry.finalized);

    if (key === 'saver') {
      showToast('🛡️ Streak Saver tự động kích hoạt khi bạn trả lời sai để giữ chuỗi.');
      return;
    }
    if (key === 'freeze') {
      if (session.mode !== 'exam' || session.deadlineAt == null) {
        showToast('❄️ Time Freeze chỉ dùng được khi bài làm có đồng hồ đếm ngược.');
        return;
      }
      session.inventory.freeze -= 1;
      session.usedPowerups.freeze = (session.usedPowerups.freeze || 0) + 1;
      session.deadlineAt += FREEZE_BONUS_SEC * 1000;
      session.freezeAt = Date.now();
      playSound('poweruse');
      showToast(`❄️ Time Freeze: đồng hồ được cộng thêm ${FREEZE_BONUS_SEC} giây!`);
      saveSession();
      renderQuiz();
      return;
    }
    if (key === 'powerplay') {
      session.inventory.powerplay -= 1;
      session.usedPowerups.powerplay = (session.usedPowerups.powerplay || 0) + 1;
      session.points += POWERPLAY_BONUS;
      playSound('powerup');
      showToast(`🎁 Power Play: +${POWERPLAY_BONUS} điểm thưởng!`);
      saveSession();
      renderQuiz();
      return;
    }
    if (key === 'supersonic') {
      if (session.superArmed) {
        showToast('🚀 Supersonic đã nạp sẵn cho câu chưa xem tiếp theo rồi.');
        return;
      }
      if (entry && entry.buffs && entry.buffs.supersonic && !finished) {
        showToast('🚀 Supersonic đang bật cho câu này rồi.');
        return;
      }
      if (!hasUnseenQuestions(session)) {
        showToast('🚀 Không còn câu chưa xem nào để nạp Supersonic.');
        return;
      }
      const superBase = session.config.redemption ? REDEMPTION_POINTS : BASE_POINTS;
      session.inventory.supersonic -= 1;
      markPowerupUsed('supersonic');
      session.superArmed = true;
      playSound('poweruse');
      showToast(`🚀 Supersonic đã nạp! Câu chưa xem tiếp theo: 5 giây đầu +${superBase}, 10 giây +${Math.round(superBase * 0.5)} điểm tốc độ.`);
      saveSession();
      renderQuiz();
      return;
    }
    if (finished) {
      showToast('Câu này đã được chốt — không thể dùng vật phẩm nữa.');
      return;
    }
    if (key === 'double') {
      if (entry.buffs.double) {
        showToast('Hiệu ứng này đã bật cho câu hiện tại rồi.');
        return;
      }
      session.inventory.double -= 1;
      markPowerupUsed('double');
      entry.buffs.double = true;
      playSound('poweruse');
      showToast('⚡ 2x: câu này sẽ được nhân đôi điểm nếu trả lời đúng!');
      saveSession();
      renderQuiz();
      return;
    }
    if (key === 'fifty' || key === 'eraser') {
      const correctSet = new Set(correctIndices(q));
      const wrongs = q.options.map((_, i) => i).filter((i) => !correctSet.has(i) && !entry.eliminated.includes(i));
      const need = key === 'fifty' ? 2 : 1;
      if (wrongs.length < need) {
        showToast(key === 'fifty' ? '✂️ 50-50 cần ít nhất 2 đáp án sai chưa bị loại.' : '🧽 Eraser: không còn đáp án sai nào để tẩy.');
        return;
      }
      const removeN = key === 'fifty' ? Math.ceil(wrongs.length / 2) : 1;
      const picks = shuffle(wrongs).slice(0, removeN);
      session.inventory[key] -= 1;
      markPowerupUsed(key);
      entry.eliminated = Array.from(new Set([...(entry.eliminated || []), ...picks]));
      if (entry.selected.some((i) => picks.includes(i))) {
        entry.selected = entry.selected.filter((i) => !picks.includes(i));
        if (!entry.selected.length) entry.answeredAt = null;
      }
      playSound('poweruse');
      showToast(key === 'fifty' ? `✂️ 50-50: đã loại ${removeN} đáp án sai!` : '🧽 Eraser: đã tẩy 1 đáp án sai!');
      saveSession();
      renderQuiz();
    }
  }

  // ---------------------------------------------------------------------------
  // Hiển thị câu hỏi
  // ---------------------------------------------------------------------------
  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateSuperTimer() {
    const el = document.getElementById('super-timer');
    if (!el) return;
    const endAt = Number(el.dataset.end);
    if (!Number.isFinite(endAt)) return;
    const remainMs = Math.max(0, endAt - Date.now());
    const expired = remainMs <= 0;
    const fast = !expired && remainMs >= SUPERSONIC_FAST_MS;
    const fastBonus = el.dataset.fast || String(BASE_POINTS);
    const slowBonus = el.dataset.slow || String(Math.round(BASE_POINTS * 0.5));
    el.classList.toggle('is-fast', fast);
    el.classList.toggle('is-slow', !expired && !fast);
    el.classList.toggle('is-expired', expired);
    const fill = el.querySelector('.super-timer-fill');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (remainMs / SUPERSONIC_WINDOW_MS) * 100))}%`;
    const clock = el.querySelector('.super-timer-clock');
    if (clock) clock.textContent = `${(remainMs / 1000).toFixed(1)}s`;
    const bonus = el.querySelector('.super-timer-bonus');
    if (bonus) bonus.textContent = expired ? 'Hết giờ tốc độ' : fast ? `+${fastBonus} điểm tốc độ` : `+${slowBonus} điểm tốc độ`;
    el.setAttribute('aria-label', expired ? 'Supersonic: hết giờ tốc độ' : `Supersonic: còn ${(remainMs / 1000).toFixed(1)} giây, thưởng ${fast ? fastBonus : slowBonus} điểm tốc độ`);
  }

  function startQuizTimer() {
    stopTimer();
    if (!session) return;
    const hasSuper = !!document.getElementById('super-timer');
    if (session.mode !== 'exam' && !hasSuper) return;
    const update = () => {
      if (!session || currentRoute !== 'quiz') return;
      if (session.mode === 'exam') {
        const el = document.getElementById('quiz-timer');
        if (el) {
          if (session.deadlineAt != null) {
            const remaining = Math.max(0, Math.ceil((session.deadlineAt - Date.now()) / 1000));
            const text = el.querySelector('.timer-text');
            if (text) text.textContent = formatCountdown(remaining);
            const fz = el.querySelector('.timer-freeze');
            if (fz) fz.hidden = !(session.freezeAt && Date.now() - session.freezeAt < 9000);
            el.classList.toggle('is-low', remaining <= 60);
            if (session.lastTickSec !== remaining && remaining <= 10 && remaining > 0) {
              session.lastTickSec = remaining;
              playSound(remaining <= 3 ? 'tickUrgent' : 'tick');
            }
            if (remaining <= 0) finishSession(true);
          } else {
            const elapsed = Math.max(0, Math.floor((Date.now() - session.startedAt) / 1000));
            const text = el.querySelector('.timer-text');
            if (text) text.textContent = formatCountdown(elapsed);
          }
        }
      }
      updateSuperTimer();
    };
    update();
    if (session) timerId = setInterval(update, hasSuper ? 100 : 500);
  }

  function renderQuiz() {
    if (!session) { navigate('home'); return; }
    const total = session.qids.length;
    if (!total) { navigate('home'); return; }
    session.index = Math.min(Math.max(0, session.index), total - 1);

    const view = $('#view-quiz');
    const q = currentQuestion();
    const entry = getEntry(q.id);
    const isNewQuestion = session.viewQid !== q.id;
    if (isNewQuestion) {
      session.viewQid = q.id;
      session.viewAt = Date.now();
    }
    if (!entry.viewAt) entry.viewAt = session.viewAt;
    if (!session.seen || typeof session.seen !== 'object') session.seen = {};
    const superBase = session.config.redemption ? REDEMPTION_POINTS : BASE_POINTS;
    const superFastBonus = superBase;
    const superSlowBonus = Math.round(superBase * 0.5);
    // Supersonic chỉ kích hoạt ở câu chưa từng xem
    if (session.superArmed && isNewQuestion && !session.seen[q.id]) {
      session.superArmed = false;
      entry.buffs.supersonic = true;
      if (!entry.buffAt || typeof entry.buffAt !== 'object') entry.buffAt = {};
      entry.buffAt.supersonic = session.viewAt;
      playSound('poweruse');
      showToast(`🚀 Supersonic kích hoạt! Trả lời nhanh: 5 giây đầu +${superFastBonus}, trong 10 giây +${superSlowBonus} điểm tốc độ!`);
    }
    session.seen[q.id] = true;
    const unseenLeft = hasUnseenQuestions(session);
    saveSession();

    const chapter = chapterById(q.chapter);
    const isPractice = session.mode === 'practice';
    const isRedemption = !!session.config.redemption;
    const checked = isPractice && entry.checked;
    const locked = !isPractice && entry.finalized;
    const finished = checked || locked;
    const isMulti = q.type === 'multi';
    const total2 = sessionCounts();

    const selectedSet = new Set(entry.selected);
    const correctSet = new Set(correctIndices(q));
    const eliminatedSet = new Set(entry.eliminated || []);

    const optionsHtml = q.options.map((text, i) => {
      let cls = 'option';
      let mark = '';
      const eliminated = eliminatedSet.has(i);
      if (checked) {
        if (correctSet.has(i)) { cls += ' is-correct'; mark = '✓'; }
        else if (selectedSet.has(i) || eliminated) { cls += ' is-wrong'; mark = '✕'; }
        else { cls += ' is-dim'; }
      } else if (eliminated) {
        cls += ' is-eliminated';
        mark = '✕';
      } else if (selectedSet.has(i)) {
        cls += ' is-selected';
      }
      if (locked && selectedSet.has(i)) cls += ' is-selected is-locked-pick';
      const pressed = selectedSet.has(i) ? 'true' : 'false';
      const disabled = checked || locked || eliminated;
      return `<button type="button" class="${cls}" data-action="select-option" data-index="${i}" ${disabled ? 'disabled' : ''} aria-pressed="${pressed}">
        <span class="option-key" aria-hidden="true">${eliminated && !selectedSet.has(i) ? '—' : LETTERS[i]}</span>
        <span class="option-text">${esc(text)}</span>
        ${mark ? `<span class="option-mark" aria-hidden="true">${mark}</span>` : ''}
      </button>`;
    }).join('');

    let feedbackHtml = '';
    if (checked) {
      feedbackHtml = `<div class="feedback ${entry.correct ? 'is-correct' : 'is-wrong'}" role="status">
        <div class="feedback-head"><span class="feedback-icon" aria-hidden="true">${entry.correct ? ICONS.check : ICONS.x}</span>${entry.correct ? 'Chính xác!' : 'Chưa đúng'}${entry.pointsAwarded ? `<span class="feedback-points">+${entry.pointsAwarded} điểm</span>` : ''}${entry.saverUsed ? '<span class="feedback-saver">🛡️ Streak Saver giữ chuỗi</span>' : ''}</div>
        <p class="feedback-answer">Đáp án đúng: ${esc(formatCorrectAnswer(q))}</p>
        <p class="feedback-explain"><strong>Giải thích:</strong> ${esc(q.explanation)}</p>
      </div>`;
    } else if (locked) {
      feedbackHtml = `<div class="locked-note" role="status">🔒 Đáp án đã được chốt cho câu này — bạn sẽ xem đáp án đúng và giải thích sau khi nộp bài.</div>`;
    }

    const buffTags = [];
    if (entry.buffs && entry.buffs.double) buffTags.push('<span class="buff-tag buff-double">⚡ 2x điểm</span>');
    if (entry.buffs && entry.buffs.supersonic) {
      const supStart = entry.buffAt && Number.isFinite(entry.buffAt.supersonic) ? entry.buffAt.supersonic : entry.viewAt;
      const supTime = entry.answeredAt && Number.isFinite(supStart) ? ` · ${(Math.max(0, entry.answeredAt - supStart) / 1000).toFixed(1)}s` : '';
      buffTags.push(`<span class="buff-tag buff-super">🚀 Supersonic${supTime}</span>`);
    }
    if (entry.eliminated && entry.eliminated.length) buffTags.push(`<span class="buff-tag buff-elim">🧹 Đã loại ${entry.eliminated.length} đáp án</span>`);
    const buffHtml = buffTags.length ? `<div class="q-buffs">${buffTags.join('')}</div>` : '';

    const superActiveNow = !!(entry.buffs && entry.buffs.supersonic) && !finished && !entry.answeredAt;
    const superStartAt = entry.buffAt && Number.isFinite(entry.buffAt.supersonic) ? entry.buffAt.supersonic : (entry.viewAt || session.viewAt || Date.now());
    const superTimerHtml = superActiveNow
      ? `<div class="super-timer is-fast" id="super-timer" role="timer" aria-live="off" data-end="${superStartAt + SUPERSONIC_WINDOW_MS}" data-fast="${superFastBonus}" data-slow="${superSlowBonus}" title="Trả lời đúng trong 5 giây đầu: +${superFastBonus} điểm tốc độ; từ 5–10 giây: +${superSlowBonus} điểm.">
          <span class="super-timer-icon" aria-hidden="true">🚀</span>
          <div class="super-timer-main">
            <div class="super-timer-top">
              <span class="super-timer-title">Supersonic</span>
              <span class="super-timer-bonus">+${superFastBonus} điểm tốc độ</span>
              <span class="super-timer-clock">10.0s</span>
            </div>
            <div class="super-timer-track" aria-hidden="true"><span class="super-timer-fill" style="width:100%"></span><span class="super-timer-mark"></span></div>
          </div>
        </div>`
      : '';

    const superArmedHint = session.mode === 'exam'
      ? 'Đồng hồ 10 giây sẽ tự chạy khi bạn chuyển sang câu chưa xem tiếp theo.'
      : finished
        ? 'Bấm <strong>Câu tiếp theo</strong> để bắt đầu đồng hồ 10 giây.'
        : 'Trả lời câu này rồi bấm <strong>Câu tiếp theo</strong> — đồng hồ 10 giây sẽ chạy ở câu chưa xem kế tiếp.';
    const superArmedHtml = session.superArmed
      ? `<div class="super-armed" id="super-armed" role="status">
          <span class="super-armed-icon" aria-hidden="true">🚀</span>
          <div class="super-armed-main">
            <strong>Supersonic đã nạp cho câu chưa xem tiếp theo</strong>
            <small>${superArmedHint}</small>
          </div>
        </div>`
      : '';

    // Thanh vật phẩm hỗ trợ
    const invTotal = inventoryTotal();
    const chipHtml = POWERUP_ORDER.map((key) => {
      const count = session.inventory[key] || 0;
      if (count <= 0) return '';
      const def = POWERUPS[key];
      let disabled = false;
      let active = false;
      let tip = `${def.label}: ${def.desc}`;
      if (key === 'double') {
        active = !!(entry.buffs && entry.buffs.double);
        disabled = finished || active;
        if (active) tip = `${def.label} đang bật cho câu này.`;
      } else if (key === 'supersonic') {
        const activeThis = !!(entry.buffs && entry.buffs.supersonic) && !finished;
        active = activeThis || !!session.superArmed;
        if (session.superArmed) {
          disabled = true;
          tip = 'Supersonic đã nạp cho câu chưa xem tiếp theo.';
        } else if (activeThis) {
          disabled = true;
          tip = 'Supersonic đang bật cho câu này — trả lời nhanh để nhận thưởng tốc độ!';
        } else if (!unseenLeft) {
          disabled = true;
          tip = 'Không còn câu chưa xem nào để nạp Supersonic.';
        } else {
          disabled = false;
          tip = `Nạp cho câu chưa xem tiếp theo: 5 giây đầu +${superFastBonus}, 10 giây +${superSlowBonus} điểm tốc độ.`;
        }
      } else if (key === 'fifty' || key === 'eraser') {
        const wrongLeft = q.options.map((_, i) => i).filter((i) => !correctSet.has(i) && !eliminatedSet.has(i)).length;
        disabled = finished || wrongLeft < (key === 'fifty' ? 2 : 1);
      } else if (key === 'freeze') {
        disabled = session.mode !== 'exam' || session.deadlineAt == null;
      }
      return `<button type="button" class="powerup-chip pu-${key}${active ? ' is-active' : ''}" data-action="use-powerup" data-power="${key}" ${disabled ? 'disabled' : ''} title="${esc(tip)}" aria-label="${esc(`${def.name} ×${count} — ${def.label}`)}">
        <span class="pu-icon" aria-hidden="true">${def.icon}</span><span class="pu-name">${esc(def.name)}</span><span class="pu-count">×${count}</span>
      </button>`;
    }).join('');

    const hudHtml = `
      <div class="game-hud" aria-label="Bảng trò chơi">
        <div class="hud-stats">
          <span class="hud-pill hud-points" title="Tổng điểm trò chơi">⭐ <b>${session.points}</b><small>điểm</small></span>
          <span class="hud-pill hud-streak${session.streak >= STREAK_STEP ? ' is-hot' : ''}" title="Chuỗi trả lời đúng liên tiếp">🔥 <b>${session.streak}</b><small>chuỗi</small></span>
          ${isRedemption
            ? `<span class="hud-pill hud-goal" title="Mỗi câu đúng trong lượt cứu trợ gỡ thêm 50% điểm của câu đó">🩹 <small>+<b>${REDEMPTION_POINTS}</b> điểm / câu đúng</small></span>`
            : `<span class="hud-pill hud-goal" title="Trả lời đúng liên tiếp mỗi ${STREAK_STEP} câu để nhận vật phẩm ngẫu nhiên">🎁 <small>Còn <b>${STREAK_STEP - (session.streak % STREAK_STEP)}</b> câu → vật phẩm</small></span>`}
        </div>
        <div class="powerup-bar" role="group" aria-label="Vật phẩm hỗ trợ">
          ${chipHtml || '<span class="powerup-empty">Chuỗi đúng liên tiếp 3 câu để nhận vật phẩm ngẫu nhiên ✨</span>'}
        </div>
      </div>`;

    const prevBtn = session.index > 0
      ? '<button type="button" class="btn btn-ghost" data-action="prev-question">← Câu trước</button>'
      : '';
    let primaryBtn = '';
    let hint = '';
    if (isPractice) {
      if (checked) {
        if (session.index < total - 1) primaryBtn = '<button type="button" class="btn btn-primary" data-action="next-question">Câu tiếp theo →</button>';
        else primaryBtn = '<button type="button" class="btn btn-accent" data-action="finish-session">Xem kết quả →</button>';
        hint = 'Phím tắt: Enter để tiếp tục · M để đánh dấu ★';
      } else if (isMulti) {
        primaryBtn = `<button type="button" class="btn btn-primary" data-action="check-answer" ${entry.selected.length ? '' : 'disabled'}>Kiểm tra</button>`;
        hint = 'Chọn tất cả đáp án đúng rồi nhấn Kiểm tra (Enter) · M để đánh dấu ★';
      } else {
        hint = 'Nhấn A–D hoặc phím 1–4 để chọn đáp án · M để đánh dấu ★ · Bấm thẻ vật phẩm để hỗ trợ';
      }
    } else {
      const hasSel = entry.selected.length > 0;
      const needLock = hasSel && !entry.finalized;
      if (session.index < total - 1) primaryBtn = `<button type="button" class="btn btn-primary" data-action="next-question">${needLock ? 'Chốt &amp; câu tiếp →' : 'Câu tiếp theo →'}</button>`;
      else primaryBtn = `<button type="button" class="btn btn-accent" data-action="submit-exam">${needLock ? 'Chốt &amp; nộp bài' : 'Nộp bài'}</button>`;
      hint = 'A–D / 1–4 chọn đáp án · Enter: chốt & câu tiếp · M ★ · Đáp án đã rời câu sẽ được chốt, không đổi lại được';
    }

    const barPrimary = primaryBtn || '<span class="quiz-bar-hint">Chọn đáp án</span>';

    const paletteHtml = session.qids.map((id, i) => {
      const e = session.entries[id];
      let cls = 'pal-btn';
      let state = 'chưa trả lời';
      if (i === session.index) cls += ' is-current';
      if (isPractice) {
        if (e && e.checked) {
          cls += e.correct ? ' is-correct' : ' is-wrong';
          state = e.correct ? 'đúng' : 'sai';
        } else if (e && e.selected && e.selected.length) {
          state = 'đã chọn';
        }
      } else if (e && e.selected && e.selected.length) {
        cls += e.finalized ? ' is-locked' : ' is-answered';
        state = e.finalized ? 'đã chốt' : 'đã chọn';
      }
      if (isBookmarked(id)) cls += ' is-flagged';
      const flagged = isBookmarked(id) ? ', đã đánh dấu' : '';
      return `<button type="button" class="${cls}" data-action="jump" data-index="${i}" aria-label="Câu ${i + 1}, ${state}${flagged}" ${i === session.index ? 'aria-current="true"' : ''}>${i + 1}</button>`;
    }).join('');

    const freezeActive = session.freezeAt && (Date.now() - session.freezeAt < 9000);
    const timerHtml = !isPractice
      ? `<span class="quiz-timer" id="quiz-timer" title="${session.config.final ? 'Thời gian làm bài thi cuối kỳ' : session.deadlineAt != null ? 'Thời gian còn lại' : 'Thời gian đã làm'}">${ICONS.clock}<span class="timer-text">${session.deadlineAt != null ? formatCountdown(Math.max(0, Math.ceil((session.deadlineAt - Date.now()) / 1000))) : formatCountdown(Math.floor((Date.now() - session.startedAt) / 1000))}</span><span class="timer-freeze" ${freezeActive ? '' : 'hidden'}>❄️ +${FREEZE_BONUS_SEC}s</span></span>`
      : '';

    const legendHtml = isPractice
      ? `<div class="pal-legend">
          <span><i class="legend-dot dot-current"></i>Hiện tại</span>
          <span><i class="legend-dot dot-correct"></i>Đúng</span>
          <span><i class="legend-dot dot-wrong"></i>Sai</span>
          <span>★ Đánh dấu</span>
        </div>`
      : `<div class="pal-legend">
          <span><i class="legend-dot dot-current"></i>Hiện tại</span>
          <span><i class="legend-dot dot-answered"></i>Đã chốt</span>
          <span>★ Đánh dấu</span>
        </div>`;

    const paletteActions = isPractice
      ? `<div class="palette-actions"><button type="button" class="btn btn-ghost btn-sm btn-block" data-action="end-early">${isRedemption ? 'Kết thúc cứu trợ &amp; xem kết quả' : 'Kết thúc &amp; xem kết quả'}</button></div>`
      : `<div class="palette-actions"><button type="button" class="btn btn-accent btn-sm btn-block" data-action="submit-exam">Nộp bài thi</button></div>`;

    const modeBadge = session.config.final
      ? 'Thi cuối kỳ'
      : session.config.redemption
        ? '🩹 Cứu trợ'
        : (session.config.presetTitle ? esc(session.config.presetTitle) : MODE_LABELS[session.mode]);

    view.innerHTML = `
      <div class="view-inner quiz-shell">
        <div class="quiz-head">
          <div class="quiz-head-left">
            <span class="badge ${session.config.redemption ? 'badge-mode-redemption' : isPractice ? 'badge-mode-practice' : 'badge-mode-exam'}">${modeBadge}</span>
            <span class="quiz-count">Câu ${session.index + 1} / ${total}</span>
            ${timerHtml}
          </div>
          <div class="quiz-head-right">
            <button type="button" class="icon-btn quiz-bookmark ${isBookmarked(q.id) ? 'is-on' : ''}" data-action="toggle-bookmark" aria-pressed="${isBookmarked(q.id)}" title="Đánh dấu câu hỏi (M)" aria-label="${isBookmarked(q.id) ? 'Bỏ đánh dấu câu hỏi' : 'Đánh dấu câu hỏi'}">${isBookmarked(q.id) ? ICONS.starFill : ICONS.star}</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="exit-quiz">Thoát</button>
          </div>
        </div>

        <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${total2.answered}" aria-label="Số câu đã trả lời">
          <div class="bar"><span style="width:${pct(total2.answered, total)}%"></span></div>
        </div>
        <div class="quiz-status">
          <span>Đã trả lời ${total2.answered}/${total}</span>
          ${isPractice
            ? `<span><span class="ok">Đúng ${total2.correct}</span> · <span class="no">Sai ${total2.wrong}</span></span>`
            : `<span>Còn ${total - total2.answered} câu chưa trả lời</span>`}
        </div>

        ${hudHtml}

        <div class="quiz-layout">
          <article class="question-card">
            <div class="q-tags">
              <span class="tag tag-chapter">${esc(chapter ? chapterTag(chapter) : `Chương ${q.chapter}`)}</span>
              <span class="tag tag-topic">${esc(q.topic)}</span>
              <span class="tag tag-source" title="${esc(q.sourceRef || '')}">${esc(BANK_SOURCE_LABELS[q.source] || q.source || 'Khác')}</span>
              <span class="tag tag-${esc(q.difficulty)}">${DIFF_LABELS[q.difficulty] || q.difficulty}</span>
              ${isMulti ? '<span class="tag tag-multi">Chọn nhiều đáp án</span>' : ''}
            </div>
            ${superTimerHtml}${superArmedHtml}
            ${buffHtml}
            <h1 class="q-text" id="quiz-title">${esc(q.prompt)}</h1>
            <div class="options" role="${isMulti ? 'group' : 'radiogroup'}" aria-label="Các lựa chọn đáp án">
              ${optionsHtml}
            </div>
            ${feedbackHtml}
            <div class="q-footer">
              <p class="q-hint">${esc(hint)}</p>
              <div class="q-actions">
                ${prevBtn}
                ${primaryBtn}
              </div>
            </div>
          </article>

          <aside class="palette ${paletteOpen ? 'is-open' : ''}" id="quiz-palette" aria-label="Bảng câu hỏi">
            <div class="palette-handle" aria-hidden="true"></div>
            <div class="palette-head">
              <h2 class="palette-title"><span>Bảng câu hỏi</span><span>${total2.answered}/${total}</span></h2>
              <button type="button" class="icon-btn palette-close" data-action="close-palette" aria-label="Đóng bảng câu hỏi">${ICONS.x}</button>
            </div>
            <div class="palette-grid">${paletteHtml}</div>
            ${legendHtml}
            ${paletteActions}
          </aside>
        </div>

        <button type="button" class="palette-backdrop ${paletteOpen ? 'is-open' : ''}" data-action="close-palette" tabindex="-1" aria-hidden="true"></button>

        <div class="quiz-bar" role="group" aria-label="Thao tác nhanh">
          <button type="button" class="icon-btn quiz-bar-prev" data-action="prev-question" aria-label="Câu trước" ${session.index === 0 ? 'disabled' : ''}>${ICONS.arrowLeft}</button>
          <button type="button" class="quiz-bar-palette" data-action="toggle-palette" aria-expanded="${paletteOpen}" aria-controls="quiz-palette">
            ${ICONS.grid}<span class="quiz-bar-palette-label">Bảng câu</span><b>${total2.answered}/${total}</b>
          </button>
          <div class="quiz-bar-primary">${barPrimary}</div>
        </div>
      </div>`;

    document.body.classList.toggle('palette-open', paletteOpen);
    startQuizTimer();
  }

  // ---------------------------------------------------------------------------
  // Thao tác trong bài làm
  // ---------------------------------------------------------------------------
  function selectOption(index) {
    if (!session) return;
    const q = currentQuestion();
    if (!q || index < 0 || index >= q.options.length) return;
    const entry = getEntry(q.id);
    if (entry.finalized) return;
    if ((entry.eliminated || []).includes(index)) return;
    if (session.mode === 'practice' && entry.checked) return;

    if (q.type === 'multi') {
      const pos = entry.selected.indexOf(index);
      if (pos >= 0) entry.selected.splice(pos, 1);
      else entry.selected.push(index);
      entry.answeredAt = entry.selected.length ? (entry.answeredAt || Date.now()) : null;
    } else {
      entry.selected = [index];
      if (!entry.answeredAt) entry.answeredAt = Date.now();
    }

    if (session.mode === 'practice') {
      if (q.type === 'single') {
        entry.checked = true;
        finalizeEntry(q, entry);
      } else {
        playSound('select');
      }
    } else {
      playSound('select');
    }
    saveSession();
    renderQuiz();
  }

  function checkCurrentMulti() {
    if (!session || session.mode !== 'practice') return;
    const q = currentQuestion();
    const entry = getEntry(q.id);
    if (entry.checked || entry.finalized || !entry.selected.length) return;
    entry.checked = true;
    finalizeEntry(q, entry);
    saveSession();
    renderQuiz();
  }

  function toggleBookmarkCurrent() {
    const q = currentQuestion();
    if (!q) return;
    if (store.bookmarks[q.id]) {
      delete store.bookmarks[q.id];
      playSound('select');
    } else {
      store.bookmarks[q.id] = true;
      playSound('bookmark');
    }
    saveStore();
    renderQuiz();
  }

  function moveQuestion(delta) {
    if (!session) return;
    const next = session.index + delta;
    if (next < 0 || next >= session.qids.length) return;
    lockCurrentEntryForExam();
    session.index = next;
    paletteOpen = false;
    saveSession();
    renderQuiz();
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (err) { window.scrollTo(0, 0); }
  }

  function jumpToQuestion(index) {
    if (!session) return;
    if (index < 0 || index >= session.qids.length) return;
    if (index !== session.index) lockCurrentEntryForExam();
    session.index = index;
    paletteOpen = false;
    saveSession();
    renderQuiz();
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (err) { window.scrollTo(0, 0); }
  }

  function finishSession(autoSubmitted = false) {
    if (!session) return;
    stopTimer();

    // Chốt mọi đáp án còn treo (chế độ thi) trước khi tổng kết
    if (session.mode === 'exam') {
      for (const qid of session.qids) {
        const q = DATA.byId.get(qid);
        const e = session.entries[qid];
        if (!q || !e) continue;
        if (e.selected && e.selected.length && !e.finalized) finalizeEntry(q, e);
      }
    }

    const items = session.qids.map((qid) => {
      const q = DATA.byId.get(qid);
      const e = session.entries[qid] || { selected: [], checked: false, correct: null };
      const selected = Array.from(new Set(e.selected)).sort((a, b) => a - b);
      const blank = selected.length === 0;
      let correct = null;
      if (!blank) correct = isCorrectSelection(q, selected);
      return { qid, selected, correct, blank };
    });

    const total = items.length;
    const correctCount = items.filter((it) => it.correct === true).length;
    const blankCount = items.filter((it) => it.blank).length;
    const wrongCount = total - correctCount - blankCount;
    const scorePct = total ? Math.round((correctCount / total) * 100) : 0;
    const threshold = session.config.threshold ?? PASS_DEFAULT;
    const passed = session.mode === 'exam' ? scorePct >= threshold : null;
    const durationSec = Math.max(0, Math.round((Date.now() - session.startedAt) / 1000));

    const isFinal = !!session.config.final;
    const presetId = session.config.presetId || null;
    const presetTitle = session.config.presetTitle || null;
    const isRedemption = !!session.config.redemption;
    const gameStats = {
      points: session.points || 0,
      maxStreak: session.maxStreak || 0,
      usedPowerups: { ...(session.usedPowerups || {}) },
      earnedPowerups: { ...(session.earnedPowerups || {}) },
    };
    const result = {
      id: session.id,
      mode: session.mode,
      final: isFinal,
      presetId,
      presetTitle,
      date: new Date().toISOString(),
      chapters: session.config.chapters,
      total,
      correct: correctCount,
      wrong: wrongCount,
      blank: blankCount,
      scorePct,
      threshold,
      passed,
      durationSec,
      autoSubmitted: !!autoSubmitted,
      source: session.config.source,
      items,
      ...gameStats,
      rank: rankFor(scorePct).code,
    };

    if (isRedemption) {
      // Gộp kết quả cứu trợ vào kết quả gốc (không tạo lượt làm mới)
      const prev = lastResult && lastResult.id === session.config.redeemOf ? lastResult : null;
      const recoveredPoints = gameStats.points;
      if (prev) {
        const bonusPct = prev.total ? Math.round(((correctCount * 0.5) / prev.total) * 100) : 0;
        const adjustedPct = Math.min(100, (prev.scorePct || 0) + bonusPct);
        const adjustedPoints = (prev.points || 0) + recoveredPoints;
        prev.redemption = {
          date: result.date,
          attempted: total,
          correct: correctCount,
          recoveredPoints,
          bonusPct,
          adjustedPct,
          adjustedPoints,
          qids: session.qids.slice(),
          results: items.map((it) => ({ qid: it.qid, correct: it.correct === true })),
          rankBefore: rankFor(prev.scorePct).code,
          rankAfter: rankFor(adjustedPct).code,
        };
        const att = store.attempts.find((a) => a.id === prev.id);
        if (att) {
          att.adjustedPct = adjustedPct;
          att.adjustedPoints = adjustedPoints;
          att.redemptionCorrect = correctCount;
          att.rank = rankFor(adjustedPct).code;
        }
        saveStore();
        lastResult = prev;
      } else {
        lastResult = result;
      }
      saveResult();
      playSound(correctCount > 0 ? 'pass' : 'complete');
      session = null;
      saveSession();
      paletteOpen = false;
      document.body.classList.remove('palette-open');
      resultFilter = 'all';
      redemptionOpen = false;
      redemptionPick = new Set();
      redemptionForId = lastResult.id;
      if (parseRoute() === 'result') handleRoute();
      else location.hash = '#/result';
      return;
    }

    store.attempts.unshift({
      id: result.id, mode: result.mode, final: isFinal, presetTitle, date: result.date, chapters: result.chapters,
      total, correct: correctCount, scorePct, durationSec, passed, threshold,
      points: result.points, maxStreak: result.maxStreak, rank: result.rank,
    });
    store.attempts = store.attempts.slice(0, 80);
    saveStore();

    lastResult = result;
    saveResult();
    if (session.mode === 'exam') playSound(passed ? 'pass' : 'fail');
    else playSound(scorePct >= 80 ? 'pass' : 'complete');
    session = null;
    saveSession();
    paletteOpen = false;
    document.body.classList.remove('palette-open');
    const stalePalette = document.getElementById('quiz-palette');
    if (stalePalette) stalePalette.classList.remove('is-open');
    const staleBackdrop = document.querySelector('.palette-backdrop');
    if (staleBackdrop) staleBackdrop.classList.remove('is-open');
    resultFilter = 'all';
    redemptionOpen = false;
    redemptionPick = new Set();
    redemptionForId = null;
    if (parseRoute() === 'result') handleRoute();
    else location.hash = '#/result';
  }

  async function confirmSubmitExam() {
    if (!session) return;
    const total = session.qids.length;
    const counts = sessionCounts();
    const blank = total - counts.answered;
    if (session.deadlineAt != null && Date.now() >= session.deadlineAt) {
      finishSession(true);
      return;
    }
    const ok = await confirmDialog({
      title: session.config.final ? 'Nộp bài thi cuối kỳ?' : 'Nộp bài thi?',
      body: blank > 0
        ? `Bạn còn ${blank} câu chưa trả lời. Các câu bỏ trống được tính là chưa đúng. Bạn có chắc muốn nộp bài?`
        : `Bạn đã trả lời đủ ${total} câu. Nộp bài để xem kết quả và giải thích chi tiết?`,
      confirmLabel: 'Nộp bài',
      cancelLabel: 'Làm tiếp',
    });
    if (ok) finishSession(false);
  }

  async function handleQuizAction(action, btn) {
    if (!session) return;
    if (action === 'select-option') selectOption(Number(btn.dataset.index));
    else if (action === 'use-powerup') usePowerUp(btn.dataset.power);
    else if (action === 'check-answer') checkCurrentMulti();
    else if (action === 'next-question') moveQuestion(1);
    else if (action === 'prev-question') moveQuestion(-1);
    else if (action === 'jump') jumpToQuestion(Number(btn.dataset.index));
    else if (action === 'toggle-bookmark') toggleBookmarkCurrent();
    else if (action === 'toggle-palette') { paletteOpen = !paletteOpen; renderQuiz(); }
    else if (action === 'close-palette') { paletteOpen = false; renderQuiz(); }
    else if (action === 'finish-session') finishSession(false);
    else if (action === 'submit-exam') confirmSubmitExam();
    else if (action === 'end-early') {
      const total = session.qids.length;
      const blank = total - sessionCounts().checked;
      const ok = await confirmDialog({
        title: 'Kết thúc buổi luyện tập?',
        body: blank > 0 ? `Còn ${blank} câu chưa hoàn thành. Những câu này sẽ tính là chưa đúng trong kết quả.` : 'Tất cả câu đã hoàn thành — xem kết quả ngay nhé.',
        confirmLabel: 'Xem kết quả',
        cancelLabel: 'Làm tiếp',
      });
      if (ok) finishSession(false);
    } else if (action === 'exit-quiz') {
      const ok = await confirmDialog({
        title: 'Thoát khỏi bài làm?',
        body: session.mode === 'exam'
          ? `Bài thi vẫn được lưu và đồng hồ${session.deadlineAt != null ? ' tiếp tục chạy' : ''} cho đến khi bạn quay lại hoặc hết giờ. Bạn có muốn thoát?`
          : 'Tiến độ bài luyện tập sẽ được lưu để bạn tiếp tục sau. Bạn có muốn thoát?',
        confirmLabel: 'Lưu & thoát',
        cancelLabel: 'Ở lại làm tiếp',
      });
      if (ok) navigate('home');
    }
  }

  function bindQuizEvents() {
    $('#view-quiz').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      handleQuizAction(btn.dataset.action, btn);
    });
  }

  function bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (currentRoute !== 'quiz' || !session) return;
      const dlg = $('#modal');
      if (dlg && dlg.open) return;
      if (paletteOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          paletteOpen = false;
          renderQuiz();
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag)) return;

      const q = currentQuestion();
      if (!q) return;
      const entry = getEntry(q.id);
      const checked = session.mode === 'practice' && entry.checked;

      if (e.key === 'Enter') {
        if (tag === 'button' || tag === 'a') return;
        e.preventDefault();
        if (session.mode === 'practice') {
          if (!checked) {
            if (q.type === 'multi') checkCurrentMulti();
            return;
          }
          if (session.index < session.qids.length - 1) moveQuestion(1);
          else finishSession(false);
        } else if (session.index < session.qids.length - 1) {
          moveQuestion(1);
        } else {
          confirmSubmitExam();
        }
        return;
      }

      const key = e.key.toLowerCase();
      let idx = -1;
      if (key >= '1' && key <= '5') idx = Number(key) - 1;
      else if (key >= 'a' && key <= 'e') idx = key.charCodeAt(0) - 97;
      if (idx >= 0 && idx < q.options.length) {
        if (e.target.closest && e.target.closest('button, a')) return;
        e.preventDefault();
        if (!checked) selectOption(idx);
        return;
      }
      if (key === 'm') {
        e.preventDefault();
        toggleBookmarkCurrent();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Kết quả
  // ---------------------------------------------------------------------------
  function resultItemByIdx(result, idx) {
    return result.items[idx];
  }

  function reviewItemHtml(result, it, number) {
    const q = DATA.byId.get(it.qid);
    if (!q) return '';
    const ch = chapterById(q.chapter);
    const correctSet = new Set(correctIndices(q));
    const selectedSet = new Set(it.selected);
    const isCorrect = it.correct === true;
    const isBlank = it.blank;
    const statusCls = isCorrect ? 'st-good' : isBlank ? 'st-blank' : 'st-bad';
    const statusIcon = isCorrect ? '✓' : isBlank ? '–' : '✕';
    const statusText = isCorrect ? 'Đúng' : isBlank ? 'Bỏ trống' : 'Sai';
    const chosenText = isBlank ? 'Bỏ trống' : lettersOf(it.selected);

    const optionsHtml = q.options.map((text, i) => {
      const isAns = correctSet.has(i);
      const isChosen = selectedSet.has(i);
      let cls = 'review-opt';
      let note = '';
      if (isAns) { cls += ' is-correct'; note = 'Đáp án đúng'; }
      if (isChosen && !isAns) { cls += ' is-wrong'; note = 'Bạn chọn'; }
      else if (isChosen && isAns && q.type === 'multi') note = 'Bạn chọn · Đúng';
      else if (isChosen && isAns) note = 'Bạn chọn · Đúng';
      return `<div class="${cls}"><b>${LETTERS[i]}.</b><span>${esc(text)}</span>${note ? `<span class="review-opt-note">${note}</span>` : ''}</div>`;
    }).join('');

    return `<details class="review-item" ${isCorrect ? '' : 'open'}>
      <summary class="review-summary">
        <span class="review-status ${statusCls}" aria-hidden="true">${statusIcon}</span>
        <span class="review-summary-text">Câu ${number} · ${esc(q.prompt)}<small>${esc(ch ? chapterTag(ch) : `Chương ${q.chapter}`)} · ${esc(q.topic)} · ${statusText} · Bạn chọn: ${chosenText}</small></span>
        <span class="review-chevron">${ICONS.chevron}</span>
      </summary>
      <div class="review-body">
        <p class="review-prompt">${esc(q.prompt)}</p>
        <div class="review-options">${optionsHtml}</div>
        <p class="review-answer-line">Đáp án đúng: ${esc(formatCorrectAnswer(q))}${isBlank ? ' · Bạn đã bỏ trống câu này.' : ''}</p>
        <p class="review-explain"><strong>Giải thích:</strong> ${esc(q.explanation)}</p>
        <p class="review-source">Nguồn: ${esc(q.sourceRef || BANK_SOURCE_LABELS[q.source] || 'Biên soạn')}</p>
      </div>
    </details>`;
  }

  function startRedemption(qids) {
    if (!lastResult) return;
    const valid = qids.filter((id) => lastResult.items.some((it) => it.qid === id && it.correct !== true));
    if (!valid.length) { showToast('Hãy chọn ít nhất 1 câu sai để cứu trợ.'); return; }
    const prev = lastResult;
    const chapters = Array.from(new Set(valid.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);
    redemptionOpen = false;
    redemptionPick = new Set();
    beginNewSession(buildSession('practice', shuffle(valid), {
      chapters, source: 'redemption', difficulty: 'all', threshold: PASS_DEFAULT, timeLimitSec: null,
      redemption: true, redeemOf: prev.id,
    }));
  }

  function renderResult() {
    if (!lastResult) { navigate('home'); return; }
    const r = lastResult;
    if (redemptionForId !== r.id) {
      redemptionForId = r.id;
      redemptionOpen = false;
      redemptionPick = new Set();
    }
    const view = $('#view-result');
    const isExam = r.mode === 'exam';
    const isFinal = !!r.final;
    const pass = r.passed === true;
    const redemption = r.redemption || null;
    const gamePoints = Number.isFinite(r.points) ? r.points : 0;
    const maxStreak = Number.isFinite(r.maxStreak) ? r.maxStreak : 0;
    const effectivePct = redemption ? redemption.adjustedPct : r.scorePct;
    const rank = rankFor(effectivePct);
    const pointsTotal = redemption ? (redemption.adjustedPoints ?? (gamePoints + redemption.recoveredPoints)) : gamePoints;
    const usedPowerups = r.usedPowerups || {};
    const usedTotal = POWERUP_ORDER.reduce((sum, k) => sum + Number(usedPowerups[k] || 0), 0);
    const usedSummary = powerupSummary(usedPowerups);
    const circumference = 2 * Math.PI * 62;
    const dash = circumference * (1 - Math.max(0, Math.min(100, effectivePct)) / 100);

    let title = 'Hoàn thành bài luyện tập!';
    let sub = `Bạn trả lời đúng ${r.correct}/${r.total} câu. Xem lại phần giải thích bên dưới để củng cố kiến thức nhé.`;
    if (isExam) {
      title = pass ? 'Đạt yêu cầu!' : 'Chưa đạt — thử lại nhé!';
      const examName = isFinal ? 'bài thi cuối kỳ mô phỏng' : (r.presetTitle ? `đề ${r.presetTitle}` : 'bài thi thử');
      sub = pass
        ? `Bạn đạt ${r.scorePct}%, vượt ngưỡng ${r.threshold}% của ${examName}.`
        : `Bạn đạt ${r.scorePct}%, dưới ngưỡng ${r.threshold}% của ${examName}. Xem kỹ các câu sai và thử lại sau khi ôn tập.`;
      if (r.autoSubmitted) sub += ' Bài được nộp tự động vì hết giờ.';
    } else if (r.scorePct >= 80) {
      title = 'Rất tốt!';
    } else if (r.scorePct >= 60) {
      title = 'Khá tốt!';
    } else {
      title = 'Cần ôn thêm một chút!';
    }

    let breakdownHtml = '';
    let breakdownTitle = 'Theo chương';
    if (isFinal) {
      breakdownTitle = 'Theo mục tiêu chuẩn đầu ra (CĐR)';
      breakdownHtml = assessedBlueprintItems().map((item) => {
        const subset = r.items.filter((it) => DATA.byId.get(it.qid)?.lo === item.code);
        const good = subset.filter((it) => it.correct === true).length;
        return `<div class="breakdown-row">
          <div class="breakdown-row-top"><span><strong>${esc(item.code)}</strong> · ${esc(item.short || item.title)}</span><span>${good}/${subset.length} · ${pct(good, subset.length)}%</span></div>
          <div class="bar"><span style="width:${pct(good, subset.length)}%"></span></div>
        </div>`;
      }).join('');
    } else {
      const chapterIds = Array.from(new Set(r.items.map((it) => DATA.byId.get(it.qid)?.chapter).filter(Boolean))).sort((a, b) => a - b);
      breakdownHtml = chapterIds.map((chId) => {
        const subset = r.items.filter((it) => DATA.byId.get(it.qid)?.chapter === chId);
        const good = subset.filter((it) => it.correct === true).length;
        return `<div class="breakdown-row">
          <div class="breakdown-row-top"><span>${esc(chapterFullName(chId))}</span><span>${good}/${subset.length} · ${pct(good, subset.length)}%</span></div>
          <div class="bar"><span style="width:${pct(good, subset.length)}%"></span></div>
        </div>`;
      }).join('');
    }

    const incorrectCount = r.items.filter((it) => it.correct !== true).length;
    const correctCount = r.total - incorrectCount;
    const missedItems = r.items.map((it, i) => ({ it, number: i + 1 })).filter((x) => x.it.correct !== true);

    const filterDefs = [
      { key: 'all', label: `Tất cả (${r.total})` },
      { key: 'incorrect', label: `Sai / bỏ trống (${incorrectCount})` },
      { key: 'correct', label: `Đúng (${correctCount})` },
    ];
    const filterChips = filterDefs.map((f) => chip(esc(f.label), resultFilter === f.key, `data-filter="${f.key}"`)).join('');

    let filtered = r.items.map((it, i) => ({ it, number: i + 1 }));
    if (resultFilter === 'incorrect') filtered = filtered.filter((x) => x.it.correct !== true);
    if (resultFilter === 'correct') filtered = filtered.filter((x) => x.it.correct === true);
    const reviewHtml = filtered.length
      ? filtered.map((x) => reviewItemHtml(r, x.it, x.number)).join('')
      : '<p class="empty-state">Không có câu hỏi nào trong nhóm này.</p>';

    // ---- Cứu trợ: chọn lại câu sai để gỡ điểm ----
    const MAX_PICK = 5;
    let redemptionHtml = '';
    if (missedItems.length) {
      if (redemption) {
        const redeemedHtml = (redemption.results || []).map((res) => {
          const q = DATA.byId.get(res.qid);
          const num = r.items.findIndex((it) => it.qid === res.qid) + 1;
          return `<li class="${res.correct ? 'is-ok' : 'is-no'}"><span>${res.correct ? '✓' : '✕'}</span> Câu ${num}: ${esc(q ? q.prompt : res.qid)}</li>`;
        }).join('');
        redemptionHtml = `<section class="redemption-panel is-done">
          <div class="redemption-head">
            <div>
              <p class="eyebrow">Cứu trợ đã hoàn thành</p>
              <h2>🩹 Đã gỡ thêm ${redemption.correct}/${redemption.attempted} câu sai</h2>
              <p>Bạn được cộng <strong>+${redemption.recoveredPoints} điểm</strong> và <strong>+${redemption.bonusPct}%</strong> tỷ lệ ước tính sau cứu trợ: <strong>${redemption.adjustedPct}%</strong> (hạng ${esc(redemption.rankBefore)} → ${esc(redemption.rankAfter)}). <small>Điểm cứu trợ mang tính luyện tập, không thay đổi kết quả chính thức của lượt làm gốc.</small></p>
            </div>
          </div>
          <ul class="redemption-results">${redeemedHtml}</ul>
        </section>`;
      } else {
        const listHtml = missedItems.map(({ it, number }) => {
          const q = DATA.byId.get(it.qid);
          const checked = redemptionPick.has(it.qid);
          const disabled = !checked && redemptionPick.size >= MAX_PICK;
          return `<label class="redemption-item">
            <input type="checkbox" data-redeem-qid="${esc(it.qid)}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
            <span class="redemption-num">Câu ${number}</span>
            <span class="redemption-prompt">${esc(q ? q.prompt : it.qid)}</span>
          </label>`;
        }).join('');
        redemptionHtml = `<section class="redemption-panel ${redemptionOpen ? 'is-open' : ''}">
          <div class="redemption-head">
            <div>
              <p class="eyebrow">Cơ chế cứu trợ &amp; sửa sai</p>
              <h2>🩹 Cứu trợ câu sai để gỡ điểm</h2>
              <p>Chọn lại tối đa ${MAX_PICK} câu bạn đã làm sai hoặc bỏ trống để làm lại. Mỗi câu đúng gỡ thêm <strong>50% điểm câu đó</strong> và cộng <strong>+50% tỷ lệ ước tính</strong> cho câu ấy — giúp cải thiện xếp hạng.</p>
            </div>
            <button type="button" class="btn ${redemptionOpen ? 'btn-ghost' : 'btn-accent'}" data-action="redemption-toggle">${redemptionOpen ? 'Đóng danh sách' : `Chọn câu cứu trợ (${missedItems.length})`}</button>
          </div>
          ${redemptionOpen ? `
            <div class="redemption-list">${listHtml}</div>
            <div class="redemption-foot">
              <span>Đã chọn <b>${redemptionPick.size}</b>/${missedItems.length} câu (tối đa ${MAX_PICK}) · mỗi câu đúng +50 điểm</span>
              <button type="button" class="btn btn-primary" data-action="start-redemption" ${redemptionPick.size ? '' : 'disabled'}>Bắt đầu cứu trợ →</button>
            </div>` : ''}
        </section>`;
      }
    }

    const badges = [];
    badges.push(`<span class="badge ${isExam ? 'badge-mode-exam' : 'badge-mode-practice'}">${isFinal ? 'Thi cuối kỳ' : esc(r.presetTitle || MODE_LABELS[r.mode])}</span>`);
    if (!isFinal && r.presetTitle) badges.push(`<span class="badge badge-neutral">${isExam ? 'Thi tính giờ' : 'Luyện tập'}</span>`);
    if (isExam) badges.push(`<span class="badge ${pass ? 'badge-good' : 'badge-bad'}">${pass ? 'Đạt' : 'Chưa đạt'} · ngưỡng ${r.threshold}%</span>`);
    if (isFinal) badges.push(`<span class="badge badge-neutral">${r.total} câu · ${Math.round((DATA.blueprint?.durationMin || 50))} phút</span>`);
    if (redemption) badges.push(`<span class="badge badge-redemption">🩹 Cứu trợ +${redemption.bonusPct}%</span>`);
    if (r.autoSubmitted) badges.push('<span class="badge badge-neutral">Hết giờ — tự động nộp</span>');
    badges.push(`<span class="badge badge-neutral">${esc(formatDateTime(r.date))}</span>`);

    view.innerHTML = `
      <div class="view-inner">
        <header class="page-head">
          <p class="eyebrow">${isFinal ? 'Kết quả thi cuối kỳ mô phỏng' : (r.presetTitle ? `Kết quả · ${esc(r.presetTitle)}` : `Kết quả ${MODE_LABELS[r.mode].toLowerCase()}`)}</p>
          <h1 id="result-title" class="page-title">${esc(isFinal ? 'Kết quả thi cuối kỳ' : isExam ? 'Kết quả bài thi thử' : 'Kết quả luyện tập')}</h1>
        </header>

        <section class="result-hero">
          <div class="ring-wrap" role="img" aria-label="Điểm số ${effectivePct} phần trăm">
            <svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true">
              <defs>
                <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="var(--primary)"/>
                  <stop offset="60%" stop-color="#8b5cf6"/>
                  <stop offset="100%" stop-color="var(--accent)"/>
                </linearGradient>
              </defs>
              <circle class="ring-track" cx="75" cy="75" r="62" fill="none" stroke-width="12"/>
              <circle class="ring-value ${pass ? 'is-pass' : ''}" cx="75" cy="75" r="62" fill="none" stroke="url(#ringGrad)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}"/>
            </svg>
            <div class="ring-label"><strong>${effectivePct}%</strong><small>${r.correct}/${r.total} đúng${redemption ? ' · sau cứu trợ' : ''}</small></div>
          </div>
          <div class="result-main">
            <div class="result-title-row">
              <h2 class="result-title">${esc(title)}</h2>
              <div class="rank-chip ${rank.tone}" title="Xếp hạng theo tỷ lệ đúng${redemption ? ' sau cứu trợ' : ''}">
                <span class="rank-code">${esc(rank.code)}</span>
                <span class="rank-text">${esc(rank.label)}</span>
              </div>
            </div>
            <p class="result-sub">${esc(sub)}</p>
            <div class="result-badges">${badges.join('')}</div>
          </div>
        </section>

        <div class="result-stats">
          <div class="result-stat is-good"><b>${r.correct}</b><span>Đúng</span></div>
          <div class="result-stat ${r.wrong ? 'is-bad' : ''}"><b>${r.wrong}</b><span>Sai</span></div>
          <div class="result-stat"><b>${r.blank}</b><span>Bỏ trống</span></div>
          <div class="result-stat"><b>${esc(formatClock(r.durationSec))}</b><span>Thời gian</span></div>
        </div>

        <section class="game-result" aria-label="Thành tích trò chơi">
          <div class="game-result-card gr-rank ${rank.tone}">
            <span class="gr-kicker">Xếp hạng</span>
            <div class="gr-rank-main"><span class="rank-shield">${esc(rank.code)}</span><strong>${esc(rank.label)}</strong></div>
            <span class="gr-sub">${redemption ? `Trước cứu trợ: ${esc(redemption.rankBefore)} → ${esc(redemption.rankAfter)}` : `Tỷ lệ đúng ${r.scorePct}%`}</span>
          </div>
          <div class="game-result-card gr-points">
            <span class="gr-kicker">Điểm trò chơi</span>
            <strong class="gr-value">⭐ ${pointsTotal}</strong>
            <span class="gr-sub">${redemption ? `${gamePoints} + ${redemption.recoveredPoints} cứu trợ` : 'Tích luỹ trong lượt này'}</span>
          </div>
          <div class="game-result-card gr-streak">
            <span class="gr-kicker">Chuỗi dài nhất</span>
            <strong class="gr-value">🔥 ${maxStreak}</strong>
            <span class="gr-sub">câu đúng liên tiếp</span>
          </div>
          <div class="game-result-card gr-items">
            <span class="gr-kicker">Vật phẩm đã dùng</span>
            <strong class="gr-value">✨ ${usedTotal}</strong>
            <span class="gr-sub">${usedSummary || 'Chưa dùng vật phẩm nào'}</span>
          </div>
        </section>

        ${redemptionHtml}

        <div class="result-cols">
          <section class="panel">
            <h2 class="panel-title">${breakdownTitle}</h2>
            <div class="breakdown">${breakdownHtml}</div>
          </section>
          <section class="panel">
            <h2 class="panel-title">Làm gì tiếp theo?</h2>
            <p class="muted" style="margin:0 0 12px;font-size:.92rem">${incorrectCount
              ? `Bạn còn ${incorrectCount} câu chưa đúng. Dùng <strong>🩹 Cứu trợ câu sai</strong> ở trên để gỡ điểm, hoặc luyện lại toàn bộ câu sai / ${isFinal ? 'làm một đề thi cuối kỳ mới' : 'làm một bộ mới'} để kiểm tra lại kiến thức.`
              : `Bạn đã trả lời đúng toàn bộ ${r.total} câu trong bài này. Hãy thử ${isFinal ? 'một đề thi cuối kỳ mới' : 'một bộ câu hỏi mới hoặc chế độ thi thử có tính giờ'}.`}</p>
            <div class="result-actions" style="margin-top:0">
              ${incorrectCount ? `<button type="button" class="btn btn-primary" data-action="retry-wrong">Luyện lại câu sai (${incorrectCount})</button>` : ''}
              ${isFinal ? `<button type="button" class="btn ${incorrectCount ? 'btn-ghost' : 'btn-primary'}" data-action="retry-final">Thi đề cuối kỳ mới</button>` : ''}
              ${r.presetId ? `<button type="button" class="btn btn-ghost" data-action="retry-preset">${isExam ? 'Thi lại bộ đề này' : 'Luyện lại bộ đề này'}</button>` : ''}
              ${!isFinal ? `<button type="button" class="btn ${incorrectCount ? 'btn-ghost' : 'btn-primary'}" data-action="go" data-route="practice">Luyện bộ mới</button>
              <button type="button" class="btn btn-ghost" data-action="go" data-route="exam">Thi thử</button>` : ''}
              <button type="button" class="btn btn-ghost" data-action="go" data-route="home">Về trang chủ</button>
            </div>
          </section>
        </div>

        <div class="review-head">
          <div>
            <h2 class="section-title" style="font-size:1.5rem">Xem lại bài làm</h2>
            <p class="section-sub" style="margin-top:4px">Nhấn vào từng câu để mở/đóng phần giải thích. Câu sai được mở sẵn.</p>
          </div>
          <div class="review-head-tools">
            <div class="filter-row" role="group" aria-label="Lọc câu hỏi xem lại">${filterChips}</div>
            <a class="btn btn-ghost btn-sm" href="#/review">📖 Mở trang câu đã làm</a>
          </div>
        </div>
        <div class="review-list">${reviewHtml}</div>
      </div>`;
  }

  function bindResultEvents() {
    const view = $('#view-result');
    view.addEventListener('click', async (e) => {
      const filterBtn = e.target.closest('[data-filter]');
      if (filterBtn) {
        resultFilter = filterBtn.dataset.filter;
        renderResult();
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'go') { navigate(btn.dataset.route); return; }
      if (action === 'retry-final') { startFinalExam(); return; }
      if (action === 'retry-preset' && lastResult && lastResult.presetId) { startPreset(lastResult.presetId, lastResult.mode); return; }
      if (action === 'redemption-toggle' && lastResult) {
        if (redemptionOpen) {
          redemptionOpen = false;
        } else {
          redemptionOpen = true;
          if (!redemptionPick.size) {
            const missed = lastResult.items.filter((it) => it.correct !== true).slice(0, 3).map((it) => it.qid);
            redemptionPick = new Set(missed);
          }
        }
        renderResult();
        return;
      }
      if (action === 'start-redemption' && lastResult) {
        startRedemption(Array.from(redemptionPick));
        return;
      }
      if (action === 'retry-wrong' && lastResult) {
        const wrongItems = lastResult.items.filter((it) => it.correct !== true);
        if (!wrongItems.length) return;
        const qids = shuffle(wrongItems.map((it) => it.qid));
        const chapters = Array.from(new Set(qids.map((id) => DATA.byId.get(id).chapter))).sort((a, b) => a - b);
        beginNewSession(buildSession('practice', qids, {
          chapters, source: 'wrong', difficulty: 'all', threshold: PASS_DEFAULT, timeLimitSec: null,
        }));
      }
    });
    view.addEventListener('change', (e) => {
      const box = e.target.closest ? e.target.closest('input[data-redeem-qid]') : null;
      if (!box) return;
      const qid = box.dataset.redeemQid;
      if (box.checked) {
        if (redemptionPick.size >= 5) {
          box.checked = false;
          showToast('Tối đa 5 câu mỗi lượt cứu trợ.');
          return;
        }
        redemptionPick.add(qid);
      } else {
        redemptionPick.delete(qid);
      }
      renderResult();
    });
  }

  // ---------------------------------------------------------------------------
  // Sổ tay
  // ---------------------------------------------------------------------------
  function glossaryMatches(item, query) {
    if (!query) return true;
    const q = normalizeText(query);
    return normalizeText(item.term).includes(q) || normalizeText(item.definition).includes(q);
  }

  function renderHandbook() {
    const view = $('#view-handbook');
    const availableIds = DATA.available.map((c) => c.id);
    if (handbookTab == null || !availableIds.includes(handbookTab)) {
      handbookTab = availableIds[0] ?? null;
      handbookQuery = '';
    }
    const activeChapter = DATA.available.find((c) => c.id === handbookTab) || null;
    const hb = activeChapter ? DATA.handbook.get(activeChapter.id) : null;

    const tabsHtml = DATA.chapters.map((ch) => {
      const isAvailable = ch.status === 'available';
      if (!isAvailable) {
        return `<button type="button" class="tab-btn" disabled title="Chương này sẽ được biên soạn sau">${esc(chapterChipLabel(ch))} <span class="tab-lock">sắp có</span></button>`;
      }
      return `<button type="button" class="tab-btn ${ch.id === handbookTab ? 'is-active' : ''}" data-hb-tab="${ch.id}" aria-pressed="${ch.id === handbookTab}">${esc(chapterChipLabel(ch))}</button>`;
    }).join('');

    let contentHtml = '';
    if (activeChapter && hb) {
      const summaryHtml = (hb.summary || []).map((line) => `<li>${esc(line)}</li>`).join('');
      const rulesHtml = (hb.quickRules || []).map((rule) => `
        <div class="rule-card">
          <h3 class="rule-title">${esc(rule.title)}</h3>
          <ul class="rule-items">${(rule.items || []).map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
        </div>`).join('');
      const trapsHtml = (hb.traps || []).length ? `
        <section class="hb-section">
          <h3 class="hb-section-title">Cạm bẫy &amp; hiểu nhầm thường gặp</h3>
          <div class="trap-grid">${hb.traps.map((t) => `
            <div class="trap-card">
              <p class="trap-wrong"><span class="trap-mark" aria-hidden="true">✕</span><span><strong>Hiểu nhầm:</strong> ${esc(t.wrong || '')}</span></p>
              <p class="trap-right"><span class="trap-mark" aria-hidden="true">✓</span><span><strong>Đúng bản chất:</strong> ${esc(t.right || '')}</span></p>
            </div>`).join('')}</div>
        </section>` : '';
      const glossary = hb.glossary || [];
      const filtered = glossary.filter((g) => glossaryMatches(g, handbookQuery));
      const glossaryHtml = filtered.length
        ? filtered.map((g) => `<div class="glossary-item"><span class="glossary-term">${esc(g.term)}</span><p class="glossary-def">${esc(g.definition)}</p></div>`).join('')
        : '<p class="empty-state glossary-empty">Không tìm thấy thuật ngữ nào khớp với “' + esc(handbookQuery) + '”.</p>';

      const pdfLinks = DATA.chapters.map((ch) => `<a class="pdf-link ${ch.id === activeChapter.id ? 'is-current' : ''}" href="${esc(ch.pdf)}" target="_blank" rel="noopener">${esc(chapterChipLabel(ch))} ↗</a>`).join('')
        + `<a class="pdf-link" href="materials/de-cuong-SP1035.pdf" target="_blank" rel="noopener">Đề cương học phần SP1035 ↗</a>`
        + `<a class="pdf-link" href="materials/CDR-tung-chuong-trong-tam.pdf" target="_blank" rel="noopener">CĐR từng chương — trọng tâm ↗</a>`;

      contentHtml = `
        <article class="handbook-card">
          <div class="hb-head">
            <div>
              <p class="eyebrow" style="margin-bottom:8px">Sổ tay · ${esc(chapterOrdinal(activeChapter))}</p>
              <h2>${esc(hb.title || activeChapter.title)}</h2>
              <p>${esc(activeChapter.fullTitle || '')}</p>
            </div>
            <a class="btn btn-ghost btn-sm" href="${esc(activeChapter.pdf)}" target="_blank" rel="noopener">Mở PDF gốc ↗</a>
          </div>

          <section class="hb-section">
            <h3 class="hb-section-title">Ý chính cần nhớ</h3>
            <ul class="summary-list-hb">${summaryHtml}</ul>
          </section>

          <section class="hb-section">
            <h3 class="hb-section-title">Quy tắc &amp; mô hình</h3>
            <div class="rules-grid">${rulesHtml}</div>
          </section>

          ${trapsHtml}

          <section class="hb-section">
            <h3 class="hb-section-title">Thuật ngữ</h3>
            <div class="glossary-tools">
              <label class="sr-only" for="glossary-search">Tìm thuật ngữ</label>
              <input class="input" id="glossary-search" type="search" placeholder="Tìm thuật ngữ hoặc định nghĩa…" value="${esc(handbookQuery)}" autocomplete="off">
              <span class="muted" id="glossary-count" style="font-size:.84rem">Hiển thị ${filtered.length}/${glossary.length} thuật ngữ</span>
            </div>
            <div class="glossary-grid" id="glossary-grid">${glossaryHtml}</div>
          </section>

          <section class="hb-section">
            <h3 class="hb-section-title">Tài liệu PDF gốc</h3>
            <div class="pdf-list">${pdfLinks}</div>
          </section>
        </article>`;
    } else {
      contentHtml = '<p class="empty-state">Chưa có sổ tay cho chương nào. Hãy quay lại sau nhé.</p>';
    }

    view.innerHTML = `
      <div class="view-inner">
        <header class="page-head">
          <p class="eyebrow">Sổ tay ôn tập</p>
          <h1 id="handbook-title" class="page-title">Lý thuyết cô đọng, tra cứu nhanh</h1>
          <p class="page-lead">Tóm tắt ý chính, quy tắc – mô hình, cạm bẫy thường gặp và thuật ngữ của 7 chương theo đề cương (C1–C7), kèm liên kết tới slide PDF gốc. Nội dung sổ tay được lưu trong <code>assets/data/handbook/</code>.</p>
        </header>
        <div class="tab-row" role="group" aria-label="Chọn chương">${tabsHtml}</div>
        ${contentHtml}
      </div>`;
  }

  function updateGlossary() {
    if (!handbookTab) return;
    const hb = DATA.handbook.get(handbookTab);
    if (!hb) return;
    const glossary = hb.glossary || [];
    const filtered = glossary.filter((g) => glossaryMatches(g, handbookQuery));
    const grid = $('#glossary-grid');
    const count = $('#glossary-count');
    if (grid) {
      grid.innerHTML = filtered.length
        ? filtered.map((g) => `<div class="glossary-item"><span class="glossary-term">${esc(g.term)}</span><p class="glossary-def">${esc(g.definition)}</p></div>`).join('')
        : '<p class="empty-state glossary-empty">Không tìm thấy thuật ngữ nào khớp với “' + esc(handbookQuery) + '”.</p>';
    }
    if (count) count.textContent = `Hiển thị ${filtered.length}/${glossary.length} thuật ngữ`;
  }

  function bindHandbookEvents() {
    const view = $('#view-handbook');
    view.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-hb-tab]');
      if (!tab || tab.disabled) return;
      handbookTab = Number(tab.dataset.hbTab);
      handbookQuery = '';
      renderHandbook();
    });
    view.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'glossary-search') {
        handbookQuery = e.target.value;
        updateGlossary();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Sơ đồ tri thức: mindmap 7 chương
  // ---------------------------------------------------------------------------
  const MM_OVERVIEW = { w: 1000, h: 720, cx: 500, cy: 360, rx: 342, ry: 245 };
  const MM_DETAIL = { w: 1100, h: 760, cx: 550, cy: 380, rx: 348, ry: 252 };

  function mmChapterColor(id) {
    const ch = DATA.mindmap && (DATA.mindmap.chapters || []).find((c) => c.id === Number(id));
    return ch ? ch.color : '#5b4bf5';
  }

  function renderMindmapHtml() {
    const mm = DATA.mindmap;
    if (!mm || !Array.isArray(mm.chapters) || !mm.chapters.length) {
      return '<p class="empty-state">Chưa có dữ liệu mindmap. Hãy thêm <code>assets/data/mindmap.json</code>.</p>';
    }
    const chapters = mm.chapters.map((c) => ({ ...c, qCount: (DATA.byChapter.get(c.id) || []).length }));
    const active = mapChapter ? chapters.find((c) => c.id === mapChapter) : null;
    if (mapChapter && !active) mapChapter = null;

    const chips = chapters.map((c) => `<button type="button" class="mm-chip${active && active.id === c.id ? ' is-active' : ''}" style="--c:${esc(c.color)}" data-action="mm-open-chapter" data-chapter="${c.id}"><i aria-hidden="true"></i>C${c.id} · ${esc(c.short || c.title)}</button>`).join('');

    const toolbar = `<div class="mm-toolbar">
      <div class="mm-toolbar-left">
        ${active
          ? '<button type="button" class="btn btn-ghost btn-sm" data-action="mm-back">← Về 7 chương</button>'
          : '<span class="mm-hint">💡 Bấm vào một chương để xem nhánh chi tiết</span>'}
      </div>
      <div class="mm-toolbar-right">
        <button type="button" class="mm-tool-btn" data-action="mm-zoom-out" aria-label="Thu nhỏ" title="Thu nhỏ">−</button>
        <span class="mm-zoom-label" aria-live="polite">100%</span>
        <button type="button" class="mm-tool-btn" data-action="mm-zoom-in" aria-label="Phóng to" title="Phóng to">+</button>
        <button type="button" class="mm-tool-btn mm-fit-btn" data-action="mm-fit" title="Vừa khung">⤢ Vừa khung</button>
      </div>
    </div>`;

    let detailHead = '';
    let canvasHtml = '';
    if (!active) {
      const L = MM_OVERVIEW;
      const n = chapters.length;
      const pos = chapters.map((c, i) => {
        const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
        return { c, x: L.cx + L.rx * Math.cos(a), y: L.cy + L.ry * Math.sin(a) };
      });
      const paths = pos.map(({ c, x, y }) => `<path d="M ${L.cx} ${L.cy} C ${((L.cx + x) / 2).toFixed(1)} ${L.cy}, ${((L.cx + x) / 2).toFixed(1)} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${esc(c.color)}"/>`).join('');
      const nodes = pos.map(({ c, x, y }) => `<button type="button" class="mm-node" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--c:${esc(c.color)}" data-action="mm-open-chapter" data-chapter="${c.id}" aria-label="Mở mindmap Chương ${c.id}: ${esc(c.title)}">
          <span class="mm-node-code">C${c.id}</span>
          <span class="mm-node-body"><strong>${esc(c.short || c.title)}</strong><small>${c.branches.length} nhánh · ${c.qCount} câu</small></span>
        </button>`).join('');
      canvasHtml = `<div class="mm-viewport" id="mm-viewport" tabindex="0" aria-label="Mindmap 7 chương — kéo để di chuyển, nút cộng trừ để phóng to, Ctrl + lăn chuột để zoom">
        <div class="mm-canvas" data-w="${L.w}" data-h="${L.h}" style="width:${L.w}px;height:${L.h}px">
          <svg class="mm-links" viewBox="0 0 ${L.w} ${L.h}" width="${L.w}" height="${L.h}" aria-hidden="true">${paths}</svg>
          <div class="mm-root-node" style="left:${L.cx}px;top:${L.cy}px">
            <span class="mm-root-star" aria-hidden="true">★</span>
            <strong>CNXHKH · SP1035</strong>
            <small>7 chương · ${DATA.totalQuestions} câu</small>
          </div>
          ${nodes}
        </div>
      </div>`;
    } else {
      const L = MM_DETAIL;
      const branches = active.branches || [];
      const n = Math.max(1, branches.length);
      const pos = branches.map((b, i) => {
        const a = ((-90 + (360 / n) * i) * Math.PI) / 180;
        return { b, x: L.cx + L.rx * Math.cos(a), y: L.cy + L.ry * Math.sin(a) };
      });
      const paths = pos.map(({ x, y }) => `<path d="M ${L.cx} ${L.cy} C ${((L.cx + x) / 2).toFixed(1)} ${L.cy}, ${((L.cx + x) / 2).toFixed(1)} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${esc(active.color)}"/>`).join('');
      const cards = pos.map(({ b, x, y }) => `<div class="mm-branch-card" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;--c:${esc(active.color)}">
          <h4>${esc(b.title)}</h4>
          <ul>${(b.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`).join('');
      detailHead = `<div class="mm-detail-head">
        <div class="mm-detail-title">
          <span class="mm-detail-icon" style="--c:${esc(active.color)}" aria-hidden="true">${esc(active.icon || '📘')}</span>
          <div>
            <p class="eyebrow" style="margin-bottom:4px">Chương ${active.id} · Mindmap chi tiết</p>
            <h2>${esc(active.title)}</h2>
          </div>
        </div>
        <div class="mm-detail-actions">
          <button type="button" class="btn btn-accent btn-sm" data-action="mm-practice" data-chapter="${active.id}">Luyện chương ${active.id} →</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="mm-handbook" data-chapter="${active.id}">Mở sổ tay</button>
        </div>
      </div>`;
      canvasHtml = `<div class="mm-viewport" id="mm-viewport" tabindex="0" aria-label="Mindmap chi tiết Chương ${active.id} — kéo để di chuyển, nút cộng trừ để phóng to">
        <div class="mm-canvas" data-w="${L.w}" data-h="${L.h}" style="width:${L.w}px;height:${L.h}px">
          <svg class="mm-links" viewBox="0 0 ${L.w} ${L.h}" width="${L.w}" height="${L.h}" aria-hidden="true">${paths}</svg>
          <div class="mm-center-node" style="left:${L.cx}px;top:${L.cy}px;--c:${esc(active.color)}">
            <span class="mm-center-code">C${active.id}</span>
            <strong>${esc(active.title)}</strong>
            <small>${branches.length} nhánh trọng tâm</small>
          </div>
          ${cards}
        </div>
      </div>`;
    }

    // Bản mobile: cây dọc dễ đọc (thay cho canvas thu nhỏ)
    let mobileHtml = '';
    if (active) {
      mobileHtml = `<div class="mm-mobile mm-mobile-detail" style="--c:${esc(active.color)}">
        ${(active.branches || []).map((b, i) => `<div class="mm-m-branch">
          <div class="mm-m-branch-head"><span>${String(i + 1).padStart(2, '0')}</span><h4>${esc(b.title)}</h4></div>
          <ul>${(b.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
        </div>`).join('')}
      </div>`;
    } else {
      mobileHtml = `<div class="mm-mobile mm-mobile-overview">
        <div class="mm-m-root"><span class="mm-root-star" aria-hidden="true">★</span><div><strong>CNXHKH · SP1035</strong><small>7 chương · ${DATA.totalQuestions} câu · bấm vào chương để mở rộng</small></div></div>
        ${chapters.map((c) => `<details class="mm-m-chapter" style="--c:${esc(c.color)}">
          <summary><span class="mm-m-code">C${c.id}</span><span class="mm-m-title">${esc(c.icon || '')} ${esc(c.title)}</span><small>${c.branches.length} nhánh</small></summary>
          <div class="mm-m-branches">${(c.branches || []).map((b) => `<div class="mm-m-branch"><h4>${esc(b.title)}</h4><ul>${(b.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ul></div>`).join('')}</div>
        </details>`).join('')}
      </div>`;
    }

    return `<div class="mm-wrap${active ? ' is-detail' : ''}">
      ${detailHead}
      ${toolbar}
      ${canvasHtml}
      ${mobileHtml}
      <div class="mm-chips" aria-label="Chọn nhanh chương">${chips}</div>
    </div>`;
  }

  function applyMindmapTransform() {
    const canvas = document.querySelector('.mm-canvas');
    if (!canvas) return;
    canvas.style.transform = `translate(${mapView.x.toFixed(1)}px, ${mapView.y.toFixed(1)}px) scale(${mapView.scale.toFixed(3)})`;
    const label = document.querySelector('.mm-zoom-label');
    if (label) label.textContent = `${Math.round(mapView.scale * 100)}%`;
  }

  function fitMindmap() {
    const vp = document.querySelector('.mm-viewport');
    const canvas = vp ? vp.querySelector('.mm-canvas') : null;
    if (!vp || !canvas) return;
    const W = Number(canvas.dataset.w) || 1000;
    const H = Number(canvas.dataset.h) || 720;
    const vw = vp.clientWidth || 1;
    const vh = vp.clientHeight || 1;
    const s = Math.max(0.35, Math.min(1.12, Math.min(vw / W, vh / H) * 0.97));
    mapView = { scale: s, x: (vw - W * s) / 2, y: (vh - H * s) / 2 };
    applyMindmapTransform();
  }

  function zoomMindmap(factor, clientX, clientY) {
    const vp = document.querySelector('.mm-viewport');
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const px = clientX != null ? clientX - rect.left : vp.clientWidth / 2;
    const py = clientY != null ? clientY - rect.top : vp.clientHeight / 2;
    const next = Math.max(0.35, Math.min(2.4, mapView.scale * factor));
    const k = next / mapView.scale;
    mapView.x = px - (px - mapView.x) * k;
    mapView.y = py - (py - mapView.y) * k;
    mapView.scale = next;
    applyMindmapTransform();
  }

  function setupMindmapCanvas() {
    const vp = document.querySelector('.mm-viewport');
    if (!vp) return;
    fitMindmap();
    vp.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      mapDrag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: mapView.x, oy: mapView.y, moved: false };
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    vp.addEventListener('pointermove', (e) => {
      if (!mapDrag || mapDrag.id !== e.pointerId) return;
      const dx = e.clientX - mapDrag.sx;
      const dy = e.clientY - mapDrag.sy;
      if (!mapDrag.moved && Math.hypot(dx, dy) < 5) return;
      mapDrag.moved = true;
      vp.classList.add('is-dragging');
      mapView.x = mapDrag.ox + dx;
      mapView.y = mapDrag.oy + dy;
      applyMindmapTransform();
    });
    const endDrag = (e) => {
      if (!mapDrag || (e.pointerId !== undefined && mapDrag.id !== e.pointerId)) return;
      const moved = mapDrag.moved;
      mapDrag = null;
      vp.classList.remove('is-dragging');
      if (moved) {
        suppressMapClick = true;
        setTimeout(() => { suppressMapClick = false; }, 160);
      }
    };
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);
    vp.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      zoomMindmap(e.deltaY > 0 ? 0.9 : 1.1, e.clientX, e.clientY);
    }, { passive: false });
  }

  function renderMap() {
    const view = $('#view-map');
    if (!view) return;
    view.innerHTML = `
      <div class="view-inner map-shell">
        <header class="page-head map-head">
          <p class="eyebrow">Bản đồ tri thức</p>
          <h1 id="map-title" class="page-title">Mindmap 7 chương</h1>
          <p class="page-lead">Nhìn toàn cảnh 7 chương dưới dạng sơ đồ tư duy tương tác: bấm vào từng chương để xem các nhánh trọng tâm và ý chính, rồi luyện ngay chương đó.</p>
        </header>
        <div id="map-panel" class="map-panel">${renderMindmapHtml()}</div>
      </div>`;
    setupMindmapCanvas();
  }

  function bindMapEvents() {
    const view = $('#view-map');
    if (!view) return;
    view.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      const action = btn.dataset.action;
      if (action === 'mm-open-chapter') {
        if (suppressMapClick) { suppressMapClick = false; return; }
        mapChapter = Number(btn.dataset.chapter);
        mapView = { scale: 1, x: 0, y: 0 };
        renderMap();
        return;
      }
      if (action === 'mm-back') { mapChapter = null; mapView = { scale: 1, x: 0, y: 0 }; renderMap(); return; }
      if (action === 'mm-zoom-in') { zoomMindmap(1.18); return; }
      if (action === 'mm-zoom-out') { zoomMindmap(1 / 1.18); return; }
      if (action === 'mm-fit') { fitMindmap(); return; }
      if (action === 'mm-practice') {
        const chId = Number(btn.dataset.chapter);
        quickPracticeFromPool((DATA.byChapter.get(chId) || []).slice(), 'all');
        return;
      }
      if (action === 'mm-handbook') {
        const chId = Number(btn.dataset.chapter) || mapChapter;
        if (chId) { handbookTab = chId; handbookQuery = ''; }
        navigate('handbook');
      }
    });
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (currentRoute !== 'map') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => fitMindmap(), 150);
    });
  }

  // ---------------------------------------------------------------------------
  // Ôn lại câu đã làm (đọc lại câu đúng / sai, đáp án & giải thích)
  // ---------------------------------------------------------------------------
  function reviewBankItemHtml(q, p, number) {
    const ch = chapterById(q.chapter);
    const correctSet = new Set(correctIndices(q));
    const lastSelected = Array.isArray(p.lastSelected) ? p.lastSelected : [];
    const selectedSet = new Set(lastSelected);
    const isCorrect = p.last === 'correct';
    const statusCls = isCorrect ? 'st-good' : 'st-bad';
    const statusIcon = isCorrect ? '✓' : '✕';
    const statusText = isCorrect ? 'Đúng' : 'Sai';
    const hasChoice = lastSelected.length > 0;
    const chosenText = hasChoice ? lettersOf(lastSelected) : '';
    const optionsHtml = q.options.map((text, i) => {
      const isAns = correctSet.has(i);
      const isChosen = selectedSet.has(i);
      let cls = 'review-opt';
      let note = '';
      if (isAns) {
        cls += ' is-correct';
        note = isChosen ? 'Bạn chọn · Đúng' : 'Đáp án đúng';
      } else if (isChosen) {
        cls += ' is-wrong';
        note = 'Bạn chọn';
      }
      return `<div class="${cls}"><b>${LETTERS[i]}.</b><span>${esc(text)}</span>${note ? `<span class="review-opt-note">${note}</span>` : ''}</div>`;
    }).join('');
    const seen = Number(p.seen) || 0;
    const corr = Number(p.correct) || 0;
    const wr = Number(p.wrong) || 0;
    return `<details class="review-item bank-item">
      <summary class="review-summary">
        <span class="review-status ${statusCls}" aria-hidden="true">${statusIcon}</span>
        <span class="review-summary-text">Câu ${number} · ${esc(q.prompt)}<small>${esc(ch ? chapterTag(ch) : `Chương ${q.chapter}`)} · ${esc(q.topic)} · <span class="bank-last ${isCorrect ? 'is-good' : 'is-bad'}">Lần gần nhất: ${statusText}</span>${hasChoice ? ` · Bạn chọn: ${chosenText}` : ''} · ${seen} lần làm (${corr} đúng · ${wr} sai)${p.lastAt ? ` · ${esc(formatDateTime(p.lastAt))}` : ''}</small></span>
        <span class="review-chevron">${ICONS.chevron}</span>
      </summary>
      <div class="review-body">
        <p class="review-prompt">${esc(q.prompt)}</p>
        <div class="review-options">${optionsHtml}</div>
        <p class="review-answer-line">Đáp án đúng: ${esc(formatCorrectAnswer(q))}</p>
        <p class="review-explain"><strong>Giải thích:</strong> ${esc(q.explanation)}</p>
        <p class="review-source">Nguồn: ${esc(q.sourceRef || BANK_SOURCE_LABELS[q.source] || 'Biên soạn')}</p>
      </div>
    </details>`;
  }

  function reviewData() {
    const done = DATA.questions
      .map((q) => ({ q, p: progressOf(q.id) }))
      .filter((x) => x.p && x.p.last)
      .sort((a, b) => String(b.p.lastAt || '').localeCompare(String(a.p.lastAt || '')));
    const counts = {
      all: done.length,
      correct: done.filter((x) => x.p.last === 'correct').length,
      wrong: done.filter((x) => x.p.last === 'wrong').length,
    };
    const needle = reviewQuery.trim() ? normalizeText(reviewQuery.trim()) : '';
    const filtered = done.filter((x) => {
      if (reviewFilter === 'correct' && x.p.last !== 'correct') return false;
      if (reviewFilter === 'wrong' && x.p.last !== 'wrong') return false;
      if (reviewChapter !== 'all' && x.q.chapter !== Number(reviewChapter)) return false;
      if (needle) {
        const hay = normalizeText([x.q.prompt, x.q.topic, x.q.explanation, ...(x.q.options || [])].join(' '));
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    return { done, counts, filtered };
  }

  function reviewResultsHtml() {
    const data = reviewData();
    if (!data.done.length) {
      return `<div class="empty-state review-empty">
        <p>Bạn chưa làm câu nào nên chưa có gì để đọc lại. Hãy luyện một bộ ngắn hoặc thi thử trước nhé.</p>
        <div class="result-actions" style="justify-content:center;margin-top:4px">
          <a class="btn btn-primary" href="#/practice">Luyện theo chương</a>
          <a class="btn btn-ghost" href="#/exam">Thi thử</a>
        </div>
      </div>`;
    }
    if (!data.filtered.length) {
      return '<p class="empty-state">Không có câu nào khớp bộ lọc hiện tại. Thử đổi chương hoặc xoá từ khoá tìm kiếm.</p>';
    }
    const shown = data.filtered.slice(0, reviewLimit);
    const remaining = data.filtered.length - shown.length;
    const scopeNote = data.filtered.length !== data.done.length
      ? ` (trong tổng ${data.done.length} câu đã làm)`
      : '';
    return `<p class="review-count">Đang hiển thị <strong>${shown.length}</strong> / ${data.filtered.length} câu${scopeNote} · mới làm gần nhất xếp trước.</p>
      <div class="review-list">${shown.map((x, i) => reviewBankItemHtml(x.q, x.p, i + 1)).join('')}</div>
      ${remaining > 0 ? `<div class="review-more"><button type="button" class="btn btn-ghost" data-action="review-more">Xem thêm ${Math.min(REVIEW_PAGE_SIZE, remaining)} câu (còn ${remaining})</button></div>` : ''}`;
  }

  function updateReviewResults() {
    const box = $('#review-results');
    if (!box) return;
    box.innerHTML = reviewResultsHtml();
    const toggle = $('#review-toggle-all');
    if (toggle) toggle.textContent = 'Mở tất cả';
  }

  function renderReview() {
    const view = $('#view-review');
    if (!view) return;
    if (reviewChapter !== 'all' && !DATA.available.some((c) => c.id === Number(reviewChapter))) reviewChapter = 'all';
    if (!['all', 'correct', 'wrong'].includes(reviewFilter)) reviewFilter = 'all';
    const data = reviewData();
    const doneCount = data.counts.all;
    const filterDefs = [
      { key: 'all', label: `Tất cả đã làm (${data.counts.all})` },
      { key: 'wrong', label: `Sai gần nhất (${data.counts.wrong})` },
      { key: 'correct', label: `Đúng gần nhất (${data.counts.correct})` },
    ];
    const chipsHtml = filterDefs.map((f) => `<button type="button" class="chip${reviewFilter === f.key ? ' is-active' : ''}" data-review-filter="${f.key}" aria-pressed="${reviewFilter === f.key}">${esc(f.label)}</button>`).join('');
    const chapterOptions = ['<option value="all">Tất cả chương</option>']
      .concat(DATA.available.map((ch) => `<option value="${ch.id}">${esc(chapterTag(ch))}</option>`))
      .join('');
    view.innerHTML = `
      <div class="view-inner review-bank">
        <header class="page-head">
          <div class="review-bank-head">
            <div>
              <p class="eyebrow">Ôn tập cá nhân</p>
              <h1 id="review-title" class="page-title">Câu đã làm</h1>
              <p class="page-lead">Đọc lại mọi câu bạn từng làm — câu đúng để củng cố, câu sai để nhớ đáp án đúng và giải thích. Trạng thái tính theo lần làm gần nhất.</p>
            </div>
            <a class="btn btn-ghost btn-sm" href="#/progress">← Về Tiến độ</a>
          </div>
        </header>

        <section class="stats-strip review-bank-stats" style="margin-top:0" aria-label="Tóm tắt câu đã làm">
          <div class="stat-card">
            <div class="stat-value">${doneCount}<small>/${DATA.totalQuestions}</small></div>
            <div class="stat-label">Câu đã làm</div>
            <div class="stat-hint">Số câu khác nhau bạn từng trả lời</div>
          </div>
          <div class="stat-card">
            <div class="stat-value rb-good">${data.counts.correct}</div>
            <div class="stat-label">Đúng gần nhất</div>
            <div class="stat-hint">Sẵn sàng đọc lại cho chắc</div>
          </div>
          <div class="stat-card">
            <div class="stat-value rb-bad">${data.counts.wrong}</div>
            <div class="stat-label">Sai gần nhất</div>
            <div class="stat-hint">Nên đọc giải thích trước</div>
          </div>
          <div class="stat-card stat-card-action">
            <div class="stat-label">Luyện lại</div>
            <button type="button" class="btn btn-primary btn-sm" data-action="review-practice-wrong" ${data.counts.wrong ? '' : 'disabled'}>Luyện câu sai (${data.counts.wrong})</button>
            <div class="stat-hint">${data.counts.wrong ? 'Làm lại toàn bộ câu sai gần nhất' : 'Chưa có câu sai — tuyệt vời!'}</div>
          </div>
        </section>

        <section class="panel review-bank-panel">
          <div class="review-bank-toolbar">
            <div class="filter-row" role="group" aria-label="Lọc theo kết quả gần nhất">${chipsHtml}</div>
            <div class="review-bank-tools">
              <select id="review-chapter" class="input" aria-label="Lọc theo chương">${chapterOptions}</select>
              <input id="review-search" class="input" type="search" placeholder="Tìm trong câu đã làm…" value="${esc(reviewQuery)}" autocomplete="off" aria-label="Tìm câu đã làm">
              <button type="button" class="btn btn-ghost btn-sm" data-action="review-toggle-all" id="review-toggle-all">Mở tất cả</button>
            </div>
          </div>
          <div id="review-results">${reviewResultsHtml()}</div>
        </section>

        <p class="setup-note">Mẹo: bấm vào từng câu để mở đáp án đúng, lựa chọn lần gần nhất và giải thích. Muốn lưu câu để xem riêng, hãy bấm ★ khi đang làm bài — câu đánh dấu có trong trang Tiến độ.</p>
      </div>`;
    const sel = $('#review-chapter');
    if (sel) sel.value = String(reviewChapter);
  }

  function bindReviewEvents() {
    const view = $('#view-review');
    if (!view) return;
    view.addEventListener('click', (e) => {
      const filterBtn = e.target.closest('[data-review-filter]');
      if (filterBtn) {
        reviewFilter = filterBtn.dataset.reviewFilter;
        reviewLimit = REVIEW_PAGE_SIZE;
        view.querySelectorAll('[data-review-filter]').forEach((b) => {
          const on = b.dataset.reviewFilter === reviewFilter;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        updateReviewResults();
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      const action = btn.dataset.action;
      if (action === 'review-more') {
        reviewLimit += REVIEW_PAGE_SIZE;
        const box = $('#review-results');
        if (box) {
          box.innerHTML = reviewResultsHtml();
          const toggle = $('#review-toggle-all');
          if (toggle) toggle.textContent = 'Mở tất cả';
        }
      } else if (action === 'review-toggle-all') {
        const items = Array.from(view.querySelectorAll('.bank-item'));
        if (!items.length) return;
        const anyClosed = items.some((d) => !d.open);
        items.forEach((d) => { d.open = anyClosed; });
        btn.textContent = anyClosed ? 'Thu gọn tất cả' : 'Mở tất cả';
      } else if (action === 'review-practice-wrong') {
        const pool = DATA.questions.filter((q) => progressOf(q.id)?.last === 'wrong');
        quickPracticeFromPool(pool, 'wrong');
      }
    });
    view.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'review-chapter') {
        reviewChapter = e.target.value;
        reviewLimit = REVIEW_PAGE_SIZE;
        updateReviewResults();
      }
    });
    view.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'review-search') {
        reviewQuery = e.target.value;
        reviewLimit = REVIEW_PAGE_SIZE;
        updateReviewResults();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Tiến độ
  // ---------------------------------------------------------------------------
  function renderProgress() {
    const view = $('#view-progress');
    const stats = overallStats();
    const acc = stats.accuracy == null ? '—' : `${stats.accuracy}%`;

    const masteryHtml = DATA.available.map((ch) => {
      const s = chapterStats(ch.id);
      return `<div class="mastery-row">
        <div class="mastery-row-top"><span>${esc(chapterTag(ch))}</span><span>${s.mastered}/${s.total} câu · ${s.pct}%</span></div>
        <div class="bar"><span style="width:${s.pct}%"></span></div>
      </div>`;
    }).join('');

    const attempts = store.attempts.slice(0, 15);
    const attemptsHtml = attempts.length
      ? `<div class="table-wrap"><table class="history-table">
          <thead><tr><th>Thời gian</th><th>Chế độ</th><th>Chương</th><th>Điểm</th><th>Thời lượng</th></tr></thead>
          <tbody>${attempts.map((a) => {
            const passBadge = a.mode === 'exam'
              ? ` <span class="badge ${a.passed ? 'badge-good' : 'badge-bad'}">${a.passed ? 'Đạt' : 'Chưa đạt'}</span>`
              : '';
            const pctText = a.adjustedPct != null
              ? `${a.scorePct}% <span class="hist-boost" title="Tỷ lệ ước tính sau cứu trợ">→ ${a.adjustedPct}%</span>`
              : `${a.scorePct}%`;
            const gameBits = [];
            if (a.points != null) gameBits.push(`⭐ ${a.adjustedPoints ?? a.points} điểm`);
            if (a.maxStreak) gameBits.push(`🔥 ${a.maxStreak}`);
            if (a.rank) gameBits.push(`Hạng ${esc(a.rank)}`);
            if (a.redemptionCorrect != null) gameBits.push(`🩹 +${a.redemptionCorrect} câu`);
            return `<tr>
              <td class="num" data-label="Thời gian">${esc(formatDateTime(a.date))}</td>
              <td data-label="Chế độ">${esc(modeLabelFor(a))}</td>
              <td data-label="Chương">${esc((a.chapters || []).map((id) => chapterName(id)).join(', '))}</td>
              <td class="num" data-label="Điểm"><span><strong>${pctText}</strong> (${a.correct}/${a.total})${passBadge}${gameBits.length ? `<br><small class="hist-game">${gameBits.join(' · ')}</small>` : ''}</span></td>
              <td class="num" data-label="Thời lượng">${esc(formatClock(a.durationSec || 0))}</td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>`
      : '<p class="empty-state">Chưa có lượt làm bài nào được ghi lại.</p>';

    const bookmarked = DATA.questions.filter((q) => isBookmarked(q.id));
    const bookmarkHtml = bookmarked.length
      ? `<div class="bookmark-list">${bookmarked.map((q) => `
          <div class="bookmark-item">
            <div><p>${esc(q.prompt)}</p><small>${esc(chapterFullName(q.chapter))} · ${esc(q.topic)}</small></div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="remove-bookmark" data-qid="${esc(q.id)}">Bỏ đánh dấu</button>
          </div>`).join('')}</div>
        <div class="result-actions"><button type="button" class="btn btn-primary" data-action="practice-bookmarks">Luyện các câu đã đánh dấu (${bookmarked.length})</button></div>`
      : '<p class="empty-state">Bạn chưa đánh dấu câu hỏi nào. Trong lúc làm bài, nhấn nút ★ hoặc phím M để đánh dấu những câu cần xem lại.</p>';

    view.innerHTML = `
      <div class="view-inner">
        <header class="page-head">
          <p class="eyebrow">Tiến độ học tập</p>
          <h1 id="progress-title" class="page-title">Bạn đang tiến bộ đến đâu?</h1>
          <p class="page-lead">Toàn bộ số liệu bên dưới được lưu cục bộ trên trình duyệt này — không gửi đi đâu cả. Dùng nút “Xóa dữ liệu học tập” ở cuối trang nếu muốn bắt đầu lại từ đầu.</p>
          <div class="progress-actions">
            <a class="btn btn-primary" href="#/review">📖 Đọc lại câu đã làm (${stats.answered})</a>
          </div>
        </header>

        <section class="stats-strip" style="margin-top:0" aria-label="Tổng quan tiến độ">
          <div class="stat-card">
            <div class="stat-value">${stats.answered}<small>/${stats.total}</small></div>
            <div class="stat-label">Câu đã làm</div>
            <div class="stat-hint">Số câu hỏi khác nhau bạn đã từng trả lời</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.mastered}<small>/${stats.total}</small></div>
            <div class="stat-label">Câu đã nắm</div>
            <div class="stat-hint">Đúng ở lần làm gần nhất</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${acc}</div>
            <div class="stat-label">Độ chính xác</div>
            <div class="stat-hint">${stats.seen ? `${stats.correct}/${stats.seen} lượt trả lời đúng` : 'Chưa có dữ liệu'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">${stats.attempts}<small> lượt</small></div>
            <div class="stat-label">Bài đã hoàn thành</div>
            <div class="stat-hint">${stats.bookmarks} câu đang đánh dấu</div>
          </div>
        </section>

        <div class="progress-grid" style="margin-top:18px">
          <section class="panel">
            <h2 class="panel-title">Mức độ nắm theo chương</h2>
            <div class="mastery-list">${masteryHtml}</div>
            <p class="setup-note">“Đã nắm” = câu hỏi được trả lời đúng ở lần làm gần nhất. Thi cuối kỳ mô phỏng lấy ngẫu nhiên ${DATA.blueprint?.totalQuestions || 40} câu theo ma trận chuẩn đầu ra từng chương; kết quả từng lần được lưu trong Lịch sử làm bài.</p>
          </section>
          <section class="panel">
            <h2 class="panel-title">Lịch sử làm bài</h2>
            ${attemptsHtml}
          </section>
        </div>

        <section class="panel" style="margin-top:18px">
          <h2 class="panel-title">Câu đã đánh dấu <span class="muted" style="font-family:var(--font-body);font-size:.85rem;font-weight:600">(${bookmarked.length})</span></h2>
          ${bookmarkHtml}
        </section>

        <div class="danger-zone">
          <div>
            <strong>Xóa toàn bộ dữ liệu học tập</strong>
            <small>Xóa tiến độ từng câu, câu đánh dấu, lịch sử làm bài và bài đang làm dở. Không thể hoàn tác.</small>
          </div>
          <button type="button" class="btn btn-danger btn-sm" data-action="reset-data">Xóa dữ liệu học tập</button>
        </div>
      </div>`;
  }

  function bindProgressEvents() {
    const view = $('#view-progress');
    view.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      if (action === 'remove-bookmark') {
        delete store.bookmarks[btn.dataset.qid];
        saveStore();
        renderProgress();
        showToast('Đã bỏ đánh dấu câu hỏi.');
      } else if (action === 'practice-bookmarks') {
        const pool = DATA.questions.filter((q) => isBookmarked(q.id));
        quickPracticeFromPool(pool, 'bookmarked');
      } else if (action === 'reset-data') {
        const ok = await confirmDialog({
          title: 'Xóa toàn bộ dữ liệu học tập?',
          body: 'Toàn bộ tiến độ, câu đánh dấu, lịch sử làm bài và bài đang làm dở sẽ bị xóa vĩnh viễn. Bạn có chắc chắn?',
          confirmLabel: 'Xóa tất cả',
          cancelLabel: 'Hủy',
          danger: true,
        });
        if (!ok) return;
        const savedSettings = normalizeSettings(store.settings);
        store = defaultStore();
        store.settings = savedSettings;
        saveStore();
        applyTheme();
        applyAudioSettings();
        session = null;
        saveSession();
        lastResult = null;
        saveResult();
        stopTimer();
        showToast('Đã xóa toàn bộ dữ liệu học tập.');
        renderProgress();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Gắn sự kiện & khởi động
  // ---------------------------------------------------------------------------
  function bindShellEvents() {
    $('#theme-toggle').addEventListener('click', toggleTheme);
    const soundBtn = $('#sound-toggle');
    if (soundBtn) soundBtn.addEventListener('click', toggleSound);
    const musicBtn = $('#music-toggle');
    if (musicBtn) musicBtn.addEventListener('click', toggleMusic);

    const audioToggle = $('#audio-settings-toggle');
    if (audioToggle) {
      audioToggle.addEventListener('click', () => {
        const panel = $('#audio-panel');
        setAudioPanel(!!(panel && panel.hidden));
      });
    }
    const audioClose = $('#audio-panel-close');
    if (audioClose) {
      audioClose.addEventListener('click', () => {
        setAudioPanel(false);
        audioToggle?.focus();
      });
    }
    const sfxRange = $('#sfx-volume');
    if (sfxRange) sfxRange.addEventListener('input', () => setChannelVolume('sfx', Number(sfxRange.value) / 100, true));
    const musicRange = $('#music-volume');
    if (musicRange) musicRange.addEventListener('input', () => setChannelVolume('music', Number(musicRange.value) / 100));

    document.addEventListener('pointerdown', (e) => {
      const panel = $('#audio-panel');
      if (!panel || panel.hidden) return;
      if (panel.contains(e.target) || audioToggle?.contains(e.target)) return;
      setAudioPanel(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const panel = $('#audio-panel');
      if (e.key === 'Escape' && panel && !panel.hidden) {
        setAudioPanel(false);
        audioToggle?.focus();
        return;
      }
      const dlg = $('#modal');
      if (dlg && dlg.open) return;
      const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag)) return;
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        toggleSound();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        toggleMusic();
      }
    });
    bindModal();
    bindSetupEvents('practice');
    bindSetupEvents('exam');
    bindQuizEvents();
    bindResultEvents();
    bindHandbookEvents();
    bindMapEvents();
    bindProgressEvents();
    bindReviewEvents();
    bindKeyboard();

    $('#view-home').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn || btn.disabled) return;
      handleHomeAction(btn.dataset.action, btn);
    });
  }

  function renderLoadError(err) {
    const loading = $('#app-loading');
    if (!loading) return;
    loading.innerHTML = `
      <div class="load-error">
        <p class="eyebrow">Lỗi tải dữ liệu</p>
        <h1>Không đọc được ngân hàng câu hỏi</h1>
        <p>Trang web cần được chạy qua một web server tĩnh (HTTP/HTTPS) để tải các file JSON trong <code>assets/data/</code>. Nếu bạn mở trực tiếp file <code>index.html</code> bằng <code>file://</code>, trình duyệt sẽ chặn thao tác đọc JSON.</p>
        <p>Hãy chạy lệnh sau tại thư mục gốc của dự án rồi mở <code>http://localhost:8000</code>:</p>
        <pre>python3 -m http.server 8000</pre>
        <p class="muted">Chi tiết kỹ thuật: <code>${esc(String((err && err.message) || err))}</code></p>
      </div>`;
  }

  async function init() {
    applyTheme();
    bindShellEvents();
    applyAudioSettings();
    try {
      await loadData();
    } catch (err) {
      renderLoadError(err);
      return;
    }

    if (session && session.qids.some((id) => !DATA.byId.has(id))) {
      session = null;
      saveSession();
    }
    if (lastResult && lastResult.items.some((it) => !DATA.byId.has(it.qid))) {
      lastResult = null;
      saveResult();
    }

    const loading = $('#app-loading');
    if (loading) loading.hidden = true;

    window.addEventListener('hashchange', handleRoute);
    if (!location.hash) location.replace('#/home');
    else handleRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
