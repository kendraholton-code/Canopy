/* GENERATED from core/ by scripts/build.js */
// ---- core/00-util.js ----
/*
 * Canopy core — shared engine code.
 * Runs unchanged in Google Apps Script (V8), Node.js (tests/local server) and the browser.
 * Every core file attaches to one global namespace: Canopy.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = (C.util = {});

  U.str = function (v) {
    if (v === null || v === undefined) return '';
    if (v instanceof Date) return v.toISOString();
    return String(v).trim();
  };

  /** Normalise free text for matching (case/whitespace/punctuation-insensitive). */
  U.norm = function (v) {
    return U.str(v)
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\b(the|inc|llc|nfp)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  U.normEmail = function (v) {
    return U.str(v).toLowerCase();
  };

  U.isEmail = function (v) {
    return /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i.test(U.str(v));
  };

  /** Only http(s) URLs are ever published or linked. */
  U.isHttpUrl = function (v) {
    return /^https?:\/\/[^\s<>"']+\.[^\s<>"']+$/i.test(U.str(v));
  };

  U.safeUrl = function (v) {
    var s = U.str(v);
    return U.isHttpUrl(s) ? s : '';
  };

  U.yes = function (v) {
    if (v === true) return true;
    var s = U.str(v).toLowerCase();
    return s === 'yes' || s === 'true' || s === 'y' || s === '1' || s === 'on';
  };

  U.yn = function (v) {
    return U.yes(v) ? 'yes' : 'no';
  };

  U.clip = function (v, max) {
    var s = U.str(v);
    return s.length > max ? s.slice(0, max) : s;
  };

  U.slug = function (v) {
    return U.norm(v).replace(/ /g, '-').slice(0, 40) || 'item';
  };

  U.makeId = function (prefix, ctx) {
    var raw = ctx && ctx.uuid ? ctx.uuid() : String(Math.random()).slice(2) + Date.now();
    return prefix + '-' + String(raw).replace(/[^a-z0-9]/gi, '').slice(0, 10).toLowerCase();
  };

  U.nowIso = function (ctx) {
    return (ctx && ctx.now ? ctx.now() : new Date()).toISOString();
  };

  U.parseJson = function (s, fallback) {
    try {
      return JSON.parse(s);
    } catch (e) {
      return fallback;
    }
  };

  U.list = function (v) {
    if (Array.isArray(v)) return v.map(U.str).filter(Boolean);
    return U.str(v)
      .split(/[;\n]|,(?![^(]*\))/)
      .map(function (x) {
        return x.trim();
      })
      .filter(Boolean);
  };

  /* ---------------- SHA-256 (portable, synchronous) ---------------- */
  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  function utf8(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00);
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  U.sha256 = function (str) {
    var bytes = utf8(String(str));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var s = 7; s >= 0; s--) bytes.push(s >= 4 ? 0 : (bitLen >>> (s * 8)) & 0xff);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var W = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (var t = 0; t < 16; t++) {
        W[t] = (bytes[off + 4 * t] << 24) | (bytes[off + 4 * t + 1] << 16) | (bytes[off + 4 * t + 2] << 8) | bytes[off + 4 * t + 3];
      }
      for (t = 16; t < 64; t++) {
        var x = W[t - 15], y = W[t - 2];
        var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
        var s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (v) {
      return ('00000000' + (v >>> 0).toString(16)).slice(-8);
    }).join('');
  };

  U.newToken = function (ctx) {
    var a = ctx && ctx.uuid ? ctx.uuid() : String(Math.random());
    var b = ctx && ctx.uuid ? ctx.uuid() : String(Math.random());
    return U.sha256(a + ':' + b + ':' + Date.now()).slice(0, 32);
  };

  U.tokenHash = function (token) {
    return U.sha256('canopy-token:' + U.str(token));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/10-time.js ----
/*
 * Time handling. Canopy is a DeKalb County, Illinois coalition: every stored time is
 * local wall-clock time in America/Chicago ("10:00" on "2027-03-13") and is converted
 * to an absolute instant only when needed. This keeps 10 a.m. at 10 a.m. across
 * daylight-saving changes.
 *
 * The US rule (since 2007) is implemented directly so results do not depend on the
 * runtime's time-zone database: DST starts the 2nd Sunday of March at 02:00 local and
 * ends the 1st Sunday of November at 02:00 local.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var T = (C.time = {});
  T.TZ = 'America/Chicago';

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }
  T.pad = pad;

  /** Day of week (0=Sunday) for a calendar date, timezone-independent. */
  T.weekday = function (y, m, d) {
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  };

  /** n-th (1-based) given weekday of a month. */
  T.nthWeekday = function (y, m, weekday, n) {
    var first = T.weekday(y, m, 1);
    return 1 + ((weekday - first + 7) % 7) + (n - 1) * 7;
  };

  T.isChicagoDst = function (y, m, d, hh) {
    hh = hh || 0;
    if (m < 3 || m > 11) return false;
    if (m > 3 && m < 11) return true;
    if (m === 3) {
      var start = T.nthWeekday(y, 3, 0, 2);
      return d > start || (d === start && hh >= 2);
    }
    var end = T.nthWeekday(y, 11, 0, 1);
    return d < end || (d === end && hh < 2);
  };

  /** UTC offset in minutes (negative west of UTC) for Chicago local wall time. */
  T.chicagoOffset = function (y, m, d, hh) {
    return T.isChicagoDst(y, m, d, hh) ? -300 : -360;
  };

  T.parseDate = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCMonth() !== mo - 1) return null;
    return { y: y, m: mo, d: d };
  };

  T.parseTime = function (s) {
    var str = String(s || '').trim().toLowerCase();
    var m = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(a\.?m\.?|p\.?m\.?)?$/.exec(str);
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (m[3]) {
      var pm = m[3].charAt(0) === 'p';
      if (h === 12) h = pm ? 12 : 0;
      else if (pm) h += 12;
    }
    if (h > 23 || mi > 59) return null;
    return { h: h, mi: mi };
  };

  T.normTime = function (s) {
    var t = T.parseTime(s);
    return t ? pad(t.h) + ':' + pad(t.mi) : '';
  };

  /** "2027-03-13", "10:00" -> "2027-03-13T10:00:00-06:00" */
  T.localToIso = function (date, time) {
    var d = T.parseDate(date);
    var t = T.parseTime(time || '00:00');
    if (!d || !t) return '';
    var off = T.chicagoOffset(d.y, d.m, d.d, t.h);
    var sign = off < 0 ? '-' : '+';
    var a = Math.abs(off);
    return d.y + '-' + pad(d.m) + '-' + pad(d.d) + 'T' + pad(t.h) + ':' + pad(t.mi) + ':00' + sign + pad(Math.floor(a / 60)) + ':' + pad(a % 60);
  };

  T.localToDate = function (date, time) {
    var iso = T.localToIso(date, time);
    return iso ? new Date(iso) : null;
  };

  /** Absolute instant -> Chicago wall-clock {date:'YYYY-MM-DD', time:'HH:MM'} */
  T.toChicago = function (instant) {
    var ms = instant instanceof Date ? instant.getTime() : new Date(instant).getTime();
    // Try CST first, then check whether DST applies at that wall time.
    var guess = new Date(ms - 360 * 60000);
    var y = guess.getUTCFullYear(), m = guess.getUTCMonth() + 1, d = guess.getUTCDate(), h = guess.getUTCHours();
    if (T.isChicagoDst(y, m, d, h)) {
      guess = new Date(ms - 300 * 60000);
    }
    return {
      date: guess.getUTCFullYear() + '-' + pad(guess.getUTCMonth() + 1) + '-' + pad(guess.getUTCDate()),
      time: pad(guess.getUTCHours()) + ':' + pad(guess.getUTCMinutes())
    };
  };

  T.todayChicago = function (now) {
    return T.toChicago(now || new Date()).date;
  };

  /** Second Saturdays starting at (year, month), count months. */
  T.secondSaturdays = function (year, month, count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      var y = year + Math.floor((month - 1 + i) / 12);
      var m = ((month - 1 + i) % 12) + 1;
      out.push(y + '-' + pad(m) + '-' + pad(T.nthWeekday(y, m, 6, 2)));
    }
    return out;
  };

  T.formatLongDate = function (date) {
    var d = T.parseDate(date);
    if (!d) return '';
    return DAYS[T.weekday(d.y, d.m, d.d)] + ', ' + MONTHS[d.m - 1] + ' ' + d.d + ', ' + d.y;
  };

  T.formatShortDate = function (date) {
    var d = T.parseDate(date);
    if (!d) return '';
    return DAYS[T.weekday(d.y, d.m, d.d)].slice(0, 3) + ', ' + MONTHS[d.m - 1].slice(0, 3) + ' ' + d.d;
  };

  T.formatTime = function (time) {
    var t = T.parseTime(time);
    if (!t) return '';
    var h12 = t.h % 12 === 0 ? 12 : t.h % 12;
    return h12 + (t.mi ? ':' + pad(t.mi) : '') + (t.h < 12 ? ' a.m.' : ' p.m.');
  };

  T.zoneLabel = function (date, time) {
    var d = T.parseDate(date);
    var t = T.parseTime(time || '12:00');
    if (!d || !t) return 'Central Time';
    return T.isChicagoDst(d.y, d.m, d.d, t.h) ? 'CDT, Central Time' : 'CST, Central Time';
  };

  /* ---------------- iCalendar ---------------- */
  function icsEscape(s) {
    return String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }
  function fold(line) {
    var out = [];
    while (line.length > 74) {
      out.push(line.slice(0, 74));
      line = ' ' + line.slice(74);
    }
    out.push(line);
    return out.join('\r\n');
  }
  function icsLocal(date, time) {
    return date.replace(/-/g, '') + 'T' + (T.normTime(time) || '00:00').replace(':', '') + '00';
  }

  var VTIMEZONE = [
    'BEGIN:VTIMEZONE',
    'TZID:America/Chicago',
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:-0600',
    'TZOFFSETTO:-0500',
    'TZNAME:CDT',
    'DTSTART:19700308T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:-0500',
    'TZOFFSETTO:-0600',
    'TZNAME:CST',
    'DTSTART:19701101T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
    'END:STANDARD',
    'END:VTIMEZONE'
  ];

  /**
   * items: [{uid, date, start, end, title, description, location, url, cancelled}]
   */
  T.buildIcs = function (items, calName, stampIso) {
    var stamp = (stampIso || new Date().toISOString()).replace(/[-:]/g, '').replace(/\.\d+/, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Canopy//Coalition calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEscape(calName || 'Canopy'), 'X-WR-TIMEZONE:America/Chicago'];
    lines = lines.concat(VTIMEZONE);
    items.forEach(function (it) {
      if (!T.parseDate(it.date)) return;
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + icsEscape(it.uid) + '@canopy');
      lines.push('DTSTAMP:' + stamp);
      lines.push('DTSTART;TZID=America/Chicago:' + icsLocal(it.date, it.start || '00:00'));
      lines.push('DTEND;TZID=America/Chicago:' + icsLocal(it.end_date || it.date, it.end || it.start || '01:00'));
      lines.push('SUMMARY:' + icsEscape(it.title));
      if (it.description) lines.push('DESCRIPTION:' + icsEscape(it.description));
      if (it.location) lines.push('LOCATION:' + icsEscape(it.location));
      if (it.url) lines.push('URL:' + icsEscape(it.url));
      if (it.cancelled) lines.push('STATUS:CANCELLED');
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  };

  /** Google Calendar "add event" link (times given as Chicago local with ctz). */
  T.googleCalendarLink = function (it) {
    var q = [
      'action=TEMPLATE',
      'text=' + encodeURIComponent(it.title || ''),
      'dates=' + icsLocal(it.date, it.start) + '/' + icsLocal(it.end_date || it.date, it.end || it.start),
      'ctz=America%2FChicago'
    ];
    if (it.description) q.push('details=' + encodeURIComponent(it.description));
    if (it.location) q.push('location=' + encodeURIComponent(it.location));
    return 'https://calendar.google.com/calendar/render?' + q.join('&');
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/20-schema.js ----
/*
 * Schema: one table per Google Sheet tab. Column order here is the column order in the
 * Sheet. The PUBLIC allowlist lives in 40-projection.js — anything not explicitly
 * projected there never leaves the private store.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var S = (C.schema = {});

  // Editorial status shared by every publishable table.
  S.STATUS = ['pending', 'draft', 'approved', 'unpublished', 'cancelled', 'archived'];
  S.VERIFICATION = ['unverified', 'self_reported', 'verified'];
  S.VISIBILITY = ['public', 'restricted'];

  var EDITORIAL = ['status', 'visibility', 'verification', 'source_ref', 'demo', 'created_at', 'updated_at', 'updated_by', 'approved_by', 'approved_at', 'steward_note'];

  S.tables = {
    Settings: { key: 'key', columns: ['key', 'value', 'notes'] },
    Roles: { key: 'role', columns: ['role', 'label', 'person_name', 'email', 'backup_email', 'notes'] },
    Meetings: {
      prefix: 'mtg',
      columns: ['id', 'date', 'start_time', 'end_time', 'title', 'checkpoint', 'agenda', 'meet_url', 'decision_needed', 'cancelled_reason', 'format', 'location', 'headsup_sent_at', 'reminder_sent_at'].concat(EDITORIAL)
    },
    Recaps: { prefix: 'rcp', columns: ['id', 'meeting_id', 'title', 'summary', 'decisions', 'next_steps'].concat(EDITORIAL) },
    ActionItems: {
      prefix: 'act',
      columns: ['id', 'meeting_id', 'description', 'owner_display', 'due_date', 'progress', 'next_step', 'group_id', 'source_excerpt'].concat(EDITORIAL)
    },
    Organizations: {
      prefix: 'org',
      columns: ['id', 'name', 'description', 'mission', 'website', 'public_email', 'locality', 'service_area', 'interests', 'offers', 'needs', 'logo_url', 'duplicate_of'].concat(EDITORIAL)
    },
    People: {
      prefix: 'per',
      columns: ['id', 'display_name', 'private_email', 'email_norm', 'locality', 'public_contact', 'directory_consent', 'contact_publish_consent', 'updates_consent', 'interests', 'accessibility_notes', 'duplicate_of', 'trusted_publisher', 'publisher_key_hash'].concat(EDITORIAL)
    },
    Affiliations: {
      prefix: 'aff',
      columns: ['id', 'person_id', 'organization_id', 'org_name_reported', 'role_title', 'authorized_to_represent'].concat(EDITORIAL)
    },
    Events: {
      prefix: 'evt',
      columns: [
        'id', 'title', 'organizer', 'organization_id', 'date', 'start_time', 'end_date', 'end_time', 'venue', 'city', 'county', 'online_url', 'source_url',
        'registration_url', 'relevance', 'cost', 'accessibility', 'submitter_name', 'submitter_email', 'manage_token_hash', 'duplicate_of', 'cancelled_reason', 'category', 'published_via', 'external_id'
      ].concat(EDITORIAL)
    },
    Groups: {
      prefix: 'grp',
      columns: [
        'id', 'slot', 'label', 'label_note', 'purpose', 'group_status', 'enrollment_mode', 'intake', 'capacity', 'convenor_display', 'contact_email', 'backup_email',
        'public_contact', 'meet_url', 'notes_url', 'next_gathering', 'time_expectation', 'current_needs', 'welcome_message', 'room_convention'
      ].concat(EDITORIAL)
    },
    Memberships: {
      prefix: 'mem',
      columns: [
        'id', 'person_id', 'group_id', 'state', 'routing', 'routed_to', 'note', 'share_consent', 'source_submission_id', 'withdraw_token_hash', 'respond_token_hash',
        'resolved_by', 'resolved_at', 'created_at', 'updated_at', 'steward_note'
      ]
    },
    Requests: {
      prefix: 'req',
      columns: ['id', 'kind', 'title', 'description', 'owner_display', 'group_id', 'organization_id', 'progress', 'next_step', 'contact_public'].concat(EDITORIAL)
    },
    Updates: {
      prefix: 'upd',
      columns: ['id', 'meeting_id', 'person_id', 'organization_id', 'display_name', 'org_display', 'update_text', 'upcoming_date', 'ask_offer', 'link', 'publish_consent'].concat(EDITORIAL)
    },
    Submissions: {
      prefix: 'sub',
      columns: ['id', 'received_at', 'type', 'client_id', 'email_norm', 'payload_json', 'outcome', 'record_refs', 'processed_at', 'error']
    },
    Consents: { prefix: 'con', columns: ['id', 'person_id', 'kind', 'value', 'text_shown', 'source_submission_id', 'recorded_at'] },
    Notifications: {
      prefix: 'ntf',
      columns: ['id', 'created_at', 'kind', 'to', 'subject', 'body', 'related', 'dedupe_key', 'status', 'attempts', 'last_attempt_at', 'last_error', 'sent_at', 'escalated']
    },
    Corrections: {
      prefix: 'cor',
      columns: ['id', 'received_at', 'record_ref', 'description', 'proposed_changes', 'requester_name', 'requester_email', 'state', 'resolved_by', 'resolved_at', 'steward_note']
    },
    ChangeSets: { prefix: 'chg', columns: ['id', 'created_at', 'title', 'json', 'state', 'preview', 'applied_by', 'applied_at', 'result'] },
    Topics: {
      prefix: 'top',
      columns: ['id', 'meeting_id', 'kind', 'title', 'details', 'presenter_display', 'suggested_by', 'suggested_by_email', 'org_display', 'minutes'].concat(EDITORIAL)
    },
    Sources: {
      prefix: 'src',
      columns: ['id', 'name', 'feed_url', 'homepage_url', 'organization_id', 'auto_publish', 'default_category', 'default_county', 'default_city', 'active', 'last_fetched_at', 'last_result', 'notes']
    },
    CalendarSync: { key: 'canopy_id', columns: ['canopy_id', 'google_event_id', 'fingerprint', 'synced_at'] },
    Verification: { prefix: 'ver', columns: ['id', 'name_as_heard', 'context', 'source', 'suggested', 'state', 'steward_note'] },
    Audit: { columns: ['at', 'actor', 'action', 'table', 'record_id', 'details'] }
  };

  S.order = Object.keys(S.tables);

  /** Tables a steward edits that carry editorial status. */
  S.editorial = ['Meetings', 'Recaps', 'ActionItems', 'Organizations', 'People', 'Affiliations', 'Events', 'Groups', 'Requests', 'Updates', 'Topics'];

  /** Tables a change set (e.g. from the monthly Claude workflow) may touch. */
  S.changeSetTables = ['Meetings', 'Recaps', 'ActionItems', 'Organizations', 'Affiliations', 'Events', 'Groups', 'Requests', 'Updates', 'Topics', 'Verification'];

  /** Fields a submitter may propose changing through a correction. */
  S.correctable = {
    Events: ['title', 'organizer', 'date', 'start_time', 'end_date', 'end_time', 'venue', 'city', 'county', 'online_url', 'source_url', 'registration_url', 'relevance', 'cost', 'accessibility', 'category'],
    Organizations: ['name', 'description', 'mission', 'website', 'public_email', 'locality', 'service_area', 'interests', 'offers', 'needs', 'logo_url'],
    People: ['display_name', 'locality', 'public_contact', 'interests'],
    Requests: ['title', 'description', 'next_step', 'contact_public'],
    Groups: ['purpose', 'current_needs', 'time_expectation', 'next_gathering', 'public_contact'],
    Recaps: ['summary', 'decisions', 'next_steps'],
    Topics: ['title', 'details'],
    ActionItems: ['description', 'owner_display', 'due_date', 'progress', 'next_step']
  };

  S.columns = function (table) {
    var t = S.tables[table];
    if (!t) throw new Error('Unknown table: ' + table);
    return t.columns;
  };

  S.keyOf = function (table) {
    return S.tables[table].key || 'id';
  };

  /** Role keys used for routing. Unassigned roles are honest gaps, never defaulted to a person. */
  S.ROLES = [
    ['intake_steward', 'Welcomes people with no group yet and handles general interest'],
    ['events_steward', 'Reviews community-calendar submissions'],
    ['directory_steward', 'Reviews organization and people listings'],
    ['facilitator', 'Receives monthly updates and prepares the agenda'],
    ['facilitator_backup', 'Backup facilitator'],
    ['facilitation_team', 'Facilitation team: gets the agenda heads-up before each call (several emails allowed, separated by commas)'],
    ['communications_steward', 'Corrections, recap distribution and reminders'],
    ['exceptions_steward', 'Receives failed-delivery and unassigned-item alerts'],
    ['technical_support', 'Bounded setup and exceptional troubleshooting']
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/30-store.js ----
/*
 * Store interface used by the engine:
 *   list(table) -> [row]          get(table, key) -> row|null
 *   insert(table, row) -> row     update(table, key, patch) -> row
 * Rows are flat objects of strings keyed by schema columns.
 * MemoryStore implements it for tests, the local server and the in-browser demo;
 * apps-script/SheetStore.js implements it on Google Sheets.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var S = C.schema;
  var U = C.util;

  function blankRow(table, obj) {
    var row = {};
    S.columns(table).forEach(function (c) {
      var v = obj && obj[c] !== undefined && obj[c] !== null ? obj[c] : '';
      row[c] = typeof v === 'string' ? v : v === true ? 'yes' : v === false ? 'no' : U.str(v);
    });
    return row;
  }
  C.blankRow = blankRow;

  function MemoryStore(data) {
    this.data = {};
    var self = this;
    S.order.forEach(function (t) {
      self.data[t] = ((data && data[t]) || []).map(function (r) {
        return blankRow(t, r);
      });
    });
  }
  MemoryStore.prototype.list = function (table) {
    S.columns(table);
    return this.data[table].map(function (r) {
      return Object.assign({}, r);
    });
  };
  MemoryStore.prototype.get = function (table, key) {
    var k = S.keyOf(table);
    var found = this.data[table].filter(function (r) {
      return r[k] === key;
    })[0];
    return found ? Object.assign({}, found) : null;
  };
  MemoryStore.prototype.insert = function (table, obj) {
    var row = blankRow(table, obj);
    var k = S.keyOf(table);
    if (row[k] && k !== 'at' && this.get(table, row[k])) throw new Error('Duplicate key ' + table + ':' + row[k]);
    this.data[table].push(row);
    return Object.assign({}, row);
  };
  MemoryStore.prototype.update = function (table, key, patch) {
    var k = S.keyOf(table);
    var cols = S.columns(table);
    for (var i = 0; i < this.data[table].length; i++) {
      if (this.data[table][i][k] === key) {
        var row = this.data[table][i];
        Object.keys(patch).forEach(function (c) {
          if (cols.indexOf(c) >= 0 && c !== k) row[c] = U.str(patch[c] === true ? 'yes' : patch[c] === false ? 'no' : patch[c]);
        });
        return Object.assign({}, row);
      }
    }
    throw new Error('Not found ' + table + ':' + key);
  };
  MemoryStore.prototype.toJSON = function () {
    return this.data;
  };
  C.MemoryStore = MemoryStore;

  /* -------- helpers shared by every store -------- */
  C.settings = function (store) {
    var out = {};
    store.list('Settings').forEach(function (r) {
      out[r.key] = U.str(r.value);
    });
    return out;
  };

  C.setSetting = function (store, key, value, notes) {
    if (store.get('Settings', key)) store.update('Settings', key, { value: value });
    else store.insert('Settings', { key: key, value: value, notes: notes || '' });
  };

  C.roles = function (store) {
    var out = {};
    store.list('Roles').forEach(function (r) {
      out[r.role] = r;
    });
    return out;
  };

  /** Email for a role or '' if unassigned. Never falls back to a named person. */
  C.roleEmail = function (store, role) {
    var r = store.get('Roles', role);
    return r && U.isEmail(r.email) ? U.normEmail(r.email) : '';
  };

  /** All valid emails for a role; the email cell may hold several, separated by commas. */
  C.roleEmails = function (store, role) {
    var r = store.get('Roles', role);
    if (!r) return [];
    return U.str(r.email).split(/[,;\s]+/).filter(U.isEmail).map(U.normEmail);
  };

  C.audit = function (store, ctx, actor, action, table, id, details) {
    store.insert('Audit', {
      at: U.nowIso(ctx),
      actor: actor || 'system',
      action: action,
      table: table || '',
      record_id: id || '',
      details: typeof details === 'string' ? details : JSON.stringify(details || {})
    });
  };

  C.findBy = function (store, table, fn) {
    return store.list(table).filter(fn);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/40-projection.js ----
/*
 * PUBLIC PROJECTION — the access-control boundary.
 * The public snapshot is built here, server-side, from an explicit allowlist of fields.
 * Nothing else in the private store is ever serialised to the public endpoint.
 * Rules:
 *   - only status === 'approved' and visibility !== 'restricted'
 *   - People appear only with directory_consent === 'yes'
 *   - a person's contact appears only with contact_publish_consent === 'yes'
 *   - private_email / submitter_email / contact_email / tokens / notes never appear
 *   - demo rows are labelled and excluded entirely unless Settings.SHOW_DEMO_CONTENT = yes
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var T = C.time;

  function pick(row, fields) {
    var o = {};
    fields.forEach(function (f) {
      o[f] = U.str(row[f]);
    });
    return o;
  }

  C.PUBLIC_FIELDS = {
    Meetings: ['id', 'date', 'start_time', 'end_time', 'title', 'checkpoint', 'agenda'],
    Recaps: ['id', 'meeting_id', 'title', 'summary', 'decisions', 'next_steps', 'approved_at'],
    ActionItems: ['id', 'meeting_id', 'description', 'owner_display', 'due_date', 'progress', 'next_step', 'group_id'],
    Organizations: ['id', 'name', 'description', 'mission', 'website', 'public_email', 'locality', 'service_area', 'interests', 'offers', 'needs', 'logo_url', 'verification'],
    People: ['id', 'display_name', 'locality', 'interests'],
    Events: ['id', 'title', 'organizer', 'organization_id', 'date', 'start_time', 'end_date', 'end_time', 'venue', 'city', 'county', 'online_url', 'source_url', 'registration_url', 'relevance', 'cost', 'accessibility', 'category', 'published_via'],
    Groups: ['id', 'slot', 'label', 'label_note', 'purpose', 'group_status', 'enrollment_mode', 'intake', 'convenor_display', 'public_contact', 'meet_url', 'notes_url', 'next_gathering', 'time_expectation', 'current_needs', 'room_convention'],
    Requests: ['id', 'kind', 'title', 'description', 'owner_display', 'group_id', 'organization_id', 'progress', 'next_step', 'contact_public'],
    Updates: ['id', 'meeting_id', 'display_name', 'org_display', 'update_text', 'upcoming_date', 'ask_offer', 'link']
  };

  C.PUBLIC_SETTINGS = ['SITE_NAME', 'SITE_TAGLINE', 'ORG_FORM_URL', 'SITE_NOTICE', 'CORRECTIONS_EMAIL_PUBLIC', 'SUBMISSIONS_ENABLED', 'PLATFORM_NOTE', 'CAL_NAME', 'CAL_TAGLINE', 'CAL_OWNER_NOTE', 'CAL_NOTICE', 'CAL_CONTACT_EMAIL', 'SITE_URL', 'CALENDAR_URL', 'CALL_PURPOSE', 'CALL_AUDIENCE', 'CALL_FORMAT', 'COALITION_ABOUT', 'FACILITATION_TEAM_PUBLIC'];

  function isPublic(row, showDemo) {
    if (U.str(row.status) !== 'approved') return false;
    if (U.str(row.visibility) === 'restricted') return false;
    if (U.yes(row.demo) && !showDemo) return false;
    return true;
  }
  C.isPublicRow = isPublic;

  function urlFields(o, fields) {
    fields.forEach(function (f) {
      if (f in o) o[f] = U.safeUrl(o[f]);
    });
    return o;
  }

  C.buildPublicSnapshot = function (store, ctx) {
    var settings = C.settings(store);
    var showDemo = U.yes(settings.SHOW_DEMO_CONTENT);
    var mainUrl = U.safeUrl(settings.MAIN_MEET_URL);

    function rows(table) {
      return store.list(table).filter(function (r) {
        return isPublic(r, showDemo);
      });
    }
    function demoFlag(src, o) {
      if (U.yes(src.demo)) o.demo = true;
      return o;
    }

    var orgsById = {};
    var organizations = rows('Organizations').map(function (r) {
      var o = demoFlag(r, urlFields(pick(r, C.PUBLIC_FIELDS.Organizations), ['website', 'logo_url']));
      if (!U.isEmail(o.public_email)) o.public_email = '';
      orgsById[r.id] = o;
      return o;
    });

    var affs = rows('Affiliations');
    var people = rows('People')
      .filter(function (r) {
        return U.yes(r.directory_consent);
      })
      .map(function (r) {
        var o = demoFlag(r, pick(r, C.PUBLIC_FIELDS.People));
        o.public_contact = U.yes(r.contact_publish_consent) ? U.str(r.public_contact) : '';
        o.affiliations = affs
          .filter(function (a) {
            return a.person_id === r.id && orgsById[a.organization_id];
          })
          .map(function (a) {
            return { organization_id: a.organization_id, organization: orgsById[a.organization_id].name, role_title: U.str(a.role_title), verification: U.str(a.verification) };
          });
        return o;
      });

    var meetings = store
      .list('Meetings')
      .filter(function (r) {
        // Scheduled meetings appear once approved; a cancelled meeting stays visible with its reason
        // so nobody turns up to a call that is not happening.
        return (r.status === 'approved' || r.status === 'cancelled') && r.visibility !== 'restricted' && (!U.yes(r.demo) || showDemo);
      })
      .map(function (r) {
        var o = demoFlag(r, pick(r, ['id', 'date', 'start_time', 'end_time', 'title', 'checkpoint', 'agenda', 'location']));
        o.format = ['in_person', 'hybrid'].indexOf(U.str(r.format)) >= 0 ? U.str(r.format) : 'online';
        o.cancelled = r.status === 'cancelled';
        o.cancelled_reason = o.cancelled ? U.str(r.cancelled_reason) : '';
        o.join_url = o.cancelled || o.format === 'in_person' ? '' : U.safeUrl(r.meet_url) || mainUrl;
        o.start_iso = T.localToIso(r.date, r.start_time);
        o.end_iso = T.localToIso(r.date, r.end_time);
        o.zone = T.zoneLabel(r.date, r.start_time);
        return o;
      })
      .sort(function (a, b) {
        return a.start_iso < b.start_iso ? -1 : 1;
      });

    var events = rows('Events')
      .map(function (r) {
        var o = demoFlag(r, urlFields(pick(r, C.PUBLIC_FIELDS.Events), ['online_url', 'source_url', 'registration_url']));
        o.start_iso = T.localToIso(r.date, r.start_time || '00:00');
        o.end_iso = T.localToIso(r.end_date || r.date, r.end_time || r.start_time || '23:59');
        o.is_online = !!o.online_url;
        return o;
      })
      .sort(function (a, b) {
        return a.start_iso < b.start_iso ? -1 : 1;
      });

    var groups = rows('Groups')
      .map(function (r) {
        var o = demoFlag(r, urlFields(pick(r, C.PUBLIC_FIELDS.Groups), ['meet_url', 'notes_url']));
        o.accepting = o.group_status === 'active' && o.intake === 'open';
        o.has_contact = U.isEmail(r.contact_email);
        o.convenor_display = o.convenor_display || 'Not yet assigned';
        return o;
      })
      .sort(function (a, b) {
        return (+a.slot || 99) - (+b.slot || 99);
      });

    var snapshot = {
      generated_at: U.nowIso(ctx),
      timezone: T.TZ,
      demo_content_shown: showDemo,
      live_sending: U.yes(settings.LIVE_SENDING),
      settings: {},
      meetings: meetings,
      recaps: rows('Recaps').map(function (r) {
        return demoFlag(r, pick(r, C.PUBLIC_FIELDS.Recaps));
      }),
      action_items: rows('ActionItems').map(function (r) {
        var o = demoFlag(r, pick(r, C.PUBLIC_FIELDS.ActionItems));
        o.owner_display = o.owner_display || 'Not yet assigned';
        return o;
      }),
      organizations: organizations,
      people: people,
      events: events,
      groups: groups,
      requests: rows('Requests').map(function (r) {
        var o = demoFlag(r, pick(r, C.PUBLIC_FIELDS.Requests));
        o.owner_display = o.owner_display || 'Not yet assigned';
        return o;
      }),
      topics: rows('Topics').map(function (r) {
        return demoFlag(r, pick(r, ['id', 'meeting_id', 'kind', 'title', 'details', 'presenter_display', 'org_display', 'minutes']));
      }),
      updates: rows('Updates')
        .filter(function (r) {
          return U.yes(r.publish_consent);
        })
        .map(function (r) {
          return demoFlag(r, urlFields(pick(r, C.PUBLIC_FIELDS.Updates), ['link']));
        })
    };
    C.PUBLIC_SETTINGS.forEach(function (k) {
      snapshot.settings[k] = U.str(settings[k]);
    });
    snapshot.settings.ORG_FORM_URL = U.safeUrl(settings.ORG_FORM_URL);
    snapshot.settings.MAIN_MEET_CONFIGURED = !!mainUrl;
    return snapshot;
  };

  /** Public iCalendar feed: approved, public Canopy meetings and community events only. */
  C.buildPublicIcs = function (store, ctx, which, filters) {
    filters = filters || {};
    var snap = C.buildPublicSnapshot(store, ctx);
    var items = [];
    if (which !== 'events') {
      snap.meetings.forEach(function (m) {
        items.push({
          uid: m.id,
          date: m.date,
          start: m.start_time,
          end: m.end_time,
          title: (m.cancelled ? 'CANCELLED: ' : '') + (m.title || 'Canopy monthly call'),
          description: (m.format === 'in_person' ? 'In person' + (m.location ? ': ' + m.location : ' (location to be confirmed)') + '\n' : m.join_url ? 'Join: ' + m.join_url + '\n' : 'Join link: coming soon\n') + (m.agenda || ''),
          location: m.format === 'in_person' ? m.location || 'Location to be confirmed' : m.format === 'hybrid' ? (m.location ? m.location + ' + Google Meet' : 'Google Meet') : 'Google Meet',
          url: m.join_url,
          cancelled: m.cancelled
        });
      });
    }
    if (which !== 'meetings') {
      snap.events.forEach(function (e) {
        if (filters.county && (filters.county === 'Online' ? !e.is_online : e.county !== filters.county)) return;
        if (filters.category && e.category !== filters.category) return;
        items.push({
          uid: e.id,
          date: e.date,
          start: e.start_time || '00:00',
          end_date: e.end_date,
          end: e.end_time || e.start_time,
          title: e.title,
          description: [e.organizer ? 'Organizer: ' + e.organizer : '', e.relevance, e.cost ? 'Cost: ' + e.cost : '', e.accessibility ? 'Access: ' + e.accessibility : ''].filter(Boolean).join('\n'),
          location: [e.venue, e.city].filter(Boolean).join(', ') || (e.online_url ? 'Online' : ''),
          url: e.source_url || e.registration_url
        });
      });
    }
    return T.buildIcs(items, U.str(snap.settings.CAL_NAME) || 'DeKalb County, Illinois Community Sustainability Calendar', snap.generated_at);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Privacy self-check: no private address or token from the store may appear in public output
 * unless the same address was deliberately published as a public contact. */
(function (root) {
  var C = root.Canopy;
  var U = C.util;
  C.privacyAudit = function (store, ctx) {
    var snap = JSON.stringify(C.buildPublicSnapshot(store, ctx)) + C.buildPublicIcs(store, ctx, '');
    var allowed = {};
    var snapObj = JSON.parse(JSON.stringify(C.buildPublicSnapshot(store, ctx)));
    (snapObj.organizations || []).forEach(function (o) { if (o.public_email) allowed[o.public_email.toLowerCase()] = 1; });
    (snapObj.people || []).forEach(function (p) { (U.str(p.public_contact).match(/[^\s<>()]+@[^\s<>()]+/g) || []).forEach(function (e) { allowed[e.toLowerCase()] = 1; }); });
    (snapObj.groups || []).forEach(function (g) { (U.str(g.public_contact).match(/[^\s<>()]+@[^\s<>()]+/g) || []).forEach(function (e) { allowed[e.toLowerCase()] = 1; }); });
    var secrets = [];
    store.list('People').forEach(function (p) { secrets.push(p.private_email, p.email_norm, p.accessibility_notes, p.publisher_key_hash); });
    store.list('Events').forEach(function (e) { secrets.push(e.submitter_email, e.manage_token_hash); });
    store.list('Groups').forEach(function (g) { secrets.push(g.contact_email, g.backup_email); });
    store.list('Roles').forEach(function (r) { secrets.push(r.email, r.backup_email); });
    store.list('Memberships').forEach(function (m) { secrets.push(m.withdraw_token_hash, m.respond_token_hash, m.note); });
    store.list('Corrections').forEach(function (c) { secrets.push(c.requester_email); });
    store.list('Topics').forEach(function (t) { secrets.push(t.suggested_by_email); });
    var leaks = [];
    secrets.forEach(function (s) {
      s = U.str(s);
      if (s.length < 6 || allowed[s.toLowerCase()]) return;
      if (snap.indexOf(s) >= 0 && leaks.indexOf(s) < 0) leaks.push(s);
    });
    return { ok: leaks.length === 0, leaks: leaks };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/50-notify.js ----
/*
 * Notification outbox. Every email is first written to the Notifications tab, then sent.
 *  - dedupe_key prevents retries/double-submits from producing email floods
 *  - LIVE_SENDING must be "yes" before anything leaves Google; otherwise status = simulated
 *  - TEST_RECIPIENT (when set) redirects every live email to one test inbox
 *  - failures retry with backoff, then escalate once to the exceptions steward
 * "sent" means handed to the mail service. It does not prove the message was read.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;

  var MAX_ATTEMPTS = 3;
  var FOOTER =
    '\n\n—\nCanopy · Second Saturdays for a More Sustainable DeKalb County\n' +
    'This message was sent automatically by the Canopy coordination site. Reply to reach the person named above, ' +
    'or use the correction link on the site if something is wrong.';

  C.queueNotification = function (store, ctx, n) {
    if (!U.isEmail(n.to)) return null;
    if (n.dedupe_key) {
      var existing = store.list('Notifications').filter(function (r) {
        return r.dedupe_key === n.dedupe_key;
      })[0];
      if (existing) return existing;
    }
    return store.insert('Notifications', {
      id: U.makeId('ntf', ctx),
      created_at: U.nowIso(ctx),
      kind: n.kind,
      to: U.normEmail(n.to),
      subject: U.clip(n.subject, 200),
      body: U.clip(n.body, 20000) + FOOTER,
      related: n.related || '',
      dedupe_key: n.dedupe_key || '',
      status: 'queued',
      attempts: '0'
    });
  };

  function due(row, now) {
    if (row.status === 'queued') return true;
    if (row.status !== 'retry') return false;
    var attempts = +row.attempts || 0;
    var last = row.last_attempt_at ? new Date(row.last_attempt_at).getTime() : 0;
    return now.getTime() - last >= attempts * 10 * 60000;
  }

  function escalate(store, ctx, row, reason) {
    if (row.kind === 'escalation') return 'not_escalated_escalation_failed';
    var to = C.roleEmail(store, 'exceptions_steward');
    if (!to) return 'no_exceptions_steward_assigned';
    C.queueNotification(store, ctx, {
      kind: 'escalation',
      to: to,
      subject: '[Canopy] Notification could not be delivered',
      body:
        'A Canopy notification failed after ' + MAX_ATTEMPTS + ' attempts and needs a person to follow up.\n\n' +
        'Notification: ' + row.id + '\nKind: ' + row.kind + '\nRelated record: ' + row.related + '\nLast error: ' + reason +
        '\n\nOpen the Canopy Admin sheet → Notifications tab, fix the address or role, then use Canopy menu → "Retry failed notifications".',
      related: row.related,
      dedupe_key: 'esc:' + row.id
    });
    return 'escalated';
  }

  /**
   * mailer: { send({to, subject, body, replyTo}) , remaining?() }
   * opts.ids: only process these notification ids (used right after a submission).
   */
  C.processOutbox = function (store, ctx, mailer, opts) {
    opts = opts || {};
    var settings = C.settings(store);
    var live = U.yes(settings.LIVE_SENDING);
    var testTo = U.isEmail(settings.TEST_RECIPIENT) ? settings.TEST_RECIPIENT : '';
    var replyTo = U.isEmail(settings.REPLY_TO) ? settings.REPLY_TO : '';
    var now = ctx.now();
    var result = { sent: 0, simulated: 0, failed: 0, retry: 0, skipped: 0 };

    // Two passes so an escalation queued in pass one is also processed.
    for (var pass = 0; pass < 2; pass++) {
      store.list('Notifications').forEach(function (row) {
        if (opts.ids && opts.ids.indexOf(row.id) < 0 && row.kind !== 'escalation') return;
        if (!due(row, now)) return;
        var attempts = (+row.attempts || 0) + 1;
        if (!live) {
          store.update('Notifications', row.id, { status: 'simulated', attempts: String(attempts), last_attempt_at: now.toISOString(), last_error: 'LIVE_SENDING is off — not sent' });
          result.simulated++;
          return;
        }
        if (mailer.remaining && mailer.remaining() < 1) {
          result.skipped++;
          return;
        }
        var to = testTo || row.to;
        var subject = testTo ? '[TEST → ' + row.to + '] ' + row.subject : row.subject;
        try {
          mailer.send({ to: to, subject: subject, body: row.body, replyTo: replyTo });
          store.update('Notifications', row.id, { status: 'sent', attempts: String(attempts), last_attempt_at: now.toISOString(), sent_at: now.toISOString(), last_error: testTo ? 'redirected to TEST_RECIPIENT' : '' });
          result.sent++;
        } catch (e) {
          var msg = U.clip(e && e.message ? e.message : String(e), 300);
          if (attempts >= MAX_ATTEMPTS) {
            var esc = escalate(store, ctx, row, msg);
            store.update('Notifications', row.id, { status: 'failed', attempts: String(attempts), last_attempt_at: now.toISOString(), last_error: msg, escalated: esc });
            result.failed++;
          } else {
            store.update('Notifications', row.id, { status: 'retry', attempts: String(attempts), last_attempt_at: now.toISOString(), last_error: msg });
            result.retry++;
          }
        }
      });
    }
    return result;
  };

  /** Steward action: put failed notifications back in the queue (after fixing an address/role). */
  C.retryFailed = function (store, ctx, actor, ids) {
    var n = 0;
    store.list('Notifications').forEach(function (row) {
      if (row.status !== 'failed' && row.status !== 'simulated') return;
      if (ids && ids.indexOf(row.id) < 0) return;
      if (!ids && row.status === 'simulated') return;
      store.update('Notifications', row.id, { status: 'queued', attempts: '0', last_error: 'requeued by ' + actor });
      n++;
    });
    C.audit(store, ctx, actor, 'retry_notifications', 'Notifications', '', { count: n });
    return n;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/60-intake.js ----
/*
 * Intake: every public form posts here.
 *   1. validate (and silently absorb honeypot spam)
 *   2. idempotency: the same client_id never processes twice (retries are safe)
 *   3. persist the raw submission BEFORE anything else
 *   4. create/match normalised records, record consent
 *   5. queue notifications (sending happens after, through the outbox)
 * Everything a submission creates starts as pending/unverified. Nothing becomes public
 * until a steward approves it.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var T = C.time;

  C.CONSENT_TEXT = {
    share_with_contact: 'Share my name, email and note with the contact for this request so they can follow up.',
    updates: 'Send me occasional Canopy updates (monthly call reminders and recaps).',
    directory: 'Show my name and locality in the public Canopy directory once a steward approves it.',
    contact_publish: 'Publish the public contact I provided (never my private email unless I typed it there).'
  };

  // DeKalb first, then northern Illinois counties (alphabetical), then online/regional.
  var COUNTIES = ['DeKalb', 'Boone', 'Bureau', 'Carroll', 'Cook', 'DuPage', 'Grundy', 'Henry', 'Jo Daviess', 'Kane', 'Kankakee', 'Kendall', 'Lake', 'LaSalle', 'Lee',
    'Livingston', 'Marshall', 'McHenry', 'Ogle', 'Putnam', 'Stephenson', 'Whiteside', 'Will', 'Winnebago', 'Online', 'Regional / multiple'];
  C.COUNTIES = COUNTIES;
  C.CATEGORIES = ['Energy & climate', 'Food & gardening', 'Native plants & nature', 'Repair & reuse', 'Waste & recycling', 'Water', 'Transportation',
    'Learning & civic life', 'Volunteering & cleanups', 'Family & youth', 'Arts & community', 'Other'];

  function fail(errors, message) {
    return { ok: false, code: 'validation', errors: errors, message: message || 'Please check the highlighted fields.' };
  }

  function siteLink(settings, hash) {
    var base = U.str(settings.SITE_URL).replace(/#.*$/, '').replace(/\/$/, '');
    return (base || '[SITE_URL not configured]') + '/#/' + hash;
  }

  function firstName(n) {
    return U.str(n).split(/\s+/)[0] || 'there';
  }

  /* ---------------- people, consent, affiliations ---------------- */

  function recordConsent(store, ctx, personId, kind, value, subId) {
    store.insert('Consents', {
      id: U.makeId('con', ctx),
      person_id: personId,
      kind: kind,
      value: U.yn(value),
      text_shown: C.CONSENT_TEXT[kind] || kind,
      source_submission_id: subId,
      recorded_at: U.nowIso(ctx)
    });
  }

  /**
   * Match by private email only (never by name). Existing verified values are never
   * overwritten by an unverified submission; differences are noted for a steward.
   * Explicit consent answers always apply — withdrawing consent must take effect.
   */
  C.upsertPerson = function (store, ctx, p, subId) {
    var email = U.normEmail(p.email);
    var existing = store.list('People').filter(function (r) {
      return r.email_norm === email && !r.duplicate_of;
    })[0];
    var consentPatch = {};
    ['directory', 'contact_publish', 'updates'].forEach(function (k) {
      if (p['consent_' + k] !== undefined && p['consent_' + k] !== '') consentPatch[k + '_consent'] = U.yn(p['consent_' + k]);
    });
    var person;
    if (existing) {
      var patch = Object.assign({ updated_at: U.nowIso(ctx) }, consentPatch);
      if (!existing.locality && p.locality) patch.locality = U.clip(p.locality, 120);
      if (!existing.public_contact && p.public_contact) patch.public_contact = U.clip(p.public_contact, 200);
      if (p.name && U.norm(p.name) !== U.norm(existing.display_name)) {
        patch.steward_note = U.clip((existing.steward_note ? existing.steward_note + ' | ' : '') + subId + ' used the name "' + U.clip(p.name, 80) + '"', 2000);
      }
      person = store.update('People', existing.id, patch);
      person._matched = true;
    } else {
      person = store.insert(
        'People',
        Object.assign(
          {
            id: U.makeId('per', ctx),
            display_name: U.clip(p.name, 120),
            private_email: email,
            email_norm: email,
            locality: U.clip(p.locality, 120),
            public_contact: U.clip(p.public_contact, 200),
            directory_consent: 'no',
            contact_publish_consent: 'no',
            updates_consent: 'no',
            accessibility_notes: U.clip(p.accessibility, 500),
            status: 'pending',
            visibility: 'public',
            verification: 'self_reported',
            source_ref: subId,
            created_at: U.nowIso(ctx),
            updated_at: U.nowIso(ctx)
          },
          consentPatch
        )
      );
    }
    ['directory', 'contact_publish', 'updates'].forEach(function (k) {
      if (consentPatch[k + '_consent']) recordConsent(store, ctx, person.id, k, consentPatch[k + '_consent'], subId);
    });
    return person;
  };

  C.findOrgByName = function (store, name) {
    var n = U.norm(name);
    if (!n) return null;
    return (
      store.list('Organizations').filter(function (o) {
        return U.norm(o.name) === n && !o.duplicate_of && o.status !== 'archived';
      })[0] || null
    );
  };

  /** Self-reported affiliations. Never creates an organisation or implies endorsement. */
  C.addAffiliations = function (store, ctx, personId, affs, subId) {
    var existing = store.list('Affiliations').filter(function (a) {
      return a.person_id === personId;
    });
    var created = [];
    (affs || []).slice(0, 5).forEach(function (a) {
      var name = U.clip(typeof a === 'string' ? a : a.name, 160);
      if (!name) return;
      var org = C.findOrgByName(store, name);
      var dup = existing.filter(function (e) {
        return (org && e.organization_id === org.id) || U.norm(e.org_name_reported) === U.norm(name);
      })[0];
      if (dup) return;
      var row = store.insert('Affiliations', {
        id: U.makeId('aff', ctx),
        person_id: personId,
        organization_id: org ? org.id : '',
        org_name_reported: name,
        role_title: U.clip(a.role_title, 120),
        authorized_to_represent: a.authorized ? U.str(a.authorized) : 'unsure',
        status: 'pending',
        visibility: 'public',
        verification: 'self_reported',
        source_ref: subId,
        created_at: U.nowIso(ctx),
        updated_at: U.nowIso(ctx)
      });
      existing.push(row);
      created.push(row.id);
    });
    return created;
  };

  /* ---------------- handlers ---------------- */

  var handlers = {};

  handlers.interest = function (store, ctx, p, sub, settings) {
    var errors = {};
    if (!U.str(p.name)) errors.name = 'Please tell us what to call you.';
    if (!U.isEmail(p.email)) errors.email = 'Please enter an email address we can use to follow up (it stays private).';
    if (!U.yes(p.consent_share_with_contact)) errors.consent_share_with_contact = 'We need your permission to pass your request to the person who will follow up.';
    var helpPath = !p.group_id || p.group_id === 'help';
    var group = null;
    if (!helpPath) {
      group = store.get('Groups', U.str(p.group_id));
      if (!group || group.status !== 'approved') errors.group_id = 'That group could not be found. Choose another, or “Help me find a place”.';
    }
    if (Object.keys(errors).length) return fail(errors);

    var person = C.upsertPerson(store, ctx, p, sub.id);
    recordConsent(store, ctx, person.id, 'share_with_contact', 'yes', sub.id);
    var participation = U.str(p.participation);
    var affs = participation === 'organization' ? p.affiliations || [] : [];
    var affIds = C.addAffiliations(store, ctx, person.id, affs, sub.id);
    var groupId = helpPath ? '' : group.id;
    var label = helpPath ? 'finding a place to contribute' : group.label;

    // Duplicate / returning participant: one open membership per person+group.
    var open = store.list('Memberships').filter(function (m) {
      return m.person_id === person.id && m.group_id === groupId && ['interested', 'acknowledged', 'active', 'waitlisted'].indexOf(m.state) >= 0;
    })[0];
    if (open) {
      return {
        ok: true,
        status: 'duplicate',
        reference: open.id,
        message:
          'You already have a request for ' + label + ' (current status: ' + open.state + '). We did not create a second one or send another notification. ' +
          'If something has changed, use the correction link at the bottom of any page.',
        refs: ['Memberships:' + open.id, 'People:' + person.id]
      };
    }

    var state, routing, routedTo = '', message, ackBody;
    var contact = group && U.isEmail(group.contact_email) ? U.normEmail(group.contact_email) : '';
    var intake = C.roleEmail(store, 'intake_steward');
    var activeCount = group
      ? store.list('Memberships').filter(function (m) {
          return m.group_id === group.id && m.state === 'active';
        }).length
      : 0;
    var full = group && +group.capacity > 0 && activeCount >= +group.capacity;
    var closed = group && (group.group_status !== 'active' || group.intake !== 'open' || full);

    if (helpPath) {
      state = 'interested';
      routing = intake ? 'intake_steward' : 'unassigned';
      routedTo = intake;
    } else if (closed) {
      state = 'waitlisted';
      routing = intake ? 'intake_steward' : 'unassigned';
      routedTo = intake;
    } else if (group.enrollment_mode === 'open') {
      state = 'active';
      routing = contact ? 'group_contact_fyi' : 'none_needed';
      routedTo = contact;
    } else {
      state = 'interested';
      routing = contact ? 'group_contact' : intake ? 'intake_steward' : 'unassigned';
      routedTo = contact || intake;
    }

    var withdrawToken = U.newToken(ctx);
    var respondToken = U.newToken(ctx);
    var mem = store.insert('Memberships', {
      id: U.makeId('mem', ctx),
      person_id: person.id,
      group_id: groupId,
      state: state,
      routing: routing,
      routed_to: routedTo,
      note: U.clip(p.note, 1000),
      share_consent: 'yes',
      source_submission_id: sub.id,
      withdraw_token_hash: U.tokenHash(withdrawToken),
      respond_token_hash: routedTo ? U.tokenHash(respondToken) : '',
      created_at: U.nowIso(ctx),
      updated_at: U.nowIso(ctx)
    });

    var withdrawLink = siteLink(settings, 'withdraw?t=' + withdrawToken);
    var respondLink = siteLink(settings, 'respond?t=' + respondToken);
    var affText = participation === 'organization' ? (affs.map(function (a) { return typeof a === 'string' ? a : a.name; }).join('; ') || 'none given') + ' (self-reported, not verified)' : participation === 'canopy' ? 'Participating through Canopy' : 'Independent community member';
    var details =
      'Name: ' + person.display_name + '\nEmail: ' + U.normEmail(p.email) + '\nAffiliation: ' + affText + '\nInterest: ' + label + (p.note ? '\nNote: ' + U.clip(p.note, 1000) : '') +
      '\n\nThey gave permission to share these details with you for this request only. Please do not add them to other lists without asking.';

    if (state === 'active') {
      message = 'You’re on the ' + group.label + ' roster. We’ve emailed you the welcome information' + (group.meet_url ? ' and the room link' : '') + '. No account is needed.';
      ackBody =
        'Hi ' + firstName(person.display_name) + ',\n\nYou’re now on the roster for the Canopy working group “' + group.label + '”.\n\n' +
        (group.welcome_message ? group.welcome_message + '\n\n' : '') +
        (group.next_gathering ? 'Next gathering: ' + group.next_gathering + '\n' : 'No next gathering is scheduled yet.\n') +
        (group.meet_url ? 'Room link: ' + group.meet_url + '\n(A reusable link does not mean someone is waiting in the room — agree a time with the group.)\n' : '') +
        (group.notes_url ? 'Shared notes: ' + group.notes_url + '\n' : '') +
        '\nIf you change your mind, leave the group here: ' + withdrawLink;
      if (contact) {
        C.queueNotification(store, ctx, {
          kind: 'group_join_fyi', to: contact, subject: '[Canopy] New member joined ' + group.label, related: 'Memberships:' + mem.id, dedupe_key: 'fyi:' + mem.id,
          body: 'Someone joined the ' + group.label + ' group through open enrollment. They have received the welcome information.\n\n' + details
        });
      }
    } else {
      var who = routing === 'group_contact' ? 'the ' + group.label + ' group’s contact' : routing === 'intake_steward' ? 'the Canopy steward who welcomes newcomers' : '';
      var prefix = state === 'waitlisted' ? 'The ' + group.label + ' group isn’t taking new people right now, so we recorded your interest for later. ' : '';
      message =
        prefix +
        (who
          ? 'We’ve sent your request to ' + who + '. You are not a member yet — they will follow up with you by email.'
          : 'Your interest is recorded, but no one has been assigned to follow up yet. A coalition steward will see it when requests are reviewed. You are not a member yet.');
      ackBody =
        'Hi ' + firstName(person.display_name) + ',\n\nThanks for your interest in ' + label + '.\n\n' + message + '\n\n' +
        'Sending this email does not guarantee someone has read your request. If you have not heard back in two weeks, reply to this email or ask on the next monthly call.\n\n' +
        'To withdraw your request: ' + withdrawLink;
      if (routedTo) {
        C.queueNotification(store, ctx, {
          kind: routing === 'group_contact' ? 'group_interest' : 'intake_request',
          to: routedTo,
          subject: '[Canopy] ' + (state === 'waitlisted' ? 'Waitlisted interest: ' : 'New interest: ') + label,
          related: 'Memberships:' + mem.id,
          dedupe_key: 'route:' + mem.id,
          body:
            'A person would like to get involved in ' + label + (state === 'waitlisted' ? ' (the group is paused/full, so this is waitlisted)' : '') + '.\n\n' + details +
            '\n\nPlease acknowledge, welcome or resolve this request here (no login needed, this link is only for you): ' + respondLink +
            '\nOr update the Memberships tab in the Canopy Admin sheet.'
        });
      }
    }

    C.queueNotification(store, ctx, {
      kind: 'acknowledgement', to: p.email, subject: '[Canopy] ' + (state === 'active' ? 'Welcome to ' + group.label : 'We received your request'), related: 'Memberships:' + mem.id, dedupe_key: 'ack:' + mem.id, body: ackBody
    });

    return {
      ok: true,
      status: state === 'active' ? 'joined' : routing === 'unassigned' ? 'recorded_unassigned' : state === 'waitlisted' ? 'waitlisted' : 'routed',
      membership_state: state,
      reference: mem.id,
      message: message,
      refs: ['Memberships:' + mem.id, 'People:' + person.id].concat(affIds.map(function (a) { return 'Affiliations:' + a; }))
    };
  };

  handlers.event = function (store, ctx, p, sub, settings) {
    var errors = {};
    if (!U.str(p.title)) errors.title = 'Event title is required.';
    if (!U.str(p.organizer)) errors.organizer = 'Who is organising it?';
    var d = T.parseDate(p.date);
    if (!d) errors.date = 'Use the date picker or YYYY-MM-DD.';
    if (!T.parseTime(p.start_time)) errors.start_time = 'Start time is required (Central Time).';
    if (p.end_time && !T.parseTime(p.end_time)) errors.end_time = 'End time is not a valid time.';
    if (!U.str(p.venue) && !U.isHttpUrl(p.online_url)) errors.venue = 'Give a venue, or an online link.';
    if (U.str(p.venue) && !U.str(p.city)) errors.city = 'Which city or town?';
    if (COUNTIES.indexOf(U.str(p.county)) < 0) errors.county = 'Choose a county (or Online).';
    if (!U.str(p.relevance)) errors.relevance = 'One sentence on how it connects to sustainability or resilience.';
    if (p.category && C.CATEGORIES.indexOf(U.str(p.category)) < 0) errors.category = 'Choose a topic from the list.';
    if (p.source_url && !U.isHttpUrl(p.source_url)) errors.source_url = 'Links must start with https://';
    if (p.registration_url && !U.isHttpUrl(p.registration_url)) errors.registration_url = 'Links must start with https://';
    if (!U.str(p.submitter_name)) errors.submitter_name = 'Your name is required.';
    if (!U.isEmail(p.submitter_email)) errors.submitter_email = 'An email for questions (kept private).';
    if (d) {
      var start = T.localToDate(p.date, p.start_time || '00:00');
      var now = ctx.now();
      if (start && start.getTime() < now.getTime() - 86400000) errors.date = 'That date has passed.';
      if (start && start.getTime() > now.getTime() + 2 * 366 * 86400000) errors.date = 'Please submit events within the next two years.';
    }
    if (Object.keys(errors).length) return fail(errors);

    var dup = store.list('Events').filter(function (e) {
      return e.date === p.date && U.norm(e.title) === U.norm(p.title) && e.status !== 'archived';
    })[0];
    var token = U.newToken(ctx);
    var org = C.findOrgByName(store, p.organizer);
    var publisher = C.findPublisher(store, p.publisher_key);
    var keyRejected = !!U.str(p.publisher_key) && !publisher;
    var trusted = !!publisher && !dup;
    var ev = store.insert('Events', {
      id: U.makeId('evt', ctx),
      title: U.clip(p.title, 160),
      organizer: U.clip(p.organizer, 160),
      organization_id: org ? org.id : '',
      date: p.date,
      start_time: T.normTime(p.start_time),
      end_date: T.parseDate(p.end_date) ? p.end_date : '',
      end_time: T.normTime(p.end_time),
      venue: U.clip(p.venue, 200),
      city: U.clip(p.city, 80),
      county: U.str(p.county),
      online_url: U.safeUrl(p.online_url),
      source_url: U.safeUrl(p.source_url),
      registration_url: U.safeUrl(p.registration_url),
      relevance: U.clip(p.relevance, 400),
      cost: U.clip(p.cost, 120),
      accessibility: U.clip(p.accessibility, 400),
      submitter_name: U.clip(p.submitter_name, 120),
      submitter_email: U.normEmail(p.submitter_email),
      manage_token_hash: U.tokenHash(token),
      duplicate_of: dup ? dup.id : '',
      category: C.CATEGORIES.indexOf(U.str(p.category)) >= 0 ? U.str(p.category) : 'Other',
      published_via: trusted ? 'trusted publisher' : 'review',
      status: trusted ? 'approved' : 'pending',
      approved_by: trusted ? 'trusted publisher: ' + publisher.display_name : '',
      approved_at: trusted ? U.nowIso(ctx) : '',
      visibility: 'public',
      verification: trusted ? 'verified' : 'self_reported',
      source_ref: sub.id,
      created_at: U.nowIso(ctx),
      updated_at: U.nowIso(ctx)
    });
    if (trusted) C.audit(store, ctx, 'trusted publisher: ' + publisher.display_name, 'status:→approved', 'Events', ev.id, 'published directly');
    var manage = siteLink(settings, 'manage?t=' + token);
    var steward = C.roleEmail(store, 'events_steward');
    if (steward && trusted) {
      C.queueNotification(store, ctx, {
        kind: 'event_published', to: steward, subject: '[Calendar] Published by a trusted publisher: ' + ev.title, related: 'Events:' + ev.id, dedupe_key: 'review:' + ev.id,
        body: publisher.display_name + ' published this event directly (trusted publisher).\n\n' + ev.title + '\n' + T.formatLongDate(ev.date) + ' ' + T.formatTime(ev.start_time) + '\nSource: ' + (ev.source_url || 'none given') + '\n\nNo action needed. To take it down: Events tab → select the row → Canopy → Unpublish.'
      });
    } else if (steward) {
      C.queueNotification(store, ctx, {
        kind: 'event_review', to: steward, subject: '[Canopy] Event to review: ' + ev.title, related: 'Events:' + ev.id, dedupe_key: 'review:' + ev.id,
        body: 'A community-calendar event is waiting for review' + (dup ? ' (possible duplicate of ' + dup.id + ')' : '') + '.\n\n' + ev.title + '\n' + T.formatLongDate(ev.date) + ' ' + T.formatTime(ev.start_time) + '\nOrganizer: ' + ev.organizer + '\nRelevance: ' + ev.relevance + '\nSource: ' + (ev.source_url || 'none given') + '\n\nApprove it in the Canopy Admin sheet → Events tab (select the row → Canopy menu → Approve).'
      });
    }
    C.queueNotification(store, ctx, {
      kind: 'acknowledgement', to: p.submitter_email, subject: '[Canopy] Event received: ' + ev.title, related: 'Events:' + ev.id, dedupe_key: 'ack:' + ev.id,
      body: (trusted ? 'Thanks — your event “' + ev.title + '” is published on the calendar now.\n\n' : 'Thanks — your event “' + ev.title + '” was received and is waiting for a steward to review it. It is not on the public calendar yet.\n\n') +
        (steward ? '' : 'Note: no calendar steward is assigned yet, so review may take until the next monthly call.\n\n') +
        'To correct or cancel this event later, use this private link: ' + manage
    });
    if (trusted) {
      return { ok: true, status: 'published', reference: ev.id, refs: ['Events:' + ev.id], message: 'Published! Your event is on the calendar now. We emailed you a private link to correct or cancel it.' };
    }
    return {
      ok: true, status: 'pending_review', reference: ev.id, refs: ['Events:' + ev.id],
      message: (keyRejected ? 'Your publishing link wasn’t recognized, so this event will be reviewed first. ' : dup && publisher ? 'An event with this title and date already exists, so a steward will check it first. ' : '') + 'Thanks! Your event was received and is pending review — it is not public yet.' + (steward ? ' A calendar steward has been notified.' : ' No calendar steward is assigned yet, so review may wait until the next monthly call.') + ' We emailed you a private link to correct or cancel it.'
    };
  };

  handlers.organization = function (store, ctx, p, sub, settings) {
    var errors = {};
    if (!U.str(p.name)) errors.name = 'Your preferred name is required.';
    if (!U.isEmail(p.email)) errors.email = 'A private coordination email is required (never published).';
    var individual = U.yes(p.as_individual);
    if (!individual && !U.str(p.org_name)) errors.org_name = 'Enter an organization, or tick “participating as an individual”.';
    if (!U.str(p.locality)) errors.locality = 'Where do you or your organization work?';
    if (!U.str(p.description)) errors.description = 'A sentence or two about your work.';
    if (p.website && !U.isHttpUrl(p.website)) errors.website = 'Links must start with https://';
    if (p.logo_url && !U.isHttpUrl(p.logo_url)) errors.logo_url = 'Links must start with https://';
    if (p.public_email && !U.isEmail(p.public_email)) errors.public_email = 'Not a valid email.';
    if (Object.keys(errors).length) return fail(errors);

    var person = C.upsertPerson(store, ctx, Object.assign({}, p, { public_contact: individual ? p.public_email : '' }), sub.id);
    var refs = ['People:' + person.id];
    var orgRow = null, dupOf = '';
    if (!individual) {
      var match = C.findOrgByName(store, p.org_name);
      dupOf = match ? match.id : '';
      // Always a new pending row: an unverified submission never silently overwrites a listing.
      orgRow = store.insert('Organizations', {
        id: U.makeId('org', ctx),
        name: U.clip(p.org_name, 160),
        description: U.clip(p.description, 600),
        mission: U.clip(p.mission, 600),
        website: U.safeUrl(p.website),
        public_email: U.isEmail(p.public_email) && U.yes(p.consent_contact_publish) ? U.normEmail(p.public_email) : '',
        locality: U.clip(p.locality, 160),
        service_area: U.clip(p.service_area, 160),
        interests: U.list(p.interests).join('; '),
        offers: U.clip(p.offers, 400),
        needs: U.clip(p.needs, 400),
        logo_url: U.safeUrl(p.logo_url),
        duplicate_of: dupOf,
        status: 'pending',
        visibility: 'public',
        verification: 'self_reported',
        source_ref: sub.id,
        created_at: U.nowIso(ctx),
        updated_at: U.nowIso(ctx),
        steward_note: dupOf ? 'Possible update/duplicate of ' + dupOf + ' — compare and merge by hand; the existing listing was not changed.' : ''
      });
      refs.push('Organizations:' + orgRow.id);
      var aff = store.insert('Affiliations', {
        id: U.makeId('aff', ctx), person_id: person.id, organization_id: orgRow.id, org_name_reported: orgRow.name, role_title: U.clip(p.role_title, 120),
        authorized_to_represent: ['yes', 'no', 'unsure'].indexOf(U.str(p.authorized)) >= 0 ? U.str(p.authorized) : 'unsure',
        status: 'pending', visibility: 'public', verification: 'self_reported', source_ref: sub.id, created_at: U.nowIso(ctx), updated_at: U.nowIso(ctx)
      });
      refs.push('Affiliations:' + aff.id);
    } else if (p.description && !person.interests) {
      store.update('People', person.id, { interests: U.list(p.interests).join('; ') });
    }
    var steward = C.roleEmail(store, 'directory_steward');
    if (steward) {
      C.queueNotification(store, ctx, {
        kind: 'directory_review', to: steward, subject: '[Canopy] Directory listing to review: ' + (orgRow ? orgRow.name : person.display_name), related: refs[refs.length - 1], dedupe_key: 'review:' + sub.id,
        body: 'A directory listing is waiting for review' + (dupOf ? ' (an organization with this name already exists: ' + dupOf + ' — nothing was overwritten)' : '') + '.\n\n' +
          'Submitted by: ' + person.display_name + (orgRow ? '\nOrganization: ' + orgRow.name + '\nAuthorized to represent: ' + (U.str(p.authorized) || 'unsure') : '\nParticipating as an individual') +
          '\nDirectory consent: ' + U.yn(p.consent_directory) + '\n\nReview in the Canopy Admin sheet (Organizations / People tabs).'
      });
    }
    C.queueNotification(store, ctx, {
      kind: 'acknowledgement', to: p.email, subject: '[Canopy] Directory submission received', related: refs[0], dedupe_key: 'ack:' + sub.id,
      body: 'Hi ' + firstName(p.name) + ',\n\nThanks — your directory submission was received. It is pending review and is not public yet. Your private email will not be published.' +
        (U.yes(p.consent_directory) ? '' : '\n\nYou did not ask to be listed in the public directory, so your name will not appear there.')
    });
    return {
      ok: true, status: 'pending_review', reference: orgRow ? orgRow.id : person.id, refs: refs,
      message: 'Thanks! Your submission is pending review and is not public yet.' + (dupOf ? ' A listing with this name already exists; a steward will compare them — nothing was overwritten.' : '') + ' Your private email will never be published.'
    };
  };

  handlers.update = function (store, ctx, p, sub, settings) {
    var errors = {};
    if (!U.str(p.name)) errors.name = 'Your name is required.';
    if (!U.isEmail(p.email)) errors.email = 'An email for follow-up (kept private).';
    if (!U.str(p.update_text)) errors.update_text = 'Share one update.';
    if (p.link && !U.isHttpUrl(p.link)) errors.link = 'Links must start with https://';
    if (Object.keys(errors).length) return fail(errors);
    var person = C.upsertPerson(store, ctx, p, sub.id);
    var org = p.org_name ? C.findOrgByName(store, p.org_name) : null;
    var meeting = C.nextMeeting(store, ctx);
    var up = store.insert('Updates', {
      id: U.makeId('upd', ctx), meeting_id: meeting ? meeting.id : '', person_id: person.id, organization_id: org ? org.id : '', display_name: U.clip(p.name, 120),
      org_display: U.clip(p.org_name, 160), update_text: U.clip(p.update_text, 1000), upcoming_date: U.clip(p.upcoming_date, 200), ask_offer: U.clip(p.ask_offer, 600),
      link: U.safeUrl(p.link), publish_consent: U.yn(p.consent_publish), status: 'pending', visibility: 'public', verification: 'self_reported', source_ref: sub.id,
      created_at: U.nowIso(ctx), updated_at: U.nowIso(ctx)
    });
    var fac = C.roleEmail(store, 'facilitator');
    if (fac) {
      C.queueNotification(store, ctx, {
        kind: 'update_received', to: fac, subject: '[Canopy] Monthly update from ' + up.display_name, related: 'Updates:' + up.id, dedupe_key: 'review:' + up.id,
        body: 'For the ' + (meeting ? T.formatLongDate(meeting.date) : 'next') + ' call.\n\nFrom: ' + up.display_name + (up.org_display ? ' (' + up.org_display + ')' : '') + '\nUpdate: ' + up.update_text + '\nUpcoming: ' + (up.upcoming_date || '—') + '\nAsk/offer: ' + (up.ask_offer || '—') + '\nOK to publish: ' + up.publish_consent
      });
    }
    C.queueNotification(store, ctx, {
      kind: 'acknowledgement', to: p.email, subject: '[Canopy] Update received', related: 'Updates:' + up.id, dedupe_key: 'ack:' + up.id,
      body: 'Thanks — your update was received for the ' + (meeting ? T.formatLongDate(meeting.date) : 'next') + ' call. ' + (U.yes(p.consent_publish) ? 'It may appear in the public recap after review.' : 'You asked us not to publish it; it will be shared with the facilitator only.')
    });
    return { ok: true, status: 'received', reference: up.id, refs: ['Updates:' + up.id, 'People:' + person.id], message: 'Thanks! Your update was received for the next call' + (fac ? ' and sent to the facilitator.' : '. No facilitator is assigned yet; it will be reviewed when the agenda is prepared.') };
  };

  C.TOPIC_KINDS = [['focus', 'Focus topic for strategy (15–20 min)'], ['update', 'Update on a retreat goal or working group'], ['ask', 'An ask: help, connections or ideas'], ['announcement', 'Quick announcement or event (end of call)']];

  /** Anyone suggests something for the next call's agenda; the facilitation team queues it. */
  handlers.topic = function (store, ctx, p, sub, settings) {
    var errors = {};
    var kinds = C.TOPIC_KINDS.map(function (k) { return k[0]; });
    if (!U.str(p.title)) errors.title = 'What would you like to bring?';
    if (kinds.indexOf(U.str(p.kind)) < 0) errors.kind = 'Choose what kind of item this is.';
    if (!U.str(p.name)) errors.name = 'Your name is required.';
    if (!U.isEmail(p.email)) errors.email = 'An email so the facilitators can follow up (kept private).';
    if (Object.keys(errors).length) return fail(errors);
    var meeting = C.nextMeeting(store, ctx);
    var t = store.insert('Topics', {
      id: U.makeId('top', ctx), meeting_id: meeting ? meeting.id : '', kind: U.str(p.kind), title: U.clip(p.title, 200), details: U.clip(p.details, 1500),
      presenter_display: U.yes(p.will_present) ? U.clip(p.name, 120) : '', suggested_by: U.clip(p.name, 120), suggested_by_email: U.normEmail(p.email), org_display: U.clip(p.org_name, 160),
      minutes: /^\d{1,2}$/.test(U.str(p.minutes)) ? U.str(p.minutes) : '', status: 'pending', visibility: 'public', verification: 'self_reported', source_ref: sub.id,
      created_at: U.nowIso(ctx), updated_at: U.nowIso(ctx)
    });
    var team = C.roleEmails(store, 'facilitation_team');
    if (!team.length && C.roleEmail(store, 'facilitator')) team = [C.roleEmail(store, 'facilitator')];
    var when = meeting ? T.formatLongDate(meeting.date) : 'the next call';
    team.forEach(function (to) {
      C.queueNotification(store, ctx, {
        kind: 'topic_suggested', to: to, subject: '[Canopy] Agenda suggestion for ' + when + ': ' + U.clip(t.title, 80), related: 'Topics:' + t.id, dedupe_key: 'topic:' + t.id + ':' + to,
        body: 'Kind: ' + t.kind + '\nTitle: ' + t.title + (t.details ? '\nDetails: ' + t.details : '') + '\nFrom: ' + t.suggested_by + (t.org_display ? ' (' + t.org_display + ')' : '') + (t.presenter_display ? '\nThey can present it.' : '') +
          '\n\nTo put it on deck: Canopy Admin → Topics tab → select the row → Canopy → Approve. Approved topics show on the site and in the pre-call email.'
      });
    });
    C.queueNotification(store, ctx, {
      kind: 'acknowledgement', to: p.email, subject: '[Canopy] Agenda suggestion received', related: 'Topics:' + t.id, dedupe_key: 'ack:' + t.id,
      body: 'Thanks — your suggestion “' + t.title + '” was received for ' + when + '. The facilitation team shapes each agenda and will let you know if it fits this month or a later one.'
    });
    return {
      ok: true, status: 'pending_review', reference: t.id, refs: ['Topics:' + t.id],
      message: 'Thanks! Your suggestion was sent to the facilitation team for ' + when + '. They shape each agenda and will follow up' + (team.length ? '.' : ' once the team is listed in the system.')
    };
  };

  /** A collaborator proposes a progress update on a published action item (no Sheet access needed). */
  handlers.item_update = function (store, ctx, p, sub, settings) {
    var errors = {};
    var item = store.get('ActionItems', U.str(p.item_id));
    if (!item || item.status !== 'approved') errors.item_id = 'That action item could not be found.';
    if (!U.str(p.name)) errors.name = 'Please tell us who is sending the update.';
    if (p.email && !U.isEmail(p.email)) errors.email = 'Not a valid email.';
    var progress = U.str(p.progress);
    if (progress && ['open', 'in_progress', 'done', 'dropped'].indexOf(progress) < 0) errors.progress = 'Choose a status from the list.';
    if (!progress && !U.str(p.next_step) && !U.str(p.note)) errors.note = 'Share a status, a next step or a short note.';
    if (Object.keys(errors).length) return fail(errors);
    var changes = {};
    if (progress && progress !== item.progress) changes.progress = progress;
    if (U.str(p.next_step) && U.str(p.next_step) !== U.str(item.next_step)) changes.next_step = U.clip(p.next_step, 400);
    var cor = store.insert('Corrections', {
      id: U.makeId('cor', ctx), received_at: U.nowIso(ctx), record_ref: 'ActionItems:' + item.id,
      description: 'Progress update from ' + U.clip(p.name, 120) + (p.note ? ': ' + U.clip(p.note, 1000) : ''),
      proposed_changes: Object.keys(changes).length ? JSON.stringify(changes) : '',
      requester_name: U.clip(p.name, 120), requester_email: U.normEmail(p.email), state: 'open'
    });
    var steward = C.roleEmail(store, 'facilitator') || C.roleEmail(store, 'communications_steward');
    if (steward) {
      C.queueNotification(store, ctx, {
        kind: 'item_update', to: steward, subject: '[Canopy] Update on: ' + U.clip(item.description, 80), related: 'Corrections:' + cor.id, dedupe_key: 'review:' + cor.id,
        body: 'Action item: ' + item.description + '\nCurrent status: ' + (item.progress || 'open') + '\n\nUpdate from ' + U.clip(p.name, 120) + ':\n' +
          (changes.progress ? 'New status: ' + changes.progress + '\n' : '') + (changes.next_step ? 'Next step: ' + changes.next_step + '\n' : '') + (p.note ? 'Note: ' + U.clip(p.note, 1000) + '\n' : '') +
          '\nTo publish it: Canopy Admin → Corrections tab → select this row → Canopy → Apply selected correction.'
      });
    }
    if (U.isEmail(p.email)) {
      C.queueNotification(store, ctx, { kind: 'acknowledgement', to: p.email, subject: '[Canopy] Update received', related: 'Corrections:' + cor.id, dedupe_key: 'ack:' + cor.id, body: 'Thanks — your update on “' + item.description + '” was received and will appear on the site after a quick review.' });
    }
    return {
      ok: true, status: 'pending_review', reference: cor.id, refs: ['Corrections:' + cor.id],
      message: 'Thanks! Your update was received and will appear after a quick review' + (steward ? ' (the facilitator has been notified).' : '. No facilitator is assigned yet, so it will be reviewed before the next call.')
    };
  };

  handlers.correction = function (store, ctx, p, sub, settings) {
    var errors = {};
    if (!U.str(p.description)) errors.description = 'What should be corrected or removed?';
    if (p.email && !U.isEmail(p.email)) errors.email = 'Not a valid email.';
    if (Object.keys(errors).length) return fail(errors);
    var cor = store.insert('Corrections', {
      id: U.makeId('cor', ctx), received_at: U.nowIso(ctx), record_ref: U.clip(p.record_ref, 120), description: U.clip(p.description, 2000), proposed_changes: '',
      requester_name: U.clip(p.name, 120), requester_email: U.normEmail(p.email), state: 'open'
    });
    var steward = C.roleEmail(store, 'communications_steward') || C.roleEmail(store, 'directory_steward');
    if (steward) {
      C.queueNotification(store, ctx, {
        kind: 'correction', to: steward, subject: '[Canopy] Correction request', related: 'Corrections:' + cor.id, dedupe_key: 'review:' + cor.id,
        body: 'Record: ' + (cor.record_ref || 'not specified') + '\nRequest: ' + cor.description + '\nFrom: ' + (cor.requester_name || 'anonymous') + (cor.requester_email ? ' <' + cor.requester_email + '>' : '') + '\n\nResolve it in the Corrections tab.'
      });
    }
    if (U.isEmail(p.email)) {
      C.queueNotification(store, ctx, { kind: 'acknowledgement', to: p.email, subject: '[Canopy] Correction request received', related: 'Corrections:' + cor.id, dedupe_key: 'ack:' + cor.id, body: 'Thanks — your correction request was received and will be reviewed by a steward.' });
    }
    return { ok: true, status: 'received', reference: cor.id, refs: ['Corrections:' + cor.id], message: 'Thanks — your correction request was received.' + (steward ? ' A steward has been notified.' : ' No steward is assigned yet; it is recorded for review.') };
  };

  C.nextMeeting = function (store, ctx) {
    var now = ctx.now().getTime();
    return store
      .list('Meetings')
      .filter(function (m) {
        var end = T.localToDate(m.date, m.end_time || '11:00');
        return m.status === 'approved' && end && end.getTime() >= now;
      })
      .sort(function (a, b) {
        return a.date < b.date ? -1 : 1;
      })[0] || null;
  };

  C.SUBMISSION_TYPES = Object.keys(handlers);

  /** Entry point for every public form. */
  C.submit = function (store, ctx, payload) {
    payload = payload || {};
    var settings = C.settings(store);
    var type = U.str(payload.type);
    if (C.SUBMISSION_TYPES.indexOf(type) < 0) return { ok: false, code: 'bad_type', message: 'Unknown form.' };
    if (settings.SUBMISSIONS_ENABLED && !U.yes(settings.SUBMISSIONS_ENABLED)) {
      return { ok: false, code: 'paused', message: 'Online submissions are paused right now. Please try again later or ask on the next monthly call.' };
    }
    var clientId = U.clip(payload.client_id, 64);
    if (clientId) {
      var prior = store.list('Submissions').filter(function (s) {
        return s.client_id === clientId;
      })[0];
      if (prior) {
        var stored = U.parseJson(prior.outcome, null);
        if (stored) {
          stored.replayed = true;
          return stored;
        }
      }
    }
    var email = U.normEmail(payload.email || payload.submitter_email);
    // Honeypot: real people never fill the hidden "website_hp" field.
    if (U.str(payload.website_hp)) {
      return { ok: true, status: 'received', message: 'Thanks — your submission was received.' };
    }
    if (email) {
      var hourAgo = ctx.now().getTime() - 3600000;
      var recent = store.list('Submissions').filter(function (s) {
        return s.email_norm === email && new Date(s.received_at).getTime() > hourAgo;
      }).length;
      if (recent >= 12) return { ok: false, code: 'rate_limited', message: 'We have received many submissions from this address in the last hour. Please try again later.' };
    }
    var clean = {};
    Object.keys(payload).forEach(function (k) {
      if (k !== 'website_hp') clean[k] = payload[k];
    });
    var sub = store.insert('Submissions', {
      id: U.makeId('sub', ctx),
      received_at: U.nowIso(ctx),
      type: type,
      client_id: clientId,
      email_norm: email,
      payload_json: U.clip(JSON.stringify(clean), 45000),
      outcome: JSON.stringify({ ok: true, status: 'received', message: 'Received.' })
    });
    var before = store.list('Notifications').map(function (n) {
      return n.id;
    });
    var result;
    try {
      result = handlers[type](store, ctx, payload, sub, settings);
    } catch (e) {
      var msg = U.clip(e && e.message ? e.message : String(e), 500);
      store.update('Submissions', sub.id, { error: msg, processed_at: U.nowIso(ctx), outcome: JSON.stringify({ ok: true, status: 'saved_needs_attention', message: 'Your submission was saved, but something went wrong processing it. A steward will follow up.' }) });
      var exc = C.roleEmail(store, 'exceptions_steward');
      if (exc) C.queueNotification(store, ctx, { kind: 'escalation', to: exc, subject: '[Canopy] Submission needs attention', related: 'Submissions:' + sub.id, dedupe_key: 'err:' + sub.id, body: 'Processing failed: ' + msg + '\nSubmission ' + sub.id + ' is saved in the Submissions tab.' });
      return { ok: true, status: 'saved_needs_attention', reference: sub.id, message: 'Your submission was saved, but something went wrong processing it. A steward will follow up.' };
    }
    var created = store
      .list('Notifications')
      .filter(function (n) {
        return before.indexOf(n.id) < 0;
      })
      .map(function (n) {
        return n.id;
      });
    var publicResult = { ok: result.ok, status: result.status, code: result.code, message: result.message, errors: result.errors, reference: result.reference, membership_state: result.membership_state };
    if (result.ok) {
      store.update('Submissions', sub.id, { outcome: JSON.stringify(publicResult), record_refs: (result.refs || []).join(' '), processed_at: U.nowIso(ctx) });
    } else {
      // A rejected (invalid) submission is kept briefly for abuse checks but never replayed.
      store.update('Submissions', sub.id, { outcome: JSON.stringify({ ok: false, status: 'invalid' }), client_id: '', processed_at: U.nowIso(ctx), error: 'validation: ' + Object.keys(result.errors || {}).join(',') });
    }
    publicResult._notificationIds = created;
    return publicResult;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/70-steward.js ----
/*
 * Steward actions (no code needed: they are wired to the "Canopy" menu in the Admin
 * sheet) and private-link actions for participants (withdraw / respond / manage event).
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var S = C.schema;
  var T = C.time;

  function stamp(ctx, actor) {
    return { updated_at: U.nowIso(ctx), updated_by: actor };
  }

  /** Change editorial status. Returns the updated row. */
  C.setStatus = function (store, ctx, actor, table, id, status, note) {
    if (S.editorial.indexOf(table) < 0) throw new Error(table + ' has no editorial status.');
    if (S.STATUS.indexOf(status) < 0) throw new Error('Unknown status ' + status);
    var row = store.get(table, id);
    if (!row) throw new Error('Not found: ' + table + ' ' + id);
    var patch = stamp(ctx, actor);
    patch.status = status;
    if (status === 'approved') {
      patch.approved_by = actor;
      patch.approved_at = U.nowIso(ctx);
    }
    if (status === 'cancelled' && note && 'cancelled_reason' in row) patch.cancelled_reason = note;
    var out = store.update(table, id, patch);
    C.audit(store, ctx, actor, 'status:' + row.status + '→' + status, table, id, note || '');
    return out;
  };

  C.approve = function (store, ctx, actor, table, id) {
    var row = store.get(table, id);
    if (table === 'People' && row && !U.yes(row.directory_consent)) {
      // Approving is allowed (verifies the record) but the projection still hides them.
      C.audit(store, ctx, actor, 'note', table, id, 'approved without directory consent — will not be listed');
    }
    return C.setStatus(store, ctx, actor, table, id, 'approved');
  };
  C.unpublish = function (store, ctx, actor, table, id) {
    return C.setStatus(store, ctx, actor, table, id, 'unpublished');
  };
  C.cancel = function (store, ctx, actor, table, id, reason) {
    return C.setStatus(store, ctx, actor, table, id, 'cancelled', reason);
  };
  C.archive = function (store, ctx, actor, table, id) {
    return C.setStatus(store, ctx, actor, table, id, 'archived');
  };
  C.verify = function (store, ctx, actor, table, id) {
    var out = store.update(table, id, Object.assign(stamp(ctx, actor), { verification: 'verified' }));
    C.audit(store, ctx, actor, 'verified', table, id, '');
    return out;
  };

  /** Apply a correction's proposed changes to the record it references. */
  C.applyCorrection = function (store, ctx, actor, correctionId, overrideChanges) {
    var cor = store.get('Corrections', correctionId);
    if (!cor) throw new Error('Correction not found');
    if (cor.state !== 'open') throw new Error('Correction already ' + cor.state);
    var ref = U.str(cor.record_ref).split(':');
    var table = ref[0], id = ref[1];
    if (!S.correctable[table]) throw new Error('Record reference must look like Events:evt-123 (got "' + cor.record_ref + '")');
    var row = store.get(table, id);
    if (!row) throw new Error('Referenced record not found: ' + cor.record_ref);
    var changes = overrideChanges || U.parseJson(cor.proposed_changes, {});
    var patch = stamp(ctx, actor);
    var applied = {};
    Object.keys(changes || {}).forEach(function (f) {
      if (S.correctable[table].indexOf(f) >= 0) {
        patch[f] = U.clip(changes[f], 2000);
        applied[f] = { from: row[f], to: patch[f] };
      }
    });
    if (!Object.keys(applied).length) throw new Error('No correctable fields in this correction. Edit the record directly, then mark the correction resolved.');
    store.update(table, id, patch);
    store.update('Corrections', correctionId, { state: 'resolved', resolved_by: actor, resolved_at: U.nowIso(ctx) });
    C.audit(store, ctx, actor, 'apply_correction', table, id, applied);
    return applied;
  };

  C.resolveMembership = function (store, ctx, actor, membershipId, decision, message) {
    var mem = store.get('Memberships', membershipId);
    if (!mem) throw new Error('Request not found');
    var map = { acknowledge: 'acknowledged', welcome: 'active', decline: 'declined', withdraw: 'withdrawn' };
    var state = map[decision];
    if (!state) throw new Error('Unknown decision');
    if (['withdrawn', 'declined'].indexOf(mem.state) >= 0) return { changed: false, state: mem.state };
    if (mem.state === state) return { changed: false, state: state };
    store.update('Memberships', mem.id, { state: state, resolved_by: actor, resolved_at: U.nowIso(ctx), updated_at: U.nowIso(ctx) });
    C.audit(store, ctx, actor, 'membership:' + mem.state + '→' + state, 'Memberships', mem.id, U.clip(message, 300));
    var person = store.get('People', mem.person_id);
    var group = mem.group_id ? store.get('Groups', mem.group_id) : null;
    var label = group ? group.label : 'Canopy';
    if (person && (state === 'active' || state === 'declined')) {
      C.queueNotification(store, ctx, {
        kind: 'membership_' + state,
        to: person.private_email,
        subject: state === 'active' ? '[Canopy] Welcome to ' + label : '[Canopy] About your request to join ' + label,
        related: 'Memberships:' + mem.id,
        dedupe_key: 'decision:' + mem.id + ':' + state,
        body:
          state === 'active'
            ? 'Good news — the ' + label + ' contact confirmed you as a member.\n\n' + (group && group.welcome_message ? group.welcome_message + '\n\n' : '') + (group && group.meet_url ? 'Room link: ' + group.meet_url + '\n' : '') + (message ? '\nMessage from the contact: ' + U.clip(message, 1000) : '')
            : 'Thanks for your interest in ' + label + '. The group contact wasn’t able to add you right now.' + (message ? '\n\nMessage from the contact: ' + U.clip(message, 1000) : '') + '\n\nYou are welcome on the monthly Canopy call, and you can ask for help finding another place on the site.'
      });
    }
    if (state === 'withdrawn' && mem.routed_to) {
      C.queueNotification(store, ctx, {
        kind: 'membership_withdrawn', to: mem.routed_to, subject: '[Canopy] A request for ' + label + ' was withdrawn', related: 'Memberships:' + mem.id, dedupe_key: 'withdrawn:' + mem.id,
        body: 'The person who asked about ' + label + ' has withdrawn their request (' + mem.id + '). No action is needed.'
      });
    }
    return { changed: true, state: state };
  };

  /* -------- trusted calendar publishers -------- */

  C.calendarUrl = function (store) {
    var s = C.settings(store);
    var url = U.str(s.CALENDAR_URL) || (U.str(s.SITE_URL) ? U.str(s.SITE_URL).replace(/\/$/, '') + '/calendar/' : '');
    return url || '[CALENDAR_URL not configured]';
  };

  /** A trusted publisher is a People row with trusted_publisher = yes and a matching key. */
  C.findPublisher = function (store, key) {
    if (!key || String(key).length < 20) return null;
    var h = U.tokenHash(key);
    return store.list('People').filter(function (p) {
      return p.publisher_key_hash === h && U.yes(p.trusted_publisher) && ['archived', 'unpublished', 'cancelled'].indexOf(p.status) < 0;
    })[0] || null;
  };

  /** Create (or replace) a person's personal publishing link. Returns the link once; only its hash is stored. */
  C.createPublisherKey = function (store, ctx, actor, personId) {
    var p = store.get('People', personId);
    if (!p) throw new Error('Select a row in the People tab.');
    var key = U.newToken(ctx);
    store.update('People', personId, { trusted_publisher: 'yes', publisher_key_hash: U.tokenHash(key), updated_at: U.nowIso(ctx), updated_by: actor });
    var link = C.calendarUrl(store) + '#/submit?key=' + key;
    C.audit(store, ctx, actor, 'publisher_key_created', 'People', personId, 'previous link (if any) no longer works');
    if (U.isEmail(p.private_email)) {
      var cal = C.settings(store).CAL_NAME || 'community calendar';
      C.queueNotification(store, ctx, {
        kind: 'publisher_link', to: p.private_email, subject: 'Your publishing link for the ' + cal, related: 'People:' + personId, dedupe_key: 'publisher:' + personId + ':' + U.nowIso(ctx),
        body: 'Hi ' + (U.str(p.display_name).split(/\s+/)[0] || 'there') + ',\n\nYou can now publish events straight to the ' + cal + ' without waiting for review. Use this personal link to submit events:\n\n' + link +
          '\n\nPlease keep it to yourself — anyone with the link can publish. If it is ever shared by mistake, ask a steward for a new one (the old one stops working).'
      });
    }
    return { link: link, person: p.display_name };
  };

  C.revokePublisher = function (store, ctx, actor, personId) {
    store.update('People', personId, { trusted_publisher: 'no', publisher_key_hash: '', updated_at: U.nowIso(ctx), updated_by: actor });
    C.audit(store, ctx, actor, 'publisher_revoked', 'People', personId, '');
  };

  /* -------- private links (token holders only; no account) -------- */

  function findByToken(store, table, field, token) {
    if (!token || String(token).length < 20) return null;
    var h = U.tokenHash(token);
    return store.list(table).filter(function (r) {
      return r[field] === h;
    })[0] || null;
  }

  C.tokenInfo = function (store, ctx, kind, token) {
    if (kind === 'withdraw' || kind === 'respond') {
      var mem = findByToken(store, 'Memberships', kind === 'withdraw' ? 'withdraw_token_hash' : 'respond_token_hash', token);
      if (!mem) return { ok: false, message: 'This link is not valid or has expired.' };
      var g = mem.group_id ? store.get('Groups', mem.group_id) : null;
      var info = { ok: true, kind: kind, state: mem.state, label: g ? g.label : 'General interest (help finding a place)' };
      if (kind === 'respond') {
        var p = store.get('People', mem.person_id);
        info.requester_first_name = p ? U.str(p.display_name).split(/\s+/)[0] : '';
        info.note = mem.note;
      }
      return info;
    }
    if (kind === 'manage') {
      var ev = findByToken(store, 'Events', 'manage_token_hash', token);
      if (!ev) return { ok: false, message: 'This link is not valid or has expired.' };
      var o = { ok: true, kind: 'manage', status: ev.status, event: {} };
      S.correctable.Events.forEach(function (f) {
        o.event[f] = ev[f];
      });
      return o;
    }
    return { ok: false, message: 'Unknown link.' };
  };

  C.tokenAction = function (store, ctx, body) {
    var kind = U.str(body.kind), token = U.str(body.token);
    if (kind === 'withdraw') {
      var mem = findByToken(store, 'Memberships', 'withdraw_token_hash', token);
      if (!mem) return { ok: false, message: 'This link is not valid.' };
      var r = C.resolveMembership(store, ctx, 'participant (private link)', mem.id, 'withdraw');
      return { ok: true, state: r.state, message: r.changed ? 'Your request has been withdrawn. The contact has been told; no further emails will be sent about it.' : 'This request was already ' + r.state + '.' };
    }
    if (kind === 'respond') {
      var m2 = findByToken(store, 'Memberships', 'respond_token_hash', token);
      if (!m2) return { ok: false, message: 'This link is not valid.' };
      var decision = U.str(body.decision);
      if (['acknowledge', 'welcome', 'decline'].indexOf(decision) < 0) return { ok: false, message: 'Choose acknowledge, welcome or decline.' };
      var r2 = C.resolveMembership(store, ctx, 'contact (private link): ' + m2.routed_to, m2.id, decision, body.message);
      var msgs = { acknowledged: 'Marked as acknowledged. Please follow up with them directly.', active: 'They are now an active member and have been sent the welcome information.', declined: 'Marked as declined. They have been sent a polite note.' };
      return { ok: true, state: r2.state, message: r2.changed ? msgs[r2.state] : 'This request is already ' + r2.state + '.' };
    }
    if (kind === 'manage') {
      var ev = findByToken(store, 'Events', 'manage_token_hash', token);
      if (!ev) return { ok: false, message: 'This link is not valid.' };
      if (body.op === 'cancel') {
        if (ev.status === 'cancelled') return { ok: true, message: 'This event is already cancelled.' };
        C.setStatus(store, ctx, 'submitter (private link)', 'Events', ev.id, 'cancelled', U.clip(body.reason, 300) || 'Cancelled by organizer');
        var st = C.roleEmail(store, 'events_steward');
        if (st) C.queueNotification(store, ctx, { kind: 'event_cancelled', to: st, subject: '[Canopy] Event cancelled by organizer: ' + ev.title, related: 'Events:' + ev.id, dedupe_key: 'cancel:' + ev.id, body: ev.title + ' (' + ev.date + ') was cancelled by its submitter and has been removed from upcoming views.' });
        return { ok: true, message: 'Cancelled. It has been removed from the upcoming calendar.' };
      }
      if (body.op === 'correct') {
        var changes = {};
        S.correctable.Events.forEach(function (f) {
          if (body.changes && body.changes[f] !== undefined && U.str(body.changes[f]) !== U.str(ev[f])) changes[f] = U.clip(body.changes[f], 600);
        });
        if (!Object.keys(changes).length) return { ok: false, message: 'No changes found.' };
        var cor = store.insert('Corrections', {
          id: U.makeId('cor', ctx), received_at: U.nowIso(ctx), record_ref: 'Events:' + ev.id, description: 'Organizer correction via private link', proposed_changes: JSON.stringify(changes),
          requester_name: ev.submitter_name, requester_email: ev.submitter_email, state: 'open'
        });
        var st2 = C.roleEmail(store, 'events_steward');
        if (st2) C.queueNotification(store, ctx, { kind: 'correction', to: st2, subject: '[Canopy] Event correction: ' + ev.title, related: 'Corrections:' + cor.id, dedupe_key: 'review:' + cor.id, body: 'Proposed changes to ' + ev.title + ':\n' + JSON.stringify(changes, null, 2) + '\n\nSelect the row in Corrections → Canopy menu → Apply selected correction.' });
        return { ok: true, message: 'Thanks — your correction was sent for review. The listing will update once a steward applies it.', reference: cor.id };
      }
      return { ok: false, message: 'Unknown action.' };
    }
    return { ok: false, message: 'Unknown link.' };
  };

  /** Steward checklist: what needs a human (shown in the "Canopy → Review queue" sidebar). */
  C.reviewQueue = function (store, ctx) {
    var q = { pending: [], unassigned: [], failed: [], corrections: [], upcomingWithoutLink: [] };
    S.editorial.forEach(function (t) {
      store.list(t).forEach(function (r) {
        if (r.status === 'pending') q.pending.push(t + ':' + r.id + ' — ' + (r.title || r.name || r.display_name || r.label || r.description || '').slice(0, 60));
      });
    });
    store.list('Memberships').forEach(function (m) {
      if (m.routing === 'unassigned' && ['interested', 'waitlisted'].indexOf(m.state) >= 0) q.unassigned.push('Memberships:' + m.id);
    });
    store.list('Notifications').forEach(function (n) {
      if (n.status === 'failed') q.failed.push('Notifications:' + n.id + ' → ' + n.to + ' (' + n.last_error + ')');
    });
    store.list('Corrections').forEach(function (c) {
      if (c.state === 'open') q.corrections.push('Corrections:' + c.id + ' — ' + c.record_ref);
    });
    var settings = C.settings(store);
    var next = C.nextMeeting(store, ctx);
    if (next && !U.safeUrl(next.meet_url) && !U.safeUrl(settings.MAIN_MEET_URL)) q.upcomingWithoutLink.push('Meetings:' + next.id + ' (' + next.date + ') has no join link — site shows “Link coming soon”.');
    return q;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/80-changeset.js ----
/*
 * Change sets: the bridge between the monthly AI-assisted workflow and the records.
 * Claude (in the private Canopy Project) proposes a JSON change set; a steward pastes it
 * into the ChangeSets tab, previews the diff, and applies it. All-or-nothing: if any
 * operation is invalid, nothing is applied. "remove" archives — nothing is hard-deleted.
 *
 * {
 *   "title": "December 12 call — recap and action items",
 *   "operations": [
 *     {"op": "add",    "table": "Recaps", "record": {"meeting_id": "mtg-2026-12-12", "summary": "...", "status": "draft"}},
 *     {"op": "update", "table": "Meetings", "id": "mtg-2027-01-09", "changes": {"agenda": "..."}},
 *     {"op": "remove", "table": "Requests", "id": "req-abc"}
 *   ]
 * }
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var S = C.schema;

  var LOCKED = ['id', 'created_at', 'approved_by', 'approved_at', 'updated_by', 'manage_token_hash', 'submitter_email', 'contact_email', 'backup_email', 'private_email', 'email_norm'];
  // contact_email/backup_email on Groups are routing addresses: allowed only via direct sheet edit,
  // so an AI-drafted change set can never redirect people's private details.

  function check(store, cs) {
    var errors = [];
    var ops = [];
    if (!cs || !Array.isArray(cs.operations)) return { errors: ['Change set must have an "operations" array.'], ops: [] };
    cs.operations.forEach(function (op, i) {
      var where = '#' + (i + 1) + ' ';
      var table = U.str(op.table);
      if (S.changeSetTables.indexOf(table) < 0) {
        errors.push(where + 'table "' + table + '" cannot be changed by a change set.');
        return;
      }
      var cols = S.columns(table);
      var fields = op.op === 'add' ? op.record : op.changes;
      var bad = Object.keys(fields || {}).filter(function (f) {
        return cols.indexOf(f) < 0 || (LOCKED.indexOf(f) >= 0 && !(op.op === 'add' && f === 'id'));
      });
      if (bad.length) errors.push(where + 'fields not allowed on ' + table + ': ' + bad.join(', '));
      if (fields && fields.status && S.STATUS.indexOf(fields.status) < 0 && table !== 'Verification') errors.push(where + 'unknown status "' + fields.status + '"');
      if (op.op === 'add') {
        if (!op.record || typeof op.record !== 'object') errors.push(where + 'add needs a "record" object.');
        else if (op.record.id && store.get(table, op.record.id)) errors.push(where + table + ' ' + op.record.id + ' already exists — use update.');
        ops.push({ op: 'add', table: table, id: (op.record && op.record.id) || '(new)', changes: op.record || {} });
      } else if (op.op === 'update' || op.op === 'remove') {
        var row = store.get(table, U.str(op.id));
        if (!row) {
          errors.push(where + table + ' ' + op.id + ' not found.');
          return;
        }
        var diff = {};
        var ch = op.op === 'remove' ? (table === 'Verification' ? { state: 'resolved' } : { status: 'archived' }) : op.changes || {};
        Object.keys(ch).forEach(function (f) {
          if (U.str(row[f]) !== U.str(ch[f])) diff[f] = { from: U.str(row[f]), to: U.str(ch[f]) };
        });
        ops.push({ op: op.op, table: table, id: row.id, changes: diff, unchanged: !Object.keys(diff).length });
      } else {
        errors.push(where + 'op must be add, update or remove.');
      }
    });
    return { errors: errors, ops: ops };
  }

  C.previewChangeSet = function (store, cs) {
    var r = check(store, cs);
    var lines = [];
    r.ops.forEach(function (o) {
      if (o.op === 'add') {
        lines.push('ADD ' + o.table + ' ' + o.id + ': ' + Object.keys(o.changes).map(function (f) { return f + '=' + JSON.stringify(U.clip(o.changes[f], 80)); }).join(', '));
      } else if (o.unchanged) {
        lines.push('NO CHANGE ' + o.table + ' ' + o.id);
      } else {
        lines.push((o.op === 'remove' ? 'ARCHIVE ' : 'CHANGE ') + o.table + ' ' + o.id + ': ' + Object.keys(o.changes).map(function (f) { return f + ' ' + JSON.stringify(U.clip(o.changes[f].from, 60)) + ' → ' + JSON.stringify(U.clip(o.changes[f].to, 60)); }).join('; '));
      }
    });
    return { ok: !r.errors.length, errors: r.errors, ops: r.ops, text: (r.errors.length ? 'ERRORS — nothing will be applied:\n' + r.errors.join('\n') + '\n\n' : '') + lines.join('\n') };
  };

  C.applyChangeSet = function (store, ctx, actor, cs) {
    var pre = C.previewChangeSet(store, cs);
    if (!pre.ok) return { ok: false, errors: pre.errors, applied: 0 };
    var applied = [];
    cs.operations.forEach(function (op) {
      var table = op.table;
      var now = U.nowIso(ctx);
      if (op.op === 'add') {
        var rec = Object.assign({}, op.record);
        if (!rec.id) rec.id = U.makeId(S.tables[table].prefix || 'rec', ctx);
        if (table !== 'Verification') {
          rec.status = rec.status || 'draft';
          rec.visibility = rec.visibility || 'public';
          rec.verification = rec.verification || 'unverified';
          rec.created_at = now;
          rec.updated_at = now;
          rec.updated_by = actor;
          rec.source_ref = rec.source_ref || 'changeset:' + (cs.title || '');
          if (rec.status === 'approved') {
            rec.approved_by = actor;
            rec.approved_at = now;
          }
        }
        store.insert(table, rec);
        applied.push('add ' + table + ':' + rec.id);
      } else {
        var ch = op.op === 'remove' ? (table === 'Verification' ? { state: 'resolved' } : { status: 'archived' }) : Object.assign({}, op.changes);
        if (table !== 'Verification') {
          ch.updated_at = now;
          ch.updated_by = actor;
          if (ch.status === 'approved') {
            ch.approved_by = actor;
            ch.approved_at = now;
          }
        }
        store.update(table, op.id, ch);
        applied.push(op.op + ' ' + table + ':' + op.id);
      }
    });
    C.audit(store, ctx, actor, 'apply_changeset', 'ChangeSets', '', { title: cs.title || '', applied: applied });
    return { ok: true, applied: applied.length, details: applied };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/85-reminders.js ----
/*
 * Pre-call rhythm (the "Tuesday email" model agreed on Dec 12, 2026):
 *   - HEADSUP_DAYS_BEFORE (default 7): the facilitation team gets an auto-drafted agenda,
 *     the topics people suggested, and what still needs a decision.
 *   - REMINDER_DAYS_BEFORE (default 4, the Tuesday before a Saturday call): the reminder
 *     email to the coalition — when/where, the agenda, open retreat goals and action
 *     items, and how to add a topic. REMINDER_MODE:
 *       draft (default) → saved as a Gmail draft in the Canopy account for one-click send
 *       send            → sent automatically (only when LIVE_SENDING = yes)
 *       off             → nothing
 * Each meeting row records when its heads-up and reminder were handled, so nothing repeats.
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var T = C.time;

  C.DEFAULT_AGENDA_TEMPLATE = [
    '1. Welcome and roll call: who’s here (5 min)',
    '2. Retreat goals check-in: updates, and where we’re playing defense or offense (15 min)',
    '3. Focus topic: {focus} (20 min)',
    '4. Working groups: report-backs, asks and who’s plugging in (10 min)',
    '5. Announcements and events (5 min){announcements}',
    '6. Owners, next steps and what goes on the next agenda (5 min)'
  ].join('\n');

  C.daysUntil = function (meeting, now) {
    var today = T.parseDate(T.todayChicago(now));
    var d = T.parseDate(meeting.date);
    if (!today || !d) return null;
    return Math.round((Date.UTC(d.y, d.m - 1, d.d) - Date.UTC(today.y, today.m - 1, today.d)) / 86400000);
  };

  function siteBase(settings) {
    return U.str(settings.SITE_URL).replace(/#.*$/, '').replace(/\/$/, '');
  }

  function topicsFor(store, meeting, statuses) {
    return store.list('Topics').filter(function (t) {
      return t.meeting_id === meeting.id && statuses.indexOf(t.status) >= 0;
    });
  }

  /** The meeting's own agenda if a steward wrote one; otherwise a draft from the template and approved topics. */
  C.agendaFor = function (store, meeting) {
    if (U.str(meeting.agenda)) return { text: U.str(meeting.agenda), drafted: false };
    var settings = C.settings(store);
    var approved = topicsFor(store, meeting, ['approved']);
    var focus = approved.filter(function (t) { return t.kind === 'focus'; });
    var ann = approved.filter(function (t) { return t.kind === 'announcement'; });
    var focusText = focus.length
      ? focus.map(function (t) { return t.title + (t.presenter_display ? ' (' + t.presenter_display + ')' : ''); }).join('; ')
      : U.str(meeting.checkpoint) ? U.str(meeting.checkpoint) + ' (to be confirmed)' : 'to be confirmed';
    var annText = ann.length ? '\n   ' + ann.map(function (t) { return '• ' + t.title + (t.org_display ? ' (' + t.org_display + ')' : ''); }).join('\n   ') : '';
    var tpl = U.str(settings.AGENDA_TEMPLATE) || C.DEFAULT_AGENDA_TEMPLATE;
    return { text: tpl.replace('{focus}', focusText).replace('{announcements}', annText), drafted: true };
  };

  function whereText(store, meeting) {
    var settings = C.settings(store);
    var fmt = U.str(meeting.format) || 'online';
    var join = U.safeUrl(meeting.meet_url) || U.safeUrl(settings.MAIN_MEET_URL);
    if (fmt === 'in_person') return 'In person: ' + (U.str(meeting.location) || 'location to be confirmed');
    if (fmt === 'hybrid') return 'In person: ' + (U.str(meeting.location) || 'location to be confirmed') + '\nOr join online: ' + (join || 'link coming soon');
    return 'Join on Google Meet: ' + (join || 'link coming soon');
  }

  function openItems(store) {
    var meetings = {};
    store.list('Meetings').forEach(function (m) { meetings[m.id] = m; });
    return store.list('ActionItems').filter(function (a) {
      return a.status === 'approved' && ['done', 'dropped'].indexOf(a.progress) < 0;
    }).map(function (a) {
      var m = meetings[a.meeting_id];
      return { a: a, from: m ? (m.title || 'Call') + ', ' + T.formatShortDate(m.date) : '' };
    });
  }

  /** The coalition reminder email. */
  C.buildReminder = function (store, ctx, meeting) {
    var settings = C.settings(store);
    var base = siteBase(settings) || '[SITE_URL not configured]';
    var agenda = C.agendaFor(store, meeting);
    var items = openItems(store);
    var asks = topicsFor(store, meeting, ['approved']).filter(function (t) { return t.kind === 'ask'; });
    var lines = [
      'Hi everyone,', '',
      'Canopy meets ' + T.formatLongDate(meeting.date) + ', ' + T.formatTime(meeting.start_time) + '–' + T.formatTime(meeting.end_time) + ' Central Time.',
      whereText(store, meeting), '',
      (agenda.drafted ? 'Proposed agenda:' : 'Agenda:'), agenda.text, ''
    ];
    if (asks.length) {
      lines.push('Asks people are bringing:');
      asks.forEach(function (t) { lines.push('• ' + t.title + (t.suggested_by ? ' (' + t.suggested_by + ')' : '')); });
      lines.push('');
    }
    if (items.length) {
      lines.push('Retreat goals and action items still open. Come ready with a quick update, or post one beforehand:');
      items.slice(0, 15).forEach(function (x) {
        lines.push('• ' + x.a.description + ' (owner: ' + (x.a.owner_display || 'not yet assigned') + '; ' + (x.a.progress || 'open').replace('_', ' ') + ')');
      });
      if (items.length > 15) lines.push('• …and ' + (items.length - 15) + ' more on the site');
      lines.push('Post an update: ' + base + '/#/collaborate', '');
    }
    lines.push(
      'Want something on the agenda? Suggest it here: ' + base + '/#/forms/topic',
      'Can’t make it? Send a written update: ' + base + '/#/forms/update',
      'Running notes and past recaps: ' + base + '/#/meetings/' + meeting.id, '',
      'See you there,', U.str(settings.FACILITATION_TEAM_PUBLIC) ? 'The Canopy facilitation team (' + U.str(settings.FACILITATION_TEAM_PUBLIC) + ')' : 'The Canopy facilitation team'
    );
    var to = U.str(settings.REMINDER_TO).split(/[,;\s]+/).filter(U.isEmail);
    var bcc = [];
    if (U.yes(settings.REMINDER_INCLUDE_SUBSCRIBERS)) {
      bcc = store.list('People').filter(function (p) {
        return U.yes(p.updates_consent) && U.isEmail(p.private_email) && ['archived', 'cancelled'].indexOf(p.status) < 0 && !p.duplicate_of;
      }).map(function (p) { return U.normEmail(p.private_email); }).filter(function (e) { return to.indexOf(e) < 0; });
    }
    var label = U.str(meeting.format) === 'in_person' ? 'in person' : '';
    return {
      to: to, bcc: bcc,
      subject: 'Canopy ' + (label ? label + ' ' : '') + 'this ' + T.formatLongDate(meeting.date).split(',')[0] + ': ' + T.formatShortDate(meeting.date).replace(/^\w+, /, '') + ', ' + T.formatTime(meeting.start_time),
      body: lines.join('\n'),
      agenda_drafted: agenda.drafted
    };
  };

  /** The facilitation team's heads-up a week out. */
  C.buildHeadsUp = function (store, ctx, meeting) {
    var settings = C.settings(store);
    var agenda = C.agendaFor(store, meeting);
    var pending = topicsFor(store, meeting, ['pending']);
    var approved = topicsFor(store, meeting, ['approved']);
    var days = C.daysUntil(meeting, ctx.now());
    var mode = U.str(settings.REMINDER_MODE) || 'draft';
    var remDays = +settings.REMINDER_DAYS_BEFORE || 4;
    var lines = [
      'Canopy meets in ' + days + ' day' + (days === 1 ? '' : 's') + ': ' + T.formatLongDate(meeting.date) + ', ' + T.formatTime(meeting.start_time) + '.',
      whereText(store, meeting), '',
      agenda.drafted ? 'Auto-drafted agenda (nobody has written one yet):' : 'Agenda in the Sheet:', agenda.text, ''
    ];
    lines.push('Topic suggestions waiting for you (' + pending.length + '):');
    if (pending.length) pending.forEach(function (t) { lines.push('• [' + t.kind + '] ' + t.title + ' (' + t.suggested_by + ')'); });
    else lines.push('• none');
    lines.push('', 'Already on deck (' + approved.length + '):');
    if (approved.length) approved.forEach(function (t) { lines.push('• [' + t.kind + '] ' + t.title); });
    else lines.push('• none');
    lines.push('',
      'To finish the agenda: Canopy Admin → Topics tab (approve what fits) and the Meetings tab → ' + meeting.id + ' → agenda cell (edit or paste).',
      'Want to cue someone up? Ask them now so they can prepare.', '',
      mode === 'off' ? 'The coalition reminder email is switched off (Settings → REMINDER_MODE).' :
        'The coalition reminder ' + (mode === 'send' && U.yes(settings.LIVE_SENDING) ? 'goes out automatically' : 'will be saved as a Gmail draft in the Canopy account, ready for one of you to review and send,') + ' ' + remDays + ' days before the call.'
    );
    return { subject: '[Canopy] Agenda heads-up for ' + T.formatLongDate(meeting.date), body: lines.join('\n') };
  };

  C.upcomingCall = function (store, ctx) {
    var now = ctx.now().getTime();
    return store.list('Meetings').filter(function (m) {
      var end = T.localToDate(m.date, m.end_time || '23:59');
      return m.status === 'approved' && end && end.getTime() >= now;
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0] || null;
  };

  /**
   * Run once a day. adapter: { draft({to,bcc,subject,body}), send({to,bcc,subject,body}) }
   * Returns a list of what happened (for logs and tests).
   */
  C.runReminders = function (store, ctx, adapter) {
    var settings = C.settings(store);
    var out = [];
    var m = C.upcomingCall(store, ctx);
    if (!m) return out;
    var days = C.daysUntil(m, ctx.now());
    if (days === null || days < 1) return out;
    var headsDays = +settings.HEADSUP_DAYS_BEFORE || 7;
    var remDays = +settings.REMINDER_DAYS_BEFORE || 4;
    var mode = U.str(settings.REMINDER_MODE) || 'draft';
    var stamp = U.nowIso(ctx);

    if (days <= headsDays && !U.str(m.headsup_sent_at)) {
      var team = C.roleEmails(store, 'facilitation_team');
      if (!team.length && C.roleEmail(store, 'facilitator')) team = [C.roleEmail(store, 'facilitator')];
      var hu = C.buildHeadsUp(store, ctx, m);
      team.forEach(function (to) {
        C.queueNotification(store, ctx, { kind: 'agenda_headsup', to: to, subject: hu.subject, body: hu.body, related: 'Meetings:' + m.id, dedupe_key: 'headsup:' + m.id + ':' + to });
      });
      store.update('Meetings', m.id, { headsup_sent_at: team.length ? stamp : stamp + ' (no facilitation team listed)' });
      out.push({ type: 'headsup', meeting: m.id, recipients: team.length });
    }

    if (mode !== 'off' && days <= remDays && !U.str(m.reminder_sent_at)) {
      var msg = C.buildReminder(store, ctx, m);
      var canSend = mode === 'send' && U.yes(settings.LIVE_SENDING) && (msg.to.length || msg.bcc.length);
      try {
        if (canSend) adapter.send(msg);
        else adapter.draft(msg);
        store.update('Meetings', m.id, { reminder_sent_at: stamp + (canSend ? ' (sent)' : ' (draft saved)') });
        out.push({ type: 'reminder', meeting: m.id, how: canSend ? 'sent' : 'draft', to: msg.to.length, bcc: msg.bcc.length });
      } catch (e) {
        var exc = C.roleEmail(store, 'exceptions_steward');
        if (exc) C.queueNotification(store, ctx, { kind: 'escalation', to: exc, subject: '[Canopy] Reminder email could not be prepared', body: 'Error: ' + (e && e.message) + '\nMeeting: ' + m.id, related: 'Meetings:' + m.id, dedupe_key: 'remerr:' + m.id + ':' + stamp.slice(0, 10) });
        out.push({ type: 'reminder', meeting: m.id, error: String(e && e.message) });
      }
    }
    return out;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/90-api.js ----
/*
 * API surface shared by the Apps Script web app, the local server and the in-browser demo.
 *   GET  ?action=public                 -> public snapshot JSON (allowlisted fields only)
 *   GET  ?action=ics[&which=meetings|events]
 *   GET  ?action=token&kind=withdraw|respond|manage&t=TOKEN
 *   GET  ?action=health
 *   POST {action:"submit", ...form fields}
 *   POST {action:"token", kind, token, ...}
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;

  C.VERSION = '1.0.0';

  C.handleGet = function (store, ctx, params) {
    params = params || {};
    var action = U.str(params.action) || 'public';
    if (action === 'public') return { type: 'json', body: C.buildPublicSnapshot(store, ctx) };
    if (action === 'ics') return { type: 'ics', body: C.buildPublicIcs(store, ctx, U.str(params.which), { county: U.str(params.county), category: U.str(params.category) }) };
    if (action === 'token') return { type: 'json', body: C.tokenInfo(store, ctx, U.str(params.kind), U.str(params.t)) };
    if (action === 'health') {
      var s = C.settings(store);
      return { type: 'json', body: { ok: true, version: C.VERSION, live_sending: U.yes(s.LIVE_SENDING), submissions_enabled: !s.SUBMISSIONS_ENABLED || U.yes(s.SUBMISSIONS_ENABLED), time: U.nowIso(ctx) } };
    }
    return { type: 'json', body: { ok: false, message: 'Unknown action' } };
  };

  C.handlePost = function (store, ctx, body, mailer) {
    body = body || {};
    var action = U.str(body.action);
    var out;
    var before = store.list('Notifications').map(function (n) {
      return n.id;
    });
    if (action === 'submit') out = C.submit(store, ctx, body);
    else if (action === 'token') out = C.tokenAction(store, ctx, body);
    else out = { ok: false, message: 'Unknown action' };
    // Send what this request queued right away (records are already saved).
    var ids = store
      .list('Notifications')
      .filter(function (n) {
        return before.indexOf(n.id) < 0;
      })
      .map(function (n) {
        return n.id;
      });
    if (ids.length && mailer) {
      try {
        C.processOutbox(store, ctx, mailer, { ids: ids });
      } catch (e) {
        /* the time-driven trigger retries */
      }
    }
    var clean = {};
    Object.keys(out).forEach(function (k) {
      if (k.charAt(0) !== '_' && out[k] !== undefined) clean[k] = out[k];
    });
    return { type: 'json', body: clean };
  };

  /* ---------- Google Form reuse (Ava's existing form) ----------
   * Maps a Form response (namedValues: {"Question title": ["answer"]}) to an
   * "organization" submission. FORM_MAPPING (Settings, JSON) maps our field names to
   * question titles; without it we match on keywords in the question titles.
   */
  var GUESS = {
    name: /(your|preferred)?\s*name(?!.*organi[sz]ation)/i,
    email: /e-?mail/i,
    org_name: /organi[sz]ation(\s*name)?$|^organi[sz]ation|group name/i,
    description: /describe|description|what.*(do|work)/i,
    mission: /mission/i,
    website: /website|url/i,
    logo_url: /logo/i,
    locality: /city|town|locality|where|service area|county/i
  };

  C.mapFormResponse = function (namedValues, mappingJson) {
    var mapping = U.parseJson(mappingJson || '', null);
    var titles = Object.keys(namedValues || {});
    function val(title) {
      var v = namedValues[title];
      return U.str(Array.isArray(v) ? v.join('; ') : v);
    }
    var p = { type: 'organization', source: 'google_form' };
    Object.keys(GUESS).forEach(function (field) {
      var title = mapping && mapping[field] ? mapping[field] : titles.filter(function (t) {
        return GUESS[field].test(t) && !(field === 'name' && /organi[sz]ation/i.test(t)) && !(field === 'email' && /public/i.test(t));
      })[0];
      if (title && namedValues[title] !== undefined) p[field] = val(title);
    });
    // Logo answers from file-upload questions are Drive links; keep them only as text links.
    if (p.logo_url && !U.isHttpUrl(p.logo_url)) delete p.logo_url;
    if (!p.org_name) p.as_individual = 'yes';
    if (!p.locality) p.locality = 'Not stated (from Google Form)';
    if (!p.description) p.description = p.mission || 'Not stated (from Google Form)';
    // The existing form did not ask for directory consent, so none is assumed.
    p.consent_directory = 'no';
    return p;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

// ---- core/95-seed.js ----
/*
 * Seed data. Production seed = real planning content, all DRAFT (nothing public until a
 * steward approves). No invented URLs, contacts, memberships or schedules.
 * Demo seed = clearly labelled demo records with example.org test recipients.
 * Unverified transcript names are NOT in this file: they go only into the private
 * Verification tab (imported from a CSV kept outside the repository).
 */
(function (root) {
  var C = (root.Canopy = root.Canopy || {});
  var U = C.util;
  var T = C.time;

  C.DEFAULT_SETTINGS = [
    ['SITE_NAME', 'Canopy', 'Public name (pending coalition approval).'],
    ['SITE_TAGLINE', 'Second Saturdays for a More Sustainable DeKalb County, Illinois', 'Public tagline (pending coalition approval).'],
    ['SITE_URL', '', 'Public site address, e.g. https://canopy.decarbondekalb.com — used in email links. PLACEHOLDER.'],
    ['MAIN_MEET_URL', '', 'The same Google Meet link every month. Empty = site shows “Link coming soon”. PLACEHOLDER.'],
    ['ORG_FORM_URL', '', 'Ava’s existing Google Form (optional). Empty = site uses its built-in form only. PLACEHOLDER.'],
    ['FORM_MAPPING', '', 'Optional JSON mapping our fields to the Google Form question titles.'],
    ['LIVE_SENDING', 'no', 'yes = emails are really sent. Keep "no" until roles and test recipients are confirmed.'],
    ['TEST_RECIPIENT', '', 'If set, every live email goes to this one inbox instead (for testing).'],
    ['REPLY_TO', '', 'Reply-to address on automatic emails (a shared coalition inbox).'],
    ['SUBMISSIONS_ENABLED', 'yes', 'no = pause all public forms (site shows a pause message).'],
    ['SHOW_DEMO_CONTENT', 'no', 'yes = demo records appear on the public site, labelled DEMO.'],
    ['SITE_NOTICE', 'Prototype — content is draft until coalition stewards approve it.', 'Banner text on every page. Empty = no banner.'],
    ['CORRECTIONS_EMAIL_PUBLIC', '', 'Optional public email for corrections, shown in the footer.'],
    ['PLATFORM_NOTE', 'Canopy is coalition-led. DeCarbon DeKalb provides the Google Meet platform and shared technical infrastructure; it does not own, lead or govern Canopy. Candidate-support organizing happens elsewhere, outside this site and its rooms.', 'Shown in the footer.'],
    ['CAL_NAME', 'DeKalb County, Illinois Community Sustainability Calendar', 'Name of the DeCarbon DeKalb community calendar.'],
    ['CAL_TAGLINE', 'Community sustainability events across DeKalb County and northern Illinois.', 'Calendar tagline.'],
    ['CAL_OWNER_NOTE', 'Anyone can submit an event. Trusted community groups publish directly; everything else is reviewed first. Questions or a problem with a listing? Use “Report a problem” below.', 'Shown in the calendar footer.'],
    ['CAL_NOTICE', '', 'Optional banner on the calendar page.'],
    ['CAL_CONTACT_EMAIL', 'canopy@decarbondekalb.com', 'Public email for calendar questions and problems (e.g. a shared DeCarbon inbox). Shown in the calendar footer.'],
    ['CALENDAR_URL', '', 'Public calendar address, e.g. https://canopy.decarbondekalb.com/calendar/ (defaults to SITE_URL + /calendar/).'],
    ['CALL_PURPOSE', 'The second-Saturday call is where Canopy’s leaders coordinate and strategize: a quick roll call on the goals from the October retreat, one focus topic, working-group report-backs, and announcements at the end. The work itself happens in working groups, which report back.', 'Shown on the site: what the monthly call is for.'],
    ['CALL_AUDIENCE', 'Leaders of organizations working toward a more sustainable DeKalb County, Illinois, and people stepping into leadership — including those who weren’t at the October retreat.', 'Shown on the site: who the call is for.'],
    ['CALL_FORMAT', 'Welcome and roll call · Retreat goals check-in (where are we playing defense, where offense?) · One focus topic · Working groups · Announcements and events · Owners and next steps. An email with the agenda goes out a few days before each call.', 'Shown on the site: how each call runs.'],
    ['COALITION_ABOUT', 'Canopy is a coalition, and it is people first. It grew out of the October 2026 DeKalb Sustainability Alliance policy retreat. It is organic but intentional: no dues, bylaws or officers, a small facilitation team that can rotate, and one simple shared tool so nobody drowns in admin. Members carry what they learn back to their own organizations.', 'Shown on the How Canopy works page.'],
    ['FACILITATION_TEAM_PUBLIC', '', 'Optional: first names of the facilitation team, shown on the site and in reminder emails (e.g. "Amy, Ava, Kendra and Megan").'],
    ['REMINDER_MODE', 'draft', 'draft = save the pre-call email as a Gmail draft for review (default); send = send automatically (needs LIVE_SENDING yes); off = nothing.'],
    ['REMINDER_DAYS_BEFORE', '4', 'Days before each call to prepare the coalition reminder (4 = the Tuesday before a Saturday).'],
    ['HEADSUP_DAYS_BEFORE', '7', 'Days before each call to send the facilitation team its agenda heads-up.'],
    ['REMINDER_TO', '', 'Who the reminder goes to: one or more addresses separated by commas (for example a Google Group or the coalition list).'],
    ['REMINDER_INCLUDE_SUBSCRIBERS', 'no', 'yes = also BCC everyone in People who opted in to Canopy updates.'],
    ['AGENDA_TEMPLATE', '', 'Optional custom agenda template. Use {focus} and {announcements} as placeholders. Empty = the standard Canopy format.'],
    ['BACKUP_FOLDER_ID', '', 'Drive folder for weekly backups (created automatically on first backup).'],
    ['BACKUP_KEEP', '26', 'How many weekly backups to keep.']
  ];

  C.CHECKPOINTS = {
    '2026-12-12': 'Purpose, participation, steward roles, directory and dashboard preview',
    '2027-01-09': 'Shared priorities, gaps and upcoming dates',
    '2027-02-13': 'Cross-organization resources and spring readiness',
    '2027-03-13': 'Spring coordination; repair-fair leads and access',
    '2027-04-10': 'Spring updates; check potential Earth Fest conflict',
    '2027-05-08': 'Repair-fair status and summer collaboration',
    '2027-06-12': 'Countywide reach and participation gaps',
    '2027-07-10': 'Midyear usefulness and workload check',
    '2027-08-14': 'Fall opportunities and shared resources',
    '2027-09-11': 'Fall coordination and partnerships',
    '2027-10-09': 'Annual priorities and one-year learning',
    '2027-11-13': 'Next-year planning and steward continuity',
    '2027-12-11': 'Year-end learning and 2028 handoff'
  };

  C.GROUP_SLOTS = [
    ['Repair and reuse', 'Rotating repair, mending and reuse events; hosts, fixers, venues and access.', 'Active discussion; ownership needs reconciliation'],
    ['Calendar and communications', 'The shared sustainability calendar, reminders and recaps.', 'Existing infrastructure commitments'],
    ['Storytelling and community learning', 'Sharing local stories and learning together.', 'Raised on both the retreat and first-call transcripts'],
    ['Native landscapes and microforests', 'Native plantings, seed skills and a possible small dense-forest demonstration.', 'Retreat project report-back'],
    ['Transportation and access', 'Passenger rail, local transit and getting people to events.', 'Raised at the retreat'],
    ['Sustainability plans and public learning', 'Following through on adopted sustainability and watershed plans; government literacy.', 'Retreat discussion'],
    ['Data centers and resource use', 'Learning about data-center proposals and their energy/water use, within Canopy’s sustainability scope.', 'Retreat policy discussion; keep within current scope'],
    ['Youth and practical skills', 'Vocational, repair and native-seed skills with young people.', 'Retreat ideas'],
    ['Open collaboration room A', 'Reserve room for any Canopy collaboration. Agree a time with others first.', 'Reserve; no standing group implied'],
    ['Open collaboration room B', 'Reserve room for any Canopy collaboration. Agree a time with others first.', 'Reserve; no standing group implied']
  ];

  function base(ctx, extra) {
    var now = U.nowIso(ctx);
    return Object.assign({ status: 'draft', visibility: 'public', verification: 'unverified', created_at: now, updated_at: now, updated_by: 'seed' }, extra);
  }

  C.seedProduction = function (store, ctx) {
    var have = function (table, key) {
      return !!store.get(table, key);
    };
    C.DEFAULT_SETTINGS.forEach(function (s) {
      if (!have('Settings', s[0])) store.insert('Settings', { key: s[0], value: s[1], notes: s[2] });
    });
    C.schema.ROLES.forEach(function (r) {
      if (!have('Roles', r[0])) store.insert('Roles', { role: r[0], label: r[1], person_name: '', email: '', backup_email: '', notes: 'Not yet assigned — a coalition decision.' });
    });
    T.secondSaturdays(2026, 12, 13).forEach(function (date) {
      var id = 'mtg-' + date;
      if (have('Meetings', id)) return;
      store.insert('Meetings', base(ctx, {
        id: id, date: date, start_time: '10:00', end_time: '11:00', title: 'Canopy monthly call',
        checkpoint: C.CHECKPOINTS[date] || '', agenda: '', meet_url: '',
        decision_needed: date === '2027-04-10' ? 'Possible Earth Fest conflict: the September 2026 calendar proposal lists Earth Fest tentatively on April 10, 2027 (not verified). Coalition to decide whether to keep, move or cancel this call.' : '',
        source_ref: 'Second-Saturday 10–11 a.m. pattern retained on Nov 14, 2026 call',
        verification: date === '2026-12-12' ? 'verified' : 'unverified',
        steward_note: date === '2026-12-12' ? 'Next call stated on the Nov 14 call. Approve once the join link and facilitator are confirmed.' : 'Planning date; no invitation created.'
      }));
    });
    if (!have('Meetings', 'mtg-2026-11-14')) {
      store.insert('Meetings', base(ctx, {
        id: 'mtg-2026-11-14', date: '2026-11-14', start_time: '10:00', end_time: '11:00', title: 'Canopy first call', checkpoint: 'Repair fairs, central calendar, organizational names and mission/vision',
        source_ref: 'Nov 14, 2026 transcript', verification: 'verified'
      }));
    }
    if (!have('Recaps', 'rcp-2026-11-14')) {
      store.insert('Recaps', base(ctx, {
        id: 'rcp-2026-11-14', meeting_id: 'mtg-2026-11-14', title: 'First Canopy call — November 14, 2026',
        summary:
          'Participants agreed that continued virtual access and countywide reach matter. People asked for an organizational directory and a shared calendar. ' +
          'An organizational Google Form has been started to collect names, organizations, mission statements and optional logos. Invitations were hard to find, and the invitation list needs reconciling. ' +
          'Repair fairs need further coordination; possible venues and partners were mentioned as leads only, not commitments. Organizations will be invited to share upcoming work and asks.',
        decisions: 'Next call: Saturday, December 12, 2026, 10–11 a.m. Central Time on Google Meet. Calls continue on second Saturdays at 10 a.m.',
        next_steps: 'Circulate a short purpose/participation proposal before December 12. Share the directory form link. Preview the calendar and directory site.',
        source_ref: 'Nov 14, 2026 transcript (draft synthesis — not approved minutes)',
        steward_note: 'DRAFT. A named steward must approve before publication. Do not add names, motives or casual remarks from the transcript.'
      }));
    }
    var actions = [
      ['Share the existing organizational Form link; review fields and consent before duplicating it', 'Ava (said the form exists)', 'Obtain URL; review fields and consent'],
      ['Send follow-up notes and action items', 'Ava (sending); Kendra offered compilation support', 'One approved recap with next-call link, form, asks and owners'],
      ['Reconcile the retreat invitation roster', 'Not yet assigned (Amy’s list referenced)', 'Reconcile invitees, attendees, affiliations and opt-ins'],
      ['Create a repair-fair shared sheet', 'Ava (offered)', 'Capture hosts, skills, teaching/repair preference, availability and leads'],
      ['Confirm library repair pilot timing (reported: May earliest)', 'Not yet assigned', 'Confirm directly before publishing dates or capabilities'],
      ['Explore NIU mending-club interest', 'Emily (reported interest)', 'Explore April/student availability; no commitment inferred'],
      ['Seek interest from a possible community partner (contact to verify)', 'Sid (possible email contact)', 'Verify name/contact, then ask about interest'],
      ['Connect with the Kishwaukee green team', 'Cynthia offered a connection (declined coordinating)', 'Confirm contact and availability'],
      ['Build the calendar and directory prototype with a submission and approval path', 'Kendra (technical support)', 'Group preview at the December call; appoint nontechnical stewards'],
      ['Clarify overlap between business recognition programs (CEC, STARR, Green Awards)', 'Not yet assigned', 'Ask a representative before creating another program'],
      ['Circulate a short call purpose/participation proposal', 'Not yet assigned', 'For decision at the December call']
    ];
    actions.forEach(function (a, i) {
      var id = 'act-2026-11-14-' + (i + 1);
      if (have('ActionItems', id)) return;
      store.insert('ActionItems', base(ctx, { id: id, meeting_id: 'mtg-2026-11-14', description: a[0], owner_display: a[1], progress: 'open', next_step: a[2], source_ref: 'Nov 14 draft action register', source_excerpt: 'See transcript; owner as stated only.' }));
    });
    C.GROUP_SLOTS.forEach(function (g, i) {
      var slot = i + 1;
      var id = 'grp-' + (slot < 10 ? '0' : '') + slot;
      if (have('Groups', id)) return;
      store.insert('Groups', base(ctx, {
        id: id, slot: String(slot), label: g[0], label_note: 'Proposed label for coalition review. ' + g[2] + '.', purpose: g[1], group_status: 'reserve', enrollment_mode: 'contact_led', intake: 'paused',
        capacity: '', convenor_display: '', contact_email: '', public_contact: '', meet_url: '', notes_url: '', next_gathering: '', time_expectation: '', current_needs: '',
        welcome_message: '', room_convention: 'Reusable room: agree a time with others first and note it in the shared notes. A link being available does not mean someone is in the room.'
      }));
    });
    var reqs = [
      ['collaboration', 'Repair-fair hosts, fixers and venue leads', 'Rotating repair/mending events across the county. Venue ideas so far are leads, not partners. County coverage, transport and access matter more than venue count.', 'grp-01', 'Shared sheet offered; ownership of an ongoing series not yet established.'],
      ['need', 'Clarify business recognition programs', 'Several programs (CEC, STARR, Green Awards) were discussed with uncertainty about overlap.', '', 'Ask a program representative to explain overlap.'],
      ['need', 'Calendar and communications stewards', 'Nontechnical volunteers to review calendar submissions, directory listings and corrections (a few minutes a week).', 'grp-02', 'Coalition to name stewards and backups.']
    ];
    reqs.forEach(function (r, i) {
      var id = 'req-seed-' + (i + 1);
      if (have('Requests', id)) return;
      store.insert('Requests', base(ctx, { id: id, kind: r[0], title: r[1], description: r[2], group_id: r[3], progress: 'open', next_step: r[4], owner_display: '' }));
    });
    if (!have('Organizations', 'org-decarbon-dekalb')) {
      store.insert('Organizations', base(ctx, {
        id: 'org-decarbon-dekalb', name: 'DeCarbon DeKalb', description: 'Provides the Google Meet platform and shared technical infrastructure for Canopy. It does not own, lead or govern Canopy.',
        locality: 'DeKalb County', service_area: 'DeKalb County', interests: 'Calendar; Infrastructure', verification: 'unverified', steward_note: 'Confirm description and public contact with DeCarbon before approving.'
      }));
    }
    return store;
  };

  /** Demo content: labelled, uses example.org (reserved, undeliverable) addresses. */
  C.seedDemo = function (store, ctx) {
    C.seedProduction(store, ctx);
    var actor = 'demo setup';
    C.setSetting(store, 'SHOW_DEMO_CONTENT', 'yes');
    C.setSetting(store, 'SITE_NOTICE', 'DEMO — sample data, nothing is sent, and real join links are not configured yet.');
    var roleMail = {
      intake_steward: 'intake.steward@example.org', events_steward: 'events.steward@example.org', directory_steward: 'directory.steward@example.org',
      facilitator: 'facilitator@example.org', communications_steward: 'comms.steward@example.org', exceptions_steward: 'exceptions@example.org'
    };
    Object.keys(roleMail).forEach(function (r) {
      store.update('Roles', r, { person_name: 'Demo ' + r.replace(/_/g, ' '), email: roleMail[r], notes: 'DEMO test recipient' });
    });
    store.list('Meetings').forEach(function (m) {
      if (m.status === 'draft') C.approve(store, ctx, actor, 'Meetings', m.id);
    });
    store.update('Meetings', 'mtg-2026-12-12', { agenda: '1. Welcome, purpose and access needs\n2. Organizational round: one update, one date, one ask/offer\n3. Purpose and participation proposal\n4. Directory and calendar preview\n5. Owners, next steps and recap' });
    C.approve(store, ctx, actor, 'Recaps', 'rcp-2026-11-14');
    store.list('ActionItems').forEach(function (a) {
      C.approve(store, ctx, actor, 'ActionItems', a.id);
    });
    store.list('Requests').forEach(function (a) {
      C.approve(store, ctx, actor, 'Requests', a.id);
    });
    store.list('Groups').forEach(function (g) {
      C.approve(store, ctx, actor, 'Groups', g.id);
    });
    store.update('Groups', 'grp-01', {
      group_status: 'active', enrollment_mode: 'contact_led', intake: 'open', convenor_display: 'Demo convenor', contact_email: 'repair.contact@example.org',
      public_contact: 'repair.contact@example.org (DEMO)', time_expectation: 'About 2 hours a month', current_needs: 'People who can fix small appliances, mend clothes, or welcome visitors (DEMO).',
      next_gathering: 'To be agreed by the group', welcome_message: 'The group meets online by arrangement. (DEMO)', demo: 'yes'
    });
    store.update('Groups', 'grp-03', {
      group_status: 'active', enrollment_mode: 'open', intake: 'open', convenor_display: 'Demo storyteller', contact_email: 'stories.contact@example.org',
      time_expectation: 'Drop in when you can', current_needs: 'Anyone who wants to collect or share local sustainability stories (DEMO).',
      welcome_message: 'Welcome! Add a story idea to the shared notes whenever you like. (DEMO)', demo: 'yes'
    });
    store.update('Groups', 'grp-04', { group_status: 'active', enrollment_mode: 'contact_led', intake: 'open', convenor_display: 'Not yet assigned', contact_email: '', time_expectation: 'Seasonal', current_needs: 'A convenor (DEMO).', demo: 'yes' });

    var today = ctx.now();
    function plusDays(n) {
      return T.toChicago(new Date(today.getTime() + n * 86400000)).date;
    }
    var orgs = [
      ['org-demo-repair', 'Example Repair Collective (DEMO)', 'Volunteer fixers who host occasional repair events.', 'Sycamore', 'Repair; Reuse'],
      ['org-demo-garden', 'Example Native Garden Club (DEMO)', 'Neighbors growing native plants and sharing seeds.', 'Kirkland', 'Native landscapes; Youth']
    ];
    orgs.forEach(function (o) {
      if (store.get('Organizations', o[0])) return;
      store.insert('Organizations', base(ctx, { id: o[0], name: o[1], description: o[2], locality: o[3], service_area: 'DeKalb County', interests: o[4], website: 'https://example.org/', public_email: 'hello@example.org', demo: 'yes', verification: 'verified' }));
      C.approve(store, ctx, actor, 'Organizations', o[0]);
    });
    if (!store.get('People', 'per-demo-1')) {
      store.insert('People', base(ctx, { id: 'per-demo-1', display_name: 'Sam Example (DEMO)', private_email: 'sam.private@example.org', email_norm: 'sam.private@example.org', locality: 'DeKalb', public_contact: 'sam.public@example.org', directory_consent: 'yes', contact_publish_consent: 'yes', interests: 'Repair; Storytelling', demo: 'yes', verification: 'verified' }));
      store.insert('Affiliations', base(ctx, { id: 'aff-demo-1', person_id: 'per-demo-1', organization_id: 'org-demo-repair', org_name_reported: 'Example Repair Collective (DEMO)', role_title: 'Volunteer', authorized_to_represent: 'yes', demo: 'yes', verification: 'verified' }));
      C.approve(store, ctx, actor, 'People', 'per-demo-1');
      C.approve(store, ctx, actor, 'Affiliations', 'aff-demo-1');
      // A person who did NOT consent to the directory: approved, but must never be listed.
      store.insert('People', base(ctx, { id: 'per-demo-2', display_name: 'Private Example (DEMO)', private_email: 'private.person@example.org', email_norm: 'private.person@example.org', locality: 'Genoa', directory_consent: 'no', demo: 'yes' }));
      C.approve(store, ctx, actor, 'People', 'per-demo-2');
    }
    var evs = [
      ['evt-demo-1', 'Community Repair Café (DEMO)', 'Example Repair Collective (DEMO)', plusDays(10), '13:00', '16:00', 'Example Library meeting room', 'Sycamore', 'DeKalb', '', 'Keeps useful things out of the landfill.', 'Free', 'Step-free entrance; accessible restroom.'],
      ['evt-demo-2', 'Native Seed Swap (online, DEMO)', 'Example Native Garden Club (DEMO)', plusDays(24), '18:30', '19:30', '', '', 'Online', 'https://example.org/online-room', 'Native plants support pollinators and stormwater absorption.', 'Free', 'Live captions on request.'],
      ['evt-demo-3', 'Past Cleanup Walk (DEMO)', 'Example Native Garden Club (DEMO)', plusDays(-12), '09:00', '11:00', 'Example Park', 'DeKalb', 'DeKalb', '', 'Litter cleanup along a waterway.', 'Free', 'Uneven ground.'],
      ['evt-demo-4', 'Cancelled Workshop (DEMO)', 'Example Repair Collective (DEMO)', plusDays(5), '10:00', '12:00', 'Example Hall', 'Genoa', 'DeKalb', '', 'Hands-on skills workshop.', '$5 suggested', '']
    ];
    evs.forEach(function (e) {
      if (store.get('Events', e[0])) return;
      store.insert('Events', base(ctx, { category: e[0] === 'evt-demo-2' ? 'Native plants & nature' : e[0] === 'evt-demo-3' ? 'Volunteering & cleanups' : 'Repair & reuse', id: e[0], title: e[1], organizer: e[2], date: e[3], start_time: e[4], end_time: e[5], venue: e[6], city: e[7], county: e[8], online_url: e[9], relevance: e[10], cost: e[11], accessibility: e[12], source_url: 'https://example.org/event', submitter_name: 'Demo submitter', submitter_email: 'submitter.private@example.org', demo: 'yes', verification: 'verified' }));
      C.approve(store, ctx, actor, 'Events', e[0]);
    });
    C.cancel(store, ctx, actor, 'Events', 'evt-demo-4', 'Organizer unavailable (DEMO)');
    // A restricted planning date: approved but must never appear in public output.
    if (!store.get('Events', 'evt-demo-private')) {
      store.insert('Events', base(ctx, { id: 'evt-demo-private', title: 'Private planning session (DEMO restricted)', organizer: 'Stewards', date: plusDays(7), start_time: '19:00', end_time: '20:00', venue: 'Private', city: 'DeKalb', county: 'DeKalb', relevance: 'Internal', visibility: 'restricted', demo: 'yes', submitter_email: 'steward.private@example.org' }));
      C.approve(store, ctx, actor, 'Events', 'evt-demo-private');
    }
    if (!store.get('Updates', 'upd-demo-1')) {
      store.insert('Updates', base(ctx, { id: 'upd-demo-1', meeting_id: 'mtg-2026-12-12', display_name: 'Sam Example (DEMO)', org_display: 'Example Repair Collective (DEMO)', update_text: 'We have two new volunteer fixers.', upcoming_date: 'Repair café in a few weeks', ask_offer: 'Looking for a venue in the south of the county.', publish_consent: 'yes', demo: 'yes' }));
      C.approve(store, ctx, actor, 'Updates', 'upd-demo-1');
    }
    return store;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
