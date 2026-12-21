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
