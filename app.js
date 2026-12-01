
const $ = (selector) => document.querySelector(selector);
const screens = ['home','gate','subjects','game','result'];

let currentSubject = null;
let currentStep = 0;
let score = 0;
let correctAnswers = 0;
let selectedAnswer = null;
let selectedClass = null;
let sequencePicks = [];
let hintUsed = false;
let completed = { bahasa: false, pancasila: false };

// ========================================
// BUNYI JAWABAN BENAR
// ========================================

function playCorrectSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const audio = new AudioContextClass();

  const playNotes = () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const startAt = audio.currentTime;

    notes.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const start = startAt + index * 0.12;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.13, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.23);
    });

    window.setTimeout(() => audio.close(), 850);
  };

  if (audio.state === "suspended") {
    audio.resume().then(playNotes).catch(() => audio.close());
  } else {
    playNotes();
  }
}

// ========================================
// STYLE JAWABAN HIJAU DAN MERAH
// ========================================

function installAnswerFeedbackStyles() {
  if (document.getElementById("answer-feedback-styles")) return;

  const style = document.createElement("style");
  style.id = "answer-feedback-styles";

  style.textContent = `
    .choice-button.correct {
      border: 2px solid #16a34a !important;
      background: linear-gradient(135deg, #dcfce7, #f0fdf4) !important;
      color: #14532d !important;
      box-shadow: 0 0 0 3px rgba(34, 197, 94, .13);
      animation: answerPop .35s ease;
    }

    .choice-button.correct .choice-letter {
      background: #16a34a !important;
      color: #fff !important;
    }

    .choice-button.correct::after {
      content: "✓";
      display: grid;
      place-items: center;
      flex: 0 0 28px;
      width: 28px;
      height: 28px;
      margin-left: auto;
      border-radius: 50%;
      background: #16a34a;
      color: #fff;
      font-size: 18px;
      font-weight: 900;
    }

    .choice-button.wrong {
      border: 2px solid #fb7185 !important;
      background: #fff1f2 !important;
      color: #9f1239 !important;
    }

    .choice-button.wrong .choice-letter {
      background: #fb7185 !important;
      color: #fff !important;
    }

    .bucket-button.answer-correct {
      border: 2px solid #16a34a !important;
      background: #dcfce7 !important;
      color: #166534 !important;
      box-shadow: 0 0 0 3px rgba(34, 197, 94, .12);
    }

    .bucket-button.answer-wrong {
      border: 2px solid #fb7185 !important;
      background: #fff1f2 !important;
      color: #9f1239 !important;
    }

    .sequence-choice.correct-sequence {
      border: 2px solid #16a34a !important;
      background: #dcfce7 !important;
      color: #166534 !important;
    }

    .game-feedback.good {
      color: #166534;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
      padding: 10px 13px;
    }

    @keyframes answerPop {
      0% { transform: scale(1); }
      55% { transform: scale(1.025); }
      100% { transform: scale(1); }
    }
  `;

  document.head.appendChild(style);
}

// ========================================
// DATA SOAL DAN PERMAINAN
// ========================================

const missions = {
  bahasa: {
    title: 'Detektif Kata',
    label: 'BAHASA INDONESIA',
    emoji: '🕵️‍♀️',

    steps: [
      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 1 • MEMAHAMI BACAAN',
        title:'Apa cerita utama Rani dan teman-temannya?',
        passage:'Saat istirahat, Rani dan teman-temannya bermain engklek di halaman sekolah. Mereka menggambar petak dengan kapur. Ketika Dito terjatuh, Rani segera membantunya.',
        scene:'🧒🏻 🎯 🧒🏽',
        sceneLabel:'Bermain engklek bersama teman',
        options:[
          'Kegiatan belajar di dalam kelas',
          'Pengalaman bermain engklek bersama teman',
          'Perlombaan olahraga antarkelas',
          'Kegiatan membersihkan halaman sekolah'
        ],
        answer:1,
        explain:'Tepat! Bacaan menceritakan pengalaman Rani dan teman-temannya bermain engklek.',
        hint:'Pikirkan kegiatan yang paling banyak diceritakan dalam bacaan.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 2 • SIKAP BAIK',
        title:'Apa sikap Rani ketika melihat Dito terjatuh?',
        passage:'Dito terjatuh saat bermain engklek. Rani segera menghampiri Dito dan membantunya berdiri.',
        scene:'🤝 🩹 😊',
        sceneLabel:'Teman saling membantu',
        options:[
          'Tidak peduli terhadap teman',
          'Ingin segera memenangkan permainan',
          'Senang melihat teman mengalami kesulitan',
          'Peduli dan suka menolong teman'
        ],
        answer:3,
        explain:'Benar! Rani menunjukkan sikap peduli karena segera membantu Dito.',
        hint:'Perhatikan tindakan Rani setelah Dito terjatuh.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 3 • KATA KERJA',
        title:'Mana kata yang menunjukkan kegiatan?',
        passage:'Ibu menyiram tanaman di halaman setiap pagi.',
        scene:'👩🏻‍🌾 💧 🪴',
        sceneLabel:'Ibu sedang menyiram tanaman',
        options:['Ibu','Menyiram','Tanaman','Halaman'],
        answer:1,
        explain:'Hebat! “Menyiram” menunjukkan kegiatan yang dilakukan Ibu.',
        hint:'Kata kerja menjelaskan apa yang sedang dilakukan seseorang.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 4 • TANDA BACA',
        title:'Kalimat tanya yang ditulis dengan benar adalah ...',
        passage:'Ingat, kalimat tanya diakhiri dengan tanda tanya (?).',
        scene:'❓ 💬 📚',
        sceneLabel:'Tanda tanya membantu kita bertanya',
        options:[
          'Siapa nama teman barumu?',
          'Siapa nama teman barumu.',
          'Siapa nama teman barumu!',
          'siapa nama teman barumu?'
        ],
        answer:0,
        explain:'Betul! Kalimat tanya diakhiri tanda tanya dan diawali huruf kapital.',
        hint:'Pilih kalimat yang memakai huruf kapital dan tanda tanya.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 5 • KALIMAT AJAKAN',
        title:'Kalimat yang mengajak teman bermain adalah ...',
        passage:'Kamu ingin mengajak teman bermain bersama di halaman sekolah.',
        scene:'👧🏻 🙋🏻‍♂️ ⚽',
        sceneLabel:'Mengajak teman bermain bersama',
        options:[
          'Aku bermain di halaman sekolah kemarin.',
          'Mengapa kamu tidak bermain?',
          'Ayo, kita bermain bersama di halaman sekolah!',
          'Halaman sekolah sangat luas.'
        ],
        answer:2,
        explain:'Ya! Kata “Ayo” menunjukkan ajakan untuk melakukan sesuatu bersama.',
        hint:'Cari kalimat yang menggunakan kata ajakan.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 6 • SIKAP SAAT BERMAIN',
        title:'Sikap baik saat bermain ditunjukkan oleh nomor ...',
        passage:'(1) Menunggu giliran. (2) Mengejek teman yang kalah. (3) Mengikuti aturan permainan. (4) Memaksakan kehendak agar selalu menang.',
        scene:'🎲 👦🏻 👧🏽 ⭐',
        sceneLabel:'Bermain dengan tertib dan gembira',
        options:[
          '(1) dan (2)',
          '(1) dan (3)',
          '(2) dan (4)',
          '(3) dan (4)'
        ],
        answer:1,
        explain:'Tepat! Menunggu giliran dan mengikuti aturan membuat permainan menyenangkan.',
        hint:'Pilih dua tindakan yang menghargai teman dan aturan.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 7 • MAKNA KATA',
        title:'Apa arti kata “erat” pada kalimat ini?',
        passage:'“Persahabatan Nisa dan Riko semakin erat karena selalu saling membantu.”',
        scene:'✏️ 🤝 💛',
        sceneLabel:'Persahabatan yang semakin dekat',
        options:[
          'Mudah terpisah',
          'Sering bertengkar',
          'Semakin dekat dan akrab',
          'Jarang bertemu'
        ],
        answer:2,
        explain:'Benar! Persahabatan yang erat berarti hubungan mereka semakin dekat dan akrab.',
        hint:'Nisa dan Riko sering saling membantu. Bagaimana hubungan mereka?'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 8 • MENGHARGAI PENDAPAT',
        title:'Apa sikap terbaik saat berbeda pendapat?',
        passage:'Rina ingin memakai gambar bunga untuk poster. Sinta mengusulkan gambar pohon.',
        scene:'🌸 🖼️ 🌳',
        sceneLabel:'Dua teman menyampaikan ide',
        options:[
          'Mendengarkan pendapat Sinta dan mendiskusikan pilihan terbaik',
          'Memaksa Sinta mengikuti pendapat Rina',
          'Meninggalkan kelompok karena tidak setuju',
          'Mengejek gambar yang diusulkan Sinta'
        ],
        answer:0,
        explain:'Bagus! Kita perlu mendengarkan pendapat teman dan berdiskusi untuk mencari pilihan terbaik.',
        hint:'Dalam kelompok, semua anggota perlu didengarkan.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 9 • PERCAYA DIRI',
        title:'Apa arti percaya diri?',
        passage:'Dimas merasa gugup sebelum lomba membaca puisi. Ia tetap berlatih dan berani tampil.',
        scene:'🎤 👦🏻 🌟',
        sceneLabel:'Berani tampil membaca puisi',
        options:[
          'Merasa diri paling hebat daripada orang lain',
          'Tidak mau menerima saran orang lain',
          'Selalu meminta orang lain mengerjakan tugas',
          'Yakin terhadap kemampuan diri sendiri'
        ],
        answer:3,
        explain:'Tepat! Percaya diri berarti yakin terhadap kemampuan diri sendiri.',
        hint:'Dimas tetap berani mencoba meskipun merasa gugup.'
      },

      {
        stage:'quiz',
        type:'choice',
        kicker:'SOAL 10 • SIFAT RAMAH',
        title:'Orang yang ramah biasanya ...',
        passage:'Lala menyapa tetangga, tersenyum, dan senang membantu teman.',
        scene:'😊 👋 🧒🏻',
        sceneLabel:'Lala menyapa dan membantu teman',
        options:[
          'Suka membentak orang lain',
          'Tidak mau berbicara dengan siapa pun',
          'Bersikap baik dan menyenangkan saat berinteraksi',
          'Hanya bersikap baik kepada teman dekat'
        ],
        answer:2,
        explain:'Hebat! Orang ramah bersikap baik dan menyenangkan kepada orang lain.',
        hint:'Perhatikan cara Lala menyapa dan membantu orang lain.'
      },

      {
        stage:'bonus',
        type:'classify',
        kicker:'GAME BONUS 1 • PILIH KALIMAT',
        title:'Masukkan kalimat ke kotak yang tepat!',
        desc:'Baca setiap kartu. Pilih apakah kalimat itu merupakan ajakan atau bukan ajakan.',
        scene:'📣 💬 🎈',
        sceneLabel:'Ayo kenali kalimat ajakan',
        labels:['📣 Kalimat ajakan','💬 Bukan ajakan'],
        kinds:['invite','not-invite'],
        items:[
          {
            text:'Ayo, kita bermain bersama!',
            kind:'invite',
            why:'Kata “Ayo” menunjukkan ajakan.'
          },
          {
            text:'Aku membawa dua pensil.',
            kind:'not-invite',
            why:'Kalimat ini hanya memberi informasi.'
          },
          {
            text:'Mari, kita membersihkan kelas bersama-sama!',
            kind:'invite',
            why:'Kata “Mari” menunjukkan ajakan.'
          }
        ],
        hint:'Kalimat ajakan biasanya memakai kata ayo atau mari.'
      },

      {
        stage:'bonus',
        type:'sequence',
        kicker:'GAME BONUS 2 • SUSUN CERITA',
        title:'Susun persiapan Dimas sebelum lomba!',
        desc:'Ketuk kartu dari kejadian pertama sampai terakhir.',
        scene:'🎤 🏅 📖',
        sceneLabel:'Dimas berlatih untuk lomba membaca puisi',
        items:[
          'Dimas berhasil membaca puisi dengan baik.',
          'Dimas merasa gugup karena belum pernah ikut lomba.',
          'Dimas berlatih di rumah dan meminta masukan dari kakaknya.'
        ],
        correct:[1,2,0],
        explain:'Urutan yang benar: Dimas gugup, lalu berlatih, kemudian tampil membaca puisi.',
        hint:'Mulailah dari perasaan Dimas sebelum berlatih.'
      },

      {
        stage:'bonus',
        type:'choice',
        kicker:'GAME BONUS 3 • KATA PENYEMANGAT',
        title:'Pilih kalimat penyemangat terbaik!',
        desc:'Temanmu akan mengikuti lomba membaca puisi. Apa yang sebaiknya kamu katakan?',
        scene:'👏 🌈 🧒🏻',
        sceneLabel:'Memberi semangat kepada teman',
        options:[
          'Jangan sampai kamu kalah, ya!',
          'Sepertinya kamu tidak akan menang.',
          'Semangat! Berusahalah sebaik mungkin. Kami mendukungmu!',
          'Kalau gagal, jangan ikut lomba lagi.'
        ],
        answer:2,
        explain:'Betul! Kalimat itu memberi semangat dan dukungan kepada teman.',
        hint:'Pilih kalimat yang membuat teman merasa didukung.'
      }
    ]
  },

  pancasila: {
    title: 'Kampung Rukun',
    label: 'PENDIDIKAN PANCASILA',
    emoji: '🏡',

    intro: 'Bantu warga membangun kampung yang rukun. Selesaikan misi tentang keberagaman, denah, aturan, hak, dan kewajiban.',

    steps: [
      {
        type:'choice',
        kicker:'MISI 1 • MENGHARGAI PERBEDAAN',
        title:'Ardi dan Lina adalah teman.',
        desc:'Ardi berasal dari suku Jawa dan beragama Islam. Lina berasal dari suku Batak dan beragama Kristen. Apa sikap yang tepat?',
        options:[
          'Menolak bermain bersama Lina',
          'Tetap berteman dan saling menghormati',
          'Memaksa Lina mengikuti agama Ardi'
        ],
        answer:1,
        explain:'Tepat! Kita tetap berteman dan menghormati perbedaan suku serta agama.',
        hint:'Perbedaan bukan alasan untuk menjauhi teman.'
      },

      {
        type:'choice',
        kicker:'MISI 2 • MAKHLUK SOSIAL',
        title:'Mengapa manusia disebut makhluk sosial?',
        desc:'Pilih jawaban yang paling tepat.',
        options:[
          'Karena manusia tidak membutuhkan siapa pun',
          'Karena manusia membutuhkan bantuan orang lain dan dapat bekerja sama',
          'Karena manusia harus selalu bekerja sendiri'
        ],
        answer:1,
        explain:'Benar! Manusia saling membutuhkan dan hidup berdampingan dengan orang lain.',
        hint:'Pikirkan kegiatan gotong royong dan saling membantu.'
      },

      {
        type:'choice',
        kicker:'MISI 3 • LINGKUNGAN TEMPAT TINGGAL',
        title:'Susun wilayah dari kecil ke besar!',
        desc:'Pilih urutan wilayah tempat tinggal yang benar.',
        options:[
          'RT → RW → desa/kelurahan → kecamatan',
          'Kecamatan → RW → RT → desa',
          'RW → RT → kecamatan → desa'
        ],
        answer:0,
        explain:'Tepat! Urutannya dimulai dari RT, RW, desa/kelurahan, lalu kecamatan.',
        hint:'Mulai dari lingkungan yang paling dekat dengan rumah.'
      },

      {
        type:'map',
        kicker:'MISI 4 • MEMBACA DENAH',
        title:'Bantu warga menemukan tempat!',
        desc:'Perhatikan denah kampung. Bangunan yang tepat di sebelah timur Taman adalah ...',
        answer:'Masjid',
        explain:'Benar! Pada denah, Masjid berada di sebelah kanan atau timur Taman.',
        hint:'Timur berada di sebelah kanan jika utara berada di atas.'
      },

      {
        type:'choice',
        kicker:'MISI 5 • KERJA SAMA WARGA',
        title:'Warga ingin selokan bersih.',
        desc:'Kegiatan apa yang menunjukkan kerja sama antarwarga?',
        options:[
          'Bergotong royong membersihkan selokan',
          'Membuang sampah di depan rumah tetangga',
          'Mengganggu tetangga yang beristirahat'
        ],
        answer:0,
        explain:'Bagus! Gotong royong adalah contoh kerja sama antarwarga.',
        hint:'Pilih kegiatan yang dilakukan bersama untuk kebaikan lingkungan.'
      },

      {
        type:'choice',
        kicker:'MISI 6 • ATURAN TERTULIS',
        title:'Manakah contoh aturan tertulis?',
        desc:'Pilih aturan yang ditulis dan dapat dibaca oleh siswa.',
        options:[
          'Tata tertib sekolah yang ditempel di dinding',
          'Kebiasaan menyapa tetangga',
          'Kebiasaan mengucapkan terima kasih'
        ],
        answer:0,
        explain:'Benar! Tata tertib sekolah merupakan aturan tertulis.',
        hint:'Cari aturan yang dibuat dalam bentuk tulisan.'
      },

      {
        type:'classify',
        kicker:'MISI 7 • HAK ATAU KEWAJIBAN',
        title:'Pasangkan dengan tepat!',
        desc:'Pilih apakah pernyataan pada kartu termasuk hak atau kewajiban.',
        items:[
          {
            text:'Mendapat pelajaran dari guru.',
            kind:'right',
            why:'Mendapat pelajaran merupakan hak siswa.'
          },
          {
            text:'Melaksanakan piket kelas.',
            kind:'duty',
            why:'Piket kelas merupakan kewajiban siswa.'
          },
          {
            text:'Mendapat lingkungan yang aman.',
            kind:'right',
            why:'Lingkungan aman dan nyaman merupakan hak.'
          }
        ],
        hint:'Hak adalah sesuatu yang kita terima. Kewajiban adalah sesuatu yang harus dilakukan.'
      },

      {
        type:'choice',
        kicker:'MISI 8 • ATURAN SEKOLAH',
        title:'Bel masuk sekolah sudah berbunyi.',
        desc:'Apa yang sebaiknya dilakukan siswa?',
        options:[
          'Tetap bermain di halaman',
          'Segera masuk kelas dengan tertib',
          'Berlari keluar dari sekolah'
        ],
        answer:1,
        explain:'Hebat! Mematuhi aturan membuat kegiatan belajar tertib dan nyaman.',
        hint:'Pilih tindakan yang menunjukkan kepatuhan pada aturan sekolah.'
      }
    ]
  }
};

// ========================================
// NAVIGASI HALAMAN
// ========================================

function showScreen(name){
  screens.forEach(s => {
    const screen = $(`#screen-${s}`);
    if (screen) screen.classList.toggle('active', s === name);
  });

  window.scrollTo({top:0,behavior:'smooth'});
}

function setGateState(){
  const b = $('#doneBahasa').checked;
  const p = $('#donePancasila').checked;

  $('#statusBahasa').textContent = b ? 'Selesai ✓' : 'Belum';
  $('#statusPancasila').textContent = p ? 'Selesai ✓' : 'Belum';

  $('#unlockButton').disabled = !(b && p);

  $('#unlockButton').innerHTML = b && p
    ? 'Buka permainan <span>🎮</span>'
    : 'Buka permainan <span>🔒</span>';
}

// ========================================
// MULAI PERMAINAN
// ========================================

function startMission(subject){
  currentSubject = subject;
  currentStep = 0;
  score = 0;
  correctAnswers = 0;
  selectedAnswer = null;
  selectedClass = null;
  sequencePicks = [];
  hintUsed = false;

  renderStep();
  showScreen('game');
}

// ========================================
// TAMPILKAN SOAL
// ========================================

function renderStep(){
  const mission = missions[currentSubject];
  const step = mission.steps[currentStep];

  selectedAnswer = null;
  selectedClass = null;
  sequencePicks = [];
  hintUsed = false;

  const isBahasa = currentSubject === 'bahasa';
  const isQuiz = isBahasa && step.stage === 'quiz';
  const isBonus = isBahasa && step.stage === 'bonus';

  const quizIndex = currentStep + 1;
  const bonusIndex = currentStep - 10 + 1;

  const phaseTotal = isQuiz
    ? 10
    : (isBonus ? mission.steps.length - 10 : mission.steps.length);

  $('#gameSubjectLabel').textContent = isQuiz
    ? 'SOAL ABC • BAHASA INDONESIA'
    : (isBonus ? 'GAME BONUS • DETEKTIF KATA' : mission.label);

  $('#liveScore').textContent = score;

  $('#gameProgressBar').style.width =
    `${((isQuiz ? quizIndex : (isBonus ? bonusIndex : currentStep + 1)) / phaseTotal) * 100}%`;

  $('#gameProgressText').textContent = isQuiz
    ? `Soal ${quizIndex} dari 10`
    : (isBonus
      ? `Game bonus ${bonusIndex} dari ${phaseTotal}`
      : `Misi ${currentStep + 1} dari ${mission.steps.length}`);

  $('#gameFeedback').textContent = '';
  $('#gameFeedback').className = 'game-feedback';

  $('#hintButton').disabled = false;
  $('#hintButton').textContent = '💡 Petunjuk';

  $('#checkButton').disabled = true;
  $('#checkButton').dataset.answered = '';
  $('#checkButton').dataset.classifyDone = '';
  $('#checkButton').dataset.transition = '';
  $('#checkButton').textContent = 'Periksa jawaban →';

  let html = '';

  if (step.scene) {
    html += `
      <div class="kid-scene">
        <div class="kid-scene-emoji">${step.scene}</div>
        <div class="kid-scene-caption">${step.sceneLabel || 'Ayo belajar sambil bermain!'}</div>
        <span class="scene-sparkle sparkle-one">✦</span>
        <span class="scene-sparkle sparkle-two">★</span>
      </div>
    `;
  }

  html += `
    <span class="challenge-kicker">${step.kicker}</span>
    <h2 class="challenge-title">${step.title}</h2>
  `;

  if (step.passage) {
    html += `
      <div class="reading-snippet">
        <strong>📖 Bacaan singkat</strong>
        <p>${step.passage}</p>
      </div>
    `;
  }

  if (step.desc) {
    html += `<p class="challenge-desc">${step.desc}</p>`;
  }

  if(step.type === 'choice'){
    html += `
      <div class="choice-grid">
        ${step.options.map((o,i) => `
          <button class="choice-button" data-choice="${i}">
            <span class="choice-letter">${'ABCD'[i]}</span>
            <span>${o}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  else if(step.type === 'classify'){
    const firstLabel = step.labels
      ? step.labels[0]
      : (currentSubject === 'bahasa' ? '🔎 Fakta' : '🎁 Hak');

    const secondLabel = step.labels
      ? step.labels[1]
      : (currentSubject === 'bahasa' ? '💭 Pendapat' : '🧹 Kewajiban');

    const firstKind = step.kinds
      ? step.kinds[0]
      : (currentSubject === 'bahasa' ? 'fact' : 'right');

    const secondKind = step.kinds
      ? step.kinds[1]
      : (currentSubject === 'bahasa' ? 'opinion' : 'duty');

    html += `
      <div class="classify-area">
        <div class="classify-card" id="classifyCard" data-index="0">
          ${step.items[0].text}
        </div>

        <button class="bucket-button ${firstKind}" data-kind="${firstKind}">
          ${firstLabel}
        </button>

        <button class="bucket-button ${secondKind}" data-kind="${secondKind}">
          ${secondLabel}
        </button>
      </div>

      <p class="map-caption" id="classifyProgress">
        Kartu 1 dari ${step.items.length}
      </p>
    `;
  }

  else if(step.type === 'sequence'){
    html += `
      <div class="sequence-list">
        ${step.items.map((o,i) => `
          <button class="sequence-choice" data-sequence="${i}">
            <span class="sequence-num">${i+1}</span>
            <span>${o}</span>
          </button>
        `).join('')}
      </div>

      <div class="sequence-result" id="sequenceResult">
        Urutan pilihan: belum ada. Ketuk 3 kartu sesuai urutan cerita.
      </div>
    `;
  }

  else if(step.type === 'map'){
    html += `
      <div class="map-board">
        <div class="map-cell">
          <span><span class="map-emoji">🏫</span>Sekolah</span>
        </div>

        <div class="map-cell highlight">
          <span><span class="map-emoji">🌳</span>Taman</span>
        </div>

        <div class="map-cell">
          <span><span class="map-emoji">🕌</span>Masjid</span>
        </div>

        <div class="map-cell">
          <span><span class="map-emoji">🏠</span>Rumah</span>
        </div>

        <div class="map-cell">
          <span><span class="map-emoji">🚩</span>Pos ronda</span>
        </div>

        <div class="map-cell">
          <span><span class="map-emoji">🏥</span>Puskesmas</span>
        </div>
      </div>

      <p class="map-caption">⬆️ Utara di atas • Timur di kanan</p>

      <div class="choice-grid" style="margin-top:14px">
        ${['Sekolah','Masjid','Rumah'].map((o,i) => `
          <button class="choice-button" data-choice="${o}">
            <span class="choice-letter">${'ABC'[i]}</span>
            <span>${o}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  $('#gameCard').innerHTML = html;

  $('#gameCard').querySelectorAll('[data-choice]').forEach(btn => {
    btn.addEventListener('click', () => selectChoice(btn));
  });

  $('#gameCard').querySelectorAll('[data-kind]').forEach(btn => {
    btn.addEventListener('click', () => classifyItem(btn.dataset.kind));
  });

  $('#gameCard').querySelectorAll('[data-sequence]').forEach(btn => {
    btn.addEventListener('click', () => pickSequence(Number(btn.dataset.sequence),btn));
  });
}

// ========================================
// PILIH JAWABAN
// ========================================

function selectChoice(btn){
  $('#gameCard').querySelectorAll('[data-choice]').forEach(b => {
    b.classList.remove('selected');
  });

  btn.classList.add('selected');
  selectedAnswer = btn.dataset.choice;
  $('#checkButton').disabled = false;
}

// ========================================
// GAME KLASIFIKASI KARTU
// ========================================

function classifyItem(kind){
  const step = missions[currentSubject].steps[currentStep];
  const card = $('#classifyCard');
  const idx = Number(card.dataset.index || 0);
  const item = step.items[idx];

  const buttons = [...$('#gameCard').querySelectorAll('[data-kind]')];

  buttons.forEach(button => {
    button.classList.remove('answer-correct','answer-wrong');
  });

  const chosenButton = buttons.find(button => button.dataset.kind === kind);
  const correctButton = buttons.find(button => button.dataset.kind === item.kind);
  const feedback = $('#gameFeedback');

  if(kind === item.kind){
    score += 10;
    correctAnswers++;

    playCorrectSound();

    correctButton?.classList.add('answer-correct');

    feedback.textContent = `🎉 Benar! ${item.why}`;
    feedback.className = 'game-feedback good';
  }

  else {
    chosenButton?.classList.add('answer-wrong');
    correctButton?.classList.add('answer-correct');

    feedback.textContent = `Belum tepat. ${item.why}`;
    feedback.className = 'game-feedback bad';
  }

  $('#liveScore').textContent = score;

  const next = idx + 1;

  if(next < step.items.length){
    card.dataset.index = next;
    card.textContent = step.items[next].text;

    $('#classifyProgress').textContent =
      `Kartu ${next + 1} dari ${step.items.length}`;
  }

  else {
    card.dataset.index = step.items.length;
    card.textContent = '🎉 Semua kartu sudah diperiksa!';

    $('#classifyProgress').textContent = 'Selesai!';

    buttons.forEach(button => button.disabled = true);

    $('#checkButton').disabled = false;
    $('#checkButton').textContent = 'Lanjutkan →';
    $('#checkButton').dataset.classifyDone = 'yes';
  }
}

// ========================================
// GAME MENYUSUN CERITA
// ========================================

function pickSequence(n,btn){
  if(sequencePicks.includes(n)) return;

  sequencePicks.push(n);
  btn.classList.add('picked');

  btn.querySelector('.sequence-num').textContent = sequencePicks.length;

  $('#sequenceResult').textContent =
    `Urutan pilihan: ${sequencePicks.map(i => i + 1).join(' → ')}`;

  if(sequencePicks.length === 3){
    $('#checkButton').disabled = false;
  }
}

// ========================================
// SELESAI 10 SOAL BAHASA INDONESIA
// ========================================

function showQuizComplete() {
  $('#gameSubjectLabel').textContent = '10 SOAL SELESAI • GAME BONUS';
  $('#gameProgressBar').style.width = '100%';
  $('#gameProgressText').textContent = 'Hebat! Semua soal ABC selesai.';

  $('#gameCard').innerHTML = `
    <div class="bonus-unlock">
      <div class="bonus-unlock-art">🎉 🕵️‍♀️ ⭐</div>

      <span class="challenge-kicker">KAMU BERHASIL!</span>

      <h2 class="challenge-title">10 soal sudah selesai!</h2>

      <p class="challenge-desc">
        Hebat sekali! Sekarang waktunya bermain.
        Selesaikan 3 game bonus untuk mengumpulkan lebih banyak bintang.
      </p>

      <div class="bonus-reward">
        🔓 <strong>Game Detektif Kata terbuka!</strong>
      </div>
    </div>
  `;

  $('#gameFeedback').textContent =
    'Tarik napas, minum sedikit air, lalu siap-siap bermain!';

  $('#gameFeedback').className = 'game-feedback good';

  $('#hintButton').disabled = true;
  $('#checkButton').disabled = false;
  $('#checkButton').textContent = 'Mulai game bonus →';

  $('#checkButton').dataset.transition = 'bonus';
  $('#checkButton').dataset.answered = '';
}

function startBonusGame() {
  currentStep = 10;
  renderStep();
}

// ========================================
// PERIKSA JAWABAN
// ========================================

function checkAnswer(){
  const step = missions[currentSubject].steps[currentStep];

  if(step.type === 'classify'){
    if($('#checkButton').dataset.classifyDone === 'yes'){
      advanceStep();
    }
    return;
  }

  let isCorrect = false;

  if(step.type === 'choice'){
    isCorrect = Number(selectedAnswer) === step.answer;
  }

  if(step.type === 'map'){
    isCorrect = selectedAnswer === step.answer;
  }

  if(step.type === 'sequence'){
    isCorrect =
      sequencePicks.length === step.correct.length &&
      sequencePicks.every((value,index) => value === step.correct[index]);
  }

  const feedback = $('#gameFeedback');

  if(isCorrect){
    score += 10;
    correctAnswers++;

    playCorrectSound();

    feedback.textContent =
      `🎉 Tepat sekali! ${step.explain || 'Jawaban kamu benar!'}`;

    feedback.className = 'game-feedback good';
  }

  else {
    feedback.textContent =
      `Belum tepat. ${step.explain || 'Coba ingat kembali petunjuknya, ya!'}`;

    feedback.className = 'game-feedback bad';
  }

  $('#liveScore').textContent = score;

  // Warna hijau untuk jawaban benar.
  // Warna merah untuk jawaban yang dipilih tetapi salah.

  if(step.type === 'choice' || step.type === 'map'){
    const choices = $('#gameCard').querySelectorAll('[data-choice]');

    choices.forEach(button => {
      const isCorrectOption = step.type === 'choice'
        ? Number(button.dataset.choice) === step.answer
        : button.dataset.choice === step.answer;

      const isSelected = button.classList.contains('selected');

      button.disabled = true;

      if(isCorrectOption){
        button.classList.add('correct');
      }

      if(isSelected && !isCorrect){
        button.classList.add('wrong');
      }
    });
  }

  if(step.type === 'sequence'){
    $('#gameCard').querySelectorAll('[data-sequence]').forEach(button => {
      button.disabled = true;

      if(isCorrect){
        button.classList.add('correct-sequence');
      }
    });
  }

  $('#checkButton').disabled = false;
  $('#checkButton').textContent = 'Lanjutkan →';

  $('#hintButton').disabled = true;
  $('#checkButton').dataset.answered = 'yes';
}

// ========================================
// LANJUT KE SOAL BERIKUTNYA
// ========================================

function advanceStep(){
  $('#checkButton').dataset.answered = '';
  $('#checkButton').dataset.classifyDone = '';

  if(currentSubject === 'bahasa' && currentStep === 9){
    showQuizComplete();
    return;
  }

  if(currentStep < missions[currentSubject].steps.length - 1){
    currentStep++;
    renderStep();
  }

  else {
    showResult();
  }
}

// ========================================
// HASIL PERMAINAN
// ========================================

function showResult(){
  const total = missions[currentSubject].steps.reduce(
    (sum,step) => sum + (step.type === 'classify' ? step.items.length : 1),
    0
  );

  const percent = Math.round((correctAnswers / total) * 100);
  const stars = percent >= 85 ? 3 : percent >= 60 ? 2 : 1;

  completed[currentSubject] = true;

  $('#resultEmoji').textContent =
    stars === 3 ? '🏆' : stars === 2 ? '🌟' : '💪';

  $('#resultTitle').textContent =
    stars === 3 ? 'Detektif hebat!' : 'Misi berhasil!';

  $('#resultMessage').textContent =
    stars === 3
      ? 'Kamu menyelesaikan misi dengan sangat baik!'
      : stars === 2
        ? 'Bagus! Terus berlatih agar makin hebat.'
        : 'Kamu sudah berani mencoba. Ayo belajar lagi!';

  $('#resultStars').textContent =
    '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

  $('#finalScore').textContent = score;
  $('#correctCount').textContent = correctAnswers;
  $('#challengeCount').textContent = total;
  $('#accuracyCount').textContent = `${percent}%`;

  showScreen('result');
}

// ========================================
// PETUNJUK SOAL
// ========================================

function showHint(){
  const step = missions[currentSubject].steps[currentStep];

  $('#gameFeedback').textContent =
    `💡 Petunjuk: ${step.hint}`;

  $('#gameFeedback').className = 'game-feedback';

  hintUsed = true;

  $('#hintButton').textContent = 'Petunjuk dibuka ✓';
  $('#hintButton').disabled = true;
}

// ========================================
// AKTIFKAN STYLE DAN TOMBOL
// ========================================

installAnswerFeedbackStyles();

$('#startButton').addEventListener('click',() => showScreen('subjects'));

const homeNote = $('.how-card p');

if(homeNote){
  homeNote.textContent =
    'Pilih Bahasa Indonesia untuk mengerjakan 10 soal pilihan ganda terlebih dahulu. Setelah itu, game bonus akan terbuka. Pendidikan Pancasila memiliki misi permainan tersendiri.';
}

const bahasaCount = $('.bahasa-mission .mission-footer span');

if(bahasaCount){
  bahasaCount.textContent = '10 soal + 3 game bonus';
}

const bahasaDesc = $('.bahasa-mission .mission-body p');

if(bahasaDesc){
  bahasaDesc.textContent =
    'Kerjakan 10 soal pilihan ganda, lalu lanjutkan dengan 3 game detektif kata.';
}

$('#homeButton').addEventListener('click',() => showScreen('home'));

$('#brandHome').addEventListener('click',e => {
  e.preventDefault();
  showScreen('home');
});

$('#backHome').addEventListener('click',() => showScreen('home'));
$('#backGate').addEventListener('click',() => showScreen('home'));

$('#doneBahasa').addEventListener('change',setGateState);
$('#donePancasila').addEventListener('change',setGateState);

$('#unlockButton').addEventListener('click',() => showScreen('subjects'));

document.querySelectorAll('[data-subject]').forEach(btn => {
  btn.addEventListener('click',() => startMission(btn.dataset.subject));
});

$('#exitGame').addEventListener('click',() => showScreen('subjects'));

$('#hintButton').addEventListener('click',showHint);

$('#checkButton').addEventListener('click',() => {
  if($('#checkButton').dataset.transition === 'bonus'){
    $('#checkButton').dataset.transition = '';
    startBonusGame();
    return;
  }

  if($('#checkButton').dataset.answered === 'yes'){
    advanceStep();
    return;
  }

  checkAnswer();
});

$('#replayButton').addEventListener('click',() => startMission(currentSubject));

$('#chooseOtherButton').addEventListener('click',() => showScreen('subjects'));

setGateState();
