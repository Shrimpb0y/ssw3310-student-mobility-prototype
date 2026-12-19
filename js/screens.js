/* ==========================================================================
   screens.js — View layer (window.Screens): screens S01-S12 as HTML strings
   视图层：每个函数 sNN() 返回一个页面的 HTML 字符串，本身不修改业务数据。

   Layer:   data / store  ->  rules  ->  [screens.js]  ->  app.js
            Reads data through Rules (visibleApps, can, STATUS...) and only keeps
            temporary UI state in `ui` below. Clicks are handled in app.js via
            data-action / data-form / data-wip attributes written here.
            通过 Rules 读取数据；这里写出的 data-action / data-form / data-wip 属性由 app.js 处理。

   Screen IDs match the design baseline (Section 4) and the traceability table (Section 8).
   页面编号与设计基线第 4 节、追溯表第 8 节一致。

   Contents / 目录:
     helpers (esc, badge, errorSummary, stepper, timeline ...)   通用小部件
     S01 sign-in · S02 student dashboard · S03-S06 application wizard · S07 confirmation
     S08 student detail · S09 staff list · S10 staff review · S11 dialogs · S12-E denied · map

   ! Always pass user-entered or stored text through esc() before putting it in HTML.
     所有用户输入或存储的文本放进 HTML 前都必须经过 esc() 转义，防止 HTML 注入。
   ========================================================================== */
window.Screens = (function () {
  var R = window.Rules;
  /* Temporary UI state: lives only until the next page (app.js calls resetUi on navigation).
     临时界面状态，换页时由 app.js 清空。
       errors       S04 field errors {fieldKey: message}       字段错误
       docErrors    S05 document errors {docTypeId: message}   文件错误
       summary      items for the error summary box            错误汇总框条目
       tab          selected tab on S10                        S10 当前标签页
       modal        open S11 dialog: approved/rejected/returned 打开的决定对话框
       modalError   S11 "reason required" message              对话框错误
       signinError  S12-A sign-in failed                        登录失败
       declError    S06 declaration not ticked                  未勾选声明
       remark       S10 unsent remark {text, internal}; kept when the page is re-drawn, so a ticked
                    "Internal note" box is never silently cleared   未发送的备注，重画页面时保留 */
  var ui = { errors: {}, docErrors: {}, summary: [], tab: 'details', modal: null, modalError: '', signinError: false, declError: false, remark: { text: '', internal: false } };

  /* ---------------- Shared helpers / 通用小部件 ---------------- */
  // HTML-escape any value. 转义 HTML 特殊字符。
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Status badge: icon + text, never colour alone (D9, NFR-04). 状态标签：图标 + 文字，不只靠颜色区分。
  function badge(status) {
    var s = R.STATUS[status];
    return '<span class="badge st-' + status + '"><span class="badge-icon" aria-hidden="true">' + s.icon + '</span>' + esc(s.label) + '</span>';
  }
  function typeLabel(t) { return t === 'inbound' ? 'Inbound' : 'Outbound'; }
  function who(id) { var u = R.user(id); return u ? esc(u.name) + ' <span class="muted">(' + esc(R.ROLE_LABEL[u.role]) + ')</span>' : '-'; }
  function size(b) { return b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB'; }
  // Error summary box at the top of a form (S12-B, S12-C). Each item links to the field to fix;
  // app.js moves keyboard focus here after a failed submit.
  // 表单顶部的错误汇总框；每条都是跳到对应字段的链接，提交失败后焦点会移到这里。
  function errorSummary(items) {
    if (!items.length) return '';
    return '<div class="error-summary" role="alert" tabindex="-1" id="error-summary"><h2>' +
      (items.length === 1 ? 'There is 1 problem' : 'There are ' + items.length + ' problems') + ' to fix</h2><ul>' +
      items.map(function (i) { 
        // i.href: the problem is on another wizard step (S06), so link to that step. 问题在别的步骤时直接链接过去。
        return i.href ? '<li><a href="' + i.href + '">' + esc(i.text) + '</a></li>' :
          '<li><a href="#' + i.target + '" data-action="focus" data-target="' + i.target + '">' + esc(i.text) + '</a></li>';
      }).join('') +
      '</ul></div>';
  }
  // Wizard progress bar for the 4 steps (D7); n = current step 1-4. 申请向导 4 步进度条，n 为当前步骤。
  function stepper(n) {
    var steps = ['Mobility type', 'Details', 'Documents', 'Review and submit'];
    return '<ol class="stepper" aria-label="Application steps">' + steps.map(function (s, i) {
      var cls = i + 1 < n ? 'done' : i + 1 === n ? 'current' : '';
      return '<li class="' + cls + '"' + (i + 1 === n ? ' aria-current="step"' : '') + '><span class="step-no">' + (i + 1) + '</span>' + s + '</li>';
    }).join('') + '</ol>';
  }
  function resetUi() { ui.errors = {}; ui.docErrors = {}; ui.summary = []; ui.modal = null; ui.modalError = ''; ui.signinError = false; ui.declError = false; ui.remark = { text: '', internal: false }; }
  // Only remarks meant for the student; internal notes never reach student screens (FR-29).
  // 只取学生可见的备注；内部备注绝不出现在学生页面。
  function studentRemarks(a) { return a.remarks.filter(function (r) { return r.visibility === 'student'; }); }
  function latestStudentRemark(a) { var r = studentRemarks(a); return r.length ? r[r.length - 1] : null; }
  // [label, value] rows for the mobility details; inbound and outbound show different fields.
  // 交换信息的 [标签, 值] 行；入境和出境显示的字段不同。
  function detailRows(a) {
    var d = a.details, rows = [];
    if (a.type === 'inbound') {
      var hp = R.partner(d.homePartnerId), hf = R.faculty(d.hostFacultyId);
      rows.push(['Home institution', hp ? hp.name + ', ' + hp.country : '-'], ['Nominating officer email', d.nominatorEmail], ['Host faculty', hf ? hf.name : '-']);
    } else {
      var p = R.partner(d.partnerId);
      rows.push(['Host institution', p ? p.name + ', ' + p.country : '-']);
    }
    rows.push(['Mobility semester', d.semester], ['Period', d.startDate && d.endDate ? R.fmt(d.startDate, false) + ' to ' + R.fmt(d.endDate, false) : '-'], ['Proposed courses', d.courses]);
    return rows;
  }
  // Render [label, value] rows as a definition list; empty values show "Not provided". 渲染为定义列表。
  function dl(rows) {
    return '<dl class="summary-list">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + (r[1] ? esc(r[1]) : '<span class="muted">Not provided</span>') + '</dd></div>'; }).join('') + '</dl>';
  }
  // Personal details: from the application if saved, otherwise from the student's profile (seed data).
  // 个人信息：申请里有就用申请里的，否则用学生档案（示例数据中的旧申请没有 personal 字段）。
  function personalRows(a) {
    var p = a.personal;
    if (!p) { var u = R.user(a.studentId), pr = window.Store.get().profiles[u.id] || {}; p = { fullName: u.name, idNumber: pr.idNumber, email: u.email, phone: pr.phone, nationality: pr.nationality, programme: pr.programme }; }
    return R.PERSONAL_FIELDS.map(function (f) { return [f.label, p[f.key]]; });
  }
  function docList(a) {
    var types = R.docTypes(a.type);
    return '<ul class="doc-list">' + types.map(function (t) {
      var f = a.documents[t.id];
      return '<li><span class="doc-name">' + esc(t.name) + (t.required ? '' : ' <span class="muted">(optional)</span>') + '</span>' +
        (f ? '<span class="file"><span aria-hidden="true">📄</span> ' + esc(f.name) + ' <span class="muted">' + size(f.size) + '</span></span>'
           : '<span class="muted">Not attached</span>') + '</li>';
    }).join('') + '</ul>';
  }
  // Status history, newest first (FR-26). showReason: staff see reasons in History (S10);
  // students read the reason in the remarks list instead (S08).
  // 状态时间线，最新在前；员工页面显示原因，学生页面在备注里看原因。
  function timeline(a, showReason) {
    return '<ol class="timeline">' + a.history.slice().reverse().map(function (h) {
      return '<li><div class="tl-head">' + badge(h.to) + '<time>' + R.fmt(h.at) + '</time></div><div class="tl-by">by ' + who(h.by) + '</div>' +
        (showReason && h.reason ? '<div class="tl-reason">' + esc(h.reason) + '</div>' : '') + '</li>';
    }).join('') + '</ol>';
  }

  /* ---------------- S01 Sign-in ---------------- */
  // One ID-or-email field so inbound students without an ID can sign in (D1, AF-02).
  // The error never says which field was wrong (FR-06, S12-A).
  // 学号或邮箱共用一个输入框；登录失败不提示是哪一项错了。
  function s01() {
    // Prototype-only quick sign-in buttons: [user id, name, what this account demonstrates].
    // 原型专用快捷登录：[用户 id, 姓名, 该账号用来演示什么]。
    var quick = [
      ['U1', 'Nur Aisyah', 'Outbound student (has a draft and an application under review)'],
      ['U3', 'Lena Hoffmann', 'Inbound student, no university ID (signs in by email)'],
      ['U2', 'Daniel Tan', 'Outbound student whose application was returned'],
      ['U10', 'Encik Faizal', 'Faculty Administrator: checks, remarks, returns'],
      ['U11', 'Dr Lim Mei Ling', 'Mobility Coordinator: approves or rejects']
    ];
    return '<div class="narrow">' +
      '<h1 tabindex="-1">Sign in</h1><p class="lead">Student Mobility Management System for inbound and outbound exchange students.</p>' +
      (ui.signinError ? '<div class="error-summary" role="alert" tabindex="-1" id="error-summary"><h2>Sign-in failed</h2><p>The ID, email or password is not correct. Check them and try again.</p></div>' : '') +
      '<form data-form="signin" novalidate class="card">' +
      '<div class="field"><label for="login">University ID, student ID or email</label><span class="hint" id="login-hint">For example 900101, or ES900103 for inbound students. Inbound students without an ID yet use their email.</span>' +
      '<input id="login" name="login" type="text" autocomplete="username" aria-describedby="login-hint"></div>' +
      '<div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password"></div>' +
      '<button class="btn primary" type="submit">Sign in</button></form>' +
      '<section class="proto-panel" aria-labelledby="quick-h"><h2 id="quick-h">Prototype only: sign in as a sample user</h2>' +
      '<p class="muted">Replaces real authentication so testers can switch roles. Every sample account also accepts the password <code>demo1234</code>.</p>' +
      '<div class="quick-grid">' + quick.map(function (q) {
        return '<button class="quick" data-action="sign-in-as" data-user="' + q[0] + '"><strong>' + esc(q[1]) + '</strong><span>' + esc(q[2]) + '</span></button>';
      }).join('') + '</div></section></div>';
  }

  /* ---------------- S02 Student dashboard ---------------- */
  // Own applications only (FR-03, FR-25). The row button depends on the status:
  // draft -> Continue draft, returned -> Correct and resubmit, otherwise View.
  // 只显示自己的申请；每行按钮随状态变化。
  function s02() {
    var u = R.current();
    // Newest first; drafts (no submittedAt) sort as '9999' so they stay at the top.
    // 按提交时间倒序；草稿没有提交时间，当作 '9999' 排在最上面。
    var apps = R.visibleApps(u).slice().sort(function (a, b) { return (b.submittedAt || '9999') < (a.submittedAt || '9999') ? -1 : 1; });
    var returned = apps.filter(function (a) { return a.status === 'returned'; });
    var html = '<div class="page-head"><h1 tabindex="-1">My mobility applications</h1>' +
      '<button class="btn primary" data-action="new-app">+ New application</button></div>';
    returned.forEach(function (a) {
      html += '<div class="banner action" role="status"><strong>Action needed:</strong> ' + esc(a.ref) + ' was returned for correction. ' +
        '<a href="#/app/' + a.id + '">Read the remark and correct it</a></div>';
    });
    if (!apps.length) return html + '<div class="empty card"><p>You have no applications yet.</p><p>Choose <strong>New application</strong> to start.</p></div>';
    html += '<div class="table-wrap"><table class="data rtable"><caption class="sr-only">Your applications</caption><thead><tr><th scope="col">Reference</th><th scope="col">Type</th><th scope="col">Institution</th><th scope="col">Submitted</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>';
    apps.forEach(function (a) {
      var action = a.status === 'draft' ? '<button class="btn small" data-action="edit-app" data-id="' + a.id + '">Continue draft</button>' :
        a.status === 'returned' ? '<button class="btn small primary" data-action="edit-app" data-id="' + a.id + '">Correct and resubmit</button>' :
        '<a class="btn small" href="#/app/' + a.id + '">View</a>';
      html += '<tr><td data-label="Reference">' + (a.ref ? '<a href="#/app/' + a.id + '">' + esc(a.ref) + '</a>' : '<span class="muted">Not submitted</span>') + '</td>' +
        '<td data-label="Type">' + typeLabel(a.type) + '</td><td data-label="Institution">' + esc(R.partnerName(a)) + '</td>' +
        '<td data-label="Submitted">' + R.fmt(a.submittedAt, false) + '</td><td data-label="Status">' + badge(a.status) + '</td><td class="act">' + action + '</td></tr>';
    });
    return html + '</tbody></table></div>';
  }

  /* ---------------- S03 Choose mobility type ---------------- */
  function s03() {
    function card(t, title, text) {
      return '<button class="type-card" data-action="choose-type" data-type="' + t + '"><span class="type-title">' + title + '</span><span>' + text + '</span>' +
        '<span class="muted">You will need:</span><ul>' + R.docTypes(t).map(function (d) { return '<li>' + esc(d.name) + (d.required ? '' : ' (optional)') + '</li>'; }).join('') + '</ul></button>';
    }
    return '<h1 tabindex="-1">New application</h1>' + stepper(1) +
      '<h2>Which kind of mobility are you applying for?</h2>' +
      '<div class="type-grid">' + card('outbound', 'Outbound', 'I study at this university and want to study at a partner university abroad.') +
      card('inbound', 'Inbound', 'I study at a partner university and want to come to this university.') + '</div>' +
      '<p class="muted">The mobility type cannot be changed after you submit.</p>' +
      '<div class="actions"><a class="btn" href="#/student">Cancel</a></div>';
  }

  /* ---------------- S04 Application form ---------------- */
  /* Build one labelled form control from a field definition in Rules (PERSONAL_FIELDS / MOBILITY_FIELDS).
     group = 'personal' | 'details' -> data-wip="group.key", which app.js uses to save each keystroke.
     Hint and error text are linked with aria-describedby so screen readers read them (NFR-04).
     根据 Rules 中的字段定义生成带 label 的输入控件；data-wip 让 app.js 知道写入 wip 的哪个字段；
     提示和错误通过 aria-describedby 关联，屏幕阅读器可读出。 */
  function input(f, group, value) {
    var id = 'f-' + f.key, err = ui.errors[f.key], desc = [];
    if (f.hint) desc.push(id + '-hint');
    if (err) desc.push(id + '-err');
    var attrs = ' id="' + id + '" name="' + f.key + '" data-wip="' + group + '.' + f.key + '"' + (desc.length ? ' aria-describedby="' + desc.join(' ') + '"' : '') + (err ? ' aria-invalid="true"' : '') + (f.required ? ' required' : '');
    var s = window.Store.get(), control;
    if (f.type === 'partner' || f.type === 'semester' || f.type === 'faculty') {
      var opts = f.type === 'partner' ? s.partners.map(function (p) { return [p.id, p.name + ' (' + p.country + ')']; }) :
        f.type === 'faculty' ? s.faculties.map(function (x) { return [x.id, x.name]; }) : R.SEMESTERS.map(function (x) { return [x, x]; });
      control = '<select' + attrs + '><option value="">Select</option>' + opts.map(function (o) {
        return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'textarea') {
      control = '<textarea rows="3"' + attrs + '>' + esc(value) + '</textarea>';
    } else {
      control = '<input type="' + f.type + '" value="' + esc(value) + '"' + attrs + '>';
    }
    return '<div class="field' + (err ? ' has-error' : '') + '"><label for="' + id + '">' + esc(f.label) + (f.required ? '' : ' (optional)') + '</label>' +
      (f.hint ? '<span class="hint" id="' + id + '-hint">' + esc(f.hint) + '</span>' : '') +
      (err ? '<span class="error-msg" id="' + id + '-err"><span aria-hidden="true">⚠ </span>' + esc(err) + '</span>' : '') + control + '</div>';
  }
  // When correcting a returned application, show the reviewer's latest remark on S04/S05 (FR-16).
  // 修改被退回的申请时，在 S04/S05 顶部显示审核人的最新备注。
  function returnBanner(w) {
    if (!w.appId) return '';
    var a = R.app(w.appId);
    if (!a || a.status !== 'returned') return '';
    var r = latestStudentRemark(a);
    return '<div class="banner action" role="status"><strong>Returned for correction</strong>' + (r ? '<p>' + esc(r.text) + '</p><p class="muted">' + who(r.by) + ', ' + R.fmt(r.at) + '</p>' : '') + '</div>';
  }
  // Step 2 of the wizard. Save draft is hidden for a returned application: it must be resubmitted.
  // 向导第 2 步；被退回的申请不显示 "Save draft"，只能修改后重新提交。
  function s04() {
    var w = window.Store.get().wip;
    var a = w.appId ? R.app(w.appId) : null;
    return '<h1 tabindex="-1">' + (a && a.ref ? 'Correct application ' + esc(a.ref) : 'New application') + '</h1>' + stepper(2) + returnBanner(w) +
      errorSummary(ui.summary) +
      '<form data-form="details" novalidate>' +
      '<fieldset class="card"><legend>Personal details</legend><p class="muted">Pre-filled from your profile. Check them and correct anything that is wrong.</p>' +
      '<div class="grid2">' + R.PERSONAL_FIELDS.map(function (f) { return input(f, 'personal', w.personal[f.key]); }).join('') + '</div></fieldset>' +
      '<fieldset class="card"><legend>Mobility details <span class="tag">' + typeLabel(w.type) + '</span></legend>' +
      '<div class="grid2">' + R.MOBILITY_FIELDS[w.type].map(function (f) { return input(f, 'details', w.details[f.key]); }).join('') + '</div></fieldset>' +
      '<div class="actions"><a class="btn" href="' + (w.appId ? '#/student' : '#/apply/type') + '">Back</a>' +
      (a && a.status === 'returned' ? '' : '<button class="btn" type="button" data-action="save-draft">Save draft</button>') +
      '<button class="btn primary" type="submit">Next: documents</button></div></form>';
  }

  /* ---------------- S05 Documents ---------------- */
  // Step 3: one row per required document (from data.js docTypes, D10). Files are not uploaded;
  // a real file picker and a "Use sample file" button both store only the name and size.
  // 向导第 3 步：每个必需文件一行；不真正上传，只记录文件名和大小。
  function s05() {
    var w = window.Store.get().wip;
    var rows = R.docTypes(w.type).map(function (t) {
      var f = w.documents[t.id], err = ui.docErrors[t.id];
      return '<tr id="doc-' + t.id + '" class="' + (err ? 'has-error' : '') + '"><th scope="row" data-label="Document">' + esc(t.name) + '</th>' +
        '<td data-label="Required">' + (t.required ? 'Required' : 'Optional') + '</td>' +
        '<td data-label="File">' + (f ? '<span class="file"><span aria-hidden="true">✓ </span>' + esc(f.name) + ' <span class="muted">' + size(f.size) + '</span></span>' : '<span class="muted">No file</span>') +
        (err ? '<span class="error-msg" role="alert"><span aria-hidden="true">⚠ </span>' + esc(err) + '</span>' : '') + '</td>' +
        '<td class="act">' + (f ? '' : '<button class="btn small" data-action="sample-file" data-doc="' + t.id + '">Use sample file</button>') +
        '<label class="btn small file-btn">' + (f ? 'Replace' : 'Choose file') + '<input type="file" class="sr-only" data-file-for="' + t.id + '" aria-label="' + (f ? 'Replace ' : 'Choose file for ') + esc(t.name) + '"></label>' +
        (f ? '<button class="btn small link" data-action="remove-file" data-doc="' + t.id + '">Remove</button>' : '') + '</td></tr>';
    }).join('');
    return '<h1 tabindex="-1">Supporting documents</h1>' + stepper(3) + returnBanner(w) + errorSummary(ui.summary) +
      '<p>Attach a file for each required document. Accepted: <strong>PDF, JPG or PNG, up to 5 MB each</strong>.</p>' +
      '<p class="proto-note">Prototype: files are not uploaded. Only the file name and size are kept, and "Use sample file" adds an example file.</p>' +
      '<div class="table-wrap"><table class="data rtable docs"><caption class="sr-only">Required documents</caption><thead><tr><th scope="col">Document</th><th scope="col">Required</th><th scope="col">File</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="actions"><a class="btn" href="#/apply/details">Back</a>' +
      (w.appId && R.app(w.appId).status === 'returned' ? '' : '<button class="btn" data-action="save-draft">Save draft</button>') +
      '<button class="btn primary" data-action="docs-next">Next: review</button></div>';
  }

  /* ---------------- S06 Review and confirm ---------------- */
  // Step 4: summary with Edit links back to each step (FR-13) and the declaration (BR-03).
  // 向导第 4 步：汇总 + 各部分 Edit 链接 + 提交声明。
  function s06() {
    var w = window.Store.get().wip;
    // An application-shaped object built from the wizard copy, so the same helpers as S08 can render it.
    // 用 wip 拼一个"像申请"的对象，复用 S08 的渲染小部件。
    var fake = { type: w.type, details: w.details, documents: w.documents, personal: w.personal, studentId: window.Store.get().session.userId };
    function card(title, body, href) {
      return '<section class="card summary"><div class="card-head"><h2>' + title + '</h2>' + (href ? '<a href="' + href + '">Edit<span class="sr-only"> ' + title + '</span></a>' : '') + '</div>' + body + '</section>';
    }
    return '<h1 tabindex="-1">Check your application</h1>' + stepper(4) + errorSummary(ui.summary) +
      card('Mobility type', '<p>' + typeLabel(w.type) + '</p>', null) +
      card('Personal details', dl(personalRows(fake)), '#/apply/details') +
      card('Mobility details', dl(detailRows(fake)), '#/apply/details') +
      card('Documents', docList(fake), '#/apply/documents') +
      '<form data-form="submit" novalidate class="card"><div class="field' + (ui.declError ? ' has-error' : '') + '">' +
      (ui.declError ? '<span class="error-msg" id="decl-err"><span aria-hidden="true">⚠ </span>Confirm the declaration to submit.</span>' : '') +
      '<label class="check"><input type="checkbox" id="decl" data-wip="declared"' + (w.declared ? ' checked' : '') + (ui.declError ? ' aria-invalid="true" aria-describedby="decl-err"' : '') + '> ' +
      'I confirm the information is correct. I understand I cannot change this application after submitting it unless it is returned for correction.</label></div>' +
      '<div class="actions"><a class="btn" href="#/apply/documents">Back</a><button class="btn primary" type="submit">Submit application</button></div></form>';
  }

  /* ---------------- S07 Confirmation ---------------- */
  // Proof of submission: reference number, time and status (FR-14). The timed SMART task ends here.
  // 提交成功页：编号、时间、状态；SMART 计时任务到这里结束。
  function s07(id) {
    var a = R.app(id);
    return '<div class="narrow"><div class="confirm-panel" role="status"><h1 tabindex="-1">Application submitted</h1>' +
      '<p>Your reference number</p><p class="ref-big">' + esc(a.ref) + '</p></div>' +
      dl([['Submitted', R.fmt(a.submittedAt)], ['Type', typeLabel(a.type)], ['Institution', R.partnerName(a)]]) +
      '<p>Status: ' + badge(a.status) + '</p>' +
      '<h2>What happens next</h2><p>A faculty administrator will check your application. You can follow its progress and read remarks on your dashboard.</p>' +
      '<div class="actions"><a class="btn primary" href="#/student">Go to my applications</a><a class="btn" href="#/app/' + a.id + '">View this application</a></div></div>';
  }

  /* ---------------- S08 Application detail (student) ---------------- */
  // Student's view of one application: plain-language status (FR-28), student-visible remarks (FR-27),
  // timeline (FR-26), details and documents. Internal notes are filtered out by studentRemarks().
  // 学生查看申请：白话状态说明、学生可见备注、时间线、详情和文件。
  function s08(id) {
    var a = R.app(id), st = R.STATUS[a.status], remarks = studentRemarks(a).slice().reverse();
    var act = a.status === 'returned' ? '<button class="btn primary" data-action="edit-app" data-id="' + a.id + '">Correct and resubmit</button>' :
      a.status === 'draft' ? '<button class="btn primary" data-action="edit-app" data-id="' + a.id + '">Continue draft</button>' : '';
    return '<p class="crumb"><a href="#/student">← My applications</a></p>' +
      '<div class="page-head"><h1 tabindex="-1">' + (a.ref ? esc(a.ref) : 'Draft application') + '</h1>' + badge(a.status) + '</div>' +
      '<div class="status-box st-' + a.status + '"><h2>What this means</h2><p>' + esc(st.student) + '</p>' + act + '</div>' +
      '<div class="cols"><div>' +
      '<section class="card"><h2>Remarks from staff</h2>' + (remarks.length ? '<ul class="remarks">' + remarks.map(function (r) {
        return '<li><p>' + esc(r.text) + '</p><p class="muted">' + who(r.by) + ' · ' + R.fmt(r.at) + '</p></li>';
      }).join('') + '</ul>' : '<p class="muted">No remarks yet.</p>') + '</section>' +
      '<section class="card"><h2>Status history</h2>' + timeline(a, false) + '</section></div><div>' +
      '<section class="card"><h2>Mobility details</h2>' + dl([['Type', typeLabel(a.type)]].concat(detailRows(a))) + '</section>' +
      '<section class="card"><h2>Documents</h2>' + docList(a) + '</section></div></div>';
  }

  /* ---------------- S09 Staff application list ---------------- */
  // Staff list, newest first, no search or filters (they are Later, FR-L1). R3 sees own faculty,
  // R4 sees all (D3) — decided by Rules.visibleApps, not here.
  // 员工申请列表：按时间倒序，不做搜索筛选；可见范围由 Rules.visibleApps 决定。
  function s09() {
    var u = R.current();
    var apps = R.visibleApps(u).slice().sort(function (a, b) { return a.submittedAt < b.submittedAt ? 1 : -1; });
    var sub = apps.filter(function (a) { return a.status === 'submitted'; }).length;
    var rev = apps.filter(function (a) { return a.status === 'under_review'; }).length;
    var scope = u.role === 'coordinator' ? 'all faculties' : R.faculty(u.facultyId).name + ' (your faculty)';
    var html = '<div class="page-head"><h1 tabindex="-1">Applications</h1></div>' +
      '<p class="muted">Showing applications from ' + esc(scope) + ', newest first.</p>' +
      '<div class="counts"><div class="count"><span class="num">' + sub + '</span> waiting to be reviewed <span class="muted">(Submitted)</span></div>' +
      '<div class="count"><span class="num">' + rev + '</span> under review</div></div>';
    if (!apps.length) return html + '<div class="empty card"><p>There are no applications to review.</p></div>';
    html += '<div class="table-wrap"><table class="data rtable"><caption class="sr-only">Applications</caption><thead><tr><th scope="col">Reference</th><th scope="col">Student</th><th scope="col">Type</th><th scope="col">Institution</th><th scope="col">Submitted</th><th scope="col">Status</th></tr></thead><tbody>';
    apps.forEach(function (a) {
      html += '<tr><td data-label="Reference"><a href="#/review/' + a.id + '">' + esc(a.ref) + '</a></td><td data-label="Student">' + esc(R.user(a.studentId).name) + '</td>' +
        '<td data-label="Type">' + typeLabel(a.type) + '</td><td data-label="Institution">' + esc(R.partnerName(a)) + '</td>' +
        '<td data-label="Submitted">' + R.fmt(a.submittedAt) + '</td><td data-label="Status">' + badge(a.status) + '</td></tr>';
    });
    return html + '</tbody></table></div>';
  }

  /* ---------------- S10 Staff review ---------------- */
  /* Staff review page. Left: tabs Details / Documents / History. Right: Decision card + Remarks.
     Which buttons appear is decided by Rules.can(): the Faculty Administrator (R3) sees
     Approve/Reject disabled with the reason (D2); only the Coordinator (R4) can decide.
     员工审核页：左侧三个标签页，右侧决定卡片和备注。按钮是否可用由 Rules.can() 决定；
     R3 看到的批准/拒绝按钮是禁用的，并说明原因。 */
  function s10(id) {
    var u = R.current(), a = R.app(id), stu = R.user(a.studentId);
    var tabs = [['details', 'Details'], ['documents', 'Documents'], ['history', 'History']];
    // Content of the selected tab (ui.tab). 当前选中标签页的内容。
    var body = ui.tab === 'documents' ? '<ul class="doc-list">' + R.docTypes(a.type).map(function (t) {
      var f = a.documents[t.id];
      return '<li><span class="doc-name">' + esc(t.name) + (t.required ? '' : ' <span class="muted">(optional)</span>') + '</span>' +
        (f ? '<span class="file">' + esc(f.name) + ' <span class="muted">' + size(f.size) + '</span> <button class="btn small" data-action="view-doc">View</button></span>' : '<span class="muted">Not attached</span>') + '</li>';
    }).join('') + '</ul>' :
      ui.tab === 'history' ? timeline(a, true) :
      '<h3>Student</h3>' + dl(personalRows(a)) + '<h3>Mobility</h3>' + dl([['Type', typeLabel(a.type)]].concat(detailRows(a)));
    var remarks = a.remarks.slice().reverse();
    var open = a.status === 'submitted' || a.status === 'under_review';
    var lastDecision = a.history[a.history.length - 1];

    // Decision card: closed applications show who decided and when; open ones show the buttons.
    // 决定卡片：已结束的显示谁在何时决定；进行中的显示操作按钮。
    var decision = !open ? '<section class="card"><h2>Decision</h2><p>' + badge(a.status) + ' recorded by ' + who(lastDecision.by) + ' on ' + R.fmt(lastDecision.at) + '.</p>' +
      (a.status === 'returned' ? '<p class="muted">Waiting for the student to correct and resubmit.</p>' : '<p class="muted">This decision is final in the prototype.</p>') + '</section>' :
      '<section class="card"><h2>Decision</h2><div class="decision-btns">' +
      (R.can(u, 'decide', a) ? '<button class="btn primary" data-action="open-modal" data-kind="approved">Approve</button><button class="btn danger" data-action="open-modal" data-kind="rejected">Reject</button>' :
        '<button class="btn" disabled aria-describedby="no-decide">Approve</button><button class="btn" disabled aria-describedby="no-decide">Reject</button>') +
      '<button class="btn" data-action="open-modal" data-kind="returned">Return for correction</button></div>' +
      (R.can(u, 'decide', a) ? '' : '<p class="muted" id="no-decide">Only the Mobility Coordinator can approve or reject. You can add remarks or return the application for correction.</p>') +
      '</section>';

    return '<p class="crumb"><a href="#/staff">← Applications</a></p>' +
      '<div class="page-head"><h1 tabindex="-1">' + esc(a.ref) + ' <span class="h-sub">' + esc(stu.name) + '</span></h1>' + badge(a.status) + '</div>' +
      (a.status === 'submitted' ? '<div class="banner info" role="status"><p><strong>Not reviewed yet.</strong> Start the review to record that you are checking this application.</p><button class="btn primary" data-action="start-review">Start review</button></div>' : '') +
      '<div class="cols wide-left"><div class="card"><div class="tabs" role="tablist" aria-label="Application sections">' + tabs.map(function (t) {
        var n = t[0] === 'documents' ? ' (' + Object.keys(a.documents).length + ')' : t[0] === 'history' ? ' (' + a.history.length + ')' : '';
        return '<button role="tab" id="tab-' + t[0] + '" aria-selected="' + (ui.tab === t[0]) + '" tabindex="' + (ui.tab === t[0] ? 0 : -1) + '" aria-controls="tabpanel" data-action="tab" data-tab="' + t[0] + '">' + t[1] + n + '</button>';
      }).join('') + '</div><div id="tabpanel" role="tabpanel" aria-labelledby="tab-' + ui.tab + '">' + body + '</div></div>' +
      '<div>' + decision +
      '<section class="card"><h2>Remarks</h2>' +
      (R.can(u, 'remark', a) ? '<form data-form="remark" novalidate><div class="field' + (ui.errors.remark ? ' has-error' : '') + '"><label for="remark-text">Add a remark</label>' +
        (ui.errors.remark ? '<span class="error-msg" id="remark-err"><span aria-hidden="true">⚠ </span>' + esc(ui.errors.remark) + '</span>' : '') +
        '<textarea id="remark-text" rows="3"' + (ui.errors.remark ? ' aria-invalid="true" aria-describedby="remark-err"' : '') + '>' + esc(ui.remark.text) + '</textarea></div>' +
        '<label class="check"><input type="checkbox" id="remark-internal"' + (ui.remark.internal ? ' checked' : '') + '> Internal note (staff only, never shown to the student)</label>' +
        '<div class="actions"><button class="btn" type="submit">Add remark</button></div></form>' : '') +
      (remarks.length ? '<ul class="remarks">' + remarks.map(function (r) {
        return '<li class="' + r.visibility + '">' + (r.visibility === 'internal' ? '<span class="tag internal">Internal, staff only</span>' : '<span class="tag">Visible to student</span>') +
          '<p>' + esc(r.text) + '</p><p class="muted">' + who(r.by) + ' · ' + R.fmt(r.at) + '</p></li>';
      }).join('') + '</ul>' : '<p class="muted">No remarks yet.</p>') + '</section></div></div>' + modal(a);
  }

  /* ---------------- S11 Decision and return dialogs ---------------- */
  // Confirmation dialog for a decision (FR-22). Drawn inside S10 when ui.modal is set.
  // Text for each kind comes from the cfg table; Reject and Return require a reason (BR-05).
  // 决定确认对话框；ui.modal 有值时在 S10 内绘制。拒绝和退回必须填写原因。
  function modal(a) {
    if (!ui.modal) return '';
    var k = ui.modal, cfg = {
      approved: { title: 'Approve ' + a.ref + '?', text: 'The student will see the status Approved.', label: 'Message for the student (optional)', btn: 'Confirm approval', cls: 'primary', required: false },
      rejected: { title: 'Reject ' + a.ref + '?', text: 'The student will see the status Rejected and your reason.', label: 'Reason for rejection (visible to the student)', btn: 'Confirm rejection', cls: 'danger', required: true },
      returned: { title: 'Return ' + a.ref + ' for correction?', text: 'The student can correct the application and submit it again with the same reference.', label: 'What must the student correct? (visible to the student)', btn: 'Return to student', cls: 'primary', required: true }
    }[k];
    return '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-h"><h2 id="modal-h">' + esc(cfg.title) + '</h2><p>' + esc(cfg.text) + '</p>' +
      (a.status === 'submitted' ? '<p class="muted">The review has not been started; it will be recorded as started now.</p>' : '') +
      '<form data-form="decision" data-kind="' + k + '" novalidate><div class="field' + (ui.modalError ? ' has-error' : '') + '"><label for="decision-text">' + esc(cfg.label) + '</label>' +
      (ui.modalError ? '<span class="error-msg" id="decision-err" role="alert"><span aria-hidden="true">⚠ </span>' + esc(ui.modalError) + '</span>' : '') +
      '<textarea id="decision-text" rows="3"' + (ui.modalError ? ' aria-invalid="true" aria-describedby="decision-err"' : '') + '></textarea></div>' +
      '<div class="actions"><button type="button" class="btn" data-action="close-modal">Cancel</button><button type="submit" class="btn ' + cfg.cls + '">' + esc(cfg.btn) + '</button></div></form></div></div>';
  }

  /* ---------------- S12-E No permission / not found ---------------- */
  // kind 'role' = page belongs to another role; 'missing' = application not found or not allowed.
  // The same message for both "missing" cases, so students cannot probe other students' ids.
  // role：页面属于其他角色；missing：申请不存在或无权查看（两种情况提示相同，避免被试探 id）。
  function denied(kind) {
    var u = R.current();
    var home = !u ? '#/signin' : R.isStaff(u) ? '#/staff' : '#/student';
    return '<div class="narrow"><h1 tabindex="-1">' + (kind === 'missing' ? 'Application not found' : 'You do not have access to this page') + '</h1>' +
      '<p>' + (kind === 'missing' ? 'The application does not exist or you are not allowed to see it.' : 'This page is for a different role. Your account can only open the pages for your own role.') + '</p>' +
      '<a class="btn primary" href="' + home + '">Go to my dashboard</a></div>';
  }

  /* ---------------- Screen map (for reviewers and testers) ---------------- */
  // Rows: [screen id, name, direct link (empty if it needs earlier steps), how to reach it].
  // Update this table and README when a screen is added. 新增页面时同步更新本表和 README。
  function map() {
    var rows = [
      ['S01', 'Sign-in', '#/signin', 'Start page'],
      ['S02', 'Student dashboard', '#/student', 'Sign in as Nur Aisyah or Daniel Tan'],
      ['S03', 'Choose mobility type', '#/apply/type', 'S02 → New application'],
      ['S04', 'Application form', '', 'S03 → choose a type; inbound fields differ'],
      ['S05', 'Documents', '', 'S04 → Next: documents'],
      ['S06', 'Review and confirm', '', 'S05 → Next: review'],
      ['S07', 'Submission confirmation', '', 'S06 → Submit application'],
      ['S08', 'Application detail (student)', '', 'S02 → a reference or View'],
      ['S09', 'Staff application list', '#/staff', 'Sign in as Encik Faizal or Dr Lim'],
      ['S10', 'Staff review', '', 'S09 → a reference'],
      ['S11', 'Decision and return dialogs', '', 'S10 → Approve, Reject or Return'],
      ['S12-A', 'Sign-in error', '#/signin', 'Sign in with a wrong password'],
      ['S12-B', 'Field validation', '', 'S04 → clear a required field → Next'],
      ['S12-C', 'Missing or invalid document', '', 'S05 → Next with a required file missing, or choose a .docx file'],
      ['S12-D', 'Reject or return without a reason', '', 'S11 → confirm with the reason empty'],
      ['S12-E', 'No permission', '#/staff', 'Sign in as a student, then open this link']
    ];
    return '<h1 tabindex="-1">Screen map</h1><p>All prototype screens, with the way to reach each one. Screen IDs match the Sprint 1 design baseline.</p>' +
      '<div class="table-wrap"><table class="data rtable"><thead><tr><th scope="col">ID</th><th scope="col">Screen</th><th scope="col">How to reach it</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td data-label="ID">' + r[0] + '</td><td data-label="Screen">' + (r[2] ? '<a href="' + r[2] + '">' + esc(r[1]) + '</a>' : esc(r[1])) + '</td><td data-label="How to reach it">' + esc(r[3]) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<h2>What this first release covers</h2><ul class="paths">' +
      '<li><strong>Role-based access:</strong> S01, S12-A, S12-E</li>' +
      '<li><strong>Application and document submission:</strong> S03 to S07, S12-B, S12-C</li>' +
      '<li><strong>Staff review and decisions:</strong> S09 to S11, S12-D</li>' +
      '<li><strong>Status tracking with reviewer remarks:</strong> S02, S08</li></ul>' +
      '<p class="muted">Planned for later: record search and summary reports, automatic email notifications, AI document verification. Sign-in, uploads and decisions are simulated.</p>' +
      '<h2>Demonstration paths</h2>' +
      '<p class="proto-note"><strong>Stay in one browser tab.</strong> To see a student\'s submission as staff, sign out and sign in as staff in the same tab. A new tab starts with fresh sample data.</p>' +
      '<ol class="paths">' +
      '<li><strong>Student submits (SMART task):</strong> Nur Aisyah → New application → Outbound → fill mobility details → attach 3 required files → submit → check that the dashboard shows Submitted.</li>' +
      '<li><strong>Staff decides:</strong> Dr Lim → MOB-26-IN-0006 → Approve → Confirm; then sign in as Lena Hoffmann to see Approved with the remark and timeline.</li>' +
      '<li><strong>Return and resubmit:</strong> Encik Faizal → MOB-26-OUT-0014 → Return for correction with a reason; Nur Aisyah sees the banner → Correct and resubmit; the reference stays the same.</li></ol>';
  }

  // Public API used by app.js (routing) and demo.js. 对外接口，供 app.js 路由和 demo.js 使用。
  return {
    ui: ui, resetUi: resetUi,
    s01: s01, s02: s02, s03: s03, s04: s04, s05: s05, s06: s06, s07: s07, s08: s08, s09: s09, s10: s10, denied: denied, map: map
  };
})();
