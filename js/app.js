/* Shell: hash router, role guards, header and event handling. */
(function () {
  var R = window.Rules, V = window.Screens, ui = V.ui;
  var main = document.getElementById('main');
  var lastRoute = null;

  function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* route -> [screen id, title, required role ('student' | 'staff' | null), view] */
  function resolve() {
    var parts = (location.hash.replace(/^#\/?/, '') || 'signin').split('/');
    var u = R.current(), s = window.Store.get();
    var r = parts[0], id = parts[parts.length - 1];
    function needApp(kind) { var a = R.app(id); return a && R.can(u, 'view', a) ? a : null; }
    switch (r) {
      case 'signin': return u ? (R.isStaff(u) ? redirect('staff') : redirect('student')) : ['S01', 'Sign in', null, V.s01];
      case 'map': return ['MAP', 'Screen map', 'any', V.map];
      case 'student': return ['S02', 'My applications', 'student', V.s02];
      case 'apply':
        if (parts[1] === 'type') return ['S03', 'Choose mobility type', 'student', V.s03];
        if (parts[1] === 'done') return needApp() ? ['S07', 'Application submitted', 'student', function () { return V.s07(id); }] : ['S12-E', 'Not found', 'any', function () { return V.denied('missing'); }];
        if (!s.wip) return redirect('student');
        if (parts[1] === 'details') return ['S04', 'Application details', 'student', V.s04];
        if (parts[1] === 'documents') return ['S05', 'Documents', 'student', V.s05];
        if (parts[1] === 'review') return ['S06', 'Check your application', 'student', V.s06];
        return redirect('student');
      case 'app': return u && u.role === 'student' && !needApp() ? ['S12-E', 'Not found', 'any', function () { return V.denied('missing'); }] : ['S08', 'Application', 'student', function () { return V.s08(id); }];
      case 'staff': return ['S09', 'Applications', 'staff', V.s09];
      case 'review': return u && R.isStaff(u) && !needApp() ? ['S12-E', 'Not found', 'any', function () { return V.denied('missing'); }] : ['S10', 'Review application', 'staff', function () { return V.s10(id); }];
      default: return ['S12-E', 'Not found', 'any', function () { return V.denied('missing'); }];
    }
  }
  function redirect(p) { return ['REDIRECT', p]; }

  function header() {
    var u = R.current();
    document.getElementById('user-area').innerHTML = u ?
      '<a href="' + (R.isStaff(u) ? '#/staff' : '#/student') + '">' + (R.isStaff(u) ? 'Applications' : 'My applications') + '</a>' +
      '<span class="who"><strong>' + escapeHtml(u.name) + '</strong><span>' + R.ROLE_LABEL[u.role] + (u.loginId ? '' : ' · signed in by email') + '</span></span>' +
      '<button class="btn small" data-action="sign-out">Sign out</button>' : '';
  }
  function escapeHtml(v) { var d = document.createElement('div'); d.textContent = v; return d.innerHTML; }

  function render() {
    var route = resolve();
    if (route[0] === 'REDIRECT') { location.replace('#/' + route[1]); return; }
    var u = R.current(), need = route[2];
    if (need && need !== 'any' && !u) { location.replace('#/signin'); return; }
    if ((need === 'student' && u.role !== 'student') || (need === 'staff' && !R.isStaff(u))) route = ['S12-E', 'No access', 'any', function () { return V.denied('role'); }];
    if (location.hash !== lastRoute) { V.resetUi(); ui.tab = 'details'; }
    lastRoute = location.hash;
    header();
    main.innerHTML = route[3]();
    document.title = route[1] + ' – Student Mobility (prototype)';
    document.getElementById('screen-id').textContent = ui.modal ? 'S11' : (document.getElementById('error-summary') && route[0].indexOf('S12') < 0 ? route[0] + ' / S12' : route[0]);
    var focus = document.getElementById('error-summary') || (ui.modal && document.getElementById('decision-text')) || main.querySelector('h1');
    if (focus) focus.focus();
  }
  function rerender() { var keep = lastRoute; render(); lastRoute = keep; }

  /* -------- wizard input binding (no re-render while typing) -------- */
  function onInput(e) {
    var el = e.target, path = el.getAttribute('data-wip');
    if (!path) return;
    var w = window.Store.get().wip; if (!w) return;
    var v = el.type === 'checkbox' ? el.checked : el.value;
    if (path === 'declared') w.declared = v; else { var p = path.split('.'); w[p[0]][p[1]] = v; }
    window.Store.save();
  }
  document.addEventListener('input', onInput);
  document.addEventListener('change', function (e) {
    onInput(e);
    var docId = e.target.getAttribute('data-file-for');
    if (docId && e.target.files && e.target.files[0]) {
      var f = e.target.files[0], err = R.checkFile(f.name, f.size), w = window.Store.get().wip;
      if (err) ui.docErrors[docId] = err;
      else { delete ui.docErrors[docId]; w.documents[docId] = { name: f.name, size: f.size }; window.Store.save(); }
      ui.summary = [];
      rerender();
    }
  });

  /* -------- forms -------- */
  document.addEventListener('submit', function (e) {
    var form = e.target, kind = form.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    var w = window.Store.get().wip;
    if (kind === 'signin') {
      var u = R.signIn(form.login.value, form.password.value);
      if (!u) { ui.signinError = true; rerender(); return; }
      go(R.isStaff(u) ? 'staff' : 'student');
    } else if (kind === 'details') {
      var errs = R.validateDetails(w);
      ui.errors = errs;
      ui.summary = Object.keys(errs).map(function (k) { return { target: 'f-' + k, text: errs[k] }; });
      if (ui.summary.length) { rerender(); return; }
      go('apply/documents');
    } else if (kind === 'submit') {
      var errs2 = R.validateDetails(w), miss = R.missingDocs(w);
      ui.summary = Object.keys(errs2).map(function (k) { return { target: 'f-' + k, text: errs2[k] + ' (Details)' }; })
        .concat(miss.map(function (d) { return { target: 'doc-' + d.id, text: 'Attach ' + d.name + ' (Documents)' }; }));
      if (ui.summary.length) { rerender(); return; }
      if (!w.declared) { ui.declError = true; ui.summary = [{ target: 'decl', text: 'Confirm the declaration to submit.' }]; rerender(); return; }
      var a = R.submit();
      go('apply/done/' + a.id);
    } else if (kind === 'remark') {
      var text = document.getElementById('remark-text').value.trim();
      if (!text) { ui.errors = { remark: 'Enter the remark text.' }; rerender(); return; }
      R.addRemark(currentApp(), text, document.getElementById('remark-internal').checked);
      ui.errors = {}; rerender(); toast('Remark added.');
    } else if (kind === 'decision') {
      var dk = form.getAttribute('data-kind'), dt = document.getElementById('decision-text').value.trim();
      if (dk !== 'approved' && !dt) {
        ui.modalError = dk === 'rejected' ? 'Enter a reason. The student will see it.' : 'Tell the student what to correct.';
        rerender(); return;
      }
      R.decide(currentApp(), dk, dt);
      ui.modal = null; ui.modalError = '';
      rerender();
      toast('Decision saved: ' + R.STATUS[dk].label + '.');
    }
  });
  function currentApp() { return R.app(location.hash.split('/').pop()); }

  /* -------- buttons and links -------- */
  var actions = {
    'sign-in-as': function (el) { var u = R.signInAs(el.getAttribute('data-user')); go(R.isStaff(u) ? 'staff' : 'student'); },
    'sign-out': function () { R.signOut(); go('signin'); },
    'reset': function () {
      if (window.confirm('Reset all sample data? Changes made in this tab will be lost.')) { window.Store.reset(); V.resetUi(); go('signin'); toast('Sample data reset.'); }
    },
    'new-app': function () { window.Store.get().wip = null; window.Store.save(); go('apply/type'); },
    'choose-type': function (el) { R.startNew(el.getAttribute('data-type')); go('apply/details'); },
    'edit-app': function (el) { R.editExisting(R.app(el.getAttribute('data-id'))); go('apply/details'); },
    'save-draft': function () { R.saveDraft(); toast('Draft saved. You can continue it from your dashboard.'); go('student'); },
    'sample-file': function (el) {
      var id = el.getAttribute('data-doc'), w = window.Store.get().wip;
      var t = window.Store.get().docTypes.filter(function (d) { return d.id === id; })[0];
      w.documents[id] = { name: 'sample_' + t.name.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '') + '.pdf', size: 480000 };
      delete ui.docErrors[id]; ui.summary = [];
      window.Store.save(); rerender();
    },
    'remove-file': function (el) { delete window.Store.get().wip.documents[el.getAttribute('data-doc')]; window.Store.save(); rerender(); },
    'docs-next': function () {
      var miss = R.missingDocs(window.Store.get().wip);
      ui.docErrors = {};
      miss.forEach(function (d) { ui.docErrors[d.id] = 'Attach ' + d.name.toLowerCase() + '. It is required.'; });
      ui.summary = miss.map(function (d) { return { target: 'doc-' + d.id, text: 'Attach ' + d.name }; });
      if (miss.length) { rerender(); return; }
      go('apply/review');
    },
    'start-review': function () { R.startReview(currentApp()); rerender(); toast('Review started. Status is now Under Review.'); },
    'tab': function (el) { ui.tab = el.getAttribute('data-tab'); rerender(); var t = document.getElementById('tab-' + ui.tab); if (t) t.focus(); },
    'open-modal': function (el) { ui.modal = el.getAttribute('data-kind'); ui.modalError = ''; rerender(); },
    'close-modal': function () { ui.modal = null; ui.modalError = ''; rerender(); },
    'view-doc': function () { toast('Prototype: document preview is not available. Only file names are stored.'); },
    'focus': function (el, e) { e.preventDefault(); var t = document.getElementById(el.getAttribute('data-target')); if (t) { t.scrollIntoView({ block: 'center' }); if (t.focus) t.focus(); } }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    var fn = actions[el.getAttribute('data-action')];
    if (fn) { if (el.tagName !== 'A') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ui.modal) actions['close-modal'](); });

  window.addEventListener('hashchange', render);
  render();
})();
