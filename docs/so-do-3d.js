// Sơ đồ mạng 3D nghiêng cố định (isometric), vẽ bằng SVG thuần.
// x = gốcX + (i - j) * cos30 * ô ; y = gốcY + (i + j) * sin30 * ô - cao
(function () {
  var O = 56;                          // cạnh một ô lưới (px trong viewBox)
  var CX = Math.cos(Math.PI / 6) * O;  // ~48,5
  var CY = Math.sin(Math.PI / 6) * O;  // 28
  var GOC_X = 0, GOC_Y = 0;

  var MAU = {
    tren: '#ffffff', trai: '#e4ecf3', phai: '#cfdbe6',
    nenTren: '#e6f1f4', nenTrai: '#c7d8e0', nenPhai: '#b5c9d3',
    vien: '#34495a', day: '#9fb3c1', ngoc: '#0f8b8d', ngocSang: '#9fe0df',
    troi: '#3d8bd9', cam: '#d98a1f', do: '#d9534f', chu: '#1b2a38', chuPhu: '#5f7284',
    chetTren: '#fbe5e4', chetTrai: '#f2c6c4', chetPhai: '#e8aba8'
  };

  // Vị trí lưới [i, j]. Giữ bố cục sơ đồ phẳng: PC1 trái, SRV phải,
  // SW-D1/R1 hàng trên, SW-D2/R2 hàng dưới. Cột c, hàng r: i = c + 1 + 1,5r ; j = 6 - c + 1,5r.
  var NUT = {
    'PC1': [1, 6],
    'SW-A1': [2, 5],
    'SW-D1': [1.5, 2.5],
    'SW-D2': [4.5, 5.5],
    'R1': [2.5, 1.5],
    'R2': [5.5, 4.5],
    'R-ISP': [5, 2],
    'SRV': [6, 1]
  };
  var LOAI = { 'PC1': 'pc', 'SW-A1': 'sw', 'SW-D1': 'sw', 'SW-D2': 'sw', 'R1': 'r', 'R2': 'r', 'R-ISP': 'r', 'SRV': 'srv' };
  var CAO = { pc: 34, sw: 13, r: 15, srv: 48 };

  var DAY = [['PC1', 'SW-A1'], ['SW-A1', 'SW-D1'], ['SW-A1', 'SW-D2'], ['SW-D1', 'SW-D2'], ['SW-D1', 'R1'],
    ['SW-D2', 'R2'], ['R1', 'R-ISP'], ['R2', 'R-ISP'], ['R-ISP', 'SRV']];

  var NEN_DAU = 0.35, NEN_CUOI = 6.65, NEN_DAY = 16; // tấm nền và độ dày

  function so(n) { return String(Math.round(n * 10) / 10); }
  function thoat(chu) {
    return String(chu).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function chieu(i, j, z) { return [GOC_X + (i - j) * CX, GOC_Y + (i + j) * CY - (z || 0)]; }
  function diem(p) { return so(p[0]) + ',' + so(p[1]); }
  function daGiac(ds, mau, them) {
    return '<polygon points="' + ds.map(diem).join(' ') + '" fill="' + mau + '"' + (them || '') + '/>';
  }
  function duong(a, b, them) {
    return '<line x1="' + so(a[0]) + '" y1="' + so(a[1]) + '" x2="' + so(b[0]) + '" y2="' + so(b[1]) + '"' + them + '/>';
  }
  var NET = ' stroke="' + MAU.vien + '" stroke-opacity=".35" stroke-width="1" stroke-linejoin="round"';

  // Hộp chữ nhật đứng: tâm (i, j), nửa cạnh a (theo i), b (theo j), cao h, đáy z0.
  function hop(i, j, a, b, h, z0, m) {
    var t = z0 + h;
    return daGiac([chieu(i - a, j + b, z0), chieu(i + a, j + b, z0), chieu(i + a, j + b, t), chieu(i - a, j + b, t)], m.trai, NET) +
      daGiac([chieu(i + a, j - b, z0), chieu(i + a, j + b, z0), chieu(i + a, j + b, t), chieu(i + a, j - b, t)], m.phai, NET) +
      daGiac([chieu(i - a, j - b, t), chieu(i + a, j - b, t), chieu(i + a, j + b, t), chieu(i - a, j + b, t)], m.tren, NET);
  }

  function veThietBi(ten, m) {
    var ij = NUT[ten], i = ij[0], j = ij[1], loai = LOAI[ten], s = '', k;
    if (loai === 'sw') {
      s += hop(i, j, 0.42, 0.26, CAO.sw, 0, m);
      for (k = 0; k < 7; k++) {            // hàng cổng trên mặt trước
        var p = chieu(i - 0.33 + k * 0.11, j + 0.26, CAO.sw * 0.45);
        s += '<circle cx="' + so(p[0]) + '" cy="' + so(p[1]) + '" r="1.5" fill="' + (k < 2 ? MAU.ngoc : MAU.chuPhu) + '" fill-opacity=".8"/>';
      }
    } else if (loai === 'r') {
      var r = 0.36, rx = Math.SQRT2 * r * CX, ry = Math.SQRT2 * r * CY, h = CAO.r, c = chieu(i, j, 0);
      s += '<path d="M' + so(c[0] - rx) + ',' + so(c[1] - h) + 'V' + so(c[1]) + 'A' + so(rx) + ',' + so(ry) + ' 0 0 0 ' +
        so(c[0] + rx) + ',' + so(c[1]) + 'V' + so(c[1] - h) + 'Z" fill="' + (m === MAU_CHET ? m.phai : 'url(#sd3-than-tru)') + '"' + NET + '/>';
      s += '<ellipse cx="' + so(c[0]) + '" cy="' + so(c[1] - h) + '" rx="' + so(rx) + '" ry="' + so(ry) + '" fill="' + m.tren + '"' + NET + '/>';
      // dấu router: vòng xanh ngọc trên mặt trụ và một vạch quanh thân
      // (không dùng dấu chéo để khỏi lẫn với dấu ✕ của dây đứt)
      var dau = m === MAU_CHET ? MAU.do : MAU.ngoc;
      s += '<ellipse cx="' + so(c[0]) + '" cy="' + so(c[1] - h) + '" rx="' + so(rx * 0.5) + '" ry="' + so(ry * 0.5) + '" fill="none" stroke="' + dau + '" stroke-width="2"/>';
      s += '<ellipse cx="' + so(c[0]) + '" cy="' + so(c[1] - h) + '" rx="2.2" ry="1.4" fill="' + dau + '"/>';
      s += '<path d="M' + so(c[0] - rx + 0.6) + ',' + so(c[1] - 5) + 'A' + so(rx) + ',' + so(ry) + ' 0 0 0 ' + so(c[0] + rx - 0.6) + ',' + so(c[1] - 5) +
        '" fill="none" stroke="' + dau + '" stroke-opacity=".55" stroke-width="1.6"/>';
    } else if (loai === 'pc') {
      s += hop(i, j, 0.2, 0.16, 3, 0, m);                  // đế
      s += hop(i, j - 0.02, 0.03, 0.03, 9, 3, m);          // chân
      s += hop(i, j - 0.02, 0.36, 0.05, 22, 12, m);        // màn hình
      s += daGiac([chieu(i - 0.3, j + 0.03, 15), chieu(i + 0.3, j + 0.03, 15), chieu(i + 0.3, j + 0.03, 31), chieu(i - 0.3, j + 0.03, 31)],
        m === MAU_CHET ? '#f7d4d2' : '#d3ecec');
    } else {
      s += hop(i, j, 0.28, 0.28, CAO.srv, 0, m);
      for (k = 1; k <= 5; k++) {           // khe tản nhiệt
        var z = k * 7.5;
        s += duong(chieu(i - 0.21, j + 0.28, z), chieu(i + 0.21, j + 0.28, z), ' stroke="' + MAU.day + '" stroke-width="1.2"');
        s += duong(chieu(i + 0.28, j - 0.2, z), chieu(i + 0.28, j + 0.2, z), ' stroke="' + MAU.chuPhu + '" stroke-opacity=".35" stroke-width="1.2"');
      }
      var den = chieu(i + 0.16, j + 0.28, CAO.srv - 5);
      s += '<circle cx="' + so(den[0]) + '" cy="' + so(den[1]) + '" r="1.8" fill="' + (m === MAU_CHET ? MAU.do : MAU.ngoc) + '"/>';
    }
    return s;
  }
  var MAU_THUONG = { tren: MAU.tren, trai: MAU.trai, phai: MAU.phai };
  var MAU_CHET = { tren: MAU.chetTren, trai: MAU.chetTrai, phai: MAU.chetPhai };

  function toaDo(ten) {
    if (!Object.prototype.hasOwnProperty.call(NUT, ten)) return null;
    var p = chieu(NUT[ten][0], NUT[ten][1], CAO[LOAI[ten]]);
    return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
  }

  function cungDay(a, b, c, d) { return (a === c && b === d) || (a === d && b === c); }
  function doan(ds) {                       // dãy tên -> các cặp liền nhau, bỏ tên lạ
    var kq = [];
    (ds || []).forEach(function (t, k) { if (k && NUT[ds[k - 1]] && NUT[t]) kq.push([ds[k - 1], t]); });
    return kq;
  }

  function taoSvg(tuyChon) {
    var tc = tuyChon || {}, s = '';
    var dut = (tc.dut || []).filter(function (c) { return c && NUT[c[0]] && NUT[c[1]]; });
    var chet = NUT[tc.chet] ? tc.chet : null;

    // Tấm nền nổi
    var A = chieu(NEN_DAU, NEN_DAU), B = chieu(NEN_CUOI, NEN_DAU), C = chieu(NEN_CUOI, NEN_CUOI), D = chieu(NEN_DAU, NEN_CUOI);
    var xuong = function (p) { return [p[0], p[1] + NEN_DAY]; };
    var tam = chieu((NEN_DAU + NEN_CUOI) / 2, (NEN_DAU + NEN_CUOI) / 2);
    var rongNua = (B[0] - D[0]) / 2, caoNua = (C[1] - A[1]) / 2;
    s += '<ellipse cx="' + so(tam[0]) + '" cy="' + so(tam[1] + NEN_DAY + 40) + '" rx="' + so(rongNua * 0.9) + '" ry="' + so(caoNua * 0.82) + '" fill="url(#sd3-bong)"/>';
    s += daGiac([D, C, xuong(C), xuong(D)], MAU.nenTrai);
    s += daGiac([C, B, xuong(B), xuong(C)], MAU.nenPhai);
    s += daGiac([A, B, C, D], MAU.nenTren);
    var luoi = '';
    for (var k = 1; k <= 6; k++) {
      luoi += duong(chieu(k, NEN_DAU), chieu(k, NEN_CUOI), '') + duong(chieu(NEN_DAU, k), chieu(NEN_CUOI, k), '');
    }
    s += '<g stroke="#ffffff" stroke-opacity=".75" stroke-width="1">' + luoi + '</g>';
    s += '<polyline points="' + [D, C, B].map(diem).join(' ') + '" fill="none" stroke="#ffffff" stroke-width="1.5"/>';
    s += '<polygon points="' + [A, B, xuong(B), xuong(C), xuong(D), D].map(diem).join(' ') + '" fill="none" stroke="' + MAU.vien + '" stroke-opacity=".12"/>';

    // Dây nằm trên mặt nền
    var dauX = '';
    DAY.forEach(function (d) {
      var a = d[0], b = d[1], p = chieu(NUT[a][0], NUT[a][1], 0), q = chieu(NUT[b][0], NUT[b][1], 0);
      var catTay = dut.some(function (c) { return cungDay(c[0], c[1], a, b); });
      var hong = catTay || chet === a || chet === b;
      if (hong) {
        s += '<g class="day dut">' + duong(p, q, ' stroke="' + MAU.do + '" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"') + '</g>';
        if (catTay && chet !== a && chet !== b) {
          var g = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          dauX += '<g class="dau-x"><circle cx="' + so(g[0]) + '" cy="' + so(g[1]) + '" r="10" fill="#ffffff" stroke="' + MAU.do + '" stroke-width="1.5"/>' +
            '<text x="' + so(g[0]) + '" y="' + so(g[1] + 4.5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + MAU.do + '">✕</text></g>';
        }
      } else {
        s += '<g class="day">' + duong(p, q, ' stroke="' + MAU.day + '" stroke-width="2.2" stroke-linecap="round"') + '</g>';
      }
    });

    // Ống gói đi (nổi lên trên dây) và đường gói trả về bị kẹt
    var NOI = 5;
    doan(tc.duongDi).forEach(function (c) {
      var p0 = chieu(NUT[c[0]][0], NUT[c[0]][1], 0), q0 = chieu(NUT[c[1]][0], NUT[c[1]][1], 0);
      var p = chieu(NUT[c[0]][0], NUT[c[0]][1], NOI), q = chieu(NUT[c[1]][0], NUT[c[1]][1], NOI);
      s += '<g class="duong-di">' +
        duong(p0, q0, ' stroke="' + MAU.ngoc + '" stroke-opacity=".18" stroke-width="12" stroke-linecap="round"') +
        duong(p, q, ' stroke="' + MAU.ngoc + '" stroke-width="7" stroke-linecap="round"') +
        duong([p[0], p[1] - 1.5], [q[0], q[1] - 1.5], ' class="dong-chay" stroke="' + MAU.ngocSang + '" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 11"') +
        '</g>';
    });
    doan(tc.nguocVe).forEach(function (c) {
      var p = chieu(NUT[c[0]][0], NUT[c[0]][1], NOI), q = chieu(NUT[c[1]][0], NUT[c[1]][1], NOI);
      s += '<g class="nguoc-ve">' + duong(p, q, ' stroke="' + MAU.cam + '" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"') + '</g>';
    });
    s += dauX;

    // Thiết bị: vẽ từ sau ra trước (i + j tăng dần)
    var thuTu = Object.keys(NUT).sort(function (a, b) { return (NUT[a][0] + NUT[a][1]) - (NUT[b][0] + NUT[b][1]) || NUT[a][0] - NUT[b][0]; });
    thuTu.forEach(function (ten) {
      var day = chieu(NUT[ten][0], NUT[ten][1], 0), laChet = ten === chet;
      s += '<g class="thiet-bi' + (laChet ? ' chet' : '') + '" data-nut="' + thoat(ten) + '">';
      if (tc.chon === ten) {
        s += '<ellipse class="vong-chon" cx="' + so(day[0]) + '" cy="' + so(day[1]) + '" rx="36" ry="21" fill="' + MAU.troi + '" fill-opacity=".12" stroke="' + MAU.troi + '" stroke-width="2.5"/>';
      }
      s += '<ellipse cx="' + so(day[0] + 4) + '" cy="' + so(day[1] + 3) + '" rx="27" ry="13" fill="' + MAU.chu + '" fill-opacity=".1"/>';
      s += veThietBi(ten, laChet ? MAU_CHET : MAU_THUONG);
      s += '</g>';
    });

    // Nhãn nổi phía trên mỗi thiết bị (vẽ sau cùng để không bị che)
    if (tc.nhan !== false) {
      thuTu.forEach(function (ten) {
        var d = toaDo(ten), rong = ten.length * 8 + 18, cao = 22, y = d[1] - 10 - cao, laChet = ten === chet;
        s += '<g class="nhan" data-ten="' + thoat(ten) + '">' +
          '<rect x="' + so(d[0] - rong / 2) + '" y="' + so(y + 2) + '" width="' + rong + '" height="' + cao + '" rx="11" fill="' + MAU.chu + '" fill-opacity=".08"/>' +
          '<rect x="' + so(d[0] - rong / 2) + '" y="' + so(y) + '" width="' + rong + '" height="' + cao + '" rx="11" fill="#ffffff" stroke="' + (laChet ? MAU.do : '#dfe7ee') + '"/>' +
          '<text x="' + so(d[0]) + '" y="' + so(y + 15.5) + '" text-anchor="middle" font-size="13.5" font-weight="600" fill="' + (laChet ? MAU.do : MAU.chu) + '">' + thoat(ten) + '</text></g>';
      });
    }

    // Khung nhìn: ôm tấm nền, bóng và nhãn cao nhất
    var traiX = D[0] - 16, phaiX = B[0] + 16, tren = A[1] - 14;
    Object.keys(NUT).forEach(function (t) { tren = Math.min(tren, toaDo(t)[1] - 44); });
    var duoi = tam[1] + NEN_DAY + 40 + caoNua * 0.82 + 4;
    var khungNhin = so(traiX) + ' ' + so(tren) + ' ' + so(phaiX - traiX) + ' ' + so(duoi - tren);

    var defs = '<defs>' +
      '<linearGradient id="sd3-than-tru" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + MAU.trai + '"/><stop offset=".55" stop-color="#dbe5ee"/><stop offset="1" stop-color="' + MAU.phai + '"/></linearGradient>' +
      '<radialGradient id="sd3-bong"><stop offset="0" stop-color="' + MAU.chu + '" stop-opacity=".2"/><stop offset=".7" stop-color="' + MAU.chu + '" stop-opacity=".07"/><stop offset="1" stop-color="' + MAU.chu + '" stop-opacity="0"/></radialGradient>' +
      '</defs>';

    return '<svg class="so-do-3d" viewBox="' + khungNhin + '" width="100%" role="img" aria-label="' + thoat(moTa(tc, dut, chet)) +
      '" font-family="\'Segoe UI\', system-ui, sans-serif" xmlns="http://www.w3.org/2000/svg">' + defs + s + '</svg>';
  }

  function moTa(tc, dut, chet) {
    var cau = 'Sơ đồ mạng 3D: PC1, SW-A1, SW-D1, SW-D2, R1, R2, R-ISP và server SRV.';
    var di = (tc.duongDi || []).filter(function (t) { return NUT[t]; });
    if (di.length > 1) cau += ' Gói đi: ' + di.join(' đến ') + '.';
    var ve = (tc.nguocVe || []).filter(function (t) { return NUT[t]; });
    if (ve.length > 1) cau += ' Gói trả về bị kẹt: ' + ve.join(' đến ') + '.';
    if (chet) cau += ' ' + chet + ' bị tắt.';
    if (dut.length) cau += ' Dây đứt: ' + dut.map(function (c) { return c[0] + ' đến ' + c[1]; }).join(', ') + '.';
    return cau;
  }

  globalThis.SoDo3D = { NUT: NUT, DAY: DAY, toaDo: toaDo, taoSvg: taoSvg };
})();
