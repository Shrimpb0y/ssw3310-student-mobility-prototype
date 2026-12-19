/* ==========================================================================
   demo.js — Demo links, loaded last (optional; the prototype works without it)
   演示链接：最后加载、可选，删掉它原型照样能用。

   index.html?demo=s10 opens a screen in a known state on fresh sample data.
   Used by render.sh for the screenshots in the design baseline, and to jump to a state
   during reviews and tests.
   用 ?demo=s10 这样的链接直接打开某个页面的固定状态（数据先重置）。
   render.sh 用它截设计文档里的图，评审和测试时也用来快速跳转。

   Each step signs in as a sample user (ids from data.js), prepares state through Rules,
   then sets the hash. s11 / s12a-c also click or submit to show a dialog or error state;
   the 50 ms timeouts wait for app.js to draw the page first.
   每一步：以示例用户登录 → 通过 Rules 准备数据 → 跳转；部分步骤再模拟点击/提交，
   50 ms 延时是等 app.js 先把页面画出来。

   Adding a screen? Add a step here, a row in Screens.map(), and a line in README.
   新增页面时：这里加一个 step，Screens.map() 加一行，README 也要更新。
   ========================================================================== */
(function () {
  var demo = new URLSearchParams(location.search).get('demo');
  if (!demo) return;
  var R = window.Rules, $ = function (s) { return document.querySelector(s); };
  // Simulated user actions (go through the same listeners in app.js as real clicks).
  // 模拟用户操作，走与真实点击相同的 app.js 监听器。
  function click(el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  function submit(sel) { $(sel).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
  function as(id, hash) { R.signInAs(id); location.hash = hash; }
  // Users: U1 Aisyah, U2 Daniel, U3 Lena (inbound) | U10 Faizal (R3) | U11 Dr Lim (R4)
  // Apps:  A2 under review, A3 returned, A4 submitted inbound
  var steps = {
    s01: function () { R.signOut(); location.hash = '#/signin'; },
    s02: function () { as('U2', '#/student'); },
    s03: function () { as('U1', '#/apply/type'); },
    s04: function () { R.signInAs('U2'); R.editExisting(R.app('A3')); location.hash = '#/apply/details'; },
    s05: function () { R.signInAs('U1'); var w = R.startNew('outbound'); w.documents.DT1 = { name: 'aisyah_passport.pdf', size: 820000 }; window.Store.save(); location.hash = '#/apply/documents'; },
    s06: function () { R.signInAs('U2'); R.editExisting(R.app('A3')); location.hash = '#/apply/review'; },
    s07: function () { as('U3', '#/apply/done/A4'); },
    s08: function () { as('U2', '#/app/A3'); },
    s09: function () { as('U11', '#/staff'); },
    s10: function () { as('U11', '#/review/A2'); },
    s11: function () { as('U11', '#/review/A4'); setTimeout(function () { click($('[data-kind=rejected]')); setTimeout(function () { submit('form[data-form=decision]'); }, 50); }, 50); },
    s12a: function () {
      R.signOut(); location.hash = '#/signin';
      setTimeout(function () { $('#login').value = 'S226101'; $('#password').value = 'wrong'; submit('form[data-form=signin]'); }, 50);
    },
    s12b: function () {
      R.signInAs('U3'); var w = R.startNew('inbound'); w.personal.phone = 'abc'; window.Store.save(); location.hash = '#/apply/details';
      setTimeout(function () { submit('form[data-form=details]'); }, 50);
    },
    s12c: function () {
      R.signInAs('U1'); var w = R.startNew('outbound'); w.documents.DT1 = { name: 'aisyah_passport.pdf', size: 820000 }; window.Store.save(); location.hash = '#/apply/documents';
      setTimeout(function () { click($('[data-action=docs-next]')); }, 50);
    },
    s12e: function () { as('U1', '#/staff'); }
  };
  steps.s12d = steps.s11; // S12-D (reason required) is the error state of the S11 dialog 同一个页面状态
  // Always start from fresh sample data so every demo link looks the same. 每个 demo 都从干净数据开始。
  if (steps[demo]) {
    window.Store.reset();
    window.Screens.resetUi();
    steps[demo]();
    // Draw now: if the address already had this hash, no hashchange event fires and an old page would stay.
    // 立即重画：如果 hash 没变就不会触发 hashchange，页面会停留在上一个用户的内容。
    window.dispatchEvent(new Event('hashchange'));
    // Drop ?demo= from the address, so reloading the page keeps the tester's work instead of resetting it.
    // 去掉地址里的 ?demo=，之后刷新页面不会把测试者的操作重置掉。
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* not allowed here: the link still works */ }
  }
})();
