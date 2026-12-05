/* Prototype state (D13): kept in sessionStorage so a tester can walk a whole flow in one tab.
   A new tab, or "Reset sample data", starts again from SEED. Nothing leaves the browser. */
window.Store = (function () {
  var KEY = 'smms-prototype-v1';
  var state;

  function fresh() {
    var s = JSON.parse(JSON.stringify(window.SEED));
    s.session = { userId: null };
    s.wip = null; // the application being edited in the wizard
    return s;
  }

  function load() {
    try {
      var raw = window.sessionStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : fresh();
    } catch (e) {
      state = fresh();
    }
    return state;
  }

  function save() {
    try { window.sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: state lives until reload */ }
  }

  function reset() {
    state = fresh();
    save();
    return state;
  }

  load();
  return {
    get: function () { return state; },
    save: save,
    reset: reset
  };
})();
