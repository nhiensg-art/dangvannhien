/* Trang kết quả tìm kiếm của bản đặt trên GitHub Pages: lấy thẻ bài từ Kho tri thức rồi xếp theo mức phù hợp. */
(function () {
  'use strict';
  var q = (new URLSearchParams(location.search).get('s') || '').trim(), hop = document.getElementById('kq'), dau = document.querySelector('.cm-dau');
  if (!q) { return; }
  document.getElementById('o-tim').value = q; document.title = q + ' – Tìm kiếm – Đặng Văn Nhiên'; dau.querySelector('h1').textContent = 'Kết quả cho “' + q + '”';
  Promise.all([window.DVN.layChiMuc(), fetch('../kho-tri-thuc/').then(function (r) { if (!r.ok) { throw 0; } return r.text(); })]).then(function (x) {
    if (!x[0]) { throw 0; }
    var the = {}, luoi = hop.querySelector('.luoi'), ds = hop.querySelector('.ds'), kq = window.DVN.timBai(q);
    new DOMParser().parseFromString(x[1], 'text/html').querySelectorAll('.the').forEach(function (t) { var a = t.querySelector('h2 a'); if (a) { the[a.getAttribute('href')] = t; } });
    dau.querySelector('p').textContent = kq.length + ' kết quả. Gõ có dấu hoặc không dấu đều được.';
    kq.forEach(function (b, i) { var t = the[b.u]; if (t) { t = document.importNode(t, true); t.dataset.ngay = String(99999 - i); luoi.appendChild(t); return; } var p = document.createElement('p'), a = document.createElement('a'); p.className = 'dan'; a.href = b.u; a.textContent = b.t; p.appendChild(a); ds.appendChild(p); });
    if (!kq.length) { ds.innerHTML = '<p class="dan">Chưa có bài phù hợp. Thử từ ngắn hơn, ví dụ: thói quen, sức khỏe, đọc sách.</p>'; }
    window.DVN.khoi(hop);
  }).catch(function () { window.DVN.noi('Chưa tìm được. Kiểm tra mạng rồi thử lại.'); });
})();
