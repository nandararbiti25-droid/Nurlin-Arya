/* ====== PENGATURAN (ubah di sini) ====== */
const TANGGAL_ACARA = new Date('2026-12-27T08:00:00+08:00'); // WITA
const NOMOR_WA = '6281234567890'; // format 62..., tanpa + atau 0

// Nama tamu dari link: index.html?to=Budi+Santoso
const to = new URLSearchParams(location.search).get('to');
if (to) {
  const guestEl = document.getElementById('guest');
  const namaEl = document.getElementById('nama');
  if (guestEl) guestEl.textContent = to;
  if (namaEl) namaEl.value = to;
}

// Helper kontrol audio dengan fade-in halus
const audio = document.getElementById('audio');
const musicBtn = document.getElementById('music');

function playAudioSmooth() {
  if (!audio || !audio.getAttribute('src')) return;
  audio.volume = 0;
  audio.play().then(() => {
    musicBtn.classList.add('playing');
    let vol = 0;
    const fade = setInterval(() => {
      vol = Math.min(1, vol + 0.08);
      audio.volume = vol;
      if (vol >= 1) clearInterval(fade);
    }, 80);
  }).catch(() => {});
}

// Buka undangan
const openBtn = document.getElementById('openBtn');
if (openBtn) {
  openBtn.onclick = () => {
    document.getElementById('cover').classList.add('open');
    confetti();
    document.body.classList.remove('locked');
    playAudioSmooth();
  };
}

// Hitung mundur
const dEl = document.getElementById('d');
const hEl = document.getElementById('h');
const mEl = document.getElementById('m');
const sEl = document.getElementById('s');

function tick() {
  let diff = Math.max(0, TANGGAL_ACARA - new Date());
  const day = Math.floor(diff / 864e5); diff %= 864e5;
  const hr = Math.floor(diff / 36e5); diff %= 36e5;
  const mn = Math.floor(diff / 6e4);
  const sc = Math.floor((diff % 6e4) / 1e3);

  [[dEl, day], [hEl, hr], [mEl, mn], [sEl, sc]].forEach(([el, v]) => {
    if (el && el.textContent !== String(v)) {
      el.textContent = v;
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
    }
  });
}
tick();
setInterval(tick, 1000);

// Tombol Musik
if (musicBtn && audio) {
  musicBtn.onclick = () => {
    if (!audio.getAttribute('src')) return;
    if (audio.paused) {
      playAudioSmooth();
    } else {
      audio.pause();
      musicBtn.classList.remove('playing');
    }
  };
}

// Salin rekening
const copyBtn = document.getElementById('copy');
if (copyBtn) {
  copyBtn.onclick = async (e) => {
    try {
      await navigator.clipboard.writeText(document.getElementById('rek').textContent);
      e.target.textContent = 'Tersalin ✓';
      setTimeout(() => { e.target.textContent = 'Salin nomor'; }, 2500);
    } catch {
      e.target.textContent = 'Salin manual ya';
    }
  };
}

// Ucapan & Doa
const list = document.getElementById('wishes');
let wishes = [];
try { wishes = JSON.parse(localStorage.getItem('wishes') || '[]'); } catch {}
if (!wishes.length) {
  wishes = [{ n: 'Keluarga Besar', t: 'Selamat menempuh hidup baru Nurlin & Arya, semoga menjadi keluarga sakinah, mawaddah, warahmah.' }];
}

function render() {
  if (!list) return;
  list.innerHTML = '';
  wishes.forEach(w => {
    const el = document.createElement('div');
    el.className = 'wish';
    const b = document.createElement('b');
    b.textContent = w.n;
    const p = document.createElement('p');
    p.textContent = w.t;
    el.append(b, p);
    list.appendChild(el);
  });
}
render();

// RSVP -> WhatsApp + simpan ucapan
const rsvpForm = document.getElementById('rsvp');
if (rsvpForm) {
  rsvpForm.onsubmit = (e) => {
    e.preventDefault();
    const nama = document.getElementById('nama').value.trim();
    const hadir = document.getElementById('hadir').value;
    const jml = document.getElementById('jumlah').value;
    const ucap = document.getElementById('ucap').value.trim();
    if (ucap) {
      wishes.unshift({ n: nama, t: ucap });
      try { localStorage.setItem('wishes', JSON.stringify(wishes.slice(0, 50))); } catch {}
      render();
    }
    confetti();
    const pesan = `Assalamu'alaikum, saya *${nama}*.\nKonfirmasi Kehadiran: *${hadir}* (${jml} orang)${ucap ? '\nUcapan & Doa: ' + ucap : ''}`;
    window.open(`https://wa.me/${NOMOR_WA}?text=${encodeURIComponent(pesan)}`, '_blank');
  };
}

// Lentera menggantung
const lanternSVG = '<svg viewBox="0 0 44 100" aria-hidden="true"><line x1="22" y1="0" x2="22" y2="34" stroke="#C9A24D" stroke-width="1.5"/><path d="M15 34h14l-2-6h-10z" fill="#C9A24D"/><path d="M14 34h16l5 10v26l-5 10H14L9 70V44z" fill="#14543F" stroke="#C9A24D" stroke-width="1.6"/><ellipse class="glow" cx="22" cy="57" rx="7" ry="13" fill="#F3DE9E"/><path d="M14 80h16l-3 8H17z" fill="#C9A24D"/><circle cx="22" cy="94" r="3" fill="#C9A24D"/></svg>';
['#cover', '#hero'].forEach(sel => {
  const container = document.querySelector(sel);
  if (!container) return;
  [['6%', 'l1'], ['82%', 'l2']].forEach(([left, cls]) => {
    const l = document.createElement('div');
    l.className = 'lantern ' + cls;
    l.style.left = left;
    l.innerHTML = lanternSVG;
    container.appendChild(l);
  });
});

// Kelopak emas berjatuhan
const hero = document.getElementById('hero');
if (hero) {
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    p.style.animationDuration = (8 + Math.random() * 8) + 's';
    p.style.animationDelay = (-Math.random() * 12) + 's';
    p.style.transform = 'scale(' + (0.6 + Math.random() * 0.9) + ')';
    hero.appendChild(p);
  }
}

// Pembatas ornamen
document.querySelectorAll('section h2').forEach(h => {
  const dv = document.createElement('div');
  dv.className = 'divider';
  dv.innerHTML = '<svg width="190" height="24" viewBox="0 0 190 24" aria-hidden="true"><path pathLength="1" d="M0 12H78"/><path pathLength="1" d="M190 12H112"/><path pathLength="1" d="M95 1l5.5 7.5 8.5 3.5-8.5 3.5L95 23l-5.5-7.5L81 12l8.5-3.5z"/></svg>';
  h.after(dv);
});

// Konfeti
function confetti() {
  const colors = ['#C9A24D', '#F3DE9E', '#14543F', '#E3F1E8'];
  for (let i = 0; i < 46; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    const a = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    c.style.setProperty('--x', Math.cos(a) * dist + 'px');
    c.style.setProperty('--y', (Math.sin(a) * dist - 60) + 'px');
    c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    c.style.background = colors[i % colors.length];
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1800);
  }
}

// Bintang berkelip
['#cover', '#hero'].forEach(sel => {
  const box = document.querySelector(sel);
  if (!box) return;
  for (let i = 0; i < 26; i++) {
    const st = document.createElement('span');
    st.className = 'star';
    st.style.left = Math.random() * 100 + '%';
    st.style.top = Math.random() * 100 + '%';
    st.style.animationDelay = (Math.random() * 3.5) + 's';
    box.appendChild(st);
  }
});

// Muncul halus saat di-scroll
const targets = document.querySelectorAll('section .wrap > *, .couple > div, .card, .gift, .divider');
targets.forEach((el, i) => {
  el.classList.add('reveal');
  el.style.setProperty('--dl', (i % 4) * 0.1 + 's');
});
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
targets.forEach(el => io.observe(el));
// ====== ORNAMEN SUDUT ISLAMI ======
const cornerSVG = `<svg viewBox="0 0 130 130" width="110" height="110" aria-hidden="true">
  <path d="M0 108A108 108 0 0 0 108 0" fill="none" stroke="currentColor" stroke-width="1.4"/>
  <path d="M0 78A78 78 0 0 0 78 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-opacity=".7"/>
  <path d="M0 50A50 50 0 0 0 50 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-opacity=".6" stroke-dasharray="3 4"/>
  <polygon points="28,0 12.9,5.4 19.8,19.8 5.4,12.9 0,28 -5.4,12.9 -19.8,19.8 -12.9,5.4 -28,0 -12.9,-5.4 -19.8,-19.8 -5.4,-12.9 0,-28 5.4,-12.9 19.8,-19.8 12.9,-5.4" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.2"/>
  <circle cx="0" cy="0" r="7" fill="currentColor"/>
  <rect x="70.3" y="23.7" width="6" height="6" transform="rotate(45 73.3 26.7)" fill="currentColor" fill-opacity=".85"/>
  <rect x="52.2" y="52.2" width="6" height="6" transform="rotate(45 55.2 55.2)" fill="currentColor" fill-opacity=".85"/>
  <rect x="23.7" y="70.3" width="6" height="6" transform="rotate(45 26.7 73.3)" fill="currentColor" fill-opacity=".85"/>
</svg>`;

document.querySelectorAll('#cover, #hero, section').forEach(box => {
  const isLight = box.classList.contains('mid') || box.classList.contains('light');
  const color = isLight ? '#9A7425' : '#C9A24D';
  [
    'top:0;left:0;',
    'top:0;right:0;transform:scaleX(-1);',
    'bottom:0;left:0;transform:scaleY(-1);',
    'bottom:0;right:0;transform:scale(-1,-1);'
  ].forEach(pos => {
    const c = document.createElement('div');
    c.style.cssText = `position:absolute;${pos}color:${color};pointer-events:none;z-index:1;opacity:.85;`;
    c.innerHTML = cornerSVG;
    box.appendChild(c);
  });
});