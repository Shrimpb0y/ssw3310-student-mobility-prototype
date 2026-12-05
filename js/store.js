/* ==========================================================================
   store.js — Prototype state (window.Store), loaded second after data.js
   原型运行时状态：在 data.js 之后加载，是 rules / screens / app 共用的唯一数据源。

   D13: state is kept in sessionStorage so a tester can walk a whole flow in one tab.
   A new tab, or "Reset sample data", starts again from SEED. Nothing leaves the browser.
   状态保存在 sessionStorage：同一个标签页内跨页面保留；
   新开标签页或点 "Reset sample data" 会回到初始示例数据。数据不会离开浏览器。

   ! Same-tab rule / 同标签页规则: a student submission is visible to staff only if
     the tester signs out and signs in as staff IN THE SAME TAB (see GitHub #23).
     学生提交后，要在同一个标签页登出再以员工登录才能看到；新标签页是全新数据，不是 bug。

   State shape / 状态结构:
     everything in window.SEED (users, applications, partners, ...)
     + session { userId }   who is signed in      当前登录用户
     + wip                  wizard working copy   申请向导的未保存副本（见 rules.js 第 6 节）
   ========================================================================== */
window.Store = (function () {
  var KEY = 'smms-prototype-v1'; // sessionStorage key; bump the version if the state shape changes
  var state;

  // A deep copy of the seed data, so edits never change window.SEED itself.
  // 深拷贝示例数据，修改状态不会影响 window.SEED 本身。
  function fresh() {
    var s = JSON.parse(JSON.stringify(window.SEED));
    s.session = { userId: null };
    s.wip = null; // the application being edited in the wizard
    return s;
  }

  // Restore the state saved in this tab; fall back to fresh seed data if there is none
  // or if storage is blocked (private window, previews). 读取本标签页已保存的状态，读不到就用初始数据。
  function load() {
    try {
      var raw = window.sessionStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : fresh();
    } catch (e) {
      state = fresh();
    }
    return state;
  }

  // Called by Rules after every change. 每次修改数据后由 Rules 调用。
  function save() {
    try { window.sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: state lives until reload */ }
  }

  // "Reset sample data" button and every demo link start from here. 重置按钮和 demo 链接都从这里开始。
  function reset() {
    state = fresh();
    save();
    return state;
  }

  load(); // runs once when the page loads 页面加载时执行一次
  return {
    get: function () { return state; },
    save: save,
    reset: reset
  };
})();
