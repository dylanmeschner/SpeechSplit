// ============================================================================
// SPEECH SPLIT · WEB VERSION
// The same app as on Android and Windows, for iPad, Mac and any other browser.
// Everything is stored in this browser (localStorage). Nothing is sent anywhere.
// The timer works exactly like the app's TimerEngine.kt: every clock comes from one
// running total of milliseconds, so the segment clocks always add up to the total.
// ============================================================================
(function () {
  "use strict";
  var APP_VERSION = "3.2";
  var REPO = "dylanmeschner/SpeechSplit";
  var SITE = "https://dylanmeschner.github.io/SpeechSplit/";
  var RELEASES = "https://github.com/" + REPO + "/releases";
  var FEEDBACK_EMAIL = "dylan123@live.no";
  var STORE_KEY = "speechsplit.data.v1", RUN_KEY = "speechsplit.run.v1";
  var MAX_RUNS = 50, RECENT = 5, MIN_RUNS_FOR_SUGGESTION = 3;
  var WARNING_OPTIONS = [0, 5, 10, 15, 20], CELEBRATE_OPTIONS = [-1, 0, 2, 5], QUICK_OPTIONS = [5, 10, 15, 20, 30, 45];
  var MEET_KEY = "speechsplit.meetings.v1.";  // + language: the saved meeting programs
  var MIDWEEK_ID = "meeting-midweek", WEEKEND_ID = "meeting-weekend";
  var MIDWEEK_BUFFER = 5 * 60;                // the midweek meeting has 5 minutes to spare

  // --- Icons (Material Symbols paths) ------------------------------------------
  var P = {
    add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
    timer: "M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61l1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42C16.07 4.74 14.12 4 12 4c-4.97 0-9 4.03-9 9s4.02 9 9 9 9-4.03 9-9c0-2.12-.74-4.07-1.97-5.61zM12 20c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z",
    settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    more: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
    sort: "M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z",
    download: "M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z",
    upload: "M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z",
    edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
    share: "M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z",
    archive: "M20.54 5.23l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.16.55L3.46 5.23C3.17 5.57 3 6.02 3 6.5V19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.48-.17-.93-.46-1.27zM12 17.5L6.5 12H10v-2h4v2h3.5L12 17.5zM5.12 5l.81-1h12l.94 1H5.12z",
    unarchive: "M20.55 5.22l-1.39-1.68C18.88 3.21 18.47 3 18 3H6c-.47 0-.88.21-1.15.55L3.46 5.22C3.17 5.57 3 6.01 3 6.5V19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6.5c0-.49-.17-.93-.45-1.28zM12 9.5l5.5 5.5H14v2h-4v-2H6.5L12 9.5zM5.12 5l.82-1h12l.93 1H5.12z",
    del: "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
    back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
    close: "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
    play: "M8 5v14l11-7z",
    pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
    next: "M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z",
    flag: "M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z",
    undo: "M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z",
    check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    circle: "M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z",
    full: "M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z",
    fullExit: "M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z",
    doc: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
    paste: "M19 2h-4.18C14.4.84 13.3 0 12 0c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z",
    notes: "M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68L23 12zm-10 5h-2v-2h2v2zm0-4h-2V7h2v6z",
    feedback: "M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z",
    web: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z",
    code: "M9.4 16.6L4.8 12l4.6-4.6L8 6l-6 6 6 6 1.4-1.4zm5.2 0l4.6-4.6-4.6-4.6L16 6l6 6-6 6-1.4-1.4z",
    shield: "M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z",
    bug: "M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5c-.49 0-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z",
    bulb: "M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z",
    chat: "M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z",
    chev: "M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
    ext: "M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z",
    up: "M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z",
    down: "M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z",
    info: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
    sparkle: "M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z",
    clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
    install: "M18 1.01L8 1c-1.1 0-2 .9-2 2v3h2V5h10v14H8v-1H6v3c0 1.1.9 2 2 2h10c1.1 0 2-.8 2-2V3c0-1.1-.9-1.99-2-1.99zM10 15h2V8H5v2h3.59L3 15.59 4.41 17 10 11.41z",
    folder: "M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z",
    newFolder: "M20 6h-8l-2-2H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-1 8h-3v3h-2v-3h-3v-2h3V9h2v3h3v2z",
    move: "M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6 12v-3h-4v-4h4V8l5 5-5 5z",
    groups: "M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58C.48 14.9 0 15.62 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85-.85-.37-1.79-.58-2.78-.58-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z",
    left: "M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z",
    history: "M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z",
    replay: "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z",
    school: "M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z",
    globe: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z",
    inventory: "M20 2H4c-1 0-2 .9-2 2v3.01c0 .72.43 1.34 1 1.69V20c0 1.1 1.1 2 2 2h14c.9 0 2-.9 2-2V8.7c.57-.35 1-.97 1-1.69V4c0-1.1-1-2-2-2zm-5 12H9v-2h6v2zm5-7H4V4l16-.02V7z",
    copy: "M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z",
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + P[name] + '"/></svg>'; }

  // --- Helpers -----------------------------------------------------------------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function newId() { return (crypto.randomUUID && crypto.randomUUID()) || "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function pad2(n) { return String(n).padStart(2, "0"); }
  /** "04:30", "-00:05", and "1:45:00" from an hour up (a whole meeting). */
  function fmt(sec) {
    var a = Math.abs(sec), sign = sec < 0 ? "-" : "";
    if (a >= 3600) return sign + Math.floor(a / 3600) + ":" + pad2(Math.floor(a % 3600 / 60)) + ":" + pad2(a % 60);
    return sign + pad2(Math.floor(a / 60)) + ":" + pad2(a % 60);
  }
  function fmtDiff(d) { return d > 0 ? "+" + fmt(d) : fmt(d); }
  /** "4.30", "4,30" and "4:30" all mean 4 min 30 s, like in the app. */
  function parseTime(input) {
    var parts = String(input).trim().replace(/,/g, ".").replace(/:/g, ".").split(".");
    var m = parseInt(parts[0], 10) || 0;
    var s = parts[1] ? parseInt((parts[1].slice(0, 2) + "00").slice(0, 2), 10) || 0 : 0;
    return Math.max(0, m * 60 + s);
  }
  function timeForInput(sec) { var m = Math.floor(sec / 60), s = sec % 60; return s === 0 ? String(m) : m + "." + pad2(s); }
  function roundTo5(s) { return Math.floor((s + 2) / 5) * 5; }
  function status(remaining, target, warnPct) {
    if (remaining < 0) return "over";
    if (warnPct > 0 && target > 0 && remaining <= target * warnPct / 100) return "warn";
    return "ok";
  }
  function totalTarget(plan) { return plan.segments.reduce(function (a, s) { return a + s.targetSeconds; }, 0); }
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }

  // --- Storage -----------------------------------------------------------------
  var DEFAULT_SETTINGS = {
    language: "SYSTEM", themeMode: "SYSTEM", keepScreenOn: true, clockMode: "REMAINING", warningPercent: 10,
    showAdjusted: true, flashAlerts: true, vibrateAlerts: false, celebrateTolerance: 0, lecternMode: false,
    speechSort: "LAST_USED", installHintHidden: false,
    tutorialSeen: false, lastSeenVersion: "", runMode: "practice", meetingKind: "midweek", meetingLang: "",
    // When the meetings start: minutes after midnight (-1 = not set), weekday 1 = Monday ... 7 = Sunday
    midweekStart: -1, midweekDay: 2, weekendStart: -1, weekendDay: 7,
  };
  // subparts: sub-parts of meeting parts, by week and part: "2026-11-02/mw-p1" or "2026-11-02/we-talk"
  var data = { plans: [], runs: [], folders: [], subparts: {}, settings: Object.assign({}, DEFAULT_SETTINGS) };
  var hadData = false; // something was saved before this start (an existing user)
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        hadData = true;
        var d = JSON.parse(raw);
        data.folders = Array.isArray(d.folders) ? d.folders.filter(function (x) { return x && x.id && x.name; }) : [];
        data.plans = Array.isArray(d.plans) ? d.plans.filter(function (p) { return p && Array.isArray(p.segments); }) : [];
        data.runs = Array.isArray(d.runs) ? d.runs : [];
        data.subparts = d.subparts && typeof d.subparts === "object" && !Array.isArray(d.subparts) ? d.subparts : {};
        data.settings = Object.assign({}, DEFAULT_SETTINGS, d.settings || {});
      }
    } catch (e) { /* first start, or storage blocked */ }
    if (WARNING_OPTIONS.indexOf(data.settings.warningPercent) < 0) data.settings.warningPercent = 10;
    if (CELEBRATE_OPTIONS.indexOf(data.settings.celebrateTolerance) < 0) data.settings.celebrateTolerance = 0;
    data.runs.sort(function (a, b) { return b.finishedAt - a.finishedAt; });
  }
  var saveFailed = false;
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); saveFailed = false; }
    catch (e) { if (!saveFailed) { saveFailed = true; toast("Storage is full or blocked: changes can't be saved."); } }
  }
  // Ask the browser not to clear our storage when space runs low (Safari clears unused sites otherwise)
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});

  // --- Language ----------------------------------------------------------------
  var lang = "en";
  function resolveLang() {
    var l = data.settings.language;
    if (l === "ENGLISH") return "en";
    if (l === "GERMAN") return "de";
    if (l === "NORWEGIAN") return "no";
    var sys = (navigator.language || "en").slice(0, 2).toLowerCase();
    return sys === "de" ? "de" : (sys === "nb" || sys === "nn" || sys === "no") ? "no" : "en";
  }
  function t(key) { var v = window.STR[lang][key]; return v == null ? (window.STR.en[key] || key) : v; }
  /** Texts added in 3.0 (strings3.js). Some are functions: t3("songN")(44). */
  function t3(key) { var v = window.STR3[lang][key]; return v == null ? window.STR3.en[key] : v; }
  // Texts with numbers in them (functions in the app's Strings.kt)
  var F = {
    en: {
      runsCount: function (n) { return n + " practice run" + (n === 1 ? "" : "s"); },
      libraryDesc: function (n, r) { return n + " speech" + (n === 1 ? "" : "es") + " (archive included) and " + r + " practice run" + (r === 1 ? "" : "s"); },
      importLibraryText: function (n, r) { return "This backup has " + n + " speech" + (n === 1 ? "" : "es") + " and " + r + " practice run" + (r === 1 ? "" : "s") + ". Add what's missing in this browser, or replace everything here with the backup?"; },
      importedCount: function (n) { return n === 1 ? "1 speech imported" : n + " speeches imported"; },
      summary: function (n, tt) { return n + " segment" + (n === 1 ? "" : "s") + " · " + tt + " total"; },
      deleteTitle: function (x) { return "Delete “" + x + "”?"; }, segmentLabel: function (i) { return "Segment " + i; },
      totalPlan: function (x) { return "TOTAL · PLAN " + x; }, nowOf: function (i, n) { return "NOW · " + i + " OF " + n; },
      overPlan: function (x) { return x + " over plan"; }, underPlan: function (x) { return x + " under plan"; },
      percent: function (x) { return x + "%"; }, within: function (x) { return "±" + x + " s"; },
      statAverage: function (x) { return "Average (last " + x + ")"; },
      suggestOver: function (a, s) { return "You average " + a + " here. Plan " + s + ", or trim this part."; },
      suggestUnder: function (a, s) { return "You average " + a + " here. Plan " + s + ", or add material."; },
      reportPlan: function (x) { return "plan " + x; }, quickName: function (m) { return "Quick timer · " + m + " min"; },
      version: function (v) { return "Version " + v; }, archiveCount: function (n) { return "Archive (" + n + ")"; },
      pace: function (w) { return (w === 110 ? "Calm" : w === 150 ? "Brisk" : "Normal") + " " + w; },
      part: function (i) { return "Part " + i; }, words: function (n) { return n + " words"; },
    },
    de: {
      runsCount: function (n) { return n + (n === 1 ? " Übungsdurchgang" : " Übungsdurchgänge"); },
      libraryDesc: function (n, r) { return n + (n === 1 ? " Rede" : " Reden") + " (mit Archiv) und " + r + (r === 1 ? " Übungsdurchgang" : " Übungsdurchgänge"); },
      importLibraryText: function (n, r) { return "Diese Sicherung enthält " + n + (n === 1 ? " Rede" : " Reden") + " und " + r + (r === 1 ? " Übungsdurchgang" : " Übungsdurchgänge") + ". Fehlendes in diesem Browser ergänzen oder hier alles durch die Sicherung ersetzen?"; },
      importedCount: function (n) { return n === 1 ? "1 Rede importiert" : n + " Reden importiert"; },
      summary: function (n, tt) { return n + " " + (n === 1 ? "Abschnitt" : "Abschnitte") + " · " + tt + " gesamt"; },
      deleteTitle: function (x) { return "„" + x + "“ löschen?"; }, segmentLabel: function (i) { return "Abschnitt " + i; },
      totalPlan: function (x) { return "GESAMT · PLAN " + x; }, nowOf: function (i, n) { return "JETZT · " + i + " VON " + n; },
      overPlan: function (x) { return x + " über Plan"; }, underPlan: function (x) { return x + " unter Plan"; },
      percent: function (x) { return x + " %"; }, within: function (x) { return "±" + x + " s"; },
      statAverage: function (x) { return "Schnitt (letzte " + x + ")"; },
      suggestOver: function (a, s) { return "Hier liegst du im Schnitt bei " + a + ". Plane " + s + " ein oder kürze diesen Teil."; },
      suggestUnder: function (a, s) { return "Hier liegst du im Schnitt bei " + a + ". Plane " + s + " ein oder ergänze Inhalt."; },
      reportPlan: function (x) { return "Plan " + x; }, quickName: function (m) { return "Schnell-Timer · " + m + " Min."; },
      version: function (v) { return "Version " + v; }, archiveCount: function (n) { return "Archiv (" + n + ")"; },
      pace: function (w) { return (w === 110 ? "Ruhig" : w === 150 ? "Zügig" : "Normal") + " " + w; },
      part: function (i) { return "Teil " + i; }, words: function (n) { return n + " Wörter"; },
    },
    no: {
      runsCount: function (n) { return n + (n === 1 ? " øvingsrunde" : " øvingsrunder"); },
      libraryDesc: function (n, r) { return n + (n === 1 ? " tale" : " taler") + " (arkivet også) og " + r + (r === 1 ? " øvingsrunde" : " øvingsrunder"); },
      importLibraryText: function (n, r) { return "Denne sikkerhetskopien har " + n + (n === 1 ? " tale" : " taler") + " og " + r + (r === 1 ? " øvingsrunde" : " øvingsrunder") + ". Vil du legge til det som mangler i denne nettleseren, eller erstatte alt her med sikkerhetskopien?"; },
      importedCount: function (n) { return n === 1 ? "1 tale importert" : n + " taler importert"; },
      summary: function (n, tt) { return n + " " + (n === 1 ? "del" : "deler") + " · " + tt + " totalt"; },
      deleteTitle: function (x) { return "Slette «" + x + "»?"; }, segmentLabel: function (i) { return "Del " + i; },
      totalPlan: function (x) { return "TOTALT · PLAN " + x; }, nowOf: function (i, n) { return "NÅ · " + i + " AV " + n; },
      overPlan: function (x) { return x + " over planen"; }, underPlan: function (x) { return x + " under planen"; },
      percent: function (x) { return x + " %"; }, within: function (x) { return "±" + x + " s"; },
      statAverage: function (x) { return "Snitt (siste " + x + ")"; },
      suggestOver: function (a, s) { return "Her ligger du i snitt på " + a + ". Sett av " + s + ", eller kort ned denne delen."; },
      suggestUnder: function (a, s) { return "Her ligger du i snitt på " + a + ". Sett av " + s + ", eller legg til mer stoff."; },
      reportPlan: function (x) { return "plan " + x; }, quickName: function (m) { return "Hurtigtimer · " + m + " min"; },
      version: function (v) { return "Versjon " + v; }, archiveCount: function (n) { return "Arkiv (" + n + ")"; },
      pace: function (w) { return (w === 110 ? "Rolig" : w === 150 ? "Raskt" : "Normalt") + " " + w; },
      part: function (i) { return "Del " + i; }, words: function (n) { return n + " ord"; },
    },
  };
  function f(name) { return F[lang][name]; }
  function summaryOf(plan) { return f("summary")(plan.segments.length, fmt(totalTarget(plan))); }
  function fmtDate(ms) {
    try { return new Date(ms).toLocaleString(lang === "no" ? "nb-NO" : lang, { dateStyle: "medium", timeStyle: "short" }); }
    catch (e) { return new Date(ms).toLocaleString(); }
  }

  /** Time of day, "20:45". */
  function clockTime(ms) {
    try { return new Date(ms).toLocaleTimeString(lang === "no" ? "nb-NO" : lang, { hour: "2-digit", minute: "2-digit" }); }
    catch (e) { var d = new Date(ms); return pad2(d.getHours()) + ":" + pad2(d.getMinutes()); }
  }

  // --- Theme -------------------------------------------------------------------
  var darkQuery = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    var m = data.settings.themeMode;
    var dark = m === "DARK" || (m === "SYSTEM" && darkQuery.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }
  darkQuery.addEventListener && darkQuery.addEventListener("change", applyTheme);

  // --- App state ---------------------------------------------------------------
  var ui = {
    screen: "library",       // library | archive | settings | edit | ready | timer | history | meeting
    plan: null,              // the active speech (a copy while editing), or a meeting / one-part drill
    editOriginal: null, editReturn: "library", quick: false,
    late: 0,                 // a meeting began this many seconds after its start time (3.2)
    expandedRun: null, celebrating: false,
    folder: null,            // id of the open folder in the library (null: the library itself)
    drill: null,             // practising one part: { planId, index, attempts: [seconds...] }
    historyFilter: "all",    // all | practice | live
    weekOffset: 0,           // meeting mode: weeks from this week
    openPart: null,          // meeting mode: id of the part whose sub-parts are folded out
  };
  function planById(id) { return data.plans.filter(function (p) { return p.id === id; })[0]; }
  function recent(p) { return Math.max(p.lastUsedAt || 0, p.createdAt || 0); }
  function sorted(list) {
    var s = data.settings.speechSort;
    return list.slice().sort(function (a, b) {
      if (s === "NAME") return a.title.trim().localeCompare(b.title.trim(), undefined, { sensitivity: "base" });
      if (s === "CREATED") return (b.createdAt || 0) - (a.createdAt || 0);
      return recent(b) - recent(a);
    });
  }
  function visiblePlans() { return sorted(data.plans.filter(function (p) { return !p.archived; })); }
  // --- Folders -----------------------------------------------------------------
  function folderById(id) { return id ? data.folders.filter(function (x) { return x.id === id; })[0] || null : null; }
  /** Speeches in a folder, or (null) the ones in no folder. A speech whose folder is gone counts as in none. */
  function plansIn(folderId) {
    return visiblePlans().filter(function (p) { return folderId ? p.folderId === folderId : !folderById(p.folderId); });
  }
  function sortedFolders() { return data.folders.slice().sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: "base" }); }); }
  function folderDialog(folder, onDone) {
    var d = dialog({ title: folder ? t3("renameFolder") : t3("newFolder"),
      body: '<label class="field" style="margin-top:0"><span>' + esc(t3("folderName")) + '</span><input id="fname" maxlength="60" value="' + esc(folder ? folder.name : "") + '"></label>',
      actions: [{ label: t("cancel"), cls: "tbtn" }, { label: folder ? t3("save") : t3("create"), id: "f-ok", onClick: ok }] });
    var input = d.querySelector("#fname");
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
    function ok() {
      var name = input.value.trim();
      if (!name) { input.focus(); return; }
      closeDialog();
      if (folder) { folder.name = name; save(); render(); if (onDone) onDone(folder); return; }
      var f = { id: newId(), name: name, createdAt: Date.now() };
      data.folders.push(f); save();
      if (onDone) onDone(f); else render();
    }
  }
  function deleteFolderDialog(folder) {
    confirmDialog(t3("deleteFolderTitle")(folder.name), t3("deleteFolderText"), t("delete"), function () {
      data.folders = data.folders.filter(function (x) { return x.id !== folder.id; });
      data.plans.forEach(function (p) { if (p.folderId === folder.id) delete p.folderId; });
      save(); ui.folder = null; render();
    }, true);
  }
  function moveToFolder(p, folderId) {
    replacePlan(p.id, function (x) { if (folderId) x.folderId = folderId; else delete x.folderId; return x; });
    var f = folderById(folderId);
    toast(f ? t3("movedTo")(f.name) : t3("movedOut"));
    render();
  }
  function moveMenu(anchor, p) {
    var items = [{ label: t3("moveToFolder") }, { radio: !folderById(p.folderId), text: t3("noFolder"), onClick: function () { moveToFolder(p, null); } }];
    sortedFolders().forEach(function (f) { items.push({ radio: p.folderId === f.id, text: f.name, onClick: function () { moveToFolder(p, f.id); } }); });
    items.push({ icon: "newFolder", text: t3("newFolder") + "…", onClick: function () { folderDialog(null, function (f) { moveToFolder(p, f.id); }); } });
    menu(anchor, items);
  }
  function archivedPlans() { return sorted(data.plans.filter(function (p) { return p.archived; })); }
  function runsFor(id) { return data.runs.filter(function (r) { return r.planId === id; }); }
  function replacePlan(id, fn) {
    data.plans = data.plans.map(function (p) { return p.id === id ? fn(Object.assign({}, p)) : p; });
    save();
    if (ui.plan && ui.plan.id === id && ui.screen !== "edit") ui.plan = planById(id);
  }

  // --- Timer engine (port of TimerEngine.kt) -----------------------------------
  var E = { count: 0, index: 0, running: false, rec: [], start: 0, now: 0, finAt: null };
  function clockMs() { return Date.now(); } // wall clock: keeps counting while an iPad sleeps
  function live() { return E.running ? Math.max(0, E.now - E.start) : 0; }
  function isActive() { return E.count > 0; }
  function isFinished() { return E.count > 0 && E.index >= E.count; }
  function msThrough(i) {
    if (i < 0) return 0;
    var s = 0;
    for (var j = 0; j <= Math.min(i, E.rec.length - 1); j++) s += E.rec[j];
    if (i >= E.index) s += live();
    return s;
  }
  function elapsedOf(i) { return Math.floor(msThrough(i) / 1000) - Math.floor(msThrough(i - 1) / 1000); }
  function totalElapsed() { return Math.floor((sum(E.rec) + live()) / 1000); }
  /** Same as elapsedOf for each segment, in one pass (it runs every tick, and a meeting has 13 parts). */
  function allElapsed() {
    var out = [], sum = 0, prev = 0, l = live();
    for (var i = 0; i < E.count; i++) {
      sum += E.rec[i] || 0;
      var secs = Math.floor((i >= E.index ? sum + l : sum) / 1000);
      out.push(secs - prev); prev = secs;
    }
    return out;
  }
  function tickNow() { E.now = clockMs(); }
  function eStart(n) { E.running = false; E.count = n; E.rec = new Array(n).fill(0); E.index = 0; E.finAt = null; eResume(); }
  /** Starts at segment [at], with the time of the segments before it already filled in ([before], ms). */
  function eStartAt(n, at, before) {
    E.running = false; E.count = n; E.index = Math.max(0, Math.min(at, n - 1)); E.finAt = null;
    E.rec = new Array(n).fill(0).map(function (_, i) { return i < E.index ? Math.max(0, before[i] || 0) : 0; });
    eResume();
  }
  function eResume() { if (E.running || isFinished() || !isActive()) return; E.start = clockMs(); E.now = E.start; E.running = true; }
  function ePause() { if (!E.running) return; commit(); E.running = false; }
  function commit() { var tt = clockMs(); addTo(E.index, tt - E.start); E.start = tt; E.now = tt; }
  function addTo(i, ms) { if (i >= 0 && i < E.rec.length) E.rec[i] += ms; }
  function eNext() {
    if (!isActive() || isFinished()) return false;
    var was = E.running;
    if (was) commit();
    E.index++;
    if (E.index >= E.count) { E.finAt = was ? clockMs() : null; E.running = false; return true; }
    return false;
  }
  function ePrevious() {
    if (E.index === 0) return;
    if (isFinished()) {
      E.index--;
      if (E.finAt != null) { addTo(E.index, clockMs() - E.finAt); eResume(); }
      E.finAt = null;
      return;
    }
    if (E.running) commit();
    var moved = E.rec[E.index];
    E.rec[E.index] = 0; E.rec[E.index - 1] += moved;
    E.index--;
  }
  function eStop() { E.running = false; E.count = 0; E.index = 0; E.rec = []; E.finAt = null; }

  // A running speech survives a reload (Safari sometimes reloads tabs in the background)
  var recordedRunId = null;
  function persistRun() {
    try {
      if (!isActive() || !ui.plan) { localStorage.removeItem(RUN_KEY); return; }
      localStorage.setItem(RUN_KEY, JSON.stringify({ E: E, plan: ui.plan, quick: ui.quick, drill: ui.drill, recordedRunId: recordedRunId, late: ui.late || 0 }));
    } catch (e) {}
  }
  function restoreRun() {
    try {
      var r = JSON.parse(localStorage.getItem(RUN_KEY) || "null");
      if (!r || !r.plan || !r.E || !r.E.count) return false;
      // A quick timer, a meeting and a one-part drill aren't saved speeches: they come back as they were
      var own = r.quick || r.plan.meeting || r.plan.drill;
      if (!own && !planById(r.plan.id)) return false;
      if (r.plan.drill && !(r.drill && planById(r.drill.planId))) return false;
      Object.assign(E, r.E);
      ui.plan = own ? r.plan : planById(r.plan.id);
      ui.quick = !!r.quick; ui.drill = r.plan.drill ? r.drill : null; recordedRunId = r.recordedRunId || null; ui.late = r.late || 0;
      if (ui.plan.segments.length !== E.count) { eStop(); return false; }
      ui.screen = "timer";
      tickNow();
      return true;
    } catch (e) { return false; }
  }

  // --- Practice runs and stats (port of History.kt) ----------------------------
  function snapshot() {
    var plan = ui.plan;
    if (!plan || !isActive()) return null;
    var secs = allElapsed();
    var run = { id: newId(), planId: plan.id, planTitle: plan.title, finishedAt: Date.now(),
      segments: plan.segments.map(function (s, i) { return { segmentId: s.id, title: fullTitle(s), target: s.targetSeconds, actual: secs[i] || 0 }; }) };
    if (plan.meeting) { run.meeting = plan.meeting.kind; run.buffer = bufferOf(plan); run.live = true; }
    else {
      if (data.settings.runMode === "live") run.live = true;
      if (bufferOf(plan)) run.buffer = bufferOf(plan); // the speech's own spare time
    }
    return run;
  }
  function runTotal(r, k) { return sum(r.segments.map(function (s) { return s[k]; })); }
  /**
   * Over (+) or under (-) the plan. A meeting is measured against its whole length (program + spare time).
   * A speech with spare time is on time (0) anywhere inside it, under when it ends before the planned
   * time, and over only by what went beyond the spare time.
   */
  function runDiff(r) {
    var raw = runTotal(r, "actual") - runTotal(r, "target"), b = r.buffer || 0;
    if (r.meeting) return raw - b;
    return raw <= 0 ? raw : Math.max(0, raw - b);
  }
  /** How much of its spare time a speech used (0 for a meeting, or when it ended before the planned time). */
  function bufferUsed(r) { return r.meeting ? 0 : Math.max(0, Math.min(r.buffer || 0, runTotal(r, "actual") - runTotal(r, "target"))); }
  /** "20:00", or "20:00 + 02:00" when there's spare time. */
  function planWithBuffer(target, buffer) { return buffer > 0 ? fmt(target) + " + " + fmt(buffer) : fmt(target); }
  function recordRun() {
    if (ui.quick || (ui.plan && ui.plan.drill) || !isFinished() || recordedRunId) return;
    var run = snapshot();
    if (!run) return;
    recordedRunId = run.id;
    var forPlan = [run].concat(runsFor(run.planId)).slice(0, MAX_RUNS);
    data.runs = forPlan.concat(data.runs.filter(function (r) { return r.planId !== run.planId; }))
      .sort(function (a, b) { return b.finishedAt - a.finishedAt; });
    save();
  }
  function unrecordRun() {
    if (!recordedRunId) return;
    var id = recordedRunId; recordedRunId = null;
    data.runs = data.runs.filter(function (r) { return r.id !== id; }); save();
  }
  function findSeg(run, seg) {
    return run.segments.filter(function (s) { return s.segmentId === seg.id; })[0] ||
      run.segments.filter(function (s) { return s.title && s.title.toLowerCase() === seg.title.toLowerCase(); })[0];
  }
  function planStats(plan, runs, tol) {
    var rec = runs.slice(0, RECENT);
    var segs = plan.segments.map(function (seg) {
      var diffs = rec.map(function (r) { var s = findSeg(r, seg); return s ? s.actual - s.target : null; }).filter(function (d) { return d != null; });
      var avg = diffs.length ? Math.round(sum(diffs) / diffs.length) : 0;
      var threshold = Math.max(10, Math.floor(seg.targetSeconds / 10));
      var sug = diffs.length >= MIN_RUNS_FOR_SUGGESTION && Math.abs(avg) >= threshold ? Math.max(5, roundTo5(seg.targetSeconds + avg)) : null;
      return { seg: seg, runs: diffs.length, avg: avg, suggested: sug !== seg.targetSeconds ? sug : null };
    });
    var best = runs.slice().sort(function (a, b) { return Math.abs(runDiff(a)) - Math.abs(runDiff(b)); })[0] || null;
    return {
      runCount: runs.length,
      onTarget: runs.filter(function (r) { return Math.abs(runDiff(r)) <= Math.max(0, tol); }).length,
      avgDiff: rec.length ? Math.round(sum(rec.map(runDiff)) / rec.length) : 0,
      best: best, segments: segs,
    };
  }
  function report(run) {
    var lines = ["Speech Split · " + run.planTitle, fmtDate(run.finishedAt),
      t("reportTotal") + " " + fmt(runTotal(run, "actual")) + " (" + f("reportPlan")(planWithBuffer(runTotal(run, "target"), run.buffer || 0)) + ")  " + fmtDiff(runDiff(run)), ""];
    run.segments.forEach(function (s, i) {
      lines.push((i + 1) + ". " + s.title + "  " + fmt(s.actual) + " (" + f("reportPlan")(fmt(s.target)) + ")  " + fmtDiff(s.actual - s.target));
    });
    return lines.join("\n");
  }

  // --- Meeting mode ------------------------------------------------------------------
  // The weekly programs come from the website (docs/meetings/<lang>.json, made from the meeting
  // workbook with tools/workbook_to_json.py). The last copy is kept here, so it works offline.
  var meet = {}, meetState = {}; // language -> program file; language -> "loading" | "ok" | "failed"
  function meetingLang() { var l = data.settings.meetingLang; return l === "no" || l === "en" || l === "de" ? l : lang; }
  function meetingData(l) {
    if (meet[l] === undefined) { try { meet[l] = JSON.parse(localStorage.getItem(MEET_KEY + l) || "null"); } catch (e) { meet[l] = null; } }
    return meet[l];
  }
  function fetchMeetings(l, force) {
    if (meetState[l] === "loading" || (meetState[l] === "ok" && !force)) return;
    meetState[l] = "loading";
    fetch("../meetings/" + l + ".json", { cache: "no-cache" })
      .then(function (r) { if (r.status === 404) return "missing"; if (!r.ok) throw new Error(); return r.json(); })
      .then(function (d) {
        if (d === "missing") { meetState[l] = "missing"; return; } // no program in this language (yet)
        if (!d || !Array.isArray(d.weeks)) throw new Error();
        meet[l] = d; meetState[l] = "ok";
        try { localStorage.setItem(MEET_KEY + l, JSON.stringify(d)); } catch (e) {}
      })
      .catch(function () { meetState[l] = "failed"; })
      .then(function () { if (ui.screen === "meeting") render(); });
  }
  function isoDay(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function parseDay(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  /** Monday of this week, plus [offset] weeks, as "2026-11-02". */
  function mondayIso(offset) {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (d.getDay() + 6) % 7 + 7 * offset);
    return isoDay(d);
  }
  /** "2.–8. november", "November 2–8", "30. November–6. Dezember". */
  function weekLabel(startIso, l) {
    var a = parseDay(startIso), b = new Date(a); b.setDate(a.getDate() + 6);
    var loc = l === "no" ? "nb-NO" : l === "de" ? "de-DE" : "en-US";
    var month = function (d) { try { return d.toLocaleDateString(loc, { month: "long" }); } catch (e) { return String(d.getMonth() + 1); } };
    var same = a.getMonth() === b.getMonth();
    if (l === "en") return month(a) + " " + a.getDate() + "–" + (same ? "" : month(b) + " ") + b.getDate();
    return a.getDate() + "." + (same ? "" : " " + month(a)) + "–" + b.getDate() + ". " + month(b);
  }
  function weekFor(l, startIso) {
    var d = meetingData(l);
    return d ? d.weeks.filter(function (w) { return w.start === startIso && Array.isArray(w.parts) && w.parts.length; })[0] || null : null;
  }
  /** Songs, comments and the week's parts, with the middle song before "Our Christian Life". */
  function midweekPlan(week, l) {
    var S = window.STR3[l] || window.STR3.en, songs = week.songs || [], segs = [];
    var song = function (i, prayer) { var n = songs[i]; return n ? (prayer ? S.songPrayerN(n) : S.songN(n)) : (prayer ? S.songPrayer : S.song); };
    segs.push({ id: "mw-song1", title: song(0, true), targetSeconds: 300 });
    segs.push({ id: "mw-open", title: S.openingComments, targetSeconds: 60 });
    var living = week.livingFrom || 7, songDone = false;
    week.parts.forEach(function (p) {
      if (!songDone && p.n >= living) { segs.push({ id: "mw-song2", title: song(1, false), targetSeconds: 300 }); songDone = true; }
      segs.push({ id: "mw-p" + p.n, title: p.n + ". " + p.title, targetSeconds: Math.max(0, p.min | 0) * 60 });
    });
    if (!songDone) segs.push({ id: "mw-song2", title: song(1, false), targetSeconds: 300 });
    segs.push({ id: "mw-close", title: S.concludingComments, targetSeconds: 180 });
    segs.push({ id: "mw-song3", title: song(2, true), targetSeconds: 300 });
    return { id: MIDWEEK_ID, title: t3("meetingMidweekTitle")(weekLabel(week.start, lang)), segments: segs,
      meeting: { kind: "midweek", buffer: MIDWEEK_BUFFER, week: week.start, reading: week.reading || "" } };
  }
  /** The weekend meeting is the same every week: 1 hour 45 minutes. It's always this week's (no week picker). */
  function weekendPlan(l) {
    var S = window.STR3[l] || window.STR3.en;
    return { id: WEEKEND_ID, title: t3("meetingWeekendTitle"), meeting: { kind: "weekend", buffer: 0, week: mondayIso(0) }, segments: [
      { id: "we-song1", title: S.songPrayer, targetSeconds: 300 },
      { id: "we-talk", title: S.publicTalk, targetSeconds: 30 * 60 },
      { id: "we-song2", title: S.song, targetSeconds: 300 },
      { id: "we-wt", title: S.watchtowerStudy, targetSeconds: 60 * 60 },
      { id: "we-song3", title: S.songPrayer, targetSeconds: 300 },
    ] };
  }
  /** The meeting chosen on the meeting screen (null: no program for that week). */
  function chosenMeeting() {
    var l = meetingLang();
    if (data.settings.meetingKind === "weekend") return weekendPlan(l);
    var w = weekFor(l, mondayIso(ui.weekOffset));
    return w ? midweekPlan(w, l) : null;
  }
  /** The spare time that applies: the meeting's, or the speech's own (set in the editor). */
  function bufferOf(p) { return !p ? 0 : p.meeting ? p.meeting.buffer || 0 : p.buffer || 0; }

  // --- Sub-parts of a meeting part ---------------------------------------------------
  // The chairman can split a part into sub-parts on the meeting screen (or bring in a saved speech),
  // for example when he has a part himself. Kept per week and part, so a meeting can be prepared ahead.
  // "weekend/we-talk" is how 3.1 kept the weekend meeting's, for every week at once: pruneSubs moves them to this week
  function subKey(plan, segId) { var m = plan.meeting; return (m && m.week ? m.week : "weekend") + "/" + segId; }
  function subsOf(plan, seg) { return data.subparts[subKey(plan, seg.id)] || []; }
  /** Replaces a part's sub-parts (an empty list removes them) and saves. Old weeks are dropped along the way. */
  function setSubs(plan, seg, list) {
    var key = subKey(plan, seg.id);
    if (list.length) data.subparts[key] = list; else delete data.subparts[key];
    pruneSubs();
    save();
  }
  /** Drops old weeks, and moves 3.1's weekend sub-parts to this week (unless it has its own). Returns true if anything changed. */
  function pruneSubs() {
    var oldest = mondayIso(-8), now = mondayIso(0), changed = false;
    Object.keys(data.subparts).forEach(function (k) {
      var w = k.split("/")[0], list = data.subparts[k];
      if (w === "weekend") {
        var moved = now + "/" + k.slice(k.indexOf("/") + 1);
        if (list && list.length && !data.subparts[moved]) data.subparts[moved] = list;
        delete data.subparts[k]; changed = true;
      } else if (w < oldest || !list || !list.length) { delete data.subparts[k]; changed = true; }
    });
    return changed;
  }
  /**
   * The plan the timer runs: every part that has sub-parts is replaced by them. If they're shorter than
   * the part, the rest goes to the last one (the meeting keeps its length); if longer, they're used as they are.
   */
  function expandSubparts(plan) {
    var out = [];
    plan.segments.forEach(function (seg) {
      var subs = subsOf(plan, seg);
      if (!subs.length) { out.push(seg); return; }
      var rest = Math.max(0, seg.targetSeconds - sum(subs.map(function (x) { return x.targetSeconds; })));
      subs.forEach(function (x, i) {
        out.push({ id: seg.id + "/" + x.id, title: String(x.title || "").trim() || seg.title,
          targetSeconds: x.targetSeconds + (i === subs.length - 1 ? rest : 0), group: seg.title });
      });
    });
    var copy = Object.assign({}, plan); copy.segments = out;
    return copy;
  }
  /** The title for reports and the history: "1. Part · Introduction" for a sub-part. */
  function fullTitle(s) { return s.group ? s.group + " · " + s.title : s.title; }
  /** What the run is measured against at the end: the program, plus the spare time. */
  function planTarget(p) { return totalTarget(p) + bufferOf(p); }

  // --- Summary after a run ---------------------------------------------------------
  /** ok | bitOver | over | bitUnder | under. "ok": within 5 s or 5 %; "a bit": within 15 s or 15 %. */
  function verdict(d, target) {
    var a = Math.abs(d), near = Math.max(5, Math.round(target * 0.05)), bit = Math.max(15, Math.round(target * 0.15));
    if (a <= near) return "ok";
    return d > 0 ? (a <= bit ? "bitOver" : "over") : (a <= bit ? "bitUnder" : "under");
  }
  var VERDICT_KEY = { ok: "verdictOnTime", bitOver: "verdictBitOver", over: "verdictOver", bitUnder: "verdictBitUnder", under: "verdictUnder" };
  /** Praise, plain observations ("Part 3 ran 1:20 over time") and a comparison with [prev]. */
  function buildSummary(run, prev) {
    var praise = [], notes = [], segs = run.segments, total = runDiff(run), tol = Math.max(0, data.settings.celebrateTolerance);
    var meeting = !!run.meeting;
    var used = bufferUsed(run); // a speech with spare time that ended inside it: on time, without having hit the second
    if (used > 0 && total === 0) praise.push(t3("praiseWithinBuffer")(fmt(used)));
    else if (total === 0) praise.push(t3("praisePerfect"));
    else if (Math.abs(total) <= Math.max(10, tol)) praise.push(t3("praiseTotalClose")(fmt(Math.abs(total))));
    else if (total < 0 && meeting) praise.push(t3("praiseUnder")(fmt(-total)));
    var onTime = segs.filter(function (s) { return verdict(s.actual - s.target, s.target) === "ok"; }).length;
    if (segs.length > 1 && onTime * 2 >= segs.length) praise.push(t3("praiseSegments")(onTime, segs.length));
    var exact = segs.filter(function (s) { return s.target > 0 && s.actual === s.target; })[0];
    if (exact && segs.length > 1) praise.push(t3("praiseExact")(exact.title));
    if (prev) {
      var gain = Math.abs(runDiff(prev)) - Math.abs(total);
      if (gain >= 5) praise.push(t3("praiseBetter")(fmt(gain)));
    }
    var off = segs.map(function (s) { var d = s.actual - s.target; return { s: s, d: d, v: verdict(d, s.target) }; })
      .filter(function (x) { return x.v === "over" || x.v === "bitOver" || x.v === "under"; })
      .sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    off.slice(0, 3).forEach(function (x) { notes.push(x.d > 0 ? t3("noteOver")(x.s.title, fmt(x.d)) : t3("noteUnder")(x.s.title, fmt(-x.d))); });
    if (off.length > 3) notes.push(t3("noteMore")(off.length - 3));
    return {
      praise: praise.slice(0, 3), notes: notes,
      compare: prev ? t3("compareLast")(fmtDiff(runDiff(prev)), fmtDiff(total)) : null,
      meetingLine: meeting ? (total < 0 ? t3("meetingEndedEarly")(fmt(-total)) : total > 0 ? t3("meetingEndedLate")(fmt(total)) : t3("meetingEndedOnTime")) : null,
    };
  }
  function summaryHtml(sm) {
    var h = "";
    if (sm.praise.length) h += '<div class="sum good"><div class="label">' + esc(t3("praiseTitle")) + "</div>" + sm.praise.map(function (x) { return "<p>" + icon("check") + "<span>" + esc(x) + "</span></p>"; }).join("") + "</div>";
    if (sm.notes.length) h += '<div class="sum note"><div class="label">' + esc(t3("notesTitle")) + "</div>" + sm.notes.map(function (x) { return "<p>" + icon("info") + "<span>" + esc(x) + "</span></p>"; }).join("") + "</div>";
    if (sm.compare) h += '<p class="sub small tnum" style="margin:8px 0 0">' + esc(sm.compare) + "</p>";
    return h;
  }
  /** The run before [run] of the same speech or meeting. */
  function previousRun(run) {
    var list = runsFor(run.planId).filter(function (r) { return r.id !== run.id && r.finishedAt < run.finishedAt; });
    return list[0] || null;
  }

  // --- Toast, dialogs, menus ---------------------------------------------------
  var toastTimer = null;
  function toast(text) {
    var old = document.querySelector(".toast"); if (old) old.remove();
    var el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = text;
    document.body.appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.remove(); }, 3200);
  }
  var dialogEl = null, dialogClose = null;
  /**
   * opts: { title, body (html), actions: [{label, cls, onClick}], onClose, icon }
   * Always has a close button (X) in the top corner, and only the body scrolls, so the X and the
   * buttons stay in view even when the text is long (before, on a phone you had to scroll down to close).
   */
  function dialog(opts) {
    closeDialog();
    var scrim = document.createElement("div"); scrim.className = "scrim";
    var d = document.createElement("div"); d.className = "dialog"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<button class="ibtn dlg-x" data-x aria-label="' + esc(t("close")) + '" title="' + esc(t("close")) + '">' + icon("close") + "</button>" +
      '<div class="dlg-head">' + (opts.icon ? '<div style="text-align:center;color:var(--sub)">' + icon(opts.icon).replace("<svg", '<svg style="width:28px;height:28px"') + "</div>" : "") +
      (opts.title ? "<h3" + (opts.icon ? ' style="text-align:center"' : "") + ">" + esc(opts.title) + "</h3>" : "") + "</div>" +
      '<div class="body">' + (opts.body || "") + '</div><div class="actions"></div>';
    d.querySelector("[data-x]").addEventListener("click", function () { closeDialog(); });
    var actions = d.querySelector(".actions");
    (opts.actions || []).forEach(function (a) {
      var b = document.createElement("button");
      b.className = a.cls || "btn"; b.innerHTML = a.html || esc(a.label);
      if (a.disabled) b.disabled = true;
      if (a.id) b.id = a.id;
      b.addEventListener("click", function () { if (a.onClick) a.onClick(); else closeDialog(); });
      actions.appendChild(b);
    });
    scrim.appendChild(d);
    scrim.addEventListener("mousedown", function (e) { if (e.target === scrim) closeDialog(); });
    document.body.appendChild(scrim);
    dialogEl = scrim; dialogClose = opts.onClose || null;
    var first = d.querySelector("input, textarea");
    if (first && !opts.noFocus) setTimeout(function () { first.focus(); }, 30);
    return d;
  }
  function closeDialog() {
    if (!dialogEl) return;
    dialogEl.remove(); dialogEl = null;
    var cb = dialogClose; dialogClose = null; if (cb) cb();
  }
  function confirmDialog(title, text, okLabel, onOk, danger, extra) {
    dialog({ title: title, body: '<p class="sub" style="margin:0">' + esc(text) + "</p>",
      actions: (extra || []).concat([
        { label: t("cancel"), cls: "tbtn" },
        { label: okLabel, cls: danger ? "btn danger" : "btn", onClick: function () { closeDialog(); onOk(); } },
      ]) });
  }
  var menuEl = null;
  function menu(anchor, items) {
    closeMenu();
    var m = document.createElement("div"); m.className = "menu"; m.setAttribute("role", "menu");
    items.forEach(function (it) {
      if (it.label && !it.onClick) { var l = document.createElement("div"); l.className = "label mlabel"; l.textContent = it.label; m.appendChild(l); return; }
      var b = document.createElement("button"); b.setAttribute("role", "menuitem");
      b.innerHTML = (it.radio != null ? '<span class="radio' + (it.radio ? " on" : "") + '"></span>' : icon(it.icon)) + "<span>" + esc(it.text) + "</span>";
      b.addEventListener("click", function () { closeMenu(); it.onClick(); });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    var left = Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8);
    var top = r.bottom + 4;
    if (top + m.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - m.offsetHeight - 4);
    m.style.left = Math.max(8, left) + "px"; m.style.top = top + "px";
    menuEl = m;
    setTimeout(function () { document.addEventListener("mousedown", outsideMenu, true); document.addEventListener("touchstart", outsideMenu, true); }, 0);
  }
  function outsideMenu(e) { if (menuEl && !menuEl.contains(e.target)) closeMenu(); }
  function closeMenu() {
    if (menuEl) { menuEl.remove(); menuEl = null; }
    document.removeEventListener("mousedown", outsideMenu, true); document.removeEventListener("touchstart", outsideMenu, true);
  }

  // --- Navigation ----------------------------------------------------------------
  var root = document.getElementById("root");
  function go(screen) {
    ui.screen = screen; closeMenu();
    if (screen !== "timer") { var c = document.querySelector("canvas.confetti"); if (c) c.remove(); }
    render(); scrollTo(0, 0);
  }
  function backToLibrary() { ui.plan = null; ui.quick = false; ui.drill = null; go("library"); }
  function openMeeting() { ui.plan = null; ui.quick = false; ui.drill = null; go("meeting"); fetchMeetings(meetingLang()); }
  function openPlan(p) { ui.quick = false; ui.plan = p; go("ready"); }
  function startEditing(plan, returnTo) {
    ui.quick = false;
    ui.plan = JSON.parse(JSON.stringify(plan));
    ui.editOriginal = JSON.stringify(plan); ui.editReturn = returnTo;
    go("edit");
  }
  function hasUnsavedEdits() { return ui.screen === "edit" && JSON.stringify(ui.plan) !== ui.editOriginal; }
  function cancelEditing() {
    var orig = JSON.parse(ui.editOriginal || "null");
    if (ui.editReturn === "ready" && orig) { ui.plan = planById(orig.id) || orig; go("ready"); } else backToLibrary();
  }
  function createNew() {
    var p = { id: newId(), title: t("defaultSpeechTitle"), segments: [{ id: newId(), title: t("defaultFirstSegment"), targetSeconds: 120 }] };
    if (folderById(ui.folder)) p.folderId = ui.folder; // made inside a folder: it goes there
    startEditing(p, "library");
  }
  function saveEdit() {
    var p = ui.plan;
    // Every part needs a time (empty or 0:00 isn't a part)
    if (!p.segments.length) { toast(t3("speechNeedsParts")); return; }
    if (p.segments.some(function (s) { return !(s.targetSeconds > 0); })) { toast(t3("partNeedsTime")); return; }
    p.title = p.title.trim() || t("untitledSpeech");
    if (!p.createdAt) p.createdAt = Date.now();
    var i = data.plans.findIndex(function (x) { return x.id === p.id; });
    var copy = JSON.parse(JSON.stringify(p));
    if (i >= 0) data.plans[i] = copy; else data.plans.push(copy);
    save();
    ui.plan = copy; ui.editOriginal = null;
    go("ready");
  }
  function deletePlan(p) {
    data.plans = data.plans.filter(function (x) { return x.id !== p.id; });
    data.runs = data.runs.filter(function (r) { return r.planId !== p.id; });
    save();
    // The deleted speech may be the one open: close it, so it can't be started
    if (ui.plan && ui.plan.id === p.id && ["ready", "history", "edit"].indexOf(ui.screen) >= 0) { ui.plan = null; ui.editOriginal = null; go("library"); }
  }
  /** A copy of a speech, right after it in the same folder: "Title (copy)". The history isn't copied. */
  function duplicatePlan(p) {
    var c = JSON.parse(JSON.stringify(p));
    c.id = newId(); c.title = t3("copyOf")(p.title); c.createdAt = Date.now(); delete c.lastUsedAt; c.archived = false;
    c.segments.forEach(function (s) { s.id = newId(); });
    var i = data.plans.findIndex(function (x) { return x.id === p.id; });
    data.plans.splice(i >= 0 ? i + 1 : data.plans.length, 0, c);
    save(); toast(t3("copyMade")); render();
  }
  function exportText(p) {
    var o = { title: p.title };
    if (p.buffer) o.buffer = p.buffer;
    o.segments = p.segments.map(function (s) { return { title: s.title, target: s.targetSeconds }; });
    return JSON.stringify(o);
  }
  // --- Export as a .speechsplit file (same format as the apps' "Export") --------------
  // One speech, one speech with its history, or the whole library (speeches, archive, history).
  var SPEECH_MIME = "application/vnd.speechsplit+json";
  function speechFileName(title) {
    var base = String(title || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().replace(/\.+$/, "").slice(0, 60).trim();
    return (base || "Speech") + ".speechsplit";
  }
  function planToFile(p, withIds) {
    var o = {};
    if (withIds) { o.id = p.id; if (p.createdAt) o.createdAt = p.createdAt; if (p.lastUsedAt) o.lastUsedAt = p.lastUsedAt; if (p.archived) o.archived = true; if (p.folderId) o.folderId = p.folderId; }
    o.title = p.title;
    if (p.buffer) o.buffer = p.buffer; // spare time: part of the speech, so it's in a shared export too
    o.segments = p.segments.map(function (s) { var x = { title: s.title, target: s.targetSeconds }; if (withIds) x.id = s.id; return x; });
    return o;
  }
  /** scope: "speech" | "history" | "library". Returns { name, text }. */
  function exportFile(p, scope) {
    var o;
    if (scope === "library" || !p) {
      o = { app: "Speech Split", format: 1, kind: "library", folders: data.folders.map(function (x) { return { id: x.id, name: x.name }; }),
        speeches: data.plans.map(function (x) { return planToFile(x, true); }), history: data.runs };
      if (Object.keys(data.subparts).length) {
        o.subparts = {};
        Object.keys(data.subparts).forEach(function (k) { o.subparts[k] = data.subparts[k].map(function (x) { return { id: x.id, title: x.title, target: x.targetSeconds }; }); });
      }
      o.settings = settingsToFile();
      return { name: "Speech Split " + new Date().toISOString().slice(0, 10) + ".speechsplit", text: JSON.stringify(o, null, 2) + "\n" };
    }
    var withHistory = scope === "history";
    var pf = planToFile(p, withHistory);
    o = { app: "Speech Split", format: 1 };
    Object.keys(pf).forEach(function (k) { if (k !== "createdAt" && k !== "lastUsedAt" && k !== "archived" && k !== "folderId") o[k] = pf[k]; });
    if (withHistory) o.history = runsFor(p.id);
    return { name: speechFileName(p.title), text: JSON.stringify(o, null, 2) + "\n" };
  }
  // Settings in a backup: only the choices a person makes, written the way the apps write them
  var SHARED_SETTINGS = ["language", "themeMode", "celebrateTolerance", "warningPercent", "clockMode", "showAdjusted", "flashAlerts", "vibrateAlerts", "keepScreenOn", "lecternMode", "speechSort", "midweekStart", "midweekDay", "weekendStart", "weekendDay"];
  function settingsToFile() {
    var s = data.settings, o = {};
    SHARED_SETTINGS.forEach(function (k) { o[k] = s[k]; });
    o.runLive = s.runMode === "live";
    o.meetingKind = s.meetingKind === "weekend" ? "WEEKEND" : "MIDWEEK";
    o.meetingLanguage = s.meetingLang || "";
    return o;
  }
  function settingsFromFile(o) {
    var s = data.settings;
    SHARED_SETTINGS.forEach(function (k) { if (o[k] != null && typeof o[k] === typeof DEFAULT_SETTINGS[k]) s[k] = o[k]; });
    if (typeof o.runLive === "boolean") s.runMode = o.runLive ? "live" : "practice";
    if (o.meetingKind) s.meetingKind = o.meetingKind === "WEEKEND" ? "weekend" : "midweek";
    if (typeof o.meetingLanguage === "string") s.meetingLang = o.meetingLanguage;
    if (WARNING_OPTIONS.indexOf(s.warningPercent) < 0) s.warningPercent = 10;
    if (CELEBRATE_OPTIONS.indexOf(s.celebrateTolerance) < 0) s.celebrateTolerance = 0;
    ["midweekStart", "weekendStart"].forEach(function (k) { if (!(s[k] >= 0 && s[k] < 1440)) s[k] = -1; });
    if (!(s.midweekDay >= 1 && s.midweekDay <= 7)) s.midweekDay = 2;
    if (!(s.weekendDay >= 1 && s.weekendDay <= 7)) s.weekendDay = 7;
  }
  function subpartsFromFile(o) {
    var out = {};
    if (o && typeof o === "object") Object.keys(o).forEach(function (k) {
      var list = (Array.isArray(o[k]) ? o[k] : []).filter(Boolean).map(function (x) {
        return { id: x.id ? String(x.id) : newId(), title: String(x.title || ""), targetSeconds: Math.max(0, parseInt(x.target, 10) || 0) };
      });
      if (list.length) out[k] = list;
    });
    return out;
  }
  function asFile(x) { try { return new File([x.text], x.name, { type: SPEECH_MIME }); } catch (e) { return null; } }
  function canShareFiles() {
    try { var f = asFile({ name: "a.speechsplit", text: "{}" }); return !!(f && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; }
  }
  function downloadFile(x) {
    var url = URL.createObjectURL(new Blob([x.text], { type: SPEECH_MIME }));
    var a = document.createElement("a"); a.href = url; a.download = x.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    toast(t("savedFileWeb"));
  }
  /** p null: opened from the library header, so only "whole library" is offered. */
  function exportDialog(p) {
    var runs = p ? runsFor(p.id).length : 0;
    var scope = p ? "speech" : "library";
    var opt = function (key, title, desc, disabled) {
      return '<button class="choice" data-scope="' + key + '"' + (disabled ? " disabled style=\"opacity:.45;cursor:default\"" : "") + '><span class="radio"></span><span><b>' + esc(title) +
        '</b><br><span class="sub small">' + esc(desc) + "</span></span></button>";
    };
    var body = (p ? opt("speech", t("exportThisSpeech"), p.title) + opt("history", t("exportWithHistory"), f("runsCount")(runs), !runs) : "") +
      opt("library", t("exportLibrary"), f("libraryDesc")(data.plans.length, data.runs.length)) +
      '<p class="sub small" style="margin:12px 0 0">' + esc(t("exportNoteWeb")) + "</p>";
    var actions = [{ label: t("cancel"), cls: "tbtn" }];
    if (canShareFiles()) actions.push({ label: t("shareAction"), cls: "tbtn", onClick: function () {
      var x = exportFile(p, scope); closeDialog();
      navigator.share({ files: [asFile(x)], title: x.name }).catch(function () {});
    } });
    actions.push({ label: t("export"), onClick: function () { var x = exportFile(p, scope); closeDialog(); downloadFile(x); } });
    var d = dialog({ title: t("exportChooser"), noFocus: true, body: body, actions: actions });
    function sync() { d.querySelectorAll("[data-scope]").forEach(function (b) { b.querySelector(".radio").classList.toggle("on", b.dataset.scope === scope); }); }
    d.querySelectorAll("[data-scope]").forEach(function (b) { b.onclick = function () { if (!b.disabled) { scope = b.dataset.scope; sync(); } }; });
    sync();
  }
  function share(text, title) {
    if (navigator.share) { navigator.share({ title: title, text: text }).catch(function () {}); return; }
    copy(text, t("copiedToClipboard"));
  }
  function copy(text, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast(msg); }, function () {
      var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(msg); } catch (e) {} ta.remove();
    });
  }
  /** Any Speech Split file or export text: one speech (maybe with history) or a library backup. */
  function planFromFile(o, keepIds) {
    var p = { id: keepIds && o.id ? String(o.id) : newId(), title: String(o.title || "").trim() || t("importedSpeech"),
      createdAt: keepIds && o.createdAt ? +o.createdAt : Date.now(), lastUsedAt: keepIds && o.lastUsedAt ? +o.lastUsedAt : 0, archived: keepIds && !!o.archived,
      segments: (o.segments || []).map(function (s) { return { id: keepIds && s.id ? String(s.id) : newId(), title: String(s.title || ""), targetSeconds: Math.max(0, parseInt(s.target, 10) || 0), _old: s.id }; }) };
    if (keepIds && o.folderId) p.folderId = String(o.folderId);
    var buffer = Math.max(0, parseInt(o.buffer, 10) || 0);
    if (buffer) p.buffer = buffer;
    return p;
  }
  function cleanRuns(list) {
    return (Array.isArray(list) ? list : []).filter(function (r) { return r && r.planId && Array.isArray(r.segments) && r.finishedAt; });
  }
  /** Newest first, at most MAX_RUNS per speech. */
  function capRuns(list) {
    var seen = {}, per = {};
    return list.slice().sort(function (a, b) { return b.finishedAt - a.finishedAt; }).filter(function (r) {
      if (seen[r.id]) return false; seen[r.id] = 1;
      per[r.planId] = (per[r.planId] || 0) + 1; return per[r.planId] <= MAX_RUNS;
    });
  }
  function importPlanText(text) {
    var o;
    try { o = JSON.parse(String(text).replace(/^\uFEFF/, "").trim()); } catch (e) { return false; }
    if (!o || typeof o !== "object") return false;
    if (o.kind === "library" || Array.isArray(o.speeches)) {
      if (!Array.isArray(o.speeches) || !o.speeches.length) return false;
      var folders = (Array.isArray(o.folders) ? o.folders : []).filter(function (x) { return x && x.id && x.name; }).map(function (x) { return { id: String(x.id), name: String(x.name) }; });
      libraryDialog(o.speeches.filter(function (x) { return x && Array.isArray(x.segments); }).map(function (x) { var p = planFromFile(x, true); p.segments.forEach(function (s) { delete s._old; }); return p; }), cleanRuns(o.history), folders,
        subpartsFromFile(o.subparts), o.settings && typeof o.settings === "object" ? o.settings : null);
      return "library";
    }
    if (!Array.isArray(o.segments) || !o.segments.length) return false;
    var plan = planFromFile(o, false), map = {};
    plan.segments.forEach(function (s) { if (s._old) map[s._old] = s.id; delete s._old; });
    var hist = cleanRuns(o.history).map(function (r) {
      var copy = { id: newId(), planId: plan.id, planTitle: plan.title, finishedAt: r.finishedAt,
        segments: r.segments.map(function (x) { return { segmentId: map[x.segmentId] || x.segmentId, title: x.title, target: x.target, actual: x.actual }; }) };
      if (r.live) copy.live = true;
      if (r.buffer > 0) copy.buffer = r.buffer;
      return copy;
    });
    if (hist.length) plan.lastUsedAt = Math.max.apply(null, hist.map(function (r) { return r.finishedAt; }));
    data.plans.push(plan);
    if (hist.length) data.runs = capRuns(data.runs.concat(hist));
    save();
    return true;
  }
  /** A library backup: add what's missing, or (after a second question) replace everything. */
  function libraryDialog(plans, runs, folders, subparts, settings) {
    var apply = function (replace) {
      closeDialog();
      var count;
      // Meeting history isn't tied to a speech, so it travels with the library too
      var isMeeting = function (r) { return r.planId === MIDWEEK_ID || r.planId === WEEKEND_ID; };
      if (replace) {
        data.plans = plans;
        data.folders = folders;
        var ids = {}; plans.forEach(function (p) { ids[p.id] = 1; });
        data.runs = capRuns(runs.filter(function (r) { return ids[r.planId] || isMeeting(r); }));
        count = plans.length;
        data.subparts = subparts || {};
        if (settings) settingsFromFile(settings);
        ui.plan = null; ui.folder = null; ui.screen = "library";
      } else {
        var have = {}; data.plans.forEach(function (p) { have[p.id] = 1; });
        var added = plans.filter(function (p) { return !have[p.id]; });
        data.plans = data.plans.concat(added);
        var haveF = {}; data.folders.forEach(function (x) { haveF[x.id] = 1; });
        data.folders = data.folders.concat(folders.filter(function (x) { return !haveF[x.id]; }));
        var all = {}; data.plans.forEach(function (p) { all[p.id] = 1; });
        data.runs = capRuns(data.runs.concat(runs.filter(function (r) { return all[r.planId] || isMeeting(r); })));
        count = added.length;
        // Sub-parts for parts that have none here; what's here is kept
        Object.keys(subparts || {}).forEach(function (k) { if (!data.subparts[k]) data.subparts[k] = subparts[k]; });
      }
      pruneSubs();
      save(); toast(f("importedCount")(count)); render();
    };
    dialog({ title: t("importLibraryTitle"), body: '<p class="sub" style="margin:0">' + esc(f("importLibraryText")(plans.length, runs.length)) + "</p>",
      actions: [{ label: t("cancel"), cls: "tbtn" },
        { label: t("importReplace"), cls: "tbtn", onClick: function () {
          confirmDialog(t("replaceConfirmTitle"), t("replaceConfirmText"), t("importReplace"), function () { apply(true); }, true);
        } },
        { label: t("importAdd"), onClick: function () { apply(false); } }] });
  }
  /** Pasted text: only an exported speech or backup (documents can no longer be imported). */
  function importText(text) {
    var r = importPlanText(text);
    if (r === "library") return true;
    if (r) { toast(t("imported")); render(); return true; }
    return false;
  }
  /** A .speechsplit file that was picked or dropped. */
  function importFile(file) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { toast(t3("importOnlyFiles")); return; }
    file.text().then(function (text) {
      var r = importPlanText(text);
      if (r === true) { toast(t("imported")); render(); }
      else if (!r) toast(t3("importOnlyFiles"));
    }, function () { toast(t3("importOnlyFiles")); });
  }
  function pickFile() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = ".speechsplit,.json,application/json,application/vnd.speechsplit+json";
    input.addEventListener("change", function () { if (input.files && input.files[0]) importFile(input.files[0]); });
    input.click();
  }

  // --- Timer actions -------------------------------------------------------------
  var alerted = {}, ticker = null;
  function startTimer(at, before) {
    var plan = ui.plan;
    if (!plan || !plan.segments.length) return;
    alerted = {}; ui.celebrating = false; recordedRunId = null;
    if (!plan.meeting) ui.late = 0;
    if (!ui.quick && !plan.meeting && !plan.drill) replacePlan(plan.id, function (p) { p.lastUsedAt = Date.now(); return p; });
    if (at > 0) eStartAt(plan.segments.length, at, before); else eStart(plan.segments.length);
    go("timer");
    afterChange();
  }

  // --- Meeting start and the clock (3.2) -------------------------------------------
  /** Today at [minutes] after midnight, local time. */
  function todayAt(minutes) { var d = new Date(); d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0); return d.getTime(); }
  function meetingStartOf(kind) { return kind === "weekend" ? data.settings.weekendStart : data.settings.midweekStart; }
  function meetingDayOf(kind) { return kind === "weekend" ? data.settings.weekendDay : data.settings.midweekDay; }
  /** Today's start of the meeting, or null when it isn't set or now is too far from it to be that meeting. */
  function meetingStartMs(kind) {
    var m = meetingStartOf(kind); if (!(m >= 0)) return null;
    var st = todayAt(m), now = Date.now();
    return now >= st - 2 * 3600e3 && now <= st + 4 * 3600e3 ? st : null;
  }
  /** Seconds until the meeting starts, on the meeting day and before the start; otherwise null. */
  function meetingCountdown(kind) {
    var m = meetingStartOf(kind); if (!(m >= 0)) return null;
    if (((new Date().getDay() + 6) % 7) + 1 !== meetingDayOf(kind)) return null;
    var left = todayAt(m) - Date.now();
    return left > 0 ? Math.ceil(left / 1000) : null;
  }
  /** When each part starts if the meeting keeps to plan from its start time ("19:05"), or null. */
  function planClocks(plan) {
    var m = meetingStartOf(plan.meeting.kind); if (!(m >= 0)) return null;
    var at = todayAt(m);
    return plan.segments.map(function (s) { var c = clockTime(at); at += s.targetSeconds * 1000; return c; });
  }
  /**
   * Starts the meeting at part [at] (0 = the start). The parts before it count as done on time; with the
   * start time set, the clock says how far behind or ahead it is ("it's 19:10, part 5 was planned for 19:05").
   */
  function startMeetingAt(at) {
    var m = chosenMeeting(); if (!m) return;
    ui.plan = expandSubparts(m); ui.quick = false; ui.drill = null;
    at = Math.max(0, Math.min(at || 0, ui.plan.segments.length - 1));
    var before = ui.plan.segments.slice(0, at).map(function (s) { return s.targetSeconds * 1000; });
    var sum = before.reduce(function (a, b) { return a + b; }, 0), st = meetingStartMs(ui.plan.meeting.kind);
    ui.late = st == null ? 0 : Math.trunc((Date.now() - st) / 1000) - Math.trunc(sum / 1000);
    startTimer(at, before);
  }
  /** The countdown on the meeting screen, refreshed every second while it's open. */
  function updateCountdown() {
    var el = document.getElementById("meet-countdown"); if (!el) return;
    var kind = data.settings.meetingKind === "weekend" ? "weekend" : "midweek", left = chosenMeeting() ? meetingCountdown(kind) : null;
    el.textContent = left == null ? "" : t3("meetingStartsIn")(fmt(left));
    el.style.display = left == null ? "none" : "";
  }
  setInterval(function () { if (ui.screen === "meeting") updateCountdown(); }, 1000);
  function joinDialog() {
    var m = chosenMeeting(); if (!m) return;
    var run = expandSubparts(m), clocks = planClocks(run);
    var body = '<p class="sub" style="margin:0 0 6px">' + esc(t3("meetingJoinHint")) + "</p>" +
      (clocks ? "" : '<p class="sub small" style="margin:0 0 8px">' + esc(t3("meetingJoinClock")) + "</p>") +
      '<div class="joinlist">' + run.segments.map(function (s, i) {
        return '<button class="prow" data-join="' + i + '">' + (clocks ? '<small class="tnum sub" style="margin-right:12px">' + esc(clocks[i]) + "</small>" : "") +
          "<span>" + esc(fullTitle(s)) + '</span><b class="tnum">' + fmt(s.targetSeconds) + "</b></button>";
      }).join("") + "</div>";
    var d = dialog({ title: t3("meetingJoin"), body: body, actions: [{ label: t("cancel"), cls: "tbtn" }] });
    Array.prototype.forEach.call(d.querySelectorAll("[data-join]"), function (b) {
      b.addEventListener("click", function () { closeDialog(); startMeetingAt(+b.dataset.join); });
    });
  }
  function meetingStartDialog(kind) {
    var s = data.settings, days = t3("weekdays").split(","), day = meetingDayOf(kind), cur = meetingStartOf(kind);
    var body = '<div class="chips" id="ms-days">' + days.map(function (n, i) {
      return '<button class="chip' + (i + 1 === day ? " on" : "") + '" data-day="' + (i + 1) + '">' + esc(n) + "</button>";
    }).join("") + '</div><label class="field" style="margin-top:14px"><span>' + esc(t3("meetingStartTime")) + '</span><input id="ms-time" inputmode="decimal" maxlength="5" value="' +
      esc(cur >= 0 ? clockOf(cur) : "") + '"></label>';
    var save1 = function (minutes) {
      if (kind === "weekend") { s.weekendStart = minutes; s.weekendDay = day; } else { s.midweekStart = minutes; s.midweekDay = day; }
      save(); closeDialog(); render();
    };
    var d = dialog({ title: kind === "weekend" ? t3("meetingWeekend") : t3("meetingMidweek"), body: body, actions: [
      cur >= 0 ? { label: t3("meetingStartClear"), cls: "tbtn", onClick: function () { save1(-1); } } : { label: t("cancel"), cls: "tbtn" },
      { label: t3("ok"), cls: "btn", id: "ms-ok", onClick: function () { var m = parseClock(d.querySelector("#ms-time").value); if (m >= 0) save1(m); } },
    ] });
    var input = d.querySelector("#ms-time"), ok = d.querySelector("#ms-ok");
    var check = function () { ok.disabled = parseClock(input.value) < 0; input.classList.toggle("bad", !!input.value.trim() && ok.disabled); };
    input.addEventListener("input", check); check();
    Array.prototype.forEach.call(d.querySelectorAll("[data-day]"), function (b) {
      b.addEventListener("click", function () {
        day = +b.dataset.day;
        Array.prototype.forEach.call(d.querySelectorAll("[data-day]"), function (x) { x.classList.toggle("on", x === b); });
      });
    });
  }
  /** 1110 -> "18:30". */
  function clockOf(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  /** "18:30", "18.30", "1830", "18" -> minutes after midnight; -1 if it isn't a time of day. */
  function parseClock(v) {
    var x = String(v || "").trim().replace(/[.,]/g, ":"), h, m;
    if (!x) return -1;
    if (x.indexOf(":") >= 0) { h = x.split(":")[0]; m = x.split(":")[1]; }
    else if (x.length <= 2) { h = x; m = "0"; }
    else if (x.length <= 4) { h = x.slice(0, -2); m = x.slice(-2); }
    else return -1;
    if (!/^\d+$/.test(h) || !/^\d+$/.test(m)) return -1;
    h = +h; m = +m;
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? h * 60 + m : -1;
  }
  function startQuick(minutes) {
    ui.plan = { id: "quick", title: f("quickName")(minutes), segments: [{ id: "quick-1", title: t("quickTimer"), targetSeconds: minutes * 60 }] };
    ui.quick = true;
    startTimer();
  }
  function isPerfect() {
    var tol = data.settings.celebrateTolerance;
    if (ui.plan.meeting) return false; // a meeting is about ending in time, not on the second
    return isFinished() && tol >= 0 && Math.abs(totalElapsed() - totalTarget(ui.plan)) <= tol;
  }
  function next() {
    if (eNext()) {
      ui.celebrating = isPerfect();
      recordRun();
      if (ui.plan.drill && ui.drill) ui.drill.attempts.push(totalElapsed());
    }
    afterChange(true);
  }
  /** Practise one part: a single-segment run of it, again and again. Not saved in the history. */
  function startDrill(planId, index, attempts) {
    var base = planById(planId), seg = base && base.segments[index];
    if (!seg) return;
    ui.drill = { planId: planId, index: index, attempts: attempts || [] };
    ui.plan = { id: "drill", drill: true, title: base.title + " · " + t3("drillTitle"),
      segments: [{ id: seg.id, title: seg.title, targetSeconds: seg.targetSeconds }] };
    ui.quick = false;
    startTimer();
  }
  function previous() {
    if (!isActive()) return;
    ui.celebrating = false;
    if (isFinished()) { unrecordRun(); if (ui.plan.drill && ui.drill) ui.drill.attempts.pop(); }
    ePrevious();
    afterChange(true);
  }
  function togglePause() { if (E.running) ePause(); else eResume(); afterChange(true); }
  function stopTimer() {
    recordRun(); recordedRunId = null;
    eStop(); ui.celebrating = false;
    afterChange();
    if (ui.quick) backToLibrary();
    else if (ui.plan && ui.plan.meeting) { ui.plan = null; go("meeting"); }
    else if (ui.plan && ui.plan.drill) {
      var base = ui.drill && planById(ui.drill.planId);
      ui.drill = null;
      if (base) { ui.plan = base; go("ready"); } else backToLibrary();
    }
    else go("ready");
  }
  function requestStop() {
    if (isFinished()) { stopTimer(); return; }
    confirmDialog(t("stopDialogTitle"), t("stopDialogText"), t("stop"), stopTimer, true);
  }
  function afterChange(rerender) {
    tickNow();
    if (E.running) { if (!ticker) ticker = setInterval(tick, 100); }
    else { clearInterval(ticker); ticker = null; }
    persistRun();
    syncWakeLock();
    if (rerender && ui.screen === "timer") render();
  }
  var shownSecond = -1; // the total second the timer screen last drew
  function tick() {
    tickNow();
    // Every clock shows whole seconds: only redraw (and check the alerts) when the total passes one
    var sec = totalElapsed();
    if (sec === shownSecond) return;
    shownSecond = sec;
    checkAlerts();
    if (ui.screen === "timer") updateTimer();
  }
  function checkAlerts() {
    if (!E.running) return;
    var seg = ui.plan.segments[E.index]; if (!seg) return;
    var remaining = seg.targetSeconds - elapsedOf(E.index);
    var st = status(remaining, seg.targetSeconds, data.settings.warningPercent);
    if (st === "ok") return;
    var key = E.index + ":" + st;
    if (alerted[key]) return;
    alerted[key] = true;
    if (data.settings.vibrateAlerts && navigator.vibrate) navigator.vibrate(st === "over" ? [350, 150, 350] : 180);
    if (data.settings.flashAlerts) flash(st);
  }
  function flash(st) {
    var el = document.querySelector(".flash");
    if (!el) return;
    var lect = data.settings.lecternMode;
    el.style.borderColor = st === "over" ? (lect ? "#FF6E60" : "var(--red)") : (lect ? "#FFD54F" : "var(--amber)");
    el.style.setProperty("--n", st === "over" ? 3 : 2);
    el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
  }

  // Keep the screen on while timing (Screen Wake Lock API; Safari 16.4+, Chrome, Edge)
  var wakeLock = null;
  function syncWakeLock() {
    var want = ui.screen === "timer" && data.settings.keepScreenOn && isActive() && document.visibilityState === "visible";
    if (want && !wakeLock) {
      if (!("wakeLock" in navigator)) return;
      navigator.wakeLock.request("screen").then(function (l) {
        wakeLock = l; l.addEventListener("release", function () { wakeLock = null; });
      }).catch(function () {});
    } else if (!want && wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  }
  document.addEventListener("visibilitychange", function () { tickNow(); syncWakeLock(); if (ui.screen === "timer") updateTimer(); });

  // --- Rendering -----------------------------------------------------------------
  function render() {
    lang = resolveLang();
    document.documentElement.lang = lang === "no" ? "nb" : lang;
    applyTheme();
    var s = ui.screen;
    root.classList.toggle("fit", s === "timer");
    if (s === "library") renderLibrary();
    else if (s === "archive") renderArchive();
    else if (s === "settings") renderSettings();
    else if (s === "edit") renderEdit();
    else if (s === "ready") renderReady();
    else if (s === "timer") renderTimer();
    else if (s === "history") renderHistory();
    else if (s === "meeting") renderMeeting();
    if (ui.celebrating && s === "timer") confetti();
  }
  function tabs() {
    var home = ui.screen !== "settings";
    return '<nav class="tabs"><button data-a="tab-library" class="' + (home ? "on" : "") + '"><i>' + icon("timer") + "</i>" + esc(t("tabSpeeches")) +
      '</button><button data-a="tab-settings" class="' + (!home ? "on" : "") + '"><i>' + icon("settings") + "</i>" + esc(t("tabSettings")) + "</button></nav>";
  }
  function isIos() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function isStandalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }

  function planCard(p) {
    return '<div class="card plan" data-a="open" data-id="' + esc(p.id) + '" tabindex="0"><div class="txt"><b>' + esc(p.title) + '</b><span class="sub small">' + esc(summaryOf(p)) +
      '</span></div><button class="ibtn subtle" data-a="plan-menu" data-id="' + esc(p.id) + '" aria-label="' + esc(t("moreOptions")) + '">' + icon("more") + "</button></div>";
  }
  function renderLibrary() {
    var folder = folderById(ui.folder);
    if (!folder) ui.folder = null;
    var plans = plansIn(ui.folder), arch = archivedPlans().length;
    var btn = function (a, ic, label) { return '<button class="ibtn" data-a="' + a + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + icon(ic) + "</button>"; };
    var html = '<div class="page"><div class="head">';
    if (folder) {
      html += '<button class="ibtn" data-a="folder-back" aria-label="' + esc(t("back")) + '">' + icon("back") + "</button><h1>" + esc(folder.name) + "</h1>" +
        btn("sort", "sort", t("sortTitle")) + btn("folder-menu", "more", t("moreOptions")) + "</div>";
    } else {
      html += "<h1>" + esc(t("libraryTitle")) + "</h1>" + btn("sort", "sort", t("sortTitle")) + btn("new-folder", "newFolder", t3("newFolder")) +
        btn("export-library", "upload", t("exportLibrary")) + btn("import", "download", t("importLabel")) + "</div>";
    }
    if (!folder && !isStandalone() && !data.settings.installHintHidden) {
      html += '<div class="banner">' + icon("install") + "<div><b>" + esc(t("installTitle")) + "</b><br>" + esc(isIos() ? t("installIos") : t("installOther")) +
        '</div><button class="ibtn x" data-a="hide-install" aria-label="' + esc(t("close")) + '">' + icon("close") + "</button></div>";
    }
    html += '<div class="list">';
    if (!folder) {
      sortedFolders().forEach(function (f) {
        var n = plansIn(f.id).length;
        html += '<div class="card plan folder" data-a="open-folder" data-id="' + esc(f.id) + '" tabindex="0">' + icon("folder") + '<div class="txt"><b>' + esc(f.name) + '</b><span class="sub small">' + esc(t3("folderCount")(n)) +
          "</span></div>" + icon("chev").replace("<svg", '<svg class="chev"') + "</div>";
      });
    }
    if (!plans.length) {
      if (folder) html += '<p class="empty">' + esc(t3("folderEmpty")) + "</p>";
      else if (!data.folders.length) html += '<p class="empty">' + esc(t("noSpeeches")) + '</p><p class="empty small">' + esc(t3("importDropFile")) + "</p>";
    } else plans.forEach(function (p) { html += planCard(p); });
    if (arch && !folder) html += '<button class="tbtn sub" data-a="archive">' + icon("inventory") + " " + esc(f("archiveCount")(arch)) + "</button>";
    html += '</div><div class="stack"><button class="btn big block" data-a="new">' + icon("add") + esc(t("createNewSpeech")) + "</button>" +
      '<div class="pair"><button class="btn outline" data-a="quick">' + icon("timer") + esc(t("quickTimer")) + "</button>" +
      '<button class="btn outline" data-a="meeting">' + icon("groups") + esc(t3("meetingMode")) + "</button></div></div></div>" + tabs();
    root.innerHTML = html;
  }

  function renderArchive() {
    var plans = archivedPlans();
    var html = '<div class="page"><div class="head"><button class="ibtn" data-a="back-library" aria-label="' + esc(t("back")) + '">' + icon("back") + "</button><h2>" + esc(t("archiveTitle")) + "</h2></div>";
    html += '<p class="sub small" style="margin:0 0 12px">' + esc(t("archiveEmpty").replace(/^[^.]*\.\s*/, "")) + "</p>";
    if (!plans.length) html += '<p class="empty">' + esc(t("archiveEmpty")) + "</p>";
    plans.forEach(function (p) {
      html += '<div class="card" style="padding:12px 8px 4px 18px;margin-bottom:10px"><b style="font-size:18px">' + esc(p.title) + '</b><div class="sub small">' + esc(summaryOf(p)) +
        '</div><div style="display:flex;justify-content:flex-end"><button class="tbtn sub" data-a="delete" data-id="' + esc(p.id) + '">' + esc(t("delete")) +
        '</button><button class="tbtn" data-a="restore" data-id="' + esc(p.id) + '">' + icon("unarchive") + " " + esc(t("restore")) + "</button></div></div>";
    });
    root.innerHTML = html + "</div>" + tabs();
  }

  function chips(name, options, selected, label) {
    return '<div class="chips">' + options.map(function (o) {
      return '<button class="chip' + (o === selected ? " on" : "") + '" data-a="set" data-k="' + name + '" data-v="' + esc(JSON.stringify(o)) + '">' + esc(label(o)) + "</button>";
    }).join("") + "</div>";
  }
  function switchRow(key, title, desc) {
    var on = !!data.settings[key];
    return '<div class="setting switchrow" data-a="toggle" data-k="' + key + '" role="switch" aria-checked="' + on + '" tabindex="0"><div><h4>' + esc(title) + "</h4><p>" + esc(desc) +
      '</p></div><span class="switch' + (on ? " on" : "") + '"></span></div>';
  }
  function linkRow(a, ic, text, external, href) {
    var tail = icon(external ? "ext" : "chev").replace("<svg", '<svg style="width:18px;height:18px"');
    if (href) return '<a class="linkrow" href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(ic) + "<span>" + esc(text) + "</span>" + tail + "</a>";
    return '<button class="linkrow" data-a="' + a + '">' + icon(ic) + "<span>" + esc(text) + "</span>" + tail + "</button>";
  }
  function renderSettings() {
    var s = data.settings;
    var langName = function (l) { return { SYSTEM: t("languageSystem"), ENGLISH: "English", GERMAN: "Deutsch", NORWEGIAN: "Norsk" }[l]; };
    var html = '<div class="page"><div class="head"><h1>' + esc(t("settingsTitle")) + "</h1></div>";
    html += '<div class="section"><div class="label">' + esc(t("sectionGeneral")) + '</div><div class="card">' +
      '<div class="setting"><h4>' + esc(t("language")) + "</h4><p></p>" + chips("language", ["SYSTEM", "ENGLISH", "GERMAN", "NORWEGIAN"], s.language, langName) + "</div>" +
      '<div class="setting"><h4>' + esc(t("appearanceTitle")) + "</h4><p></p>" + chips("themeMode", ["SYSTEM", "LIGHT", "DARK"], s.themeMode, function (m) { return t({ SYSTEM: "themeSystem", LIGHT: "themeLight", DARK: "themeDark" }[m]); }) + "</div>" +
      switchRow("keepScreenOn", t("keepScreenOnTitle"), t("keepScreenOnDesc") + ("wakeLock" in navigator ? "" : " " + t("wakeLockMissing"))) + "</div></div>";
    html += '<div class="section"><div class="label">' + esc(t("sectionTimer")) + '</div><div class="card">' +
      '<div class="setting"><h4>' + esc(t("clockModeTitle")) + "</h4><p></p>" + chips("clockMode", ["REMAINING", "ELAPSED"], s.clockMode, function (m) { return m === "REMAINING" ? t("clockRemaining") : t("clockElapsed"); }) + "</div>" +
      '<div class="setting"><h4>' + esc(t("warningTitle")) + "</h4><p>" + esc(t("warningDesc")) + "</p>" + chips("warningPercent", WARNING_OPTIONS, s.warningPercent, function (p) { return p === 0 ? t("warningOff") : f("percent")(p); }) + "</div>" +
      switchRow("showAdjusted", t("showAdjustedTitle"), t("showAdjustedDesc")) +
      '<div class="setting"><h4>' + esc(t("celebrateTitle")) + "</h4><p>" + esc(t("celebrateDesc")) + "</p>" + chips("celebrateTolerance", CELEBRATE_OPTIONS, s.celebrateTolerance, function (v) { return v === -1 ? t("celebrateOff") : v === 0 ? t("celebrateExact") : f("within")(v); }) + "</div></div></div>";
    // When the meetings start: the countdown and "ahead/behind" against the clock in meeting mode
    var days = t3("weekdays").split(","), startRow = function (kind, label) {
      var m = meetingStartOf(kind);
      return '<button class="linkrow" data-a="meeting-start-time" data-kind="' + kind + '"><span>' + esc(label) + '</span><b class="tnum' + (m >= 0 ? "" : " sub") + '" style="font-weight:' + (m >= 0 ? 700 : 400) + '">' +
        esc(m >= 0 ? days[meetingDayOf(kind) - 1] + " " + clockOf(m) : t3("meetingStartNotSet")) + "</b></button>";
    };
    html += '<div class="section"><div class="label">' + esc(t3("meetingStartTitle")) + '</div><div class="card"><p class="sub small" style="margin:0 0 6px">' + esc(t3("meetingStartDesc")) + "</p>" +
      startRow("midweek", t3("meetingMidweek")) + startRow("weekend", t3("meetingWeekend")) + "</div></div>";
    html += '<div class="section"><div class="label">' + esc(t("sectionAlerts")) + '</div><div class="card">' + switchRow("flashAlerts", t("flashTitle"), t("flashDesc")) +
      (navigator.vibrate && !isIos() ? switchRow("vibrateAlerts", t("vibrateTitle"), t("vibrateDesc")) : "") + "</div></div>";
    html += '<div class="section"><div class="label">' + esc(t("keyboardTitle")) + '</div><div class="card"><p class="sub small" style="margin:0;white-space:pre-line">' + esc(t("keyboardDescWeb")) + "</p></div></div>";
    html += '<div class="section"><div class="label">' + esc(t("aboutTitle")) + '</div><div class="card"><b>Speech Split</b><div class="sub small">' + esc(f("version")(APP_VERSION) + " · " + t("webVersion")) + "</div>" +
      '<p class="sub small">' + esc(t("storageNote")) + "</p>" +
      linkRow("whats-new", "sparkle", t("whatsNew")) + linkRow("notes", "notes", t("patchNotes")) + linkRow("tutorial", "school", t3("tutorialShow")) + linkRow("feedback", "feedback", t("feedback")) +
      linkRow("", "web", t("website"), true, SITE) + linkRow("", "code", t("viewOnGitHub"), true, RELEASES) + linkRow("", "shield", t("privacy"), true, SITE + "privacy.html") +
      '<p class="sub small" style="margin:10px 0 0">' + esc(t("madeBy")) + "</p></div></div>";
    root.innerHTML = html + '<div style="height:24px"></div></div>' + tabs();
  }

  function renderEdit() {
    var p = ui.plan;
    var html = '<div class="page"><div class="head"><button class="ibtn" data-a="edit-back" aria-label="' + esc(t("back")) + '">' + icon("back") + "</button><h2>" + esc(t("editTitle")) + "</h2></div>" +
      '<label class="field"><span>' + esc(t("speechTitleLabel")) + '</span><input data-in="title" value="' + esc(p.title) + '" maxlength="120"></label>' +
      '<p class="sub small" id="edit-summary">' + esc(summaryOf(p)) + "</p><div>";
    p.segments.forEach(function (s, i) {
      html += '<div class="card seg"><div class="r"><input data-in="seg-title" data-i="' + i + '" value="' + esc(s.title) + '" aria-label="' + esc(f("segmentLabel")(i + 1)) + '" placeholder="' + esc(f("segmentLabel")(i + 1)) + '">' +
        '<button class="ibtn subtle" data-a="seg-del" data-i="' + i + '" aria-label="' + esc(t("deleteSegment")) + '">' + icon("del") + "</button></div>" +
        '<div class="r"><input class="time tnum" inputmode="decimal" data-in="seg-time" data-i="' + i + '" value="' + esc(timeForInput(s.targetSeconds)) + '" aria-label="' + esc(t("timeLabel")) + '" placeholder="' + esc(t("timeLabel")) + '">' +
        '<span class="eq tnum" id="eq-' + i + '">= ' + fmt(s.targetSeconds) + '</span><span class="grow"></span>' +
        '<button class="ibtn" data-a="seg-up" data-i="' + i + '" ' + (i === 0 ? "disabled" : "") + ' aria-label="' + esc(t("moveUp")) + '">' + icon("up") + "</button>" +
        '<button class="ibtn" data-a="seg-down" data-i="' + i + '" ' + (i === p.segments.length - 1 ? "disabled" : "") + ' aria-label="' + esc(t("moveDown")) + '">' + icon("down") + "</button></div></div>";
    });
    html += '</div><button class="tbtn" data-a="seg-add" style="align-self:flex-start;margin:6px 0 8px">' + icon("add") + " " + esc(t("addSegment")) + "</button>" +
      // Spare time (buffer): optional, below the parts so it doesn't get in the way
      '<div class="card seg" style="margin-bottom:16px"><div class="label" style="margin:0 0 6px 2px">' + esc(t3("bufferLabel")) + '</div><div class="r">' +
      '<input class="time tnum" inputmode="decimal" data-in="buffer" value="' + esc(p.buffer ? timeForInput(p.buffer) : "") + '" aria-label="' + esc(t3("bufferLabel")) + '" placeholder="0">' +
      '<span class="eq tnum" id="eq-buffer">= ' + fmt(p.buffer || 0) + '</span></div><p class="sub small" style="margin:8px 2px 0">' + esc(t3("bufferHint")) + "</p></div>" +
      '<span class="grow" style="flex:1"></span><button class="btn big block" data-a="save" ' + (p.segments.length ? "" : "disabled") + ">" + esc(t("saveAndReady")) + "</button></div>";
    root.innerHTML = html;
  }

  /** Two or more buttons that work as one choice. [opts]: [[value, label], ...] */
  function segmented(action, opts, value) {
    return '<div class="segmented" role="radiogroup">' + opts.map(function (o) {
      return '<button role="radio" aria-checked="' + (o[0] === value) + '" class="' + (o[0] === value ? "on" : "") + '" data-a="' + action + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + "</button>";
    }).join("") + "</div>";
  }
  function renderReady() {
    var p = ui.plan; if (!p) return backToLibrary();
    var runs = runsFor(p.id).length;
    root.innerHTML = '<div class="ready"><div class="label" style="letter-spacing:.15em">' + esc(t("readyToSpeak")) + "</div><h1>" + esc(p.title) + '</h1><div class="sub">' + esc(summaryOf(p)) + "</div>" +
      (p.buffer ? '<div class="sub small">' + esc(t3("bufferPlus")(fmt(p.buffer))) + "</div>" : "") +
      '<div class="mode">' + segmented("run-mode", [["practice", t3("modePractice")], ["live", t3("modeLive")]], data.settings.runMode === "live" ? "live" : "practice") +
      '<p class="sub small">' + esc(t3("modeDesc")) + "</p></div>" +
      '<button class="btn start" data-a="start" ' + (p.segments.length ? "" : "disabled") + ">" + icon("play") + esc(t("startTimer")) + "</button>" +
      '<div class="links"><button class="tbtn sub" data-a="edit-active">' + esc(t("edit")) + '</button><button class="tbtn sub" data-a="history">' + esc(runs ? t("history") + " (" + runs + ")" : t("history")) +
      '</button>' + (p.segments.length > 1 ? '<button class="tbtn sub" data-a="drill">' + esc(t3("drillTitle")) + "</button>" : "") +
      '<button class="tbtn sub" data-a="export-active">' + esc(t("export")) +
      '</button><button class="tbtn sub" data-a="back-library">' + esc(t("library")) + "</button></div></div>";
  }
  function drillDialog() {
    var p = ui.plan; if (!p) return;
    var d = dialog({ title: t3("drillTitle"), noFocus: true,
      body: '<p class="sub small" style="margin-top:0">' + esc(t3("drillPick")) + "</p>" + p.segments.map(function (s, i) {
        return '<button class="choice" data-i="' + i + '"><span style="flex:1"><b>' + esc(s.title) + '</b></span><span class="tnum sub">' + fmt(s.targetSeconds) + "</span></button>";
      }).join(""),
      actions: [{ label: t("cancel"), cls: "tbtn" }] });
    d.querySelectorAll("[data-i]").forEach(function (b) { b.onclick = function () { closeDialog(); startDrill(p.id, +b.dataset.i); }; });
  }

  // Meeting mode: pick the meeting (and the week), see the program, start
  function renderMeeting() {
    var st = data.settings, l = meetingLang(), kind = st.meetingKind === "weekend" ? "weekend" : "midweek";
    var plan = chosenMeeting(), state = meetState[l], have = !!meetingData(l);
    var html = '<div class="page"><div class="head"><button class="ibtn" data-a="back-library" aria-label="' + esc(t("back")) + '">' + icon("back") + "</button><h2>" + esc(t3("meetingMode")) + "</h2>" +
      // The language of the program, up here where it's easy to find
      '<button class="tbtn langbtn" data-a="meeting-lang" aria-label="' + esc(t3("meetingLanguage")) + '" title="' + esc(t3("meetingLanguage")) + '">' + icon("globe") + "<b>" + esc(l.toUpperCase()) + "</b></button></div>" +
      '<p class="sub small" style="margin:-8px 0 14px">' + esc(t3("meetingIntro")) + "</p>" +
      segmented("meeting-kind", [["midweek", t3("meetingMidweek")], ["weekend", t3("meetingWeekend")]], kind);
    if (kind === "midweek") {
      var start = mondayIso(ui.weekOffset), w = weekFor(l, start);
      html += '<div class="card weeknav"><button class="ibtn" data-a="week-prev" aria-label="' + esc(t3("meetingPrevWeek")) + '">' + icon("left") + "</button>" +
        "<div><b>" + esc(weekLabel(start, lang)) + '</b><div class="sub small">' + esc([w && w.reading, ui.weekOffset === 0 && t3("meetingThisWeek")].filter(Boolean).join(" · ")) +
        (ui.weekOffset !== 0 ? '<button class="linkish" data-a="week-now">' + esc(t3("meetingThisWeek")) + "</button>" : "") + "</div></div>" +
        '<button class="ibtn" data-a="week-next" aria-label="' + esc(t3("meetingNextWeek")) + '">' + icon("chev") + "</button></div>";
      if (state === "loading" && !have) html += '<div class="busy"><div class="spin"></div><span>' + esc(t3("meetingLoading")) + "</span></div>";
      else if (state === "missing" && !have) html += '<p class="empty">' + esc(t3("meetingNoLanguage")) + "</p>";
      else if (state === "failed" && !have) html += '<p class="empty">' + esc(t3("meetingNoData")) + '</p><button class="btn outline" data-a="meeting-retry">' + esc(t3("meetingRetry")) + "</button>";
      else if (!plan) {
        // A gap between weeks that are there: no meeting that week (the Memorial, a convention)
        var ws = (meetingData(l) || { weeks: [] }).weeks;
        var gap = ws.some(function (x) { return x.start < start; }) && ws.some(function (x) { return x.start > start; });
        html += '<p class="empty">' + esc(t3(gap ? "meetingNoneThisWeek" : "meetingNoWeek")) + "</p>";
      }
      if (state === "failed" && have) html += '<p class="sub small">' + esc(t3("meetingOffline")) + "</p>";
    } else {
      html += '<p class="sub small" style="margin:12px 2px">' + esc(t3("meetingWeekendNote")) + "</p>";
    }
    if (plan) {
      // Tap a part to fold out its sub-parts (one at a time)
      html += '<p class="sub small" style="margin:14px 2px 0">' + esc(t3("subpartsHint")) + '</p><div class="card program">' + plan.segments.map(function (s) {
        var subs = subsOf(plan, s), open = ui.openPart === s.id;
        return '<button class="prow part" data-a="part-toggle" data-id="' + esc(s.id) + '" aria-expanded="' + open + '"><span>' + esc(s.title) +
          (subs.length ? "<small>" + esc(t3("subpartsCount")(subs.length)) + "</small>" : "") + '</span><b class="tnum">' + fmt(s.targetSeconds) + "</b>" + icon(open ? "up" : "down") + "</button>" +
          (open ? subsEditor(s, subs) : "");
      }).join("") + '<div class="prow total"><span id="meet-total-label"></span><b class="tnum" id="meet-total"></b></div></div>';
    }
    var runs = runsFor(kind === "weekend" ? WEEKEND_ID : MIDWEEK_ID).length;
    html += '<span style="flex:1"></span><div class="stack"><p class="countdown tnum" id="meet-countdown"></p><button class="btn big block" data-a="meeting-start" ' + (plan ? "" : "disabled") + ">" + icon("play") + esc(t3("meetingStart")) + "</button>" +
      '<div class="links" style="justify-content:center"><button class="tbtn" data-a="meeting-join" ' + (plan ? "" : "disabled") + ">" + esc(t3("meetingJoin")) + "</button>" +
      '<button class="tbtn sub" data-a="meeting-history">' + esc(runs ? t("history") + " (" + runs + ")" : t("history")) + "</button></div></div>";
    root.innerHTML = html + "</div>" + tabs();
    if (plan) meetingTotals(plan);
    updateCountdown();
  }
  /** Under a folded-out part: its sub-parts (name and time), and the three things you can do with them. */
  function subsEditor(seg, subs) {
    var h = '<div class="subs">';
    subs.forEach(function (x, i) {
      h += '<div class="r"><input data-in="sub-title" data-i="' + i + '" value="' + esc(x.title) + '" aria-label="' + esc(t3("subpartName")) + '" placeholder="' + esc(t3("subpartName")) + '" maxlength="120">' +
        '<input class="time tnum" inputmode="decimal" data-in="sub-time" data-i="' + i + '" value="' + esc(timeForInput(x.targetSeconds)) + '" aria-label="' + esc(t3("subpartTime")) + '" placeholder="' + esc(t3("subpartTime")) + '">' +
        '<button class="ibtn subtle" data-a="sub-del" data-i="' + i + '" aria-label="' + esc(t3("subpartRemove")) + '" title="' + esc(t3("subpartRemove")) + '">' + icon("close") + "</button></div>";
    });
    return h + '<p class="sub small tnum subsum" id="sub-sum"></p><div class="sublinks"><button class="tbtn" data-a="sub-add">' + icon("add") + " " + esc(t3("subpartAdd")) +
      '</button><button class="tbtn" data-a="sub-speech">' + esc(t3("subpartFromSpeech")) + "</button>" +
      (subs.length ? '<button class="tbtn sub" data-a="sub-clear">' + esc(t3("subpartClear")) + "</button>" : "") + "</div></div>";
  }
  /** The part that's folded out on the meeting screen, with its sub-parts. Null when none is. */
  function openPart() {
    var plan = ui.screen === "meeting" ? chosenMeeting() : null;
    var seg = plan && plan.segments.filter(function (s) { return s.id === ui.openPart; })[0];
    return seg ? { plan: plan, seg: seg, subs: subsOf(plan, seg) } : null;
  }
  /** The numbers that change while sub-parts are typed in: their sum, and the meeting's total. */
  function meetingTotals(plan) {
    var running = expandSubparts(plan), buffer = bufferOf(running);
    var label = document.getElementById("meet-total-label"), total = document.getElementById("meet-total");
    if (label) label.textContent = buffer ? t3("meetingTotal")(fmt(totalTarget(running)), fmt(buffer)) : t("reportTotal");
    if (total) total.textContent = fmt(planTarget(running));
    var c = openPart(), el = document.getElementById("sub-sum");
    if (!c || !el) return;
    var s = sum(c.subs.map(function (x) { return x.targetSeconds; })), left = c.seg.targetSeconds - s;
    el.textContent = !c.subs.length ? "" : t3("subpartsSum")(fmt(s), fmt(c.seg.targetSeconds)) +
      (left > 0 ? " · " + t3("subpartsLeft")(fmt(left)) : left < 0 ? " · " + t3("subpartsOver")(fmt(-left)) : "");
    el.classList.toggle("over", left < 0);
    el.classList.toggle("hidden", !c.subs.length);
  }
  /** "From a speech": the parts of a saved speech become the sub-parts (as copies: the speech isn't changed). */
  function subSpeechDialog() {
    var c = openPart(); if (!c) return;
    var plans = visiblePlans();
    var d = dialog({ title: t3("subpartFromSpeech"), noFocus: true,
      body: '<p class="sub small" style="margin-top:0">' + esc(plans.length ? t3("subpartPick") : t3("subpartNoSpeeches")) + "</p>" + plans.map(function (p) {
        return '<button class="choice" data-id="' + esc(p.id) + '"><span style="flex:1"><b>' + esc(p.title) + '</b></span><span class="tnum sub">' + fmt(totalTarget(p)) + "</span></button>";
      }).join(""),
      actions: [{ label: t("cancel"), cls: "tbtn" }] });
    d.querySelectorAll("[data-id]").forEach(function (b) {
      b.onclick = function () {
        var p = planById(b.dataset.id); closeDialog();
        if (!p) return;
        setSubs(c.plan, c.seg, p.segments.map(function (s) { return { id: newId(), title: s.title, targetSeconds: s.targetSeconds }; }));
        render();
      };
    });
  }

  // Timer: built once per change, then only the numbers are updated every tick
  function renderTimer() {
    var p = ui.plan;
    if (!p) return backToLibrary();
    var fin = isFinished(), segs = p.segments, idx = E.index;
    var lect = data.settings.lecternMode && !fin;
    var last = idx === segs.length - 1;
    var controls = '<div class="controls"><button class="btn undo" data-a="undo" ' + (idx > 0 ? "" : "disabled") + ' aria-label="' + esc(t("undoNext")) + '" title="' + esc(t("undoNext")) + '">' + icon("undo") + "</button>" +
      (fin ? '<button class="btn" data-a="stop-now">' + esc(t("done")) + "</button>"
        : '<button class="btn pause" data-a="pause" id="t-pause">' + icon(E.running ? "pause" : "play") + "<span>" + esc(E.running ? t("pause") : t("resume")) + "</span></button>" +
          '<button class="btn next" data-a="next">' + icon(last ? "flag" : "next") + "<span>" + esc(last ? t("finish") : t("next")) + "</span></button>") + "</div>";
    var html;
    if (lect) {
      html = '<div class="lectern"><div class="top"><span>' + (idx + 1) + "/" + segs.length + " · " + esc(fullTitle(segs[idx])) + '</span><button class="ibtn" data-a="lectern" aria-label="' + esc(t("lecternOff")) + '">' + icon("fullExit") +
        '</button><button class="ibtn" data-a="stop" aria-label="' + esc(t("stopTimer")) + '">' + icon("close") + '</button></div><div class="face"><div class="tnum" id="l-clock"></div></div>' +
        '<div class="bottom tnum"><span id="l-total"></span><span id="l-diff"></span></div>' + controls + '<div class="flash"></div></div>';
    } else {
      html = '<div class="timer"><div class="t-top"><span class="title">' + esc(p.title) + "</span>" +
        (fin ? "" : '<button class="ibtn subtle" data-a="lectern" aria-label="' + esc(t("lecternOn")) + '" title="' + esc(t("lecternOn")) + '">' + icon("full") + "</button>") +
        '<button class="ibtn subtle" data-a="stop" aria-label="' + esc(t("stopTimer")) + '">' + icon("close") + "</button></div>" +
        '<div class="t-total"><div><div class="label" style="font-size:10px">' + esc(f("totalPlan")(fmt(planTarget(p)))) + '</div><div class="big tnum" id="t-total"></div></div>' +
        '<div style="text-align:right;padding-bottom:6px"><div class="label" style="font-size:10px;margin-bottom:4px">' + esc(t("aheadBehind")) + '</div><span class="pill tnum" id="t-diff"></span></div></div>' +
        ((bufferOf(p) || p.meeting) && !fin ? '<div class="bufline" id="t-buffer"></div>' : "");
      if (!fin) {
        html += '<div class="t-seg"><div class="row"><span class="label" style="font-size:10px">' + esc(f("nowOf")(idx + 1, segs.length)) + '</span><span class="label" style="font-size:10px">' + esc(t("target") + "  " + fmt(segs[idx].targetSeconds)) + "</span></div>" +
          (segs[idx].group ? '<div class="sub small grp">' + esc(segs[idx].group) + "</div>" : "") +
          "<h3>" + esc(segs[idx].title) + '</h3><div class="label" style="font-size:10px" id="t-clocklabel"></div><div class="clock tnum" id="t-clock"></div>' +
          (idx > 0 && data.settings.showAdjusted ? '<div class="adj" id="t-adj"><div style="flex:1"><div class="l" id="t-adjlabel"></div><div class="v tnum" id="t-adjv"></div></div><div style="text-align:right"><div class="label" style="font-size:10px;margin-bottom:4px">' + esc(t("banked")) + '</div><span class="pill tnum" id="t-banked"></span></div></div>' : "") + "</div>";
      } else html += finishedPanel(p);
      html += '<div class="t-list full">';
      var elNow = fin ? allElapsed() : null;
      segs.forEach(function (s, i) {
        var cls = i === idx ? "t-li cur" : "t-li";
        // Finished: a word per part (on time, a bit over...) next to the numbers
        var v = fin ? verdict(elNow[i] - s.targetSeconds, s.targetSeconds) : null;
        html += '<div class="' + cls + '" id="li-' + i + '">' + icon(i < idx ? "check" : i === idx ? "play" : "circle") + '<span class="n">' + esc(s.title) + "</span>" +
          (v ? '<span class="verdict v-' + v + '">' + esc(t3(VERDICT_KEY[v])) + "</span>" : "") +
          '<span class="pill tnum' + (i <= idx && !fin || i < idx ? "" : " hidden") + '" id="lp-' + i + '"></span><span class="tnum" style="font-weight:700;font-size:14px">' + fmt(s.targetSeconds) + "</span></div>";
      });
      html += "</div>";
      var nx = segs[idx + 1];
      html += '<div class="upnext t-li" style="display:none"><span class="label" style="font-size:10px">' + esc(t("upNext")) + '</span><span class="n">' + (nx ? esc(nx.title) : "") + "</span>" + (nx ? '<span class="tnum">' + fmt(nx.targetSeconds) + "</span>" : "") + "</div>";
      html += controls + '<div class="flash"></div></div>';
    }
    root.innerHTML = html;
    updateTimer();
    var cur = document.getElementById("li-" + idx);
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "nearest" });
  }
  /** After the last part: the result, a summary (or the attempts, when practising one part), share. */
  function finishedPanel(p) {
    var perfect = isPerfect(), h = '<div class="finished">';
    if (p.drill && ui.drill) {
      var target = p.segments[0].targetSeconds, at = ui.drill.attempts;
      h += '<div class="ic">🎯</div><h3>' + esc(p.segments[0].title) + '</h3><div class="label" style="margin-top:12px">' + esc(t3("drillAttempts")) + '</div><div class="attempts">' +
        at.map(function (sec, i) { var d = sec - target; return '<div><span>' + esc(t3("drillAttempt")(i + 1)) + '</span><span class="tnum">' + fmt(sec) + '</span><span class="pill tnum' + (d > 0 ? " over" : "") + '">' + fmtDiff(d) + "</span></div>"; }).reverse().join("") +
        '</div><button class="btn outline" data-a="drill-again" style="margin-top:12px">' + icon("replay") + esc(t3("drillAgain")) + "</button></div>";
      return h;
    }
    var run = snapshot(), recorded = recordedRunId && data.runs.filter(function (r) { return r.id === recordedRunId; })[0];
    if (recorded) run = recorded;
    var diff = runDiff(run), sm = buildSummary(run, previousRun(run));
    h += '<div class="ic">' + (perfect ? "🏆" : "🏁") + "</div><h3>" + esc(perfect ? t("perfectTiming") : t("finished")) + '</h3><div class="sub">' +
      esc(sm.meetingLine || (diff > 0 ? f("overPlan")(fmt(diff)) : diff < 0 ? f("underPlan")(fmt(-diff)) : t("onTime"))) + "</div>" +
      '<div class="sumbox">' + summaryHtml(sm) + "</div>" +
      '<button class="tbtn" data-a="share-report" style="margin-top:8px">' + icon("share") + " " + esc(t("shareReport")) + "</button></div>";
    return h;
  }
  function setPill(el, d, warn) { if (!el) return; el.textContent = fmtDiff(d); el.className = "pill tnum" + (d > 0 ? " over" : warn ? " warn" : ""); }
  var lastSchedule = 0;
  function updateTimer() {
    var p = ui.plan; if (!p) return;
    var segs = p.segments, idx = E.index, fin = isFinished(), st = data.settings;
    var el = allElapsed(), tot = totalElapsed();
    var pastBanked = 0;
    for (var i = 0; i < Math.min(idx, segs.length); i++) pastBanked += el[i] - segs[i].targetSeconds;
    var cur = segs[idx];
    var segDiff = cur ? el[idx] - cur.targetSeconds : 0;
    var schedule = (fin ? tot - totalTarget(p) : pastBanked + Math.max(0, segDiff)) + (p.meeting ? ui.late || 0 : 0);
    lastSchedule = schedule;
    var $ = function (id) { return document.getElementById(id); };
    if (st.lecternMode && !fin && $("l-clock")) {
      var rem = cur.targetSeconds - el[idx], s1 = status(rem, cur.targetSeconds, st.warningPercent);
      $("l-clock").textContent = st.clockMode === "REMAINING" ? (rem < 0 ? fmtDiff(-rem) : fmt(rem)) : fmt(el[idx]);
      $("l-clock").className = "tnum" + (s1 === "ok" ? "" : " " + s1);
      $("l-total").textContent = t("reportTotal") + " " + fmt(tot);
      $("l-diff").textContent = fmtDiff(schedule);
      $("l-diff").style.color = schedule > 0 ? "#FF6E60" : "#fff";
      return;
    }
    if (!$("t-total")) return;
    $("t-total").textContent = fmt(tot);
    setPill($("t-diff"), schedule);
    if ($("t-buffer")) {
      // The meeting's spare minutes shrink as soon as the program runs late
      var left = bufferOf(p) - Math.max(0, schedule), parts = [];
      if (bufferOf(p)) parts.push(left >= 0 ? t3("bufferLeft")(fmt(left)) : t3("bufferUsed")(fmt(-left)));
      // A meeting: also the time of day it will be done, if the rest goes to plan
      if (p.meeting && cur) {
        var rest = Math.max(0, cur.targetSeconds - el[idx]);
        for (var j = idx + 1; j < segs.length; j++) rest += segs[j].targetSeconds;
        parts.push(t3("meetingEndsAt")(clockTime(Date.now() + rest * 1000)));
      }
      $("t-buffer").textContent = parts.join("   ·   ");
      $("t-buffer").className = "bufline" + (left < 0 ? " over" : left < bufferOf(p) ? " used" : "");
    }
    if (cur && !fin) {
      var remaining = cur.targetSeconds - el[idx], s2 = status(remaining, cur.targetSeconds, st.warningPercent), over = s2 === "over";
      if (st.clockMode === "REMAINING") {
        $("t-clocklabel").textContent = (over ? t("segmentOvertime") : t("segmentRemaining")) + " · " + t("elapsedShort") + " " + fmt(el[idx]);
        $("t-clock").textContent = over ? fmtDiff(-remaining) : fmt(remaining);
      } else {
        $("t-clocklabel").textContent = t("segmentElapsed") + " · " + (over ? t("overShort") + " " + fmtDiff(-remaining) : t("remainingShort") + " " + fmt(remaining));
        $("t-clock").textContent = fmt(el[idx]);
      }
      $("t-clock").className = "clock tnum" + (s2 === "ok" ? "" : " " + s2);
      if ($("t-adj")) {
        var adj = remaining - pastBanked, s3 = status(adj, cur.targetSeconds, st.warningPercent);
        var color = s3 === "over" ? "var(--red)" : s3 === "warn" ? "var(--amber)" : "var(--blue)";
        $("t-adj").style.borderColor = "color-mix(in srgb, " + color + " 70%, transparent)";
        $("t-adj").style.background = "color-mix(in srgb, " + color + " 12%, transparent)";
        $("t-adjlabel").textContent = s3 === "over" ? t("adjustedOver") : t("adjustedIncBanked");
        $("t-adjlabel").style.color = color; $("t-adjv").style.color = color;
        $("t-adjv").textContent = adj < 0 ? fmtDiff(-adj) : fmt(adj);
        setPill($("t-banked"), pastBanked);
      }
    }
    segs.forEach(function (s, i) {
      var pill = $("lp-" + i); if (!pill) return;
      if (i < idx || (fin && i < segs.length)) setPill(pill, el[i] - s.targetSeconds);
      else if (i === idx) setPill(pill, segDiff, status(-segDiff, s.targetSeconds, st.warningPercent) === "warn");
    });
    var pb = $("t-pause");
    if (pb && pb.dataset.running !== String(E.running)) {
      pb.dataset.running = String(E.running);
      pb.innerHTML = icon(E.running ? "pause" : "play") + "<span>" + esc(E.running ? t("pause") : t("resume")) + "</span>";
      pb.style.background = E.running ? "" : "var(--ink)"; pb.style.color = E.running ? "" : "var(--on-ink)";
    }
  }

  function renderHistory() {
    var p = ui.plan; if (!p) return backToLibrary();
    var meeting = !!p.meeting, all = runsFor(p.id);
    var hasLive = all.some(function (r) { return r.live; }), hasPractice = all.some(function (r) { return !r.live; });
    var filter = meeting || !(hasLive && hasPractice) ? "all" : ui.historyFilter;
    var runs = all.filter(function (r) { return filter === "all" || (filter === "live") === !!r.live; });
    var st = planStats(p, runs, data.settings.celebrateTolerance);
    // A meeting is "on target" when it ended in time
    if (meeting) st.onTarget = runs.filter(function (r) { return runDiff(r) <= 0; }).length;
    var html = '<div class="page"><div class="head"><button class="ibtn" data-a="close-history" aria-label="' + esc(t("back")) + '">' + icon("back") + '</button><div style="flex:1;min-width:0"><h2>' +
      esc(meeting ? t3("meetingHistoryTitle") : t("historyTitle")) + '</h2><div class="sub small">' + esc(meeting ? (p.meeting.kind === "weekend" ? t3("meetingWeekendTitle") : t3("meetingMidweek")) : p.title) + "</div></div></div>";
    if (!all.length) { root.innerHTML = html + '<p class="empty">' + esc(t("noHistory")) + "</p></div>"; return; }
    if (filter !== "all" || (hasLive && hasPractice && !meeting)) {
      html += '<div style="margin-bottom:12px">' + segmented("history-filter", [["all", t3("filterAll")], ["practice", t3("modePractice")], ["live", t3("modeLive")]], filter) + "</div>";
    }
    var pill = function (d) { return '<span class="pill tnum' + (d > 0 ? " over" : "") + '">' + fmtDiff(d) + "</span>"; };
    html += '<div class="stats"><div class="card stat"><div class="label">' + esc(t("statRuns")) + '</div><div class="v">' + st.runCount + '</div></div><div class="card stat"><div class="label">' + esc(t("statOnTarget")) + '</div><div class="v">' + st.onTarget + "</div></div>" +
      '<div class="card stat"><div class="label">' + esc(f("statAverage")(Math.min(RECENT, runs.length))) + '</div><div style="margin-top:8px">' + (runs.length ? pill(st.avgDiff) : "") + "</div></div>" +
      '<div class="card stat"><div class="label">' + esc(t("statBest")) + '</div><div style="margin-top:8px">' + (st.best ? pill(runDiff(st.best)) : "") + "</div></div></div>";
    if (runs.length >= 2) {
      // Trend: last runs as bars around the plan line (up = over, down = under)
      var last = runs.slice(0, 12).reverse(), maxAbs = Math.max(10, Math.max.apply(null, last.map(function (r) { return Math.abs(runDiff(r)); })));
      html += '<div class="section"><div class="label">' + esc(t("trendTitle")) + '</div><div class="card bars">' + last.map(function (r) {
        var d = runDiff(r), h = Math.max(3, Math.abs(d) / maxAbs * 45);
        // Up from the middle line when over, down when under
        return '<span><i title="' + fmtDiff(d) + '" style="height:' + h + "%;background:" + (d > 0 ? "var(--red)" : "var(--green)") + ";" + (d > 0 ? "bottom:50%" : "top:50%") + '"></i></span>';
      }).join("") + "</div></div>";
    }
    // A meeting's times come from the workbook, so there are no suggestions to change them
    if (!meeting && st.segments.some(function (x) { return x.suggested != null; })) {
      html += '<div class="section"><div class="label">' + esc(t("suggestionsTitle")) + '</div><div class="card" style="padding:14px">' + st.segments.filter(function (x) { return x.suggested != null; }).map(function (x) {
        return "<p style='margin:0 0 10px'><b>" + esc(x.seg.title) + "</b><br><span class='sub small'>" + esc((x.avg > 0 ? f("suggestOver") : f("suggestUnder"))(fmt(x.seg.targetSeconds + x.avg), fmt(x.suggested))) + "</span></p>";
      }).join("") + '<p class="sub small" style="margin:0">' + esc(t("suggestionsNote")) + "</p></div></div>";
    }
    // The midweek parts change every week, so averages per part only make sense for speeches and the weekend meeting
    if (!meeting || p.meeting.kind === "weekend") {
      html += '<div class="section"><div class="label">' + esc(t("segmentAveragesTitle")) + '</div><div class="card">' + st.segments.map(function (x) {
        return '<div class="runrow" style="cursor:default"><span class="d">' + esc(x.seg.title) + '</span><span class="sub small tnum">' + fmt(x.seg.targetSeconds) + "</span>" + (x.runs ? pill(x.avg) : "") + "</div>";
      }).join("") + "</div></div>";
    }
    html += '<div class="section"><div class="label">' + esc(t("runsTitle")) + '</div><div class="card">' + runs.map(function (r) {
      var open = ui.expandedRun === r.id;
      var name = meeting && r.planTitle ? '<br><span class="sub small">' + esc(r.planTitle) + "</span>" : "";
      return '<div class="runrow" data-a="toggle-run" data-id="' + esc(r.id) + '"><span class="d">' + esc(fmtDate(r.finishedAt)) + (r.live && !meeting ? ' <span class="tag">' + esc(t3("liveBadge")) + "</span>" : "") +
        name + '<br><span class="sub small tnum">' + fmt(runTotal(r, "actual")) + "</span></span>" + pill(runDiff(r)) + "</div>" +
        (open ? '<div class="rundetail"><div class="sumbox">' + summaryHtml(buildSummary(r, previousRun(r))) + "</div>" + r.segments.map(function (x) { return "<div><span>" + esc(x.title) + '</span><span class="tnum">' + fmt(x.actual) + '</span><span class="tnum sub">' + fmtDiff(x.actual - x.target) + "</span></div>"; }).join("") +
          '<div style="justify-content:flex-end"><button class="tbtn sub" data-a="delete-run" data-id="' + esc(r.id) + '">' + esc(t("deleteRun")) + '</button><button class="tbtn" data-a="share-run" data-id="' + esc(r.id) + '">' + esc(t("shareReport")) + "</button></div></div>" : "");
    }).join("") + '</div><button class="tbtn sub" data-a="clear-history" style="margin-top:10px">' + esc(t("clearHistory")) + "</button></div>";
    root.innerHTML = html + "</div>";
  }

  // --- Dialogs ---------------------------------------------------------------------
  function importChoice() {
    var d = dialog({ title: t("importTitle"), noFocus: true,
      body: '<button class="choice" id="c-file">' + icon("doc") + "<span><b>" + esc(t("importFromFile")) + '</b><br><span class="sub small">' + esc(t3("importFileDesc")) + "</span></span></button>" +
        '<button class="choice" id="c-paste">' + icon("paste") + "<span><b>" + esc(t("importPaste")) + '</b><br><span class="sub small">' + esc(t3("importPasteOnly")) + "</span></span></button>" +
        '<p class="sub small" style="margin:12px 0 0">' + esc(t3("importDropFile")) + "</p>",
      actions: [{ label: t("cancel"), cls: "tbtn" }] });
    d.querySelector("#c-file").onclick = function () { closeDialog(); pickFile(); };
    d.querySelector("#c-paste").onclick = function () { closeDialog(); pasteDialog(); };
  }
  function pasteDialog() {
    var d = dialog({ title: t("importTitle"), body: '<label class="field"><span>' + esc(t3("importPasteHint")) + '</span><textarea id="paste"></textarea></label>',
      actions: [{ label: t("cancel"), cls: "tbtn" }, { label: t("importLabel"), id: "paste-ok", onClick: function () {
        var text = document.getElementById("paste").value;
        if (!text.trim()) return;
        closeDialog();
        if (!importText(text)) toast(t3("importPasteOnly"));
      } }] });
    return d;
  }
  function quickDialog() {
    var minutes = 20;
    var d = dialog({ title: t("quickTimer"), body: '<div class="chips">' + QUICK_OPTIONS.map(function (m) { return '<button class="chip" data-m="' + m + '">' + m + " min</button>"; }).join("") +
      '</div><label class="field"><span>' + esc(t("quickMinutesLabel")) + '</span><input id="qm" inputmode="numeric" value="20" maxlength="3"></label>',
      actions: [{ label: t("cancel"), cls: "tbtn" }, { label: t("start"), id: "q-ok", onClick: function () { if (minutes) { closeDialog(); startQuick(minutes); } } }] });
    var input = d.querySelector("#qm");
    function sync() {
      var v = parseInt(input.value, 10); minutes = v >= 1 && v <= 600 ? v : 0;
      d.querySelectorAll("[data-m]").forEach(function (c) { c.classList.toggle("on", parseInt(c.dataset.m, 10) === minutes); });
      document.getElementById("q-ok").disabled = !minutes;
    }
    input.oninput = function () { input.value = input.value.replace(/\D/g, "").slice(0, 3); sync(); };
    d.querySelectorAll("[data-m]").forEach(function (c) { c.onclick = function () { input.value = c.dataset.m; sync(); }; });
    sync();
  }
  function notesDialog() {
    var d = dialog({ icon: "notes", title: t("patchNotes"), body: '<div class="notes"><div class="busy"><div class="spin"></div><span>' + esc(t("notesLoading")) + "</span></div></div>",
      actions: [{ label: t("viewOnGitHub"), cls: "tbtn", onClick: function () { open(RELEASES, "_blank", "noopener"); } }, { label: t("close"), cls: "btn" }] });
    fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=15", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (list) {
        var box = d.querySelector(".notes"); if (!box) return;
        box.innerHTML = list.filter(function (r) { return !r.draft && !r.prerelease; }).map(function (r) {
          var v = String(r.tag_name || "").replace(/^v/i, "");
          return '<div class="rel"><h4>' + esc(f("version")(v)) + (v === APP_VERSION ? '<span class="tag">' + esc(t("yourVersion")) + "</span>" : "") + '</h4><div class="sub small">' + esc((r.published_at || "").slice(0, 10)) +
            "</div><p>" + esc(plainNotes(notesFor(r.body || "", lang)) || t("noNotes")) + "</p></div>";
        }).join("") || esc(t("noNotes"));
      })
      .catch(function () { var box = d.querySelector(".notes"); if (box) box.textContent = t("notesFailed"); });
  }
  /**
   * Release notes can have one section per language, each starting with a line like <!-- no -->
   * (invisible on GitHub). Picks this language, then English, then the first; "---" lines are dropped.
   */
  function notesFor(md, code) {
    var sections = {}, order = [], cur = null;
    String(md).split(/\r?\n/).forEach(function (line) {
      var m = /^\s*<!--\s*(?:lang\s*[:=]\s*)?([a-zA-Z]{2})\s*-->\s*$/.exec(line);
      if (m) { var c = m[1].toLowerCase(); if (c === "nb" || c === "nn") c = "no"; if (!sections[c]) { sections[c] = []; order.push(c); } cur = sections[c]; return; }
      if (cur) cur.push(line);
    });
    if (!order.length) return String(md);
    return (sections[code] || sections.en || sections[order[0]]).filter(function (l) { return !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l); }).join("\n").trim();
  }
  function plainNotes(md) {
    return md.split("\n").map(function (l) { return l.trim().replace(/^#{1,6}\s*/, "").replace(/^[*-]\s+/, "• ").replace(/\*\*|__/g, ""); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function feedbackDialog() {
    var d = dialog({ icon: "feedback", title: t("feedback"), noFocus: true,
      body: '<p class="sub small" style="margin-top:0">' + esc(t("feedbackText")) + "</p>" + [["bug", "feedbackBug"], ["bulb", "feedbackIdea"], ["chat", "feedbackOther"]].map(function (k) {
        return '<button class="choice" data-fb="' + k[1] + '">' + icon(k[0]) + "<b>" + esc(t(k[1])) + "</b></button>"; }).join(""),
      actions: [{ label: t("cancel"), cls: "tbtn" }] });
    d.querySelectorAll("[data-fb]").forEach(function (b) {
      b.onclick = function () {
        closeDialog();
        var subject = "Speech Split: " + t(b.dataset.fb);
        var body = t("feedbackDescribe") + "\n\n\n\n---\nSpeech Split " + APP_VERSION + " (web) · " + navigator.userAgent;
        location.href = "mailto:" + FEEDBACK_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      };
    });
  }
  // --- Introduction (first start) and "what's new" (first start of a new version) ----------
  var TUTORIAL = [["timer", "tut1"], ["next", "tut2"], ["school", "tut3"], ["groups", "tut4"], ["folder", "tut5"]];
  function tutorial() {
    var i = 0;
    var d = dialog({ noFocus: true,
      body: '<div class="tut" id="tut">' + TUTORIAL.map(function (c) {
        return '<section><div class="tut-ic">' + icon(c[0]) + "</div><h3>" + esc(t3(c[1] + "Title")) + "</h3><p>" + esc(t3(c[1] + "Text")) + "</p></section>";
      }).join("") + '</div><div class="dots">' + TUTORIAL.map(function (_, k) { return '<i data-dot="' + k + '"></i>'; }).join("") + "</div>",
      actions: [{ label: t3("tutSkip"), cls: "tbtn", id: "tut-skip" }, { label: t3("tutNext"), id: "tut-next", onClick: function () {
        if (i >= TUTORIAL.length - 1) { closeDialog(); return; }
        go_(i + 1);
      } }],
      onClose: function () { data.settings.tutorialSeen = true; save(); } });
    d.classList.add("tutorial");
    var track = d.querySelector("#tut");
    var moving = 0; // while the buttons scroll the cards, the scroll position isn't the card yet
    function go_(k) {
      i = Math.max(0, Math.min(TUTORIAL.length - 1, k)); moving = Date.now();
      track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      sync();
    }
    function sync() {
      if (Date.now() - moving > 600) i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); // swiped by hand
      d.querySelectorAll("[data-dot]").forEach(function (el) { el.classList.toggle("on", +el.dataset.dot === i); });
      var last = i >= TUTORIAL.length - 1;
      d.querySelector("#tut-next").textContent = last ? t3("tutDone") : t3("tutNext");
      d.querySelector("#tut-skip").style.visibility = last ? "hidden" : "";
    }
    track.addEventListener("scroll", function () { requestAnimationFrame(sync); });
    d.querySelectorAll("[data-dot]").forEach(function (el) { el.onclick = function () { go_(+el.dataset.dot); }; });
    sync();
  }
  function whatsNew() {
    dialog({ icon: "sparkle", title: t3("whatsNewTitle")(APP_VERSION), noFocus: true,
      body: '<ul class="news">' + t3("whatsNewItems").split("\n").map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>",
      actions: [{ label: t3("allPatchNotes"), cls: "tbtn", onClick: function () { closeDialog(); notesDialog(); } }, { label: t3("ok"), cls: "btn" }] });
  }
  /** New users get the introduction; people updating from an older version get "what's new". */
  function startupDialogs() {
    var st = data.settings;
    if (ui.screen === "timer") return; // a speech is running: show it next time
    if (!hadData && !st.tutorialSeen) tutorial();
    else if (st.lastSeenVersion !== APP_VERSION) { st.tutorialSeen = true; whatsNew(); }
    st.lastSeenVersion = APP_VERSION; save();
  }
  function deleteDialog(p) {
    confirmDialog(f("deleteTitle")(p.title), p.archived ? t("cannotBeUndone") : t("deleteForeverText"), t("delete"), function () { deletePlan(p); render(); }, true,
      p.archived ? [] : [{ label: t("archiveAction"), cls: "tbtn", onClick: function () { closeDialog(); replacePlan(p.id, function (x) { x.archived = true; return x; }); toast(t("archived")); render(); } }]);
  }

  // --- Events ------------------------------------------------------------------------
  var actions = {
    "tab-library": function () { ui.folder = null; backToLibrary(); },
    "meeting": openMeeting,
    "open-folder": function (el) { ui.folder = el.dataset.id; go("library"); },
    "folder-back": function () { ui.folder = null; go("library"); },
    "new-folder": function () { folderDialog(null, function (f) { ui.folder = f.id; go("library"); }); },
    "folder-menu": function (el) {
      var f = folderById(ui.folder); if (!f) return;
      menu(el, [
        { icon: "edit", text: t3("renameFolder"), onClick: function () { folderDialog(f); } },
        { icon: "del", text: t3("deleteFolder"), onClick: function () { deleteFolderDialog(f); } },
      ]);
    },
    "run-mode": function (el) { data.settings.runMode = el.dataset.v; save(); render(); },
    "drill": drillDialog,
    "drill-again": function () { if (ui.drill) startDrill(ui.drill.planId, ui.drill.index, ui.drill.attempts); },
    "history-filter": function (el) { ui.historyFilter = el.dataset.v; render(); },
    "meeting-kind": function (el) { data.settings.meetingKind = el.dataset.v; save(); render(); },
    "meeting-lang": function (el) {
      var cur = meetingLang();
      menu(el, [{ label: t3("meetingLanguage") }].concat([["no", "Norsk"], ["en", "English"], ["de", "Deutsch"]].map(function (o) {
        return { radio: cur === o[0], text: o[1], onClick: function () { data.settings.meetingLang = o[0]; save(); fetchMeetings(o[0]); render(); } };
      })));
    },
    "part-toggle": function (el) { ui.openPart = ui.openPart === el.dataset.id ? null : el.dataset.id; render(); },
    "sub-add": function () {
      var c = openPart(); if (!c) return;
      // Gets the time that's left of the part (at least a minute)
      var left = c.seg.targetSeconds - sum(c.subs.map(function (x) { return x.targetSeconds; }));
      setSubs(c.plan, c.seg, c.subs.concat([{ id: newId(), title: t3("subpartNew"), targetSeconds: left > 0 ? left : 60 }]));
      render();
      var ins = root.querySelectorAll('[data-in="sub-title"]'); if (ins.length) { ins[ins.length - 1].focus(); ins[ins.length - 1].select(); }
    },
    "sub-del": function (el) { var c = openPart(); if (!c) return; setSubs(c.plan, c.seg, c.subs.filter(function (_, i) { return i !== +el.dataset.i; })); render(); },
    "sub-clear": function () { var c = openPart(); if (!c) return; setSubs(c.plan, c.seg, []); render(); },
    "sub-speech": subSpeechDialog,
    "meeting-retry": function () { fetchMeetings(meetingLang(), true); render(); },
    "week-prev": function () { ui.weekOffset--; ui.openPart = null; render(); },
    "week-next": function () { ui.weekOffset++; ui.openPart = null; render(); },
    "week-now": function () { ui.weekOffset = 0; ui.openPart = null; render(); },
    // The timer runs the meeting with every split part replaced by its sub-parts
    "meeting-start": function () { startMeetingAt(0); },
    "meeting-join": function () { joinDialog(); },
    "meeting-start-time": function (el) { meetingStartDialog(el.dataset.kind); },
    "meeting-history": function () {
      ui.plan = chosenMeeting() || (data.settings.meetingKind === "weekend" ? weekendPlan(meetingLang()) : { id: MIDWEEK_ID, title: t3("meetingMidweek"), segments: [], meeting: { kind: "midweek", buffer: MIDWEEK_BUFFER } });
      ui.expandedRun = null; go("history");
    },
    "whats-new": whatsNew,
    "tutorial": tutorial,
    "tab-settings": function () { ui.plan = null; go("settings"); },
    "back-library": backToLibrary,
    "archive": function () { go("archive"); },
    "new": createNew,
    "quick": quickDialog,
    "import": importChoice,
    "hide-install": function () { data.settings.installHintHidden = true; save(); render(); },
    "open": function (el) { var p = planById(el.dataset.id); if (p) openPlan(p); },
    "plan-menu": function (el) {
      var p = planById(el.dataset.id); if (!p) return;
      menu(el, [
        { icon: "edit", text: t("edit"), onClick: function () { startEditing(p, "library"); } },
        { icon: "copy", text: t3("duplicate"), onClick: function () { duplicatePlan(p); } },
        { icon: "share", text: t("export"), onClick: function () { exportDialog(p); } },
        { icon: "move", text: t3("moveToFolder"), onClick: function () { moveMenu(el, p); } },
        { icon: "archive", text: t("archiveAction"), onClick: function () { replacePlan(p.id, function (x) { x.archived = true; return x; }); toast(t("archived")); render(); } },
        { icon: "del", text: t("delete"), onClick: function () { deleteDialog(p); } },
      ]);
    },
    "sort": function (el) {
      var cur = data.settings.speechSort;
      menu(el, [{ label: t("sortTitle") }].concat([["LAST_USED", "sortLastUsed"], ["CREATED", "sortCreated"], ["NAME", "sortName"]].map(function (o) {
        return { radio: cur === o[0], text: t(o[1]), onClick: function () { data.settings.speechSort = o[0]; save(); render(); } };
      })));
    },
    "restore": function (el) { replacePlan(el.dataset.id, function (x) { x.archived = false; return x; }); toast(t("restored")); render(); },
    "delete": function (el) { var p = planById(el.dataset.id); if (p) deleteDialog(p); },
    "set": function (el) { data.settings[el.dataset.k] = JSON.parse(el.dataset.v); save(); render(); },
    "toggle": function (el) { var k = el.dataset.k; data.settings[k] = !data.settings[k]; save(); render(); if (k === "vibrateAlerts" && data.settings[k] && navigator.vibrate) navigator.vibrate(180); },
    "notes": notesDialog,
    "feedback": feedbackDialog,
    "edit-back": function () { if (hasUnsavedEdits()) confirmDialog(t("discardTitle"), t("discardText"), t("discard"), cancelEditing, true); else cancelEditing(); },
    "seg-del": function (el) { ui.plan.segments.splice(+el.dataset.i, 1); render(); },
    "seg-up": function (el) { moveSeg(+el.dataset.i, -1); },
    "seg-down": function (el) { moveSeg(+el.dataset.i, 1); },
    "seg-add": function () { ui.plan.segments.push({ id: newId(), title: t("defaultNewSegment"), targetSeconds: 120 }); render(); var ins = root.querySelectorAll('[data-in="seg-title"]'); if (ins.length) ins[ins.length - 1].focus(); },
    "save": saveEdit,
    "start": startTimer,
    "edit-active": function () { startEditing(ui.plan, "ready"); },
    "export-active": function () { if (ui.plan) exportDialog(ui.plan); },
    "export-library": function () { exportDialog(null); },
    "history": function () { ui.expandedRun = null; ui.historyFilter = "all"; go("history"); },
    "close-history": function () { if (ui.plan && ui.plan.meeting) { ui.plan = null; go("meeting"); } else go(ui.plan ? "ready" : "library"); },
    "toggle-run": function (el) { ui.expandedRun = ui.expandedRun === el.dataset.id ? null : el.dataset.id; render(); },
    "delete-run": function (el) { data.runs = data.runs.filter(function (r) { return r.id !== el.dataset.id; }); save(); render(); },
    "share-run": function (el) { var r = data.runs.filter(function (x) { return x.id === el.dataset.id; })[0]; if (r) share(report(r), t("shareReport")); },
    "clear-history": function () { confirmDialog(t("clearHistoryTitle"), t("cannotBeUndone"), t("delete"), function () { var id = ui.plan.id; data.runs = data.runs.filter(function (r) { return r.planId !== id; }); save(); render(); }, true); },
    "pause": togglePause,
    "next": function () { if (navigator.vibrate && !isIos()) navigator.vibrate(15); next(); },
    "undo": previous,
    "stop": requestStop,
    "stop-now": stopTimer,
    "lectern": function () { data.settings.lecternMode = !data.settings.lecternMode; save(); render(); },
    "share-report": function () { var r = snapshot(); if (r) share(report(r), t("shareReport")); },
  };
  function moveSeg(i, dir) {
    var segs = ui.plan.segments, j = i + dir;
    if (j < 0 || j >= segs.length) return;
    var x = segs.splice(i, 1)[0]; segs.splice(j, 0, x); render();
  }
  root.addEventListener("click", function (e) {
    var el = e.target.closest("[data-a]");
    if (!el || !root.contains(el)) return;
    if (el.dataset.a === "open" && e.target.closest('[data-a="plan-menu"]')) return;
    var fn = actions[el.dataset.a];
    if (fn) { e.preventDefault(); fn(el); }
  });
  root.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches('.plan, .switchrow, .folder')) { e.preventDefault(); e.target.click(); }
  });
  root.addEventListener("input", function (e) {
    var el = e.target, k = el.dataset && el.dataset.in;
    if (!k) return;
    if (ui.screen === "meeting") {
      // Sub-parts are saved as they're typed; only the sums are redrawn, so the field keeps the keyboard
      var c = openPart(), x = c && c.subs[+el.dataset.i];
      if (!x) return;
      if (k === "sub-title") x.title = el.value;
      else if (k === "sub-time") x.targetSeconds = parseTime(el.value);
      setSubs(c.plan, c.seg, c.subs);
      meetingTotals(c.plan);
      return;
    }
    if (ui.screen !== "edit") return;
    var p = ui.plan;
    if (k === "buffer") {
      var b = parseTime(el.value);
      if (b) p.buffer = b; else delete p.buffer;
      var eb = document.getElementById("eq-buffer"); if (eb) eb.textContent = "= " + fmt(b);
      return;
    }
    if (k === "title") p.title = el.value;
    else if (k === "seg-title") p.segments[+el.dataset.i].title = el.value;
    else if (k === "seg-time") {
      var secs = parseTime(el.value);
      p.segments[+el.dataset.i].targetSeconds = secs;
      var eq = document.getElementById("eq-" + el.dataset.i); if (eq) eq.textContent = "= " + fmt(secs);
    }
    var sm = document.getElementById("edit-summary"); if (sm) sm.textContent = summaryOf(p);
  });

  // Keyboard and presentation clicker on the timer (like the Windows app)
  var lastNext = 0;
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (menuEl) { closeMenu(); return; } if (dialogEl) { closeDialog(); return; } }
    if (ui.screen !== "timer" || dialogEl || e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    if (k === " ") { e.preventDefault(); if (!isFinished()) togglePause(); }
    else if (k === "ArrowRight" || k === "PageDown" || k === "Enter") {
      e.preventDefault();
      var now = Date.now(); if (now - lastNext > 400) next(); lastNext = now;
    }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace") { e.preventDefault(); previous(); }
    else if (k === "f" || k === "F") { if (!isFinished()) actions.lectern(); }
  });

  // Drag and drop a document anywhere (not while timing)
  var dragDepth = 0, dropEl = null;
  function hasFiles(e) { return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0; }
  document.addEventListener("dragenter", function (e) {
    if (!hasFiles(e) || ui.screen === "timer") return;
    e.preventDefault(); dragDepth++;
    if (!dropEl) { dropEl = document.createElement("div"); dropEl.className = "drop"; dropEl.textContent = t("dropHere"); document.body.appendChild(dropEl); }
  });
  document.addEventListener("dragover", function (e) { if (hasFiles(e) && ui.screen !== "timer") e.preventDefault(); });
  document.addEventListener("dragleave", function () { if (--dragDepth <= 0 && dropEl) { dropEl.remove(); dropEl = null; dragDepth = 0; } });
  document.addEventListener("drop", function (e) {
    if (dropEl) { dropEl.remove(); dropEl = null; } dragDepth = 0;
    if (!hasFiles(e) || ui.screen === "timer") return;
    e.preventDefault();
    if (ui.screen === "edit" && hasUnsavedEdits()) return;
    if (ui.screen === "timer") return;
    var file = e.dataTransfer.files[0];
    if (file) importFile(file);
  });

  // Confetti for a perfect finish (silent, like the app)
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector("canvas.confetti")) return;
    var c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c);
    var ctx = c.getContext("2d"), dpr = devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    var cs = getComputedStyle(document.documentElement);
    var cols = ["--green", "--blue", "--amber", "--red"].map(function (v) { return cs.getPropertyValue(v).trim(); }).concat(["#7A5BC7", "#1E9AA0"]);
    var parts = [];
    for (var i = 0; i < 160; i++) parts.push({ x: Math.random() * W, y: -Math.random() * H * 0.6 - 10, vx: (Math.random() - 0.5) * 60, vy: H * (0.28 + Math.random() * 0.3),
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12, w: 6 + Math.random() * 6, h: 10 + Math.random() * 8, c: cols[i % cols.length] });
    var t0 = performance.now(), dur = 4.5;
    (function frame(now) {
      var tt = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, Math.min(1, dur - tt));
      parts.forEach(function (p) {
        var x = p.x + p.vx * tt + Math.sin(p.r + tt * 4) * 12, y = p.y + p.vy * tt, k = 0.35 + 0.65 * Math.abs(Math.cos(p.r + tt * 5));
        ctx.save(); ctx.translate(x, y); ctx.rotate(p.r + p.vr * tt); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h * k / 2, p.w, p.h * k); ctx.restore();
      });
      if (!c.isConnected) { ui.celebrating = false; return; }
      if (tt < dur) requestAnimationFrame(frame); else { c.remove(); ui.celebrating = false; }
    })(t0);
  }

  // Warn before closing the tab in the middle of editing
  addEventListener("beforeunload", function (e) { if (hasUnsavedEdits()) { e.preventDefault(); e.returnValue = ""; } });

  // --- Start ------------------------------------------------------------------------
  load();
  if (data.subparts && pruneSubs()) save();
  lang = resolveLang();
  if (restoreRun()) { afterChange(); setTimeout(function () { toast(t("restoredRun")); }, 400); }
  render();
  startupDialogs();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  // For debugging in the console, and for the shared test cases (tools/vectors_web_test.js)
  window.SpeechSplitWeb = { data: data, E: E, ui: ui,
    fn: { parseTime: parseTime, fmt: fmt, fmtDiff: fmtDiff, timeForInput: timeForInput, verdict: verdict, runDiff: runDiff, bufferUsed: bufferUsed, weekLabel: weekLabel,
      parseClock: parseClock, startMeetingAt: startMeetingAt, duplicatePlan: duplicatePlan, deletePlan: deletePlan, saveEdit: saveEdit, scheduleDiff: function () { return lastSchedule; } } };
})();
