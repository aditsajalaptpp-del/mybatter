
const $ = id => document.getElementById(id);

const get = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const put = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

let xp = get('mb_xp', 0);
let photos = get('mb_photos', []);
let pmoDays = get('mb_pmo', []);
let journals = get('mb_journals', []);
let doneLessons = get('mb_lessons', []);
let checkedToday = get('mb_tasks_' + todayKey(), []);
let chats = get('mb_chats', []);

function todayKey() {
  const d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function dateText() {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

$('today').textContent = dateText();

const names = {
  dashboard: 'Beranda',
  challenge: 'Tantangan Harian',
  learning: 'Akademi Belajar',
  pmo: 'Recovery',
  companion: 'AI Companion',
  journal: 'Jurnal Pribadi',
  transform: 'My Transformation',
  rewards: 'XP & Hadiah',
  stats: 'Statistik'
};

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(id).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.page === id);
  });

  $('pageTitle').textContent = names[id];
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-page]').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.page));
});

document.querySelectorAll('[data-go]').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.go));
});

const lessonData = [
  ['Dasar Komputer', 'Mengenal hardware, software, keyboard dan mouse.'],
  ['Windows & File', 'Mengelola folder, file dan aplikasi.'],
  ['Microsoft Word', 'Membuat dokumen dan laporan.'],
  ['Microsoft Excel', 'Belajar tabel, rumus dan laporan.'],
  ['Internet & Keamanan', 'Browser, email dan keamanan digital.'],
  ['Jaringan TKJ', 'IP address, LAN, router dan switch.'],
  ['Cisco Packet Tracer', 'Membangun jaringan komputer.'],
  ['Pemrograman Web', 'HTML, CSS dan JavaScript.'],
  ['Python & Database', 'Belajar pemrograman dan data.'],
  ['Proyek Nyata', 'Membuat aplikasi sendiri.']
];

function renderLessons() {
  $('lessons').innerHTML = lessonData.map((l, i) => `
    <div class="lesson">
      <h3>${i + 1}. ${l[0]}</h3>
      <p>${l[1]}</p>
      <button class="${doneLessons.includes(i) ? 'primary-btn' : 'secondary-btn'}"
        data-lesson="${i}">
        ${doneLessons.includes(i) ? '✓ Selesai' : 'Tandai selesai'}
      </button>
    </div>
  `).join('');

  document.querySelectorAll('[data-lesson]').forEach(btn => {
    btn.addEventListener('click', () => finishLesson(Number(btn.dataset.lesson)));
  });
}

function finishLesson(i) {
  if (doneLessons.includes(i)) return;
  doneLessons.push(i);
  xp += 20;
  put('mb_lessons', doneLessons);
  put('mb_xp', xp);
  render();
}

const taskNames = [
  'Belajar komputer minimal 20 menit',
  'Menjaga komitmen diri',
  'Menulis jurnal singkat',
  'Mendokumentasikan perkembangan'
];

function renderTasks() {
  $('tasks').innerHTML = taskNames.map((t, i) => `
    <div class="task">
      <input type="checkbox" data-task="${i}" ${checkedToday.includes(i) ? 'checked' : ''}>
      <span>${t}</span>
    </div>
  `).join('');

  $('dashboardTasks').innerHTML = taskNames.slice(0, 3).map((t, i) => `
    <div class="task">
      <input type="checkbox" data-task="${i}" ${checkedToday.includes(i) ? 'checked' : ''}>
      <span>${t}</span>
    </div>
  `).join('');

  document.querySelectorAll('[data-task]').forEach(input => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.task);
      if (input.checked && !checkedToday.includes(i)) checkedToday.push(i);
      if (!input.checked) checkedToday = checkedToday.filter(x => x !== i);
      put('mb_tasks_' + todayKey(), checkedToday);
      renderTasks();
    });
  });
}

function completeTasks() {
  const key = 'mb_task_reward_' + todayKey();
  if (get(key, false)) {
    $('taskMessage').textContent = 'XP hari ini sudah pernah diberikan. Tetap semangat!';
    return;
  }

  if (!checkedToday.length) {
    $('taskMessage').textContent = 'Centang aktivitas yang sudah selesai dahulu.';
    return;
  }

  xp += checkedToday.length * 10;
  put('mb_xp', xp);
  put(key, true);
  $('taskMessage').textContent = 'Hebat! Kamu mendapatkan ' + checkedToday.length * 10 + ' XP!';
  render();
}

$('completeTasks').addEventListener('click', completeTasks);

function recordPMO() {
  if (pmoDays.includes(todayKey())) {
    $('pmoMessage').textContent = 'Catatan hari ini sudah tersimpan.';
    return;
  }

  pmoDays.push(todayKey());
  put('mb_pmo', pmoDays);
  $('pmoMessage').textContent = 'Komitmen hari ini berhasil dicatat. Terus semangat!';
  render();
}

$('recordPMO').addEventListener('click', recordPMO);

function currentStreak() {
  let count = 0;
  const d = new Date();

  while (true) {
    const key = d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');

    if (!pmoDays.includes(key)) break;
    count++;
    d.setDate(d.getDate() - 1);
  }

  return count;
}

function saveJournal() {
  const val = $('journalText').value.trim();
  if (!val) return alert('Tulis jurnal terlebih dahulu.');

  journals.unshift({ date: dateText(), text: val });
  put('mb_journals', journals);
  $('journalText').value = '';
  renderJournals();
}

$('saveJournal').addEventListener('click', saveJournal);

function escapeHTML(s) {
  return s.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[c]);
}

function renderJournals() {
  $('journalList').innerHTML = journals.map(j => `
    <div class="lesson">
      <small class="muted">${escapeHTML(j.date)}</small>
      <p>${escapeHTML(j.text)}</p>
    </div>
  `).join('');
}

function renderChat() {
  const chat = $('chat');
  chat.innerHTML = '';

  if (!chats.length) {
    chat.innerHTML = '<div class="message">Hai! 👋 Aku MyBetter AI. Bagaimana harimu?</div>';
    return;
  }

  chats.forEach(item => {
    const div = document.createElement('div');
    div.className = 'message' + (item.role === 'user' ? ' me' : '');
    div.textContent = item.text;
    chat.appendChild(div);
  });

  chat.scrollTop = chat.scrollHeight;
}


async function sendChat(event) {
  event.preventDefault();

  const input = $('chatInput');
  const val = input.value.trim();

  if (!val) return;

  const button = $('chatForm').querySelector('button[type="submit"]');

  input.disabled = true;
  if (button) button.disabled = true;

  chats.push({ role: 'user', text: val });
  chats.push({
    role: 'assistant',
    text: 'MyBetter AI sedang berpikir...'
  });

  put('mb_chats', chats);
  renderChat();

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: val })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'AI gagal merespons.');
    }

    chats[chats.length - 1] = {
      role: 'assistant',
      text: data.reply
    };

  } catch (error) {
    chats[chats.length - 1] = {
      role: 'assistant',
      text: 'Maaf, AI belum bisa terhubung. ' + error.message
    };
  }

  put('mb_chats', chats);

  input.disabled = false;
  if (button) button.disabled = false;

  renderChat();
  input.focus();
}

$('chatForm').addEventListener('submit', sendChat);


function savePhoto() {
  const file = $('photoInput').files[0];
  if (!file) return alert('Pilih foto terlebih dahulu.');
  if (!file.type.startsWith('image/')) return alert('File harus berupa gambar.');

  const reader = new FileReader();

  reader.onload = e => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));

      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);

      const data = canvas.toDataURL('image/jpeg', 0.72);

      photos = photos.filter(p => p.date !== todayKey());
      photos.unshift({ date: todayKey(), data });

      try {
        put('mb_photos', photos);
        $('photoMessage').textContent = 'Foto berhasil disimpan!';
        $('photoInput').value = '';
        render();
      } catch {
        alert('Penyimpanan browser penuh. Coba gunakan foto yang lebih kecil.');
      }
    };

    img.src = e.target.result;
  };

  reader.readAsDataURL(file);
}

$('savePhoto').addEventListener('click', savePhoto);

function renderGallery() {
  $('photoGallery').innerHTML = photos.map(p => `
    <div class="photo">
      <img src="${p.data}" alt="Foto perjalanan">
      <div>${new Date(p.date + 'T12:00:00').toLocaleDateString('id-ID')}</div>
    </div>
  `).join('');

  if (!photos.length) {
    $('photoGallery').innerHTML = '<p class="muted">Belum ada foto perjalanan.</p>';
  }
}

function showMemory() {
  const old = photos.filter(p => {
    const diff = (new Date(todayKey()) - new Date(p.date + 'T00:00:00')) / 86400000;
    return diff >= 0 && diff <= 30;
  });

  if (old.length < 2) {
    $('memory').innerHTML = '<p class="muted">Simpan minimal dua foto pada tanggal berbeda untuk melihat kilas balik.</p>';
    return;
  }

  const first = old[old.length - 1];
  const last = old[0];

  $('memory').innerHTML = `
    <h3>Kilas balik perjalananmu</h3>
    <div class="photo-grid">
      <div class="photo"><img src="${first.data}"><div>Foto awal</div></div>
      <div class="photo"><img src="${last.data}"><div>Foto terbaru</div></div>
    </div>
  `;
}

$('showMemory').addEventListener('click', showMemory);

function render() {
  $('xpTop').textContent = xp + ' XP';
  $('xpStat').textContent = xp;
  $('rewardXP').textContent = xp;
  $('statXP').textContent = xp;

  const streak = currentStreak();
  $('streakStat').textContent = streak;
  $('pmoStreak').textContent = streak;
  $('statStreak').textContent = streak;
  $('pmoTotal').textContent = pmoDays.length;

  $('lessonStat').textContent = doneLessons.length;
  $('statLessons').textContent = doneLessons.length;
  $('photoStat').textContent = photos.length;
  $('statPhotos').textContent = photos.length;

  const level = Math.floor(xp / 100) + 1;
  $('level').textContent = level;
  $('levelProgress').style.width = (xp % 100) + '%';
  $('levelText').textContent = (100 - xp % 100) + ' XP menuju level berikutnya.';

  const progress = Math.round(doneLessons.length / lessonData.length * 100);
  $('mainProgress').style.width = progress + '%';
  $('progressText').textContent = progress + '% perjalanan belajar selesai.';

  renderTasks();
  renderLessons();
  renderJournals();
  renderGallery();
  renderChat();
}

render();
