(function () {
  var MUC = [
    { chu: 'Kết quả', href: 'index.html' },
    { chu: 'So sánh', href: 'index.html#tat-ca' },
    { chu: 'Mô phỏng HSRP', href: 'mo-phong-hsrp.html' },
    { chu: 'Cấu hình', href: 'cau-hinh.html' }
  ];

  globalThis.veMenu = function (trangHienTai) {
    var h = '<nav class="menu" aria-label="Menu chính"><div class="menu-trong">';
    MUC.forEach(function (m) {
      h += '<a href="' + m.href + '"' + (m.href === trangHienTai ? ' aria-current="page"' : '') + '>' + m.chu + '</a>';
    });
    return h + '</div></nav>';
  };

  if (typeof document !== 'undefined' && document && document.body &&
      typeof document.body.getAttribute === 'function' &&
      typeof document.body.insertAdjacentHTML === 'function') {
    var trang = document.body.getAttribute('data-trang');
    if (trang) document.body.insertAdjacentHTML('afterbegin', globalThis.veMenu(trang));
  }
})();
