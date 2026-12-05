/* Business rules for the prototype: status model, permission matrix, validation and transitions.
   One source for every screen, so a change after the interviews (Q8-Q11) is a change here only. */
window.Rules = (function () {
  var S = function () { return window.Store.get(); };

  /* Status model (design baseline 5.3, Table 1). Icon + text, never colour alone (D9, NFR-04). */
  var STATUS = {
    draft:        { label: 'Draft', icon: '✎', student: 'Not submitted yet. Finish your details and documents, then submit.' },
    submitted:    { label: 'Submitted', icon: '↑', student: 'We have received your application. A faculty administrator will check it. You do not need to do anything now.' },
    under_review: { label: 'Under Review', icon: '◷', student: 'Staff are reviewing your application. You do not need to do anything now.' },
    returned:     { label: 'Returned for Correction', icon: '↩', student: 'Something needs fixing. Read the remark below, correct your application and submit it again.' },
    approved:     { label: 'Approved', icon: '✓', student: 'Your application is approved. The mobility office will contact you about the next steps.' },
    rejected:     { label: 'Rejected', icon: '✕', student: 'Your application was not approved. The remark below explains why.' }
  };

  var ROLE_LABEL = { student: 'Student', faculty_admin: 'Faculty Administrator', coordinator: 'Mobility Coordinator' };
  var SEMESTERS = ['Semester 2, 2026/2027', 'Semester 1, 2027/2028'];
  var PASSWORD = 'demo1234';
  var FILE_TYPES = ['pdf', 'jpg', 'jpeg', 'png'];
  var MAX_BYTES = 5 * 1024 * 1024;

  /* Form definition for S04 (FR-08, FR-09). Field list is provisional until Q7 (OI-01). */
  var PERSONAL_FIELDS = [
    { key: 'fullName', label: 'Full name', type: 'text', required: true },
    { key: 'idNumber', label: 'Student ID or passport number', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: true },
    { key: 'phone', label: 'Phone number', type: 'tel', required: true, hint: 'Include the country code if outside Malaysia.' },
    { key: 'nationality', label: 'Nationality', type: 'text', required: true },
    { key: 'programme', label: 'Programme of study', type: 'text', required: true }
  ];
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

  /* ---------- lookups ---------- */
  function user(id) { return S().users.filter(function (u) { return u.id === id; })[0]; }
  function app(id) { return S().applications.filter(function (a) { return a.id === id; })[0]; }
  function partner(id) { return S().partners.filter(function (p) { return p.id === id; })[0]; }
  function faculty(id) { return S().faculties.filter(function (f) { return f.id === id; })[0]; }
  function current() { var id = S().session.userId; return id ? user(id) : null; }
  function docTypes(type) { return S().docTypes.filter(function (d) { return d.type === type; }); }
  function partnerName(a) {
    var p = partner(a.type === 'inbound' ? a.details.homePartnerId : a.details.partnerId);
    return p ? p.name : '-';
  }
  function isStaff(u) { return u && (u.role === 'faculty_admin' || u.role === 'coordinator'); }

  /* ---------- sign-in (FR-01, FR-06) ---------- */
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
  function signInAs(id) { S().session.userId = id; S().wip = null; window.Store.save(); return user(id); }
  function signOut() { S().session.userId = null; S().wip = null; window.Store.save(); }

  /* ---------- permission matrix (design baseline Table 2; FR-03, FR-04, BR-03, BR-04) ---------- */
  var OPEN = ['submitted', 'under_review'];
  function can(u, action, a) {
    if (!u) return false;
    var staff = isStaff(u);
    var visible = !a ? false :
      u.role === 'student' ? a.studentId === u.id :
      a.status === 'draft' ? false :
      u.role === 'coordinator' ? true :
      user(a.studentId).facultyId === u.facultyId; // D3: R3 sees own faculty only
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
  function visibleApps(u) {
    return S().applications.filter(function (a) { return can(u, 'view', a); });
  }

  /* ---------- time ---------- */
  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmt(iso, withTime) {
    if (!iso) return '-';
    var d = iso.slice(0, 10).split('-');
    var out = (+d[2]) + ' ' + MONTHS[+d[1] - 1] + ' ' + d[0];
    return withTime === false || iso.length < 16 ? out : out + ', ' + iso.slice(11, 16);
  }

  /* ---------- wizard working copy ---------- */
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

  /* ---------- validation (FR-10, FR-12, NFR-03) ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function validateDetails(w) {
    var e = {};
    PERSONAL_FIELDS.concat(MOBILITY_FIELDS[w.type]).forEach(function (f) {
      var src = PERSONAL_FIELDS.indexOf(f) >= 0 ? w.personal : w.details;
      var v = (src[f.key] || '').toString().trim();
      if (f.required && !v) { e[f.key] = (/partner|semester|faculty|date/.test(f.type) ? 'Select ' : 'Enter ') + f.label.toLowerCase() + '.'; return; }
      if (f.type === 'email' && v && !EMAIL.test(v)) e[f.key] = 'Enter an email address like name@example.com.';
      if (f.type === 'tel' && v && (v.replace(/\D/g, '').length < 7 || /[^\d\s+\-()]/.test(v))) e[f.key] = 'Enter a phone number using digits, spaces, + or -.';
      if (f.key === 'courses' && v && v.length < 5) e[f.key] = 'List at least one course you plan to take.';
    });
    var s = w.details.startDate, en = w.details.endDate;
    if (s && en && en <= s) e.endDate = 'The end date must be after the start date.';
    return e;
  }
  function missingDocs(w) {
    return docTypes(w.type).filter(function (d) { return d.required && !w.documents[d.id]; });
  }
  function checkFile(name, size) {
    var ext = (name.split('.').pop() || '').toLowerCase();
    if (FILE_TYPES.indexOf(ext) < 0) return 'This file type is not accepted. Upload a PDF, JPG or PNG file.';
    if (size > MAX_BYTES) return 'This file is larger than 5 MB. Upload a smaller file.';
    return null;
  }

  /* ---------- transitions (status model 5.3, BR-03, BR-05, BR-06) ---------- */
  function addHistory(a, to, by, reason) {
    a.history.push({ from: a.status || null, to: to, by: by, at: now(), reason: reason || '' });
    a.status = to;
  }
  function persist(asDraft) {
    var w = S().wip, u = current(), a;
    if (w.appId) {
      a = app(w.appId);
    } else {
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
  function submit() {
    var u = current();
    var a = persist(false);
    if (!a.ref) { // D6: reference assigned once, kept on resubmission
      var n = S().counters[a.type]++;
      a.ref = 'MOB-26-' + (a.type === 'inbound' ? 'IN' : 'OUT') + '-' + ('000' + n).slice(-4);
    }
    a.submittedAt = now();
    addHistory(a, 'submitted', u.id, a.status === 'returned' ? 'Corrected and resubmitted' : '');
    S().wip = null;
    window.Store.save();
    return a;
  }
  function startReview(a) {
    addHistory(a, 'under_review', current().id, '');
    window.Store.save();
  }
  function addRemark(a, text, internal) {
    a.remarks.push({ by: current().id, text: text, visibility: internal ? 'internal' : 'student', at: now() });
    window.Store.save();
  }
  /* D12: a decision on a Submitted application first records Under Review, so the history stays complete
     and the decision still takes 3 clicks from the list (open, decide, confirm: NFR-02). */
  function decide(a, decision, text) {
    var u = current();
    if (a.status === 'submitted') addHistory(a, 'under_review', u.id, 'Review started with the decision');
    if (text) a.remarks.push({ by: u.id, text: text, visibility: 'student', at: now() });
    addHistory(a, decision, u.id, decision === 'approved' ? '' : text);
    window.Store.save();
  }

  return {
    STATUS: STATUS, ROLE_LABEL: ROLE_LABEL, SEMESTERS: SEMESTERS, PERSONAL_FIELDS: PERSONAL_FIELDS, MOBILITY_FIELDS: MOBILITY_FIELDS,
    user: user, app: app, partner: partner, faculty: faculty, current: current, docTypes: docTypes, partnerName: partnerName, isStaff: isStaff,
    signIn: signIn, signInAs: signInAs, signOut: signOut, can: can, visibleApps: visibleApps,
    now: now, fmt: fmt, startNew: startNew, editExisting: editExisting,
    validateDetails: validateDetails, missingDocs: missingDocs, checkFile: checkFile,
    saveDraft: saveDraft, submit: submit, startReview: startReview, addRemark: addRemark, decide: decide
  };
})();
