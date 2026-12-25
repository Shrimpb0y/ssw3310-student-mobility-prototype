/* ==========================================================================
   rules.js — Business rules layer (window.Rules)
   业务规则层：状态模型、权限矩阵、表单校验、状态流转都在这里。

   Layer:   data.js / store.js  ->  [rules.js]  ->  screens.js  ->  app.js
            Reads and writes state only through window.Store; never builds HTML.
            只通过 Store 读写数据，不生成任何 HTML。

   Why one file: every screen asks this file "who can do what" and "is this
   valid", so when the interviews (Q8-Q11) change a rule, only this file changes.
   访谈（Q8–Q11）后如果业务规则变了，只改这个文件即可。

   Section map / 目录:
     1. Constants      状态、角色、表单字段定义
     2. Lookups        按 id 查找用户、申请、合作院校等
     3. Sign-in        登录 / 切换角色 / 登出
     4. Permissions    can(): 权限矩阵（谁能对哪份申请做什么）
     5. Time           时间戳与日期格式
     6. Wizard copy    申请向导的工作副本（wip）
     7. Validation     字段、文件校验
     8. Transitions    保存草稿、提交、审核、备注、决定
   ========================================================================== */
window.Rules = (function () {
  // Shortcut to the live prototype state (users, applications, session, wip...).
  // 当前原型状态的快捷方式。
  var S = function () { return window.Store.get(); };

  /* ---------- 1. Constants / 常量 ---------- */

  /* Status model (design baseline 5.3, Table 1). Icon + text, never colour alone (D9, NFR-04).
     Key = value stored on an application; `student` = plain-language text shown on S08 (FR-28).
     申请状态：key 是存储值，student 是学生在 S08 看到的白话解释。

     Allowed transitions / 允许的流转:
       (new) -> draft -> submitted -> under_review -> approved | rejected   (final / 终态)
                                                  \-> returned -> submitted (resubmit, same ref)  */
  var STATUS = {
    draft:        { label: 'Draft', icon: '✎', student: 'Not submitted yet. Finish your details and documents, then submit.' },
    submitted:    { label: 'Submitted', icon: '↑', student: 'We have received your application. A faculty administrator will check it. You do not need to do anything now.' },
    under_review: { label: 'Under Review', icon: '◷', student: 'Staff are reviewing your application. You do not need to do anything now.' },
    returned:     { label: 'Returned for Correction', icon: '↩', student: 'Something needs fixing. Read the remark below, correct your application and submit it again.' },
    approved:     { label: 'Approved', icon: '✓', student: 'Your application is approved. The mobility office will contact you about the next steps.' },
    rejected:     { label: 'Rejected', icon: '✕', student: 'Your application was not approved. The remark below explains why.' }
  };

  // Roles: student = R1/R2, faculty_admin = R3 (checks, remarks, returns), coordinator = R4 (decides).
  // 角色：faculty_admin 是 R3（审核、备注、退回），coordinator 是 R4（批准/拒绝）。
  var ROLE_LABEL = { student: 'Student', faculty_admin: 'Faculty Administrator', coordinator: 'Mobility Coordinator' };
  var SEMESTERS = ['Semester 2, 2026/2027', 'Semester 1, 2027/2028'];
  // Prototype only: one shared password for every sample account. 原型专用：所有示例账号共用一个密码。
  var PASSWORD = 'demo1234';
  // Accepted uploads (BR-07, assumed until Q8). 允许的文件类型和大小上限（待 Q8 确认）。
  var FILE_TYPES = ['pdf', 'jpg', 'jpeg', 'png'];
  var MAX_BYTES = 5 * 1024 * 1024; // 5 MB

  /* Form definition for S04 (FR-08, FR-09). Field list is provisional until Q7 (OI-01).
     Each field: key (property name), label, type (drives the control in Screens.input),
     required, optional hint. Adding a field here adds it to the form AND to validation.
     S04 表单字段定义：在这里加一个字段，表单和校验会同时生效。
     type 取值：text | email | tel | date | textarea | partner / faculty / semester（下拉框）。 */
  var PERSONAL_FIELDS = [
    { key: 'fullName', label: 'Full name', type: 'text', required: true },
    { key: 'idNumber', label: 'Student ID or passport number', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'phone', label: 'Phone number', type: 'tel', required: true, hint: 'Include the country code if outside Malaysia.' },
    { key: 'nationality', label: 'Nationality', type: 'text', required: true },
    { key: 'programme', label: 'Programme of study', type: 'text', required: true }
  ];
  // Mobility fields differ by type (FR-09): outbound asks for the host institution,
  // inbound asks for the home institution, nominator and host faculty.
  // 出境填 host institution；入境填 home institution、推荐人邮箱和本校接收学院。
  var MOBILITY_FIELDS = {
    outbound: [
      { key: 'partnerId', label: 'Host institution', type: 'partner', required: true },
      { key: 'semester', label: 'Mobility semester', type: 'semester', required: true },
      { key: 'startDate', label: 'Start date', type: 'date', required: true },
      { key: 'endDate', label: 'End date', type: 'date', required: true },
      { key: 'courses', label: 'Proposed courses at the host institution', type: 'textarea', required: true, hint: 'Separate courses with a semicolon.' }
    ],
    inbound: [
      { key: 'homePartnerId', label: 'Home institution', type: 'partner', required: true },
      { key: 'nominatorEmail', label: 'Nominating officer email', type: 'email', required: true, hint: 'The exchange officer at your home university.' },
      { key: 'hostFacultyId', label: 'Host faculty at this university', type: 'faculty', required: true },
      { key: 'semester', label: 'Mobility semester', type: 'semester', required: true },
      { key: 'startDate', label: 'Start date', type: 'date', required: true },
      { key: 'endDate', label: 'End date', type: 'date', required: true },
      { key: 'courses', label: 'Proposed courses at this university', type: 'textarea', required: true, hint: 'Separate courses with a semicolon.' }
    ]
  };

  /* ---------- 2. Lookups / 查找 ----------
     Small helpers that find one record by id. They return undefined when nothing matches.
     按 id 查一条记录；找不到时返回 undefined。 */
  function user(id) { return S().users.filter(function (u) { return u.id === id; })[0]; }
  function app(id) { return S().applications.filter(function (a) { return a.id === id; })[0]; }
  function partner(id) { return S().partners.filter(function (p) { return p.id === id; })[0]; }
  function faculty(id) { return S().faculties.filter(function (f) { return f.id === id; })[0]; }
  // The signed-in user, or null. 当前登录用户；未登录为 null。
  function current() { var id = S().session.userId; return id ? user(id) : null; }
  // Required-document checklist for 'inbound' or 'outbound'. 某类申请需要的文件清单。
  function docTypes(type) { return S().docTypes.filter(function (d) { return d.type === type; }); }
  // Partner name shown in lists: home institution for inbound, host institution for outbound.
  // 列表里显示的院校：入境显示 home institution，出境显示 host institution。
  function partnerName(a) {
    var p = partner(a.type === 'inbound' ? a.details.homePartnerId : a.details.partnerId);
    return p ? p.name : '-';
  }
  function isStaff(u) { return u && (u.role === 'faculty_admin' || u.role === 'coordinator'); }

  /* ---------- 3. Sign-in (FR-01, FR-06) / 登录 ----------
     signIn: match the university/student ID or the email, case-insensitive. Inbound students
     have no ID (loginId is null), so the email must also work. Returns the user, or null.
     用学号或邮箱登录（不区分大小写）；入境学生没有学号，所以必须支持邮箱。 */
  function signIn(idOrEmail, password) {
    var key = (idOrEmail || '').trim().toLowerCase();
    var u = S().users.filter(function (x) {
      return (x.loginId && x.loginId.toLowerCase() === key) || x.email.toLowerCase() === key;
    })[0];
    if (!u || password !== PASSWORD) return null; // one generic error, never which field (FR-06)
    S().session.userId = u.id;
    window.Store.save();
    return u;
  }
  // Prototype shortcut: the "sign in as" buttons on S01 and the demo links skip the password.
  // Both also clear any half-filled wizard (wip) so users never see each other's drafts.
  // 原型捷径：S01 的快捷按钮和 demo 链接直接切换用户；同时清空未完成的向导数据。
  function signInAs(id) { S().session.userId = id; S().wip = null; window.Store.save(); return user(id); }
  function signOut() { S().session.userId = null; S().wip = null; window.Store.save(); }

  /* ---------- 4. Permission matrix (design baseline Table 2; FR-03, FR-04, BR-03, BR-04) ----------
     can(user, action, application) -> true / false. Every screen and button asks this
     function, so the matrix below is the single place that decides access.
     权限矩阵：所有页面和按钮都调用 can()，它是唯一决定"谁能做什么"的地方。

       action        student          faculty_admin (R3)     coordinator (R4)
       view          own apps         own faculty, not draft  all, not draft
       edit          draft/returned   -                       -
       startReview   -                submitted               submitted
       remark        -                submitted/under_review  submitted/under_review
       return        -                submitted/under_review  submitted/under_review
       decide        -                - (D2)                  submitted/under_review
       seeInternal   -                yes                     yes                          */
  // Statuses in which staff can still act on an application. 员工仍可处理的状态。
  var OPEN = ['submitted', 'under_review'];
  function can(u, action, a) {
    if (!u) return false;
    var staff = isStaff(u);
    // Step 1: can this user see the application at all? 第一步：这个用户能不能看到这份申请？
    var visible = !a ? false :
      u.role === 'student' ? a.studentId === u.id :       // students: only their own (FR-03)
      a.status === 'draft' ? false :                      // staff never see unsent drafts
      u.role === 'coordinator' ? true :                   // R4: every faculty
      user(a.studentId).facultyId === u.facultyId;        // D3: R3 sees own faculty only
    // Step 2: is this action allowed for this role and status? 第二步：该角色在当前状态下能否执行此操作？
    switch (action) {
      case 'view': return visible;
      case 'edit': return u.role === 'student' && visible && (a.status === 'draft' || a.status === 'returned');
      case 'startReview': return staff && visible && a.status === 'submitted';
      case 'remark': return staff && visible && OPEN.indexOf(a.status) >= 0;
      case 'return': return staff && visible && OPEN.indexOf(a.status) >= 0;
      case 'decide': return u.role === 'coordinator' && visible && OPEN.indexOf(a.status) >= 0; // D2
      case 'seeInternal': return staff;
      default: return false;
    }
  }
  // Applications this user may see: feeds the student dashboard (S02) and the staff list (S09).
  // 当前用户可见的申请，用于 S02 学生面板和 S09 员工列表。
  function visibleApps(u) {
    return S().applications.filter(function (a) { return can(u, 'view', a); });
  }

  /* ---------- 5. Time / 时间 ---------- */
  // Local time as 'YYYY-MM-DDTHH:MM' (same format as the sample data). 本地时间，格式与示例数据一致。
  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // '2026-11-25T09:12' -> '25 Nov 2026, 09:12'. Pass withTime === false for the date only.
  // 把时间戳格式化成可读日期；withTime 传 false 时只显示日期。
  function fmt(iso, withTime) {
    if (!iso) return '-';
    var d = iso.slice(0, 10).split('-');
    var out = (+d[2]) + ' ' + MONTHS[+d[1] - 1] + ' ' + d[0];
    return withTime === false || iso.length < 16 ? out : out + ', ' + iso.slice(11, 16);
  }

  /* ---------- 6. Wizard working copy / 申请向导的工作副本 ----------
     While a student is in the wizard (S04-S06), edits go to state.wip, not to the application.
     The application is only written when the student saves a draft or submits (persist below).
     wip shape: { appId (null = new), type, declared, personal{}, details{}, documents{} }
     学生在向导里填写的内容先放在 wip，只有"保存草稿"或"提交"时才写回申请记录。 */

  // New application: personal details are pre-filled from the profile, so the timed SMART
  // task (NFR-01) only needs the mobility details typed.
  // 新申请：个人信息从 profile 预填，SMART 计时测试中学生只需填交换信息。
  function startNew(type) {
    var u = current(), pr = S().profiles[u.id] || {};
    S().wip = {
      appId: null, type: type, declared: false,
      personal: { fullName: u.name, idNumber: pr.idNumber || '', email: u.email, phone: pr.phone || '', nationality: pr.nationality || '', programme: pr.programme || '' },
      details: type === 'inbound' ? { hostFacultyId: u.facultyId } : {},
      documents: {}
    };
    window.Store.save();
    return S().wip;
  }
  // Continue a draft or correct a returned application. Deep copies (JSON round-trip) so that
  // leaving the wizard without saving does not change the stored application.
  // 继续草稿或修改被退回的申请。用深拷贝，未保存就离开不会改动原记录。
  function editExisting(a) {
    var u = user(a.studentId), pr = S().profiles[u.id] || {};
    S().wip = {
      appId: a.id, type: a.type, declared: false,
      personal: a.personal ? JSON.parse(JSON.stringify(a.personal)) :
        { fullName: u.name, idNumber: pr.idNumber || '', email: u.email, phone: pr.phone || '', nationality: pr.nationality || '', programme: pr.programme || '' },
      details: JSON.parse(JSON.stringify(a.details)),
      documents: JSON.parse(JSON.stringify(a.documents))
    };
    window.Store.save();
    return S().wip;
  }

  /* ---------- 7. Validation (FR-10, FR-12, NFR-03) / 校验 ----------
     Messages say how to fix the problem, not just what is wrong (NFR-03).
     错误提示要告诉用户怎么改，而不只是说错了。 */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Returns { fieldKey: message } for every invalid field; an empty object means valid.
  // 返回 { 字段: 错误信息 }；空对象表示全部通过。
  function validateDetails(w) {
    var e = {};
    PERSONAL_FIELDS.concat(MOBILITY_FIELDS[w.type]).forEach(function (f) {
      var src = PERSONAL_FIELDS.indexOf(f) >= 0 ? w.personal : w.details;
      var v = (src[f.key] || '').toString().trim();
      // Empty required field: dropdown/date fields say "Select ...", text fields say "Enter ...".
      // 必填为空：下拉/日期提示 "Select…"，文本提示 "Enter…"。
      if (f.required && !v) { e[f.key] = (/partner|semester|faculty|date/.test(f.type) ? 'Select ' : 'Enter ') + f.label.toLowerCase() + '.'; return; }
      if (f.type === 'email' && v && !EMAIL.test(v)) e[f.key] = 'Enter an email address like name@example.com.';
      if (f.type === 'tel' && v && (v.replace(/\D/g, '').length < 7 || /[^\d\s+\-()]/.test(v))) e[f.key] = 'Enter a phone number using digits, spaces, + or -.';
      if (f.key === 'courses' && v && v.length < 5) e[f.key] = 'List at least one course you plan to take.';
    });
    // Cross-field rule: ISO date strings compare correctly as text. 跨字段规则：ISO 日期字符串可直接比较。
    var s = w.details.startDate, en = w.details.endDate;
    if (s && en && en <= s) e.endDate = 'The end date must be after the start date.';
    return e;
  }
  // Required documents that have no file yet; submission is blocked while this is non-empty (FR-12).
  // 尚未上传的必需文件；只要不为空就不能提交。
  function missingDocs(w) {
    return docTypes(w.type).filter(function (d) { return d.required && !w.documents[d.id]; });
  }
  // Check one chosen file by extension and size. Returns an error message, or null if accepted.
  // 按扩展名和大小检查文件；通过返回 null，否则返回错误提示。
  function checkFile(name, size) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (FILE_TYPES.indexOf(ext) < 0) return 'This file type is not accepted. Upload a PDF, JPG or PNG file.';
    if (size > MAX_BYTES) return 'This file is larger than 5 MB. Upload a smaller file.';
    return null;
  }

  /* ---------- 8. Transitions (status model 5.3, BR-03, BR-05, BR-06) / 状态流转 ----------
     Every status change goes through addHistory, so the audit trail is never skipped (FR-23, NFR-09).
     所有状态变化都经过 addHistory，保证审计历史完整、只追加不覆盖。 */
  function addHistory(a, to, by, reason) {
    a.history.push({ from: a.status || null, to: to, by: by, at: now(), reason: reason || '' });
    a.status = to;
  }
  // Write the wizard copy (wip) back to its application, creating the application on first save.
  // Shared by saveDraft and submit. A new record gets the status draft only when saved as a draft;
  // when submitted directly, submit() sets the status.
  // 把 wip 写回申请；第一次保存时新建记录。saveDraft 和 submit 共用这个函数。
  function persist(asDraft) {
    var w = S().wip, u = current(), a;
    if (w.appId) {
      a = app(w.appId);
    } else {
      // Internal id only (unique within the tab); the reference number shown to users is set in submit().
      // 内部 id；用户看到的申请编号在 submit() 里生成。
      a = { id: 'A' + (S().applications.length + 1) + '-' + Date.now().toString(36), ref: null, studentId: u.id, type: w.type, submittedAt: null, remarks: [], history: [], status: null };
      if (asDraft) { a.history.push({ from: null, to: 'draft', by: u.id, at: now(), reason: '' }); a.status = 'draft'; }
      S().applications.push(a);
      w.appId = a.id;
    }
    a.personal = w.personal; a.details = w.details; a.documents = w.documents;
    window.Store.save();
    return a;
  }
  function saveDraft() { return persist(true); }
  // Submit (or resubmit) the wizard copy. Called only after the screen has checked validateDetails,
  // missingDocs and the declaration. 提交或重新提交；调用前页面已完成校验和声明勾选检查。
  function submit() {
    var u = current();
    var a = persist(false);
    // D6: reference MOB-26-OUT-0015 / MOB-26-IN-0007 is assigned once and kept on resubmission.
    // 编号只在第一次提交时生成，退回后重交保持不变。
    if (!a.ref) {
      var n = S().counters[a.type]++;
      a.ref = 'MOB-26-' + (a.type === 'inbound' ? 'IN' : 'OUT') + '-' + ('000' + n).slice(-4);
    }
    a.submittedAt = now();
    addHistory(a, 'submitted', u.id, a.status === 'returned' ? 'Corrected and resubmitted' : '');
    S().wip = null;
    window.Store.save();
    return a;
  }
  // D5: opening an application does not change its status; the explicit "Start review"
  // button does, so the history shows who started the review and when.
  // 只是打开申请不会改状态；点 "Start review" 才进入 Under Review 并记录谁、何时。
  function startReview(a) {
    addHistory(a, 'under_review', current().id, '');
    window.Store.save();
  }
  // Remarks are visible to the student by default; `internal` keeps them staff-only (D8, FR-29).
  // 备注默认学生可见；internal 为 true 时只有员工能看到。
  function addRemark(a, text, internal) {
    a.remarks.push({ by: current().id, text: text, visibility: internal ? 'internal' : 'student', at: now() });
    window.Store.save();
  }
  /* D12: a decision on a Submitted application first records Under Review, so the history stays complete
     and the decision still takes 3 clicks from the list (open, decide, confirm: NFR-02).
     decision: 'approved' | 'rejected' | 'returned'. The text (if any) is saved as a student-visible
     remark and, for reject/return, also as the history reason (BR-05).
     决定：批准 / 拒绝 / 退回。若申请还是 Submitted，先自动补一条 Under Review 历史。
     说明文字会作为学生可见的备注；拒绝和退回时也写进历史原因。 */
  function decide(a, decision, text) {
    var u = current();
    if (a.status === 'submitted') addHistory(a, 'under_review', u.id, 'Review started with the decision');
    if (text) a.remarks.push({ by: u.id, text: text, visibility: 'student', at: now() });
    addHistory(a, decision, u.id, decision === 'approved' ? '' : text);
    window.Store.save();
  }

  // Public API used by screens.js, app.js and demo.js. 对外接口，供 screens / app / demo 调用。
  return {
    STATUS: STATUS, ROLE_LABEL: ROLE_LABEL, SEMESTERS: SEMESTERS, PERSONAL_FIELDS: PERSONAL_FIELDS, MOBILITY_FIELDS: MOBILITY_FIELDS,
    user: user, app: app, partner: partner, faculty: faculty, current: current, docTypes: docTypes, partnerName: partnerName, isStaff: isStaff,
    signIn: signIn, signInAs: signInAs, signOut: signOut, can: can, visibleApps: visibleApps,
    now: now, fmt: fmt, startNew: startNew, editExisting: editExisting,
    validateDetails: validateDetails, missingDocs: missingDocs, checkFile: checkFile,
    saveDraft: saveDraft, submit: submit, startReview: startReview, addRemark: addRemark, decide: decide
  };
})();
