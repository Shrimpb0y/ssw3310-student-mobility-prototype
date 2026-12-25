/* ==========================================================================
   app.js — Shell: hash router, role guards, header and event handling (top layer)
   应用外壳（最上层）：哈希路由、角色守卫、页头、全局事件处理。

   How a click becomes a new screen / 一次点击如何变成新页面:
     1. User clicks / types / submits                  用户操作
     2. One document-level listener catches it          document 上的统一事件监听
        (data-action="..." on buttons, data-form="..." on forms, data-wip="..." on inputs)
     3. The handler calls Rules (which saves to Store)  调用 Rules 修改数据
     4. go(path) changes location.hash -> render()      改 hash 触发重新渲染
     5. render() asks resolve() which screen to show,   resolve() 决定显示哪个页面，
        checks the role, then writes Screens.sNN() HTML  检查角色后写入页面 HTML

   To add a screen: write sNN() in screens.js, add a route in resolve(), and add
   any new data-action handler to `actions` below.
   新增页面：在 screens.js 写 sNN()，在 resolve() 加路由，在下方 actions 加按钮处理。
   ========================================================================== */
(function () {
  var R = window.Rules, V = window.Screens, ui = V.ui;
  var main = document.getElementById('main');
  var lastRoute = null; // hash of the last rendered page, used to clear temporary UI state on navigation
  var refocus = null;   // CSS selector to focus after rerender(selector) 重画后要恢复焦点的元素

  // Navigate to '#/<path>'. If we are already there, re-render instead (hashchange would not fire).
  // 跳转到 #/<path>；如果已经在该页，直接重新渲染（此时不会触发 hashchange）。
  function go(path) { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; }
  // Short confirmation message at the bottom of the page, read out by screen readers.
  // 页面底部的短提示，屏幕阅读器也会朗读。
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* Router: turn location.hash into the screen to show.
     Returns [screen id, page title, required role, view function], or ['REDIRECT', path].
     Required role: 'student' | 'staff' = must be signed in with that role;
                    'any' = any visitor; null = sign-in page only.
     路由表：把 hash 解析成要显示的页面。返回 [页面 ID, 标题, 所需角色, 渲染函数]。

       #/signin                 S01        #/staff            S09
       #/student                S02        #/review/<appId>   S10 (+ S11 dialog)
       #/apply/type             S03        #/app/<appId>      S08
       #/apply/details          S04        #/apply/done/<id>  S07
       #/apply/documents        S05        #/map              Screen map
       #/apply/review           S06        anything else      S12-E not found          */
  function resolve() {
    var parts = (location.hash.replace(/^#\/?/, '') || 'signin').split('/');
    var u = R.current(), s = window.Store.get();
    var r = parts[0], id = parts[parts.length - 1]; // id = last part, e.g. 'A3' in #/app/A3
    // The application in the URL, but only if this user may see it (otherwise S12-E).
    // URL 中的申请，只有当前用户有权查看时才返回，否则显示 S12-E。
    function needApp() { var a = R.app(id); return a && R.can(u, 'view', a) ? a : null; }
    switch (r) {
      case 'signin': return u ? (R.isStaff(u) ? redirect('staff') : redirect('student')) : ['S01', 'Sign in', null, V.s01];
      case 'map': return ['MAP', 'Screen map', 'any', V.map];
      case 'student': return ['S02', 'My applications', 'student', V.s02];
      case 'apply':
        if (parts[1] === 'type') return ['S03', 'Choose mobility type', 'student', V.s03];
        if (parts[1] === 'done') return needApp() && needApp().ref ? ['S07', 'Application submitted', 'student', function () { return V.s07(id); }] : ['S12-E', 'Not found', 'any', function () { return V.denied('missing'); }];
        // S04-S06 need a wizard in progress; after a reload without one, go back to the dashboard.
        // S04–S06 需要有进行中的向导数据，没有就回到学生面板。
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

  // Account area in the header: home link, name and role, Sign out (FR-05).
  // 页头账号区：首页链接、姓名角色、登出按钮。
  function header() {
    var u = R.current();
    document.getElementById('user-area').innerHTML = u ?
      '<a href="' + (R.isStaff(u) ? '#/staff' : '#/student') + '">' + (R.isStaff(u) ? 'Applications' : 'My applications') + '</a>' +
      '<span class="who"><strong>' + escapeHtml(u.name) + '</strong><span>' + R.ROLE_LABEL[u.role] + (u.loginId ? '' : ' · signed in by email') + '</span></span>' +
      '<button class="btn small" data-action="sign-out">Sign out</button>' : '';
  }
  function escapeHtml(v) { var d = document.createElement('div'); d.textContent = v; return d.innerHTML; }

  /* Draw the current page. Called on every hash change and after every action.
     绘制当前页面：每次 hash 变化和每次操作后都会调用。 */
  function render() {
    var route = resolve();
    if (route[0] === 'REDIRECT') { location.replace('#/' + route[1]); return; }
    var u = R.current(), need = route[2];
    // Role guards (FR-04): not signed in -> S01; wrong role -> S12-E "No access".
    // 角色守卫：未登录跳回 S01；角色不对显示 S12-E。
    if (need && need !== 'any' && !u) { location.replace('#/signin'); return; }
    if ((need === 'student' && u.role !== 'student') || (need === 'staff' && !R.isStaff(u))) route = ['S12-E', 'No access', 'any', function () { return V.denied('role'); }];
    // New page: clear errors, dialogs and the selected tab left over from the previous page.
    // 换页时清掉上一页留下的错误提示、对话框和标签页选择。
    var moved = location.hash !== lastRoute, y = window.scrollY;
    if (moved) { V.resetUi(); ui.tab = 'details'; }
    lastRoute = location.hash;
    header();
    main.innerHTML = route[3]();
    document.title = route[1] + ' – Student Mobility (prototype)';
    // Screen ID in the prototype bar, so testers can report "S04 / S12" etc. Error states add "/ S12".
    // 原型条上显示当前页面 ID，方便测试者报告问题；有错误提示时附加 "/ S12"。
    document.getElementById('screen-id').textContent = ui.modal ? 'S11' : (document.getElementById('error-summary') && route[0].indexOf('S12') < 0 ? route[0] + ' / S12' : route[0]);
    // Move keyboard focus to what needs attention: error summary, dialog text box, or the page heading.
    // 键盘焦点移到最需要注意的位置：错误汇总、对话框输入框或页面标题（无障碍要求）。
    var alertEl = document.getElementById('error-summary') || (ui.modal && document.getElementById('decision-text'));
    var back = !alertEl && refocus && main.querySelector(refocus);
    refocus = null;
    if (moved) window.scrollTo(0, 0);
    // Same page, small change: stay where the user was instead of jumping to the top.
    // 同一页的小改动：留在原位置，不跳回页面顶部。
    if (back) { back.focus({ preventScroll: true }); window.scrollTo(0, y); return; }
    var focus = alertEl || main.querySelector('h1');
    if (focus) focus.focus();
  }
  // Re-draw the same page WITHOUT clearing its errors or open dialog (render would reset them).
  // 重画当前页但保留错误提示和对话框（直接调用 render 会把它们清掉）。
  // Pass a selector to put the keyboard focus back on a control. 传入选择器可把焦点放回某个控件。
  function rerender(selector) { var keep = lastRoute; refocus = selector || null; render(); lastRoute = keep; }

  /* -------- wizard input binding (no re-render while typing) / 向导输入绑定 --------
     Inputs carry data-wip="personal.phone" etc.; each keystroke is copied into state.wip
     without re-rendering, so the cursor never jumps.
     输入框带 data-wip="分组.字段"，每次输入直接写入 wip，不重新渲染，光标不会跳。 */
  function onInput(e) {
    var el = e.target, path = el.getAttribute('data-wip');
    // S10 remark box: remember unsent text and the internal tick (see ui.remark in screens.js).
    // 记住 S10 未发送的备注和"内部备注"勾选。
    if (el.id === 'remark-text') ui.remark.text = el.value;
    if (el.id === 'remark-internal') ui.remark.internal = el.checked;
    if (!path) return;
    var w = window.Store.get().wip; if (!w) return;
    var v = el.type === 'checkbox' ? el.checked : el.value;
    if (path === 'declared') w.declared = v; else { var p = path.split('.'); w[p[0]][p[1]] = v; }
    window.Store.save();
  }
  document.addEventListener('input', onInput);
  // 'change' also handles file pickers on S05: the file is checked, but only its name and size are kept.
  // change 事件还处理 S05 的文件选择：只校验并保存文件名和大小，不真正上传。
  document.addEventListener('change', function (e) {
    onInput(e);
    var docId = e.target.getAttribute('data-file-for');
    if (docId && e.target.files && e.target.files[0]) {
      var f = e.target.files[0], err = R.checkFile(f.name, f.size), w = window.Store.get().wip;
      if (err) ui.docErrors[docId] = err;
      else { delete ui.docErrors[docId]; w.documents[docId] = { name: f.name, size: f.size }; window.Store.save(); }
      ui.summary = [];
      rerender('[data-file-for="' + docId + '"]');
    }
  });

  /* -------- forms / 表单提交 --------
     One handler for every <form data-form="...">: signin (S01), details (S04), submit (S06),
     remark (S10), decision (S11). Each branch validates, then calls Rules, then navigates or re-renders.
     所有表单共用一个处理器：先校验，再调用 Rules，最后跳转或重画。 */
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
      // Final check before submitting: details, documents, then the declaration (FR-10, FR-12).
      // 提交前最后检查：详情 → 文件 → 声明勾选。
      var errs2 = R.validateDetails(w), miss = R.missingDocs(w);
      ui.summary = Object.keys(errs2).map(function (k) { return { href: '#/apply/details', text: errs2[k] + ' (Details)' }; })
        .concat(miss.map(function (d) { return { href: '#/apply/documents', text: 'Attach ' + d.name + ' (Documents)' }; }));
      if (ui.summary.length) { rerender(); return; }
      if (!w.declared) { ui.declError = true; ui.summary = [{ target: 'decl', text: 'Confirm the declaration to submit.' }]; rerender(); return; }
      var a = R.submit();
      go('apply/done/' + a.id);
    } else if (kind === 'remark') {
      var text = document.getElementById('remark-text').value.trim();
      if (!text) { ui.errors = { remark: 'Enter the remark text.' }; rerender(); return; }
      R.addRemark(currentApp(), text, document.getElementById('remark-internal').checked);
      ui.errors = {}; ui.remark = { text: '', internal: false }; rerender('#remark-text'); toast('Remark added.');
    } else if (kind === 'decision') {
      // Reject and Return need a reason the student will see (BR-05); Approve does not.
      // 拒绝和退回必须填写学生可见的原因；批准可以不填。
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
  // The application whose id is the last part of the URL (on S10: #/review/<id>). 当前 URL 中的申请。
  function currentApp() { return R.app(location.hash.split('/').pop()); }

  /* -------- buttons and links / 按钮与链接 --------
     Any element with data-action="name" runs actions[name](element, event) when clicked.
     To add a button: give it data-action="my-thing" in screens.js and add 'my-thing' here.
     任何带 data-action 的元素被点击时执行对应函数；新增按钮只需在这里加一项。 */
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
    // "Use sample file" on S05: attaches a made-up PDF name so testers need no real files.
    // S05 的 "Use sample file"：添加一个虚构的 PDF 文件名，测试者不需要准备真实文件。
    'sample-file': function (el) {
      var id = el.getAttribute('data-doc'), w = window.Store.get().wip;
      var t = window.Store.get().docTypes.filter(function (d) { return d.id === id; })[0];
      w.documents[id] = { name: 'sample_' + t.name.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '') + '.pdf', size: 480000 };
      delete ui.docErrors[id]; ui.summary = [];
      window.Store.save(); rerender('[data-file-for="' + id + '"]');
    },
    'remove-file': function (el) { var id = el.getAttribute('data-doc'); delete window.Store.get().wip.documents[id]; window.Store.save(); rerender('[data-action="sample-file"][data-doc="' + id + '"]'); },
    'docs-next': function () {
      var miss = R.missingDocs(window.Store.get().wip);
      ui.docErrors = {};
      miss.forEach(function (d) { ui.docErrors[d.id] = 'Attach ' + d.name.toLowerCase() + '. It is required.'; });
      ui.summary = miss.map(function (d) { return { target: 'doc-' + d.id, text: 'Attach ' + d.name }; });
      if (miss.length) { rerender(); return; }
      go('apply/review');
    },
    'start-review': function () { R.startReview(currentApp()); rerender(); toast('Review started. Status is now Under Review.'); },
    'tab': function (el) { ui.tab = el.getAttribute('data-tab'); rerender('#tab-' + ui.tab); },
    'open-modal': function (el) { ui.modal = el.getAttribute('data-kind'); ui.modalError = ''; rerender(); },
    'close-modal': function () { var k = ui.modal; ui.modal = null; ui.modalError = ''; rerender('[data-action="open-modal"][data-kind="' + k + '"]'); },
    'view-doc': function () { toast('Prototype: document preview is not available. Only file names are stored.'); },
    'focus': function (el, e) { e.preventDefault(); var t = document.getElementById(el.getAttribute('data-target')); if (t) { t.scrollIntoView({ block: 'center' }); if (t.focus) t.focus(); } }
  };
  // Event delegation: one click listener for the whole page, because screens are re-drawn as HTML strings.
  // Links (<a>) keep their default navigation; buttons do not.
  // 事件委托：页面是用 HTML 字符串重画的，所以只在 document 上挂一个点击监听；<a> 保留默认跳转。
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    var fn = actions[el.getAttribute('data-action')];
    if (fn) { if (el.tagName !== 'A') e.preventDefault(); fn(el, e); }
  });
  /* Keyboard access (NFR-04) / 键盘操作:
       Escape       closes the decision dialog                     关闭决定对话框
       Tab          stays inside the open dialog                   焦点不离开打开的对话框
       Left/Right   moves between the Details/Documents/History tabs  切换标签页 */
  document.addEventListener('keydown', function (e) {
    if (ui.modal && e.key === 'Escape') { actions['close-modal'](); return; }
    if (ui.modal && e.key === 'Tab') {
      var f = main.querySelectorAll('.modal textarea, .modal button'), first = f[0], last = f[f.length - 1], at = document.activeElement;
      var inside = at && at.closest && at.closest('.modal');
      if (e.shiftKey ? (!inside || at === first) : (!inside || at === last)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      return;
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.getAttribute && e.target.getAttribute('role') === 'tab') {
      var tabs = [].slice.call(main.querySelectorAll('[role=tab]'));
      var next = (tabs.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      e.preventDefault(); actions.tab(tabs[next]);
    }
  });

  // Back/forward buttons and every go() call end here. 浏览器前进后退和 go() 都会触发重新渲染。
  window.addEventListener('hashchange', render);
  render(); // first paint 首次渲染
})();
