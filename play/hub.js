/* 主壳：只负责读清单渲染、复制链接、接关卡上报。
   玩法和判定一律留在各关卡自己的 HTML 里，这里不写任何一关的规则。 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function chips(list, cls) {
    return list.map(function (s) { return '<span class="' + cls + '">' + esc(s) + '</span>'; }).join('');
  }
  function render() {
    var D = window.PLAY_LEVELS;
    if (!D) return;
    var open = D.levels.filter(function (l) { return l.status !== 'locked'; });
    document.getElementById('stat-row').innerHTML = [
      [D.main.chips.length, '组章节'], [D.main.levelCount, '关主线'],
      [open.length, '个几何原型'], [D.externalDeps, '外链依赖']
    ].map(function (s) { return '<div class="stat"><b>' + s[0] + '</b>' + s[1] + '</div>'; }).join('');

    var m = D.main;
    document.getElementById('main-slot').innerHTML =
      '<a class="main" href="' + esc(m.href) + '">' +
        '<span class="tag">' + esc(m.tag) + '</span>' +
        '<h3>' + esc(m.name) + '</h3>' +
        '<p>' + esc(m.desc) + '</p>' +
        '<div class="chips">' + chips(m.chips, 'chip') + '</div>' +
        '<span class="go">开始冒险 <span class="go-arrow">→</span></span>' +
      '</a>';

    document.getElementById('grid-slot').innerHTML = D.levels.map(function (l) {
      var lock = l.status === 'locked';
      var tag = lock ? 'div' : 'a';
      var href = lock ? '' : ' href="' + esc(l.href) + '"';
      var cls = 'card' + (lock ? ' locked' : '');
      return '<' + tag + ' class="' + cls + '"' + href + ' data-id="' + esc(l.id) + '">' +
        (l.badge ? '<span class="badge">' + esc(l.badge) + '</span>' : '') +
        '<div class="num">' + esc(l.num) + '</div><h3>' + esc(l.name) + '</h3>' +
        '<div class="verb">' + esc(l.verb) + '</div>' +
        '<div class="kp">' + chips(l.kp, '') + '</div>' +
        '<div class="foot"><span class="state">' + esc(l.state) + '</span>' +
        '<span class="arrow">' + (lock ? '·' : '→') + '</span></div>' +
      '</' + tag + '>';
    }).join('');
  }
  window.renderPlay = render;
  render();

  // 第二步接入点：关卡上报后主壳按 id 汇总存档，现在先只收不写
  window.addEventListener('message', function (e) {
    var D = window.PLAY_LEVELS, d = e.data;
    if (D && d && d.type === D.reportEvent && d.id) {
      window.__lastLevelResult = d;
    }
  });

  document.getElementById('copy').addEventListener('click', function () {
    var u = location.href, el = this;
    var done = function () { el.textContent = '已复制 ✓'; setTimeout(function () { el.textContent = '复制合集链接'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(u).then(done, function () { el.textContent = u; });
    } else {
      var t = document.createElement('textarea'); t.value = u; document.body.appendChild(t);
      t.select(); try { document.execCommand('copy'); done(); } catch (e) { el.textContent = u; }
      document.body.removeChild(t);
    }
  });
})();
