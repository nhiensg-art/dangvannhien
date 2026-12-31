/* Giao diện Đặng Văn Nhiên V6. Không thư viện ngoài. Bộ đếm chỉ cộng số, không gửi thông tin người đọc. */
(function () {
  'use strict';
  var CH = window.DVN_CH || {}, d = document;
  var $ = function (s, g) { return (g || d).querySelector(s); }, $$ = function (s, g) { return [].slice.call((g || d).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var boDau = function (s) { return s.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var kho = { doc: function (k) { try { return JSON.parse(localStorage.getItem('dvn-' + k)); } catch (e) { return null; } }, ghi: function (k, v) { try { v === null ? localStorage.removeItem('dvn-' + k) : localStorage.setItem('dvn-' + k, JSON.stringify(v)); } catch (e) { /* trình duyệt chặn lưu: vẫn dùng được */ } } };

  /* Thông báo ngắn */
  var bao = $('.thong-bao'), henBao;
  function noi(chu) { bao.textContent = chu; bao.hidden = false; clearTimeout(henBao); henBao = setTimeout(function () { bao.hidden = true; }, 5200); }

  /* Tải tệp về máy. Bản xem trước thay hàm này bằng cách tải riêng. */
  function tai(ten, blob) {
    if (CH.tai) { return CH.tai(ten, blob); }
    var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; d.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); return Promise.resolve(true);
  }
  function chep(chu) {
    var cu = function () { var t = d.createElement('textarea'); t.value = chu; t.style.cssText = 'position:fixed;opacity:0'; d.body.appendChild(t); t.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) { ok = false; } t.remove(); return ok; };
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(chu).then(function () { return true; }, cu) : Promise.resolve(cu());
  }

  /* ---- Menu 9 mục ---- */
  var hang3 = $('.hang3'), menu = $('.menu'), noiCon = null, mucMo = null;
  var hep = function () { return window.matchMedia('(max-width:999px)').matches; };
  function dong() { if (noiCon) { noiCon.remove(); noiCon = null; } if (mucMo) { $('.muc-link', mucMo).setAttribute('aria-expanded', 'false'); mucMo = null; } }
  function mo(li) {
    var cu = mucMo; dong(); if (cu === li) { return; }
    var con = $('.con', li); if (!con) { return; }
    noiCon = con.cloneNode(true); noiCon.classList.add('noi'); $('.khung', hang3).appendChild(noiCon); mucMo = li; $('.muc-link', li).setAttribute('aria-expanded', 'true');
  }
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('.muc-link'); if (!a) { return; }
    if (hep() && $('.con', a.parentNode)) { e.preventDefault(); e.stopPropagation(); mo(a.parentNode); }
  });
  d.addEventListener('click', function (e) {
    if (noiCon && (!hang3.contains(e.target) || e.target.closest('.con a'))) { setTimeout(dong, 0); }
    var li = e.target.closest('.muc'); if (li && !hep() && e.target.closest('a')) { li.classList.add('dong'); if (d.activeElement) { d.activeElement.blur(); } li.addEventListener('mouseleave', function () { li.classList.remove('dong'); }, { once: true }); }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { dong(); if (d.activeElement && menu.contains(d.activeElement)) { d.activeElement.blur(); } } });
  var trai = $('.vuot.trai'), phai = $('.vuot.phai');
  function muiTen() { var du = menu.scrollWidth - menu.clientWidth; trai.hidden = phai.hidden = du < 12; trai.disabled = menu.scrollLeft < 12; phai.disabled = menu.scrollLeft > du - 12; }
  menu.addEventListener('scroll', function () { muiTen(); if (noiCon) { dong(); } }, { passive: true });
  window.addEventListener('resize', function () { muiTen(); dong(); });
  phai.addEventListener('click', function () { menu.scrollBy({ left: menu.clientWidth, behavior: 'smooth' }); });
  trai.addEventListener('click', function () { menu.scrollBy({ left: -menu.clientWidth, behavior: 'smooth' }); });
  function toiMuc() { var x = $('.muc.dang', menu); if (x && hep()) { menu.scrollLeft = Math.max(0, x.offsetLeft - menu.clientWidth / 2 + x.offsetWidth / 2); } muiTen(); }
  function cuon() { var y = window.scrollY, g = d.documentElement.classList; if (y > 320) { g.add('cuon'); } else if (y < 200) { g.remove('cuon'); } }
  window.addEventListener('scroll', cuon, { passive: true });

  /* ---- Tìm nhanh: có dấu và không dấu ---- */
  var form = $('.tim'), oTim = $('#o-tim'), goi = $('.tim-goi'), chiMuc = null, dangTai = null;
  function layChiMuc() { if (!dangTai) { dangTai = fetch(CH.chiMuc).then(function (r) { if (!r.ok) { throw 0; } return r.json(); }).then(function (x) { x.forEach(function (b) { b.u = (CH.goc || '') + b.u; b.td = boDau(b.t); b.k = b.k || ''; }); chiMuc = x; return x; }).catch(function () { dangTai = null; return null; }); } return dangTai; }
  function timBai(q) {
    var coDau = q.toLowerCase().trim(), kd = boDau(q).trim(), tu = kd.split(/\s+/).filter(Boolean); if (!tu.length || !chiMuc) { return []; }
    return chiMuc.map(function (b) {
      var het = b.td + ' ' + boDau(b.c) + ' ' + b.k, dem = 0;
      if (!tu.every(function (t) { return (' ' + het).indexOf(' ' + t) > -1; })) { return null; }
      if (b.t.toLowerCase().indexOf(coDau) > -1) { dem += 60; } if (b.td.indexOf(kd) > -1) { dem += 40; } if (het.indexOf(kd) > -1) { dem += 20; }
      tu.forEach(function (t) { if ((' ' + b.td).indexOf(' ' + t) > -1) { dem += 6; } });
      return dem >= (tu.length > 1 ? 6 : 1) ? { b: b, d: dem } : (tu.length > 1 ? null : { b: b, d: dem });
    }).filter(Boolean).sort(function (a, b) { return b.d - a.d; }).map(function (x) { return x.b; });
  }
  function hienGoi() {
    var q = oTim.value.trim(); if (q.length < 2) { goi.hidden = true; return; }
    layChiMuc().then(function (x) {
      if (oTim.value.trim() !== q) { return; }
      if (!x) { goi.hidden = true; return; }
      var kq = timBai(q);
      goi.innerHTML = kq.length ? kq.slice(0, 6).map(function (b) { return '<a href="' + esc(b.u) + '">' + esc(b.t) + '<small>' + esc(b.c) + '</small></a>'; }).join('') + (kq.length > 6 ? '<a href="' + esc(CH.tim + encodeURIComponent(q)) + '">Xem tất cả ' + kq.length + ' kết quả</a>' : '') : '<p>Chưa có bài phù hợp. Thử từ ngắn hơn, ví dụ: thói quen, sức khỏe.</p>';
      goi.hidden = false;
    });
  }
  oTim.addEventListener('focus', layChiMuc); oTim.addEventListener('input', hienGoi);
  form.addEventListener('focusout', function (e) { if (!form.contains(e.relatedTarget)) { setTimeout(function () { goi.hidden = true; }, 180); } });
  form.addEventListener('keydown', function (e) {
    if (goi.hidden || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Escape')) { return; }
    if (e.key === 'Escape') { goi.hidden = true; return; }
    e.preventDefault(); var ds = $$('a', goi), i = ds.indexOf(d.activeElement); i += e.key === 'ArrowDown' ? 1 : -1; (ds[i] || oTim).focus();
  });
  form.addEventListener('submit', function (e) { if (!oTim.value.trim()) { e.preventDefault(); return; } goi.hidden = true; if (CH.xuLyTim) { e.preventDefault(); CH.xuLyTim(oTim.value.trim()); } });

  /* ---- Bấm chung: chia sẻ, chép, video ---- */
  d.addEventListener('click', function (e) {
    var n = e.target.closest('[data-bao]'); if (n) { noi(n.dataset.bao); return; }
    n = e.target.closest('[data-chep]'); if (n) { chep(n.dataset.link).then(function (ok) { noi(ok ? 'Đã chép đường dẫn bài viết.' : 'Máy chưa cho chép tự động. Đường dẫn: ' + n.dataset.link); }); return; }
    n = e.target.closest('[data-tammi]');
    if (n) {
      var quaChep = function () { chep(n.dataset.link).then(function (ok) { noi(ok ? 'Đã chép đường dẫn. Mở Tammi và dán vào tin nhắn.' : 'Đường dẫn: ' + n.dataset.link); }); };
      if (navigator.share && window.matchMedia('(pointer:coarse)').matches) { navigator.share({ title: n.dataset.ten, url: n.dataset.link }).catch(function (l) { if (l && l.name !== 'AbortError') { quaChep(); } }); } else { quaChep(); }
      return;
    }
    n = e.target.closest('.video-khung[data-yt]');
    if (n && !CH.khongNhung) { e.preventDefault(); var h = d.createElement('div'); h.className = 'video-khung'; h.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(n.dataset.yt) + '?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; n.replaceWith(h); }
  });

  /* ---- Đăng ký nhận bài ---- */
  d.addEventListener('submit', function (e) {
    var f = e.target.closest('.dang-ky'); if (!f) { return; }
    e.preventDefault(); var tb = $('.dk-tb', f), em = f.email.value.trim(), nut = $('button', f);
    var bao2 = function (c, loi) { tb.textContent = c; tb.classList.toggle('loi', !!loi); };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { bao2('Email chưa đúng. Ví dụ: ten@gmail.com', 1); f.email.focus(); return; }
    if (!CH.dangKy) { bao2('Email chưa được ghi nhận. Mục này sẽ mở khi website chính thức hoạt động.', 1); return; }
    nut.disabled = true; bao2('Đang gửi…');
    fetch(CH.dangKy, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, website: f.website.value }) })
      .then(function (r) { return r.json().then(function (x) { return { ok: r.ok, x: x }; }); })
      .then(function (k) { if (k.ok && k.x.ok) { bao2(k.x.thong_bao || 'Đã nhận email của bạn.'); f.reset(); } else { bao2((k.x && k.x.message) || 'Chưa đăng ký được. Bạn thử lại sau nhé.', 1); } })
      .catch(function () { bao2('Mất kết nối, email chưa được gửi. Bạn thử lại nhé.', 1); }).then(function () { nut.disabled = false; });
  });

  /* ---- Bộ lọc và "Xem thêm" ---- */
  function boLoc(g) {
    $$('[data-luoi]', g).forEach(function (luoi) {
      var hop = luoi.parentNode, loc = $('.loc', hop), them = $('[data-them]', hop), het = $('.het', hop), the = $$('.the', luoi), so = 12;
      function ve() {
        var o = loc ? $$('[data-loc]', loc) : [], sap = loc ? $('[data-sap]', loc).value : 'moi';
        var hop2 = the.filter(function (t) { return o.every(function (s) { return !s.value || (s.dataset.loc === 'cm' ? (' ' + t.dataset.cm + ' ').indexOf(' ' + s.value + ' ') > -1 : t.dataset[s.dataset.loc] === s.value); }); });
        hop2.sort(function (a, b) { var x = b.dataset.ngay.localeCompare(a.dataset.ngay); return sap === 'cu' ? -x : sap === 'tuyen' ? (b.dataset.tuyen - a.dataset.tuyen) || x : x; });
        the.forEach(function (t) { t.hidden = true; }); hop2.forEach(function (t, i) { luoi.appendChild(t); t.hidden = i >= so; });
        if (them) { them.hidden = hop2.length <= so; } if (het) { het.hidden = hop2.length > 0; }
        if (loc) { $('.dem', loc).textContent = hop2.length + ' nội dung'; }
      }
      if (loc) { loc.addEventListener('change', function () { so = 12; ve(); }); loc.addEventListener('submit', function (e) { e.preventDefault(); }); }
      if (them) { them.addEventListener('click', function () { so += 12; ve(); }); }
      ve();
    });
  }

  /* ---- Kệ sách ---- */
  function keSach(g) {
    $$('[data-ke]', g).forEach(function (k) {
      var bia = $$('.bia', k);
      function chon(i, keo) { bia.forEach(function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; d.getElementById(b.getAttribute('aria-controls')).hidden = i !== j; }); if (keo) { var ke = $('.ke', k), b = bia[i]; ke.scrollTo({ left: b.offsetLeft - ke.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } }
      bia.forEach(function (b, i) { b.tabIndex = i ? -1 : 0; b.addEventListener('click', function () { chon(i, true); }); b.addEventListener('keydown', function (e) { var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1; if (bia[n]) { e.preventDefault(); chon(n, true); bia[n].focus({ preventScroll: true }); } }); });
    });
  }

  /* ---- Bánh xe cuộc đời ---- */
  var MAU = ['#123D82', '#F00016', '#FFC928', '#4C86D9'];
  function banhXe(g) {
    $$('[data-banh-xe]', g).forEach(function (hop) {
      var lv = JSON.parse($('script', hop).textContent), hinh = $('.bx-hinh', hop), bang = $('.bx-bang', hop), n = lv.length;
      var diem = kho.doc('banh-xe'); if (!Array.isArray(diem) || diem.length !== n) { diem = lv.map(function () { return 0; }); }
      var dang = Math.max(0, diem.indexOf(0)), xong = diem.every(Boolean);
      var R0 = 66, R1 = 194, C = 300, diemXY = function (r, a) { return [C + r * Math.sin(a), C - r * Math.cos(a)]; };
      var quat = function (r0, r1, i, ho) { var a = 2 * Math.PI * i / n + ho / r1, b = 2 * Math.PI * (i + 1) / n - ho / r1, a0 = 2 * Math.PI * i / n + ho / r0, b0 = 2 * Math.PI * (i + 1) / n - ho / r0, p = diemXY(r1, a), q = diemXY(r1, b), s = diemXY(r0, b0), t = diemXY(r0, a0); return 'M' + p + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + q + 'L' + s + 'A' + r0 + ' ' + r0 + ' 0 0 0 ' + t + 'Z'; };
      function veHinh(tep) {
        var s = '<svg viewBox="0 -8 600 632" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Biểu đồ bánh xe cuộc đời, 8 lĩnh vực"><circle cx="300" cy="300" r="203" fill="#fff" stroke="#FFD54A" stroke-width="6"/>';
        lv.forEach(function (l, i) {
          var v = diem[i], m = MAU[i % 4];
          s += '<g class="bx-o" data-i="' + i + '"><path class="bx-nen" d="' + quat(R0, R1, i, 2) + '" fill="' + (i === dang && !xong && !tep ? '#DCE7F8' : '#EDF2FA') + '"/>';
          if (v) { s += '<path d="' + quat(R0, R0 + (R1 - R0) * v / 10, i, 2) + '" fill="' + m + '"/>'; }
          s += '</g>';
        });
        for (var k = 1; k < 5; k++) { s += '<circle cx="300" cy="300" r="' + (R0 + (R1 - R0) * k / 5) + '" fill="none" stroke="#fff" stroke-width="1.2" opacity=".75" pointer-events="none"/>'; }
        lv.forEach(function (l, i) {
          var a = 2 * Math.PI * (i + .5) / n, v = diem[i];
          if (v) { var r = R0 + (R1 - R0) * v / 10, p = diemXY(v < 3 ? r + 17 : r - 17, a); s += '<text x="' + p[0] + '" y="' + (p[1] + 7) + '" text-anchor="middle" font-size="19" font-weight="800" pointer-events="none" fill="' + (v < 3 || MAU[i % 4] === '#FFC928' ? '#123D82' : '#fff') + '">' + v + '</text>'; }
          var q = diemXY(256, a), tu = l.ten.split(' '), d1 = l.ten, d2 = '';
          if (l.ten.length > 11) { var giua = Math.ceil(tu.length / 2); d1 = tu.slice(0, giua).join(' '); d2 = tu.slice(giua).join(' '); }
          var x = q[0] + (Math.sin(a) > 0 ? 1 : -1) * 13; q[1] += Math.cos(a) < -.7 ? 10 : Math.cos(a) > .7 ? -10 : 0;
          s += '<g class="bx-o" data-i="' + i + '">' + (tep ? '' : '<image href="' + esc(l.icon) + '" x="' + (x - 23) + '" y="' + (q[1] - 42) + '" width="46" height="46"/>') + '<text x="' + x + '" y="' + (q[1] + 18) + '" text-anchor="middle" class="bx-ten"' + (tep ? ' font-size="16"' : '') + ' font-weight="700" fill="' + (i === dang && !xong && !tep ? '#D00013' : '#123D82') + '">' + esc(d1) + (d2 ? '<tspan x="' + x + '" dy="1.12em">' + esc(d2) + '</tspan>' : '') + '</text></g>';
        });
        s += '<circle cx="300" cy="300" r="60" fill="#123D82" stroke="#FFD54A" stroke-width="4"/><g text-anchor="middle" fill="#fff" font-weight="800" font-size="16"><text x="300" y="297">MỘT ĐỜI</text><text x="300" y="319" fill="#FFD54A">ĐÁNG SỐNG</text></g></svg>';
        return s;
      }
      function ve() {
        hinh.innerHTML = veHinh();
        if (xong) {
          var tb = diem.reduce(function (a, b) { return a + b; }, 0) / n, thu = lv.map(function (l, i) { return i; }).sort(function (a, b) { return diem[a] - diem[b]; }), thap = thu.slice(0, 2);
          bang.innerHTML = '<p class="bx-buoc">Kết quả của bạn</p><h3>Trung bình ' + tb.toFixed(1).replace('.', ',') + '/10</h3><ul class="bx-kq">' + lv.map(function (l, i) { return '<li class="' + (thap.indexOf(i) > -1 ? 'thap' : '') + '"><span>' + esc(l.ten) + '</span><i style="--d:' + diem[i] + '"></i><b>' + diem[i] + '</b></li>'; }).join('') + '</ul><div class="bx-goi">' + thap.slice(0, 1).map(function (i) { return '<p>Nên bắt đầu từ <b>' + esc(lv[i].ten) + '</b>. Chọn một việc nhỏ và làm trong tuần này.</p>' + (lv[i].bai.length ? '<ul>' + lv[i].bai.slice(0, 2).map(function (b) { return '<li><a href="' + esc(b[1]) + '">' + esc(b[0]) + '</a></li>'; }).join('') + '</ul>' : ''); }).join('') + '</div><div class="nut-hang"><button type="button" class="nut do" data-bx="tai">Tải kết quả</button><button type="button" class="nut vien" data-bx="lai">Làm lại</button></div><p class="nho">Điểm chỉ lưu trên máy của bạn. Bấm vào một phần của bánh xe để sửa điểm.</p>';
        } else {
          var l = lv[dang], ds = ''; for (var k = 1; k <= 10; k++) { ds += '<button type="button" data-d="' + k + '" aria-pressed="' + (diem[dang] === k) + '" aria-label="' + k + ' điểm">' + k + '</button>'; }
          bang.innerHTML = '<p class="bx-buoc">Lĩnh vực ' + (dang + 1) + ' trên ' + n + '</p><h3><img src="' + esc(l.icon) + '" alt="" width="58" height="58">' + esc(l.ten) + '</h3><p>' + esc(l.hoi) + '</p><div class="bx-diem" role="group" aria-label="Chấm điểm từ 1 đến 10">' + ds + '</div><div class="bx-muc"><span>1: chưa hài lòng</span><span>10: rất hài lòng</span></div>' + (diem.some(Boolean) ? '<div class="nut-hang"><button type="button" class="nut vien nho-nut" data-bx="lai">Làm lại từ đầu</button></div>' : '');
        }
      }
      function anhKQ() {
        var W = 1080, H = 1350, c = d.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
        return new Promise(function (xg, hong) {
          var im = new Image(); im.onload = function () {
            var F = '"Be Vietnam Pro","Segoe UI",Arial,sans-serif';
            x.fillStyle = '#FFFCF5'; x.fillRect(0, 0, W, H); x.fillStyle = '#123D82'; x.fillRect(0, 0, W, 150); x.fillStyle = '#FFD54A'; x.fillRect(0, 150, W, 8);
            x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 54px ' + F; x.fillText('BÁNH XE CUỘC ĐỜI', W / 2, 96);
            x.drawImage(im, 140, 172, 800, 843); x.font = '600 28px ' + F; x.fillStyle = '#1C2A44';
            lv.forEach(function (l, i) { var cot = i % 2, y = 1060 + Math.floor(i / 2) * 50; x.textAlign = 'left'; x.fillText(l.ten, 80 + cot * 480, y); x.textAlign = 'right'; x.fillStyle = '#D00013'; x.fillText(diem[i] + '/10', 520 + cot * 480, y); x.fillStyle = '#1C2A44'; });
            x.textAlign = 'center'; x.font = '500 26px ' + F; x.fillStyle = '#51607A'; x.fillText('dangvannhien.com  ·  ' + new Date().toLocaleDateString('vi-VN'), W / 2, 1300);
            c.toBlob(function (b) { b ? xg(b) : hong(); }, 'image/png');
          }; im.onerror = hong; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(veHinh(true).replace('<svg ', '<svg width="820" height="864" font-family="Be Vietnam Pro, Segoe UI, Arial, sans-serif" '));
        });
      }
      hop.addEventListener('click', function (e) {
        var o = e.target.closest('.bx-o'); if (o) { dang = +o.dataset.i; xong = false; ve(); return; }
        var b = e.target.closest('[data-d]'); if (b) { diem[dang] = +b.dataset.d; kho.ghi('banh-xe', diem); var tiep = diem.indexOf(0); if (tiep < 0) { xong = true; } else { dang = diem.indexOf(0, dang + 1); if (dang < 0) { dang = tiep; } } ve(); var f = $('[data-d],[data-bx]', bang); if (f && e.detail === 0) { f.focus({ preventScroll: true }); } return; }
        b = e.target.closest('[data-bx]'); if (!b) { return; }
        if (b.dataset.bx === 'lai') { diem = lv.map(function () { return 0; }); dang = 0; xong = false; kho.ghi('banh-xe', null); ve(); }
        else { b.disabled = true; anhKQ().then(function (bl) { return tai('banh-xe-cuoc-doi.png', bl); }).then(function (ok) { noi(ok === false ? 'Chưa tải được. Bạn có thể chụp màn hình để lưu lại.' : 'Đã tạo ảnh kết quả.'); }).catch(function () { noi('Chưa tạo được ảnh. Bạn có thể chụp màn hình để lưu lại.'); }).then(function () { b.disabled = false; }); }
      });
      ve();
    });
  }

  /* ---- Công cụ nhập liệu: tự lưu trên máy, tải về dạng văn bản ---- */
  function congCu(g) {
    $$('form.cc', g).forEach(function (f) {
      var k = 'cc-' + f.dataset.cc, o = $$('[name]', f), cu = kho.doc(k) || {}, tien = $('.tien', f);
      var dem = function () { if (tien) { tien.textContent = 'Đã làm ' + o.filter(function (x) { return x.checked; }).length + '/30 ngày'; } };
      var nap = function (dl) { o.forEach(function (x) { if (x.type === 'checkbox') { x.checked = !!dl[x.name]; } else { x.value = dl[x.name] || ''; } }); dem(); };
      nap(cu);
      f.addEventListener('input', function () { var dl = {}; o.forEach(function (x) { dl[x.name] = x.type === 'checkbox' ? x.checked : x.value; }); kho.ghi(k, dl); dem(); });
      f.addEventListener('submit', function (e) { e.preventDefault(); });
      $('[data-lai]', f).addEventListener('click', function () { kho.ghi(k, null); nap({}); });
      $('[data-tai]', f).addEventListener('click', function () {
        var ds = o.filter(function (x) { return x.type !== 'checkbox'; }).map(function (x) { return x.name + '\r\n' + (x.value || '…') + '\r\n'; });
        if (tien) { ds.push(tien.textContent + '\r\nNgày đã làm: ' + (o.filter(function (x) { return x.checked; }).map(function (x) { return x.name.replace('Ngày ', ''); }).join(', ') || 'chưa có')); }
        Promise.resolve(tai(f.dataset.cc + '.txt', new Blob(['\ufeff' + f.dataset.ten.toUpperCase() + '\r\n\r\n' + ds.join('\r\n')], { type: 'text/plain;charset=utf-8' }))).then(function (ok) { noi(ok === false ? 'Chưa tải được trên thiết bị này.' : 'Đã tạo tệp để lưu về máy.'); });
      });
    });
  }

  /* ---- Lượt xem: chỉ tính người thật, ở web chính thức, mỗi máy một lần mỗi ngày cho mỗi trang ---- */
  function demLuot() {
    var D = CH.dem, n = navigator, so = function (v) { return Number(v || 0).toLocaleString('vi-VN'); };
    var chon = /[?&]may-cua-toi=([01])/.exec(location.search);
    if (chon) { kho.ghi('khong-dem', +chon[1]); noi(+chon[1] ? 'Máy này sẽ không tính vào lượt xem.' : 'Máy này tính lượt xem như bình thường.'); }
    if (!D || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(D.u)) { return; }
    if (!/^(www\.)?dangvannhien\.com$/.test(location.hostname)) { return; }
    var ve = function (x) {
      if (!x || x.loi || !x.ds) { return; }
      $$('[data-lx]').forEach(function (e) { var t = +e.dataset.cu + (+x.ds[e.dataset.lx] || 0); if (t > 0) { $('b', e).textContent = so(t); e.hidden = false; } });
      var c = $('[data-dem]'); if (!c) { return; }
      $$('[data-d]', c).forEach(function (i) { i.textContent = so((+x[i.dataset.d] || 0) + (+i.dataset.cu || 0)); i.parentNode.hidden = false; });
      if (x.tu) { $('small', c).textContent = 'Gồm số của web cũ, tính tiếp từ ' + x.tu.split('-').reverse().join('/'); }
    };
    var hoi = function (q) {
      return fetch(D.u + '?site=' + D.ma + q, { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (x) { ve(x); return x; }).catch(function () { /* máy đếm bận: trang vẫn đọc bình thường */ });
    };
    hoi('');
    if (kho.doc('khong-dem') || n.webdriver || !n.languages || !n.languages.length) { return; }
    if (/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|scrap|python|curl|gpt|claude|perplexity/i.test(n.userAgent)) { return; }
    var hom = new Date(Date.now() + 252e5).toISOString().slice(0, 10), nho = kho.doc('luot') || {};
    if (nho.ngay !== hom || !nho.ma) {
      nho = { ngay: hom, ds: [], ma: Array.from(crypto.getRandomValues(new Uint8Array(8))).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('') };
      kho.ghi('luot', nho);
    }
    var o = $('[data-bai]'), bai = o ? o.dataset.bai : 'trang', dau = o ? bai : location.pathname;
    if (nho.ds.indexOf(dau) > -1) { return; }
    /* Người thật: trang mở trước mắt đủ 5 giây và có chạm, cuộn, rê chuột hoặc gõ phím. */
    var giay = 0, cham = false, xong = false, nhip = 0, SK = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown'];
    var xet = function () {
      if (xong || !cham || giay < 5) { return; }
      xong = true; clearInterval(nhip); SK.forEach(function (k) { removeEventListener(k, cuCham); });
      hoi('&xem=1&ma=' + nho.ma + '&trang=' + bai).then(function (x) { if (x && !x.loi) { nho.ds.push(dau); kho.ghi('luot', nho); } });
    };
    var cuCham = function (e) { if (e.isTrusted) { cham = true; xet(); } };
    nhip = setInterval(function () { if (d.visibilityState === 'visible') { giay++; xet(); } }, 1000);
    SK.forEach(function (k) { addEventListener(k, cuCham, { passive: true }); });
  }

  /* ---- Sách nói: một trình nghe cho cả danh sách chương ---- */
  var sn = null;
  function sachNoi(g) {
    if (sn && !d.contains(sn.o)) { sn.am.pause(); clearTimeout(sn.hen); d.body.classList.remove('sn-khoa'); sn = null; }
    $$('.sn:not(.san)', g).forEach(function (o) {
      var ds = $$('li', o).map(function (l) { return { l: l, t: $('b', l).textContent, s: $('small', l).textContent, u: $('audio', l).src }; });
      var bia = $('main img') || $('article img'), ma = 'sn-' + o.dataset.sn, nho = kho.doc(ma) || {}, nay = Math.min(Math.max(0, nho.i | 0), ds.length - 1), cho = +nho.t || 0, moc = -1, hen = 0, ht = 0, T = [1, 1.15, 1.3, 1.5, 0.85], H = [0, 15, 30, 60];
      var am = $('audio', ds[nay].l).cloneNode(); am.controls = false; am.preload = 'metadata'; am.className = 'sn-am';
      var P = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>', D2 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
      var giay = function (x) { x = Math.max(0, Math.floor(x || 0)); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }, td = Math.max(0, T.indexOf(nho.v));
      var may = d.createElement('div'); may.className = 'sn-may';
      may.innerHTML = '<div class="sn-ten"><span data-t></span><span data-g></span></div><input type="range" min="0" max="1000" value="0" aria-label="Vị trí đang nghe"><div class="sn-nut"><button type="button" data-l="-15">Lùi 15s</button><button type="button" class="sn-chay" data-c></button><button type="button" data-l="15">Tới 15s</button></div><div class="sn-nut phu"><button type="button" data-v></button><button type="button" data-h>Hẹn giờ tắt</button><button type="button" data-x aria-label="Chế độ trên xe">Trên xe</button></div>';
      var xe = d.createElement('div'); xe.className = 'sn-xe'; xe.hidden = true; xe.setAttribute('role', 'dialog'); xe.setAttribute('aria-modal', 'true'); xe.setAttribute('aria-label', 'Chế độ trên xe');
      xe.innerHTML = '<h2><span data-t></span><small data-g></small></h2><div class="sn-to"><button type="button" data-l="-15">Lùi<br>15s</button><button type="button" class="sn-chay" data-c></button><button type="button" data-l="15">Tới<br>15s</button></div><div class="sn-hang"><button type="button" data-k="-1">Chương trước</button><button type="button" data-k="1">Chương sau</button></div><button type="button" data-o>Thoát</button>';
      o.classList.add('san'); o.insertBefore(may, o.firstChild); o.appendChild(am); o.appendChild(xe);
      ds.forEach(function (c, i) { var a = $('audio', c.l); a.preload = 'none'; a.remove(); var b = $('.sn-c', c.l), n = d.createElement('button'); n.type = 'button'; n.className = 'sn-c'; n.innerHTML = '<i></i>' + b.innerHTML; n.dataset.n = i; b.replaceWith(n); });
      var keo = $('input', may), dai = function () { if (isFinite(am.duration) && am.duration) { return am.duration; } var p = ds[nay].s.split(':'); return p[0] * 60 + +p[1] || 1; };
      var ghi = function () { kho.ghi(ma, { i: nay, t: Math.floor(am.readyState ? am.currentTime : cho), v: T[td] }); };
      var gio = function () { var t = am.readyState ? am.currentTime : cho, x = giay(t) + ' / ' + giay(dai()); $$('[data-g]', o).forEach(function (e) { e.textContent = x; }); keo.value = t / dai() * 1000; keo.setAttribute('aria-valuetext', x); };
      var ve = function () {
        var c = !am.paused; $$('[data-c]', o).forEach(function (b) { b.innerHTML = c ? D2 : P; b.setAttribute('aria-label', c ? 'Tạm dừng' : 'Nghe'); });
        ds.forEach(function (x, i) { var b = $('button', x.l); b.classList.toggle('dang', i === nay); if (i === nay) { b.setAttribute('aria-current', 'true'); } else { b.removeAttribute('aria-current'); } $('i', b).innerHTML = i === nay && c ? D2 : P; });
        $$('[data-t]', o).forEach(function (e) { e.textContent = ds[nay].t; }); $$('[data-k]', xe).forEach(function (b) { b.disabled = !ds[nay + +b.dataset.k]; }); gio();
      };
      var nap = function (i, t) {
        nay = i; cho = t || 0; am.src = ds[i].u; ghi(); ve();
        if ('mediaSession' in navigator && window.MediaMetadata) { navigator.mediaSession.metadata = new MediaMetadata({ title: ds[i].t, artist: 'Đặng Văn Nhiên', album: o.dataset.ten, artwork: bia ? [{ src: bia.src, type: 'image/webp' }] : [] }); }
      };
      var chay = function () { am.play().catch(function (l) { ve(); if (l && l.name !== 'AbortError') { noi('Chưa mở được phần nghe. Bạn kiểm tra mạng rồi bấm lại nhé.'); } }); }, doi = function () { if (am.paused) { chay(); } else { am.pause(); } };
      var lui = function (x) { if (am.readyState) { am.currentTime = Math.min(dai() - 0.2, Math.max(0, am.currentTime + x)); } else { cho = Math.max(0, cho + x); } gio(); }, sang = function (k) { if (ds[nay + k]) { nap(nay + k, 0); chay(); } };
      am.addEventListener('loadedmetadata', function () { if (cho > 0 && cho < am.duration - 2) { am.currentTime = cho; } cho = 0; am.playbackRate = T[td]; gio(); });
      ['play', 'pause'].forEach(function (e) { am.addEventListener(e, ve); });
      am.addEventListener('timeupdate', function () { gio(); var n = Math.floor(am.currentTime); if (n !== moc) { moc = n; ghi(); } });
      am.addEventListener('ended', function () { if (ds[nay + 1]) { sang(1); } else { nap(0, 0); } });
      var toc = function () { am.defaultPlaybackRate = am.playbackRate = T[td]; $('[data-v]', may).textContent = 'Tốc độ ' + String(T[td]).replace('.', ',') + '×'; };
      var moXe = function (m) { xe.hidden = !m; d.body.classList.toggle('sn-khoa', m); (m ? $('.sn-chay', xe) : $('[data-x]', may)).focus(); };
      keo.addEventListener('input', function () { var t = keo.value / 1000 * dai(); if (am.readyState) { am.currentTime = t; } else { cho = t; } gio(); });
      o.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) { return; } var x = b.dataset;
        if (x.n) { if (+x.n === nay) { doi(); } else { nap(+x.n, 0); chay(); } } else if ('c' in x) { doi(); } else if (x.l) { lui(+x.l); } else if (x.k) { sang(+x.k); }
        else if ('v' in x) { td = (td + 1) % T.length; toc(); ghi(); } else if ('x' in x) { moXe(true); } else if ('o' in x) { moXe(false); }
        else if ('h' in x) { ht = (ht + 1) % 4; clearTimeout(hen); hen = H[ht] ? setTimeout(function () { am.pause(); ht = 0; b.textContent = 'Hẹn giờ tắt'; }, H[ht] * 6e4) : 0; if (sn) { sn.hen = hen; } b.textContent = H[ht] ? 'Tắt sau ' + H[ht] + ' phút' : 'Hẹn giờ tắt'; }
      });
      xe.addEventListener('keydown', function (e) { if (e.key === 'Escape') { moXe(false); } if (e.key === 'Tab') { var b = $$('button:not(:disabled)', xe), i = b.indexOf(d.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
      if ('mediaSession' in navigator) { [['play', chay], ['pause', function () { am.pause(); }], ['seekbackward', function () { lui(-15); }], ['seekforward', function () { lui(15); }], ['previoustrack', function () { sang(-1); }], ['nexttrack', function () { sang(1); }]].forEach(function (x) { try { navigator.mediaSession.setActionHandler(x[0], x[1]); } catch (l) { /* máy không có nút này */ } }); }
      nap(nay, cho); toc(); sn = { o: o, am: am, hen: 0 };
    });
  }

  /* ---- Sách nguyên bản: lật từng trang, hoặc mở to để đọc dọc ---- */
  function docSach(g) {
    $$('.s-doc:not([data-san])', g).forEach(function (o) {
      var tay = d.createElement('div'); tay.className = 'sd-tay';
      tay.innerHTML = '<button type="button" class="sd-lat" data-b="-1" aria-label="Trang trước">‹</button><span class="sd-so" aria-live="polite"></span><button type="button" class="sd-lat" data-b="1" aria-label="Trang sau">›</button><select aria-label="Đi tới chương">' + o.dataset.muc.split('|').map(function (x) { var i = x.indexOf(':'); return '<option value="' + x.slice(0, i) + '">' + esc(x.slice(i + 1)) + '</option>'; }).join('') + '</select><button type="button" data-to>Mở to</button>';
      o.insertBefore(tay, o.firstChild); o.dataset.san = '1';
      var dai = $('.sd-dai', o), tr = $$('figure', dai), ma = 'doc-' + o.dataset.ma, nay = 0, hen = 0, so = $('.sd-so', o), chon = $('select', o), lon = false;
      if (!tr.length) { return; }
      var cho = function () { for (var i = Math.max(0, nay - 1); i < Math.min(tr.length, nay + 4); i++) { $('img', tr[i]).loading = 'eager'; } };
      var ve = function () {
        so.textContent = (nay + 1) + ' / ' + tr.length; cho();
        $$('[data-b]', o).forEach(function (b) { b.disabled = +b.dataset.b < 0 ? nay < 1 : nay > tr.length - 2; });
        var v = 0; $$('option', chon).forEach(function (x) { if (+x.value <= nay) { v = x.value; } }); chon.value = v;
      };
      var toi = function (n, em) { nay = Math.max(0, Math.min(tr.length - 1, n)); var f = tr[nay]; dai.scrollTo({ left: lon ? 0 : f.offsetLeft, top: lon ? f.offsetTop : 0, behavior: em ? 'smooth' : 'auto' }); ve(); };
      var buoc = function () { return lon ? 1 : Math.max(1, Math.round(dai.clientWidth / tr[0].offsetWidth)); };
      var tim = function () {
        var i, x;
        if (lon) { x = dai.scrollTop + dai.clientHeight / 3; i = tr.length - 1; while (i > 0 && tr[i].offsetTop > x) { i--; } } else { i = Math.round(dai.scrollLeft / tr[0].offsetWidth); }
        if (i !== nay) { nay = i; ve(); } kho.ghi(ma, nay);
      };
      dai.addEventListener('scroll', function () { clearTimeout(hen); hen = setTimeout(tim, 90); }, { passive: true });
      var mo = function (m) {
        var n = nay, b = $('[data-to]', o); lon = m; o.classList.toggle('lon', m); d.body.classList.toggle('sn-khoa', m); b.textContent = m ? 'Đóng' : 'Mở to';
        if (m) { o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', dai.getAttribute('aria-label')); } else { o.removeAttribute('role'); o.removeAttribute('aria-modal'); o.removeAttribute('aria-label'); }
        toi(n); b.focus({ preventScroll: true });
      };
      o.addEventListener('click', function (e) {
        var b = e.target.closest('button'), f = e.target.closest('figure');
        if (b) { if (b.dataset.b) { toi(nay + b.dataset.b * buoc(), true); } else { mo(!lon); } } else if (f && !lon) { nay = tr.indexOf(f); mo(true); }
      });
      chon.addEventListener('change', function () { toi(+chon.value); });
      o.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lon) { mo(false); }
        if (e.target !== chon && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); toi(nay + (e.key === 'ArrowRight' ? 1 : -1) * buoc(), true); }
        if (e.key === 'Tab' && lon) { var b = $$('button:not(:disabled),select,.sd-dai', o), i = b.indexOf(d.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
      });
      window.addEventListener('resize', function () { if (d.contains(o)) { toi(nay); } });
      toi(+kho.doc(ma) || 0);
    });
  }

  function khoi(g) { boLoc(g); keSach(g); banhXe(g); congCu(g); sachNoi(g); docSach(g); }
  window.DVN = { khoi: khoi, toiMuc: toiMuc, timBai: timBai, layChiMuc: layChiMuc, dong: dong, noi: noi };
  if (!CH.tuKhoi) { khoi(d); toiMuc(); cuon(); demLuot(); }
})();
