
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
// BUNYI KEMENANGAN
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

      oscillator.type = 'sine';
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

  if (audio.state === 'suspended') {
    audio.resume().then(playNotes).catch(() => audio.close());
  } else {
    playNotes();
  }
}

// ========================================
// STYLE JAWABAN DAN BACAAN
// ========================================

function installAnswerFeedbackStyles() {
  if (document.getElementById('answer-feedback-styles')) return;

  const style = document.createElement('style');
  style.id = 'answer-feedback-styles';

  style.textContent = `
    .choice-button.correct {
      border: 2px solid #16a34a !important;
      background: #dcfce7 !important;
      color: #14532d !important;
      box-shadow: 0 0 0 3px rgba(34,197,94,.13);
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
    }

    .bucket-button.answer-wrong {
      border: 2px solid #fb7185 !important;
      background: #fff1f2 !important;
      color: #9f1239 !important;
    }

    .reading-snippet {
      margin: 16px 0 20px;
      padding: 17px 19px;
      background: linear-gradient(135deg,#f0f7ff,#f8f4ff);
      border: 1px solid #dce7ff;
      border-left: 6px solid #7666f2;
      border-radius: 17px;
      color: #383653;
      font-size: 17px;
      line-height: 1.7;
    }

    .reading-snippet strong {
      display: block;
      margin-bottom: 7px;
      color: #6257c9;
      font-size: 15px;
    }

    .reading-snippet p {
      margin: 0;
    }

    @keyframes answerPop {
      0% { transform: scale(1); }
      55% { transform: scale(1.025); }
      100% { transform: scale(1); }
    }

    @media(max-width:760px) {
      .reading-snippet {
        font-size: 15px;
        padding: 14px;
      }
    }
  `;

  document.head.appendChild(style);
}

// ========================================
// DATA SOAL
// ========================================

const missions = {

  // ======================================
  // BAHASA INDONESIA
  // ======================================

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
        options:[
          'Ibu',
          'Menyiram',
          'Tanaman',
          'Halaman'
        ],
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

  // ======================================
  // PENDIDIKAN PANCASILA
  // 10 SOAL DENGAN BACAAN TERLEBIH DAHULU
  // ======================================

  pancasila: {
    title: 'Kampung Rukun',
    label: 'PENDIDIKAN PANCASILA',
    emoji: '🏡',

    intro: 'Selesaikan 10 tantangan tentang identitas, keberagaman, lingkungan, aturan, hak, dan kewajiban.',

    steps: [

      {
        type:'choice',
        kicker:'SOAL 1 • IDENTITAS DIRI',
        passage:'Dinda memperkenalkan dirinya kepada teman baru. Ia menyebutkan nama lengkap, usia, tempat tinggal, dan kegemarannya. Teman-temannya jadi lebih mudah mengenal Dinda.',
        scene:'👧🏻 🪪 🌟',
        sceneLabel:'Dinda sedang memperkenalkan diri',
        title:'Apa manfaat Dinda menyampaikan identitas dirinya?',
        options:[
          'Membantu orang lain mengenal dirinya',
          'Membuat dirinya tidak membutuhkan teman',
          'Membuatnya boleh mengejek orang lain',
          'Menjadikannya lebih hebat daripada teman-temannya'
        ],
        answer:0,
        explain:'Benar! Identitas diri membantu orang lain mengetahui dan mengenal diri kita.',
        hint:'Pikirkan tujuan seseorang menyebutkan nama, usia, dan kegemarannya.'
      },

      {
        type:'choice',
        kicker:'SOAL 2 • MENGHARGAI PERBEDAAN',
        passage:'Ardi berasal dari suku Jawa dan beragama Islam. Lina berasal dari suku Batak dan beragama Kristen. Mereka mendapat tugas kelompok yang harus diselesaikan bersama.',
        scene:'👦🏻 🤝 👧🏻',
        sceneLabel:'Ardi dan Lina bekerja sama',
        title:'Tindakan apa yang paling tepat dilakukan Ardi?',
        options:[
          'Meminta Lina mengikuti kebiasaan Ardi',
          'Memilih teman kelompok yang sukunya sama',
          'Bekerja sama dan menghormati perbedaan Lina',
          'Tidak mengajak Lina karena agamanya berbeda'
        ],
        answer:2,
        explain:'Tepat! Perbedaan suku dan agama tidak menghalangi kita untuk berteman dan bekerja sama.',
        hint:'Perbedaan bukan alasan untuk menjauhi atau membeda-bedakan teman.'
      },

      {
        type:'choice',
        kicker:'SOAL 3 • MANUSIA SEBAGAI MAKHLUK SOSIAL',
        passage:'Kelas 3 mendapat tugas membuat hiasan untuk ruang kelas. Nia menyiapkan kertas, Danu menggunting pola, dan Sari menempelkan hasilnya. Mereka saling membantu sampai pekerjaan selesai.',
        scene:'✂️ 🎨 🤝',
        sceneLabel:'Anak-anak menyelesaikan tugas bersama',
        title:'Perilaku apa yang menunjukkan bahwa manusia adalah makhluk sosial?',
        options:[
          'Mengerjakan semua tugas sendiri dan menolak bantuan',
          'Saling membutuhkan serta bekerja sama',
          'Menghindari teman ketika mendapat tugas',
          'Menyerahkan seluruh pekerjaan kepada satu orang'
        ],
        answer:1,
        explain:'Hebat! Manusia disebut makhluk sosial karena saling membutuhkan dan dapat bekerja sama.',
        hint:'Perhatikan bagaimana anak-anak membagi tugas dan saling membantu.'
      },

      {
        type:'choice',
        kicker:'SOAL 4 • PEMIMPIN LINGKUNGAN',
        passage:'Warga dari beberapa RT ingin mengadakan kerja bakti bersama. Mereka perlu menyampaikan rencana tersebut kepada orang yang memimpin dan mengoordinasikan lingkungan RW.',
        scene:'🏘️ 🗣️ 👨🏻‍💼',
        sceneLabel:'Warga sedang bermusyawarah',
        title:'Kepada siapa warga dapat menyampaikan rencana tersebut?',
        options:[
          'Kepala sekolah',
          'Ketua RW',
          'Camat',
          'Ketua kelas'
        ],
        answer:1,
        explain:'Benar! Ketua RW memimpin dan mengoordinasikan warga dalam satu wilayah RW.',
        hint:'Wilayah RW terdiri atas beberapa RT.'
      },

      {
        type:'choice',
        kicker:'SOAL 5 • SUSUNAN WILAYAH',
        passage:'Rafa sedang belajar mengenal lingkungan tempat tinggalnya. Gurunya menjelaskan bahwa wilayah tempat tinggal tersusun dari lingkungan kecil menuju wilayah yang lebih luas.',
        scene:'🏠 🏘️ 🏙️',
        sceneLabel:'Mengenal lingkungan tempat tinggal',
        title:'Urutan wilayah dari yang paling kecil hingga lebih luas adalah ...',
        options:[
          'RT → RW → desa/kelurahan → kecamatan',
          'RW → RT → kecamatan → desa/kelurahan',
          'Kecamatan → RT → RW → desa/kelurahan',
          'Desa/kelurahan → kecamatan → RT → RW'
        ],
        answer:0,
        explain:'Tepat! Urutannya adalah RT, RW, desa atau kelurahan, kemudian kecamatan.',
        hint:'Mulailah dari lingkungan tetangga yang paling dekat dengan rumah.'
      },

      {
        type:'choice',
        kicker:'SOAL 6 • GOTONG ROYONG',
        passage:'Pada hari Minggu, warga berkumpul membersihkan selokan yang tersumbat. Ada yang menyapu, mengangkat sampah, dan mengumpulkan daun kering. Semua warga ikut membantu sesuai kemampuannya.',
        scene:'🧹 🏡 🌳',
        sceneLabel:'Warga membersihkan lingkungan bersama',
        title:'Apa manfaat utama kegiatan yang dilakukan warga?',
        options:[
          'Pekerjaan menjadi tanggung jawab ketua RT saja',
          'Warga tidak perlu menjaga kebersihan lagi',
          'Pekerjaan lebih ringan dan lingkungan menjadi bersih',
          'Setiap warga dapat menghindari tugasnya'
        ],
        answer:2,
        explain:'Betul! Gotong royong meringankan pekerjaan dan membuat lingkungan lebih bersih.',
        hint:'Bayangkan jika pekerjaan membersihkan selokan dilakukan bersama-sama.'
      },

      {
        type:'map',
        kicker:'SOAL 7 • MEMBACA DENAH',
        passage:'Perhatikan denah Kampung Rukun. Pada baris atas, Taman berada di sebelah kiri Sekolah dan Masjid berada di sebelah kanan Sekolah. Arah utara ditunjukkan ke bagian atas denah.',
        scene:'🧭 🏫 🌳',
        sceneLabel:'Arah mata angin membantu membaca denah',
        title:'Bangunan yang terletak tepat di sebelah timur Taman adalah ...',
        answer:'Sekolah',
        explain:'Benar! Sekolah berada di sebelah timur Taman. Timur berada di sebelah kanan jika utara berada di atas.',
        hint:'Timur berada di sebelah kanan. Perhatikan bangunan yang tepat di kanan Taman.'
      },

      {
        type:'choice',
        kicker:'SOAL 8 • ATURAN TERTULIS',
        passage:'Di dekat pintu kelas terdapat papan berisi tata tertib. Tulisan di papan itu antara lain datang tepat waktu, menjaga kebersihan, dan memakai seragam sesuai ketentuan.',
        scene:'🏫 📋 ✏️',
        sceneLabel:'Tata tertib dipasang di sekolah',
        title:'Mengapa tata tertib pada papan tersebut termasuk aturan tertulis?',
        options:[
          'Karena hanya disampaikan melalui kebiasaan',
          'Karena dibuat dan dapat dibaca dalam bentuk tulisan',
          'Karena hanya berlaku ketika kepala sekolah hadir',
          'Karena setiap siswa boleh mengubahnya sendiri'
        ],
        answer:1,
        explain:'Tepat! Aturan tertulis dibuat dalam bentuk tulisan sehingga dapat dibaca dan diketahui.',
        hint:'Perhatikan bahwa aturan tersebut tercantum pada sebuah papan.'
      },

      {
        type:'choice',
        kicker:'SOAL 9 • MEMATUHI ATURAN',
        passage:'Saat jam istirahat selesai, Rani melihat bungkus makanan di lantai kelas. Tidak ada guru di ruangan itu. Rani tetap mengambil bungkus tersebut dan membuangnya ke tempat sampah.',
        scene:'👧🏻 🗑️ 🌱',
        sceneLabel:'Rani menjaga kebersihan kelas',
        title:'Sikap Rani menunjukkan bahwa ia ...',
        options:[
          'Mematuhi aturan hanya saat diawasi',
          'Menjaga kebersihan karena takut dimarahi teman',
          'Memahami bahwa menaati aturan adalah tanggung jawab',
          'Ingin menghindari kegiatan belajar'
        ],
        answer:2,
        explain:'Hebat! Aturan perlu dipatuhi dengan kesadaran, bukan hanya ketika ada orang yang mengawasi.',
        hint:'Rani tetap melakukan hal yang benar meskipun tidak ada guru.'
      },

      {
        type:'choice',
        kicker:'SOAL 10 • HAK DAN KEWAJIBAN',
        passage:'Saat pelajaran berlangsung, guru menjelaskan materi dan memberi kesempatan kepada Rani untuk bertanya. Rani mendengarkan penjelasan dengan tertib dan mengerjakan tugas yang diberikan.',
        scene:'👩🏻‍🏫 📚 🙋🏻‍♀️',
        sceneLabel:'Kegiatan belajar di dalam kelas',
        title:'Manakah pasangan hak dan kewajiban Rani yang sesuai dengan cerita?',
        options:[
          'Hak: mengganggu teman. Kewajiban: bermain saat guru menjelaskan.',
          'Hak: memperoleh pelajaran. Kewajiban: mendengarkan guru dan mengerjakan tugas.',
          'Hak: meninggalkan kelas. Kewajiban: meminta teman mengerjakan tugas.',
          'Hak: tidak mengikuti pelajaran. Kewajiban: menerima hadiah.'
        ],
        answer:1,
        explain:'Luar biasa! Mendapat pelajaran merupakan hak siswa, sedangkan mendengarkan guru dan mengerjakan tugas merupakan kewajiban.',
        hint:'Hak adalah sesuatu yang kita terima. Kewajiban adalah sesuatu yang harus kita lakukan.'
      }
    ]
  }
};

// ========================================
// NAVIGASI HALAMAN
// ========================================

function showScreen(name){
  screens.forEach(s => {
    $(`#screen-${s}`).classList.toggle('active', s === name);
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
// BACAAAN SELALU DI ATAS PERTANYAAN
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
      : `Soal ${currentStep + 1} dari ${mission.steps.length}`);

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

  // Ilustrasi.
  if (step.scene) {
    html += `
      <div class="kid-scene">
        <div class="kid-scene-emoji">${step.scene}</div>
        <div class="kid-scene-caption">
          ${step.sceneLabel || 'Ayo belajar sambil bermain!'}
        </div>
        <span class="scene-sparkle sparkle-one">✦</span>
        <span class="scene-sparkle sparkle-two">★</span>
      </div>
    `;
  }

  // BACAAAN DITAMPILKAN TERLEBIH DAHULU.
  if (step.passage) {
    html += `
      <div class="reading-snippet">
        <strong>📖 BACAAN TERLEBIH DAHULU</strong>
        <p>${step.passage}</p>
      </div>
    `;
  }

  // PERTANYAAN MUNCUL SETELAH BACAAN.
  html += `
    <span class="challenge-kicker">${step.kicker || ''}</span>
    <h2 class="challenge-title">${step.title}</h2>
  `;

  if (step.desc) {
    html += `<p class="challenge-desc">${step.desc}</p>`;
  }

  // PILIHAN GANDA.
  if (step.type === 'choice') {
    html += `
      <div class="choice-grid">
        ${step.options.map((option, index) => `
          <button class="choice-button" data-choice="${index}">
            <span class="choice-letter">${'ABCD'[index]}</span>
            <span>${option}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  // GAME KLASIFIKASI.
  else if (step.type === 'classify') {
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

  // GAME MENYUSUN CERITA.
  else if (step.type === 'sequence') {
    html += `
      <div class="sequence-list">
        ${step.items.map((item, index) => `
          <button class="sequence-choice" data-sequence="${index}">
            <span class="sequence-num">${index + 1}</span>
            <span>${item}</span>
          </button>
        `).join('')}
      </div>

      <div class="sequence-result" id="sequenceResult">
        Urutan pilihan: belum ada. Ketuk kartu sesuai urutan cerita.
      </div>
    `;
  }

  // GAME MEMBACA DENAH.
  else if (step.type === 'map') {
    html += `
      <div class="map-board" aria-label="Denah Kampung Rukun">

        <div class="map-cell">
          <span><span class="map-emoji">🌳</span>Taman</span>
        </div>

        <div class="map-cell highlight">
          <span><span class="map-emoji">🏫</span>Sekolah</span>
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

      <p class="map-caption">
        ⬆️ Utara di atas • Timur di kanan • Barat di kiri
      </p>

      <div class="choice-grid" style="margin-top:14px">
        ${['Masjid', 'Sekolah', 'Rumah', 'Puskesmas'].map((option, index) => `
          <button class="choice-button" data-choice="${option}">
            <span class="choice-letter">${'ABCD'[index]}</span>
            <span>${option}</span>
          </button>
        `).join('')}
      </div>
    `;
  }

  $('#gameCard').innerHTML = html;

  $('#gameCard').querySelectorAll('[data-choice]').forEach(button => {
    button.addEventListener('click', () => selectChoice(button));
  });

  $('#gameCard').querySelectorAll('[data-kind]').forEach(button => {
    button.addEventListener('click', () => classifyItem(button.dataset.kind));
  });

  $('#gameCard').querySelectorAll('[data-sequence]').forEach(button => {
    button.addEventListener('click', () => {
      pickSequence(Number(button.dataset.sequence), button);
    });
  });
}

// ========================================
// MEMILIH JAWABAN
// ========================================

function selectChoice(btn){
  $('#gameCard').querySelectorAll('[data-choice]').forEach(button => {
    button.classList.remove('selected');
  });

  btn.classList.add('selected');
  selectedAnswer = btn.dataset.choice;

  $('#checkButton').disabled = false;
}

// ========================================
// GAME KLASIFIKASI
// ========================================

function classifyItem(kind){
  const step = missions[currentSubject].steps[currentStep];
  const card = $('#classifyCard');
  const idx = Number(card.dataset.index || 0);
  const item = step.items[idx];

  const buttons = [...$('#gameCard').querySelectorAll('[data-kind]')];

  buttons.forEach(button => {
    button.disabled = true;

    if (button.dataset.kind === item.kind) {
      button.classList.add('answer-correct');
    }

    if (button.dataset.kind === kind && kind !== item.kind) {
      button.classList.add('answer-wrong');
    }
  });

  const feedback = $('#gameFeedback');

  if (kind === item.kind) {
    score += 10;
    correctAnswers++;
    playCorrectSound();

    feedback.textContent = `🎉 Benar! ${item.why}`;
    feedback.className = 'game-feedback good';

  } else {
    feedback.textContent = `Belum tepat. ${item.why}`;
    feedback.className = 'game-feedback bad';
  }

  $('#liveScore').textContent = score;

  const next = idx + 1;

  if (next < step.items.length) {
    window.setTimeout(() => {
      card.dataset.index = next;
      card.textContent = step.items[next].text;

      $('#classifyProgress').textContent =
        `Kartu ${next + 1} dari ${step.items.length}`;

      buttons.forEach(button => {
        button.disabled = false;
        button.classList.remove('answer-correct', 'answer-wrong');
      });
    }, 650);

  } else {
    card.dataset.index = step.items.length;
    card.textContent = '🎉 Semua kartu sudah diperiksa!';

    $('#classifyProgress').textContent = 'Selesai!';

    $('#checkButton').disabled = false;
    $('#checkButton').textContent = 'Lanjutkan →';
    $('#checkButton').dataset.classifyDone = 'yes';
  }
}

// ========================================
// GAME SUSUN CERITA
// ========================================

function pickSequence(n,btn){
  if (sequencePicks.includes(n) || sequencePicks.length >= 3) return;

  sequencePicks.push(n);
  btn.classList.add('picked');

  btn.querySelector('.sequence-num').textContent =
    sequencePicks.length;

  $('#sequenceResult').textContent =
    `Urutan pilihan: ${sequencePicks.map(i => i + 1).join(' → ')}`;

  if (sequencePicks.length === 3) {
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

  if (step.type === 'classify') {
    if ($('#checkButton').dataset.classifyDone === 'yes') {
      advanceStep();
    }
    return;
  }

  let isCorrect = false;

  if (step.type === 'choice') {
    isCorrect = Number(selectedAnswer) === step.answer;
  }

  if (step.type === 'map') {
    isCorrect = selectedAnswer === step.answer;
  }

  if (step.type === 'sequence') {
    isCorrect =
      sequencePicks.length === step.correct.length &&
      sequencePicks.every((value, index) => value === step.correct[index]);
  }

  const feedback = $('#gameFeedback');

  if (isCorrect) {
    score += 10;
    correctAnswers++;
    playCorrectSound();

    feedback.textContent =
      `🎉 Hebat! ${step.explain || 'Jawaban kamu benar!'}`;

    feedback.className = 'game-feedback good';

  } else {
    feedback.textContent =
      `💪 Belum tepat. ${step.explain || 'Coba perhatikan kembali bacaan.'}`;

    feedback.className = 'game-feedback bad';
  }

  $('#liveScore').textContent = score;

  // TANDAI JAWABAN BENAR DAN SALAH.
  if (step.type === 'choice' || step.type === 'map') {
    const choices = $('#gameCard').querySelectorAll('[data-choice]');

    choices.forEach(button => {
      const isCorrectOption = step.type === 'choice'
        ? Number(button.dataset.choice) === step.answer
        : button.dataset.choice === step.answer;

      const isSelected = button.classList.contains('selected');

      button.disabled = true;

      if (isCorrectOption) {
        button.classList.add('correct');
      }

      if (isSelected && !isCorrect) {
        button.classList.add('wrong');
      }
    });
  }

  $('#gameCard').querySelectorAll('[data-sequence]').forEach(button => {
    button.disabled = true;

    if (isCorrect) {
      button.classList.add('correct-sequence');
    }
  });

  $('#checkButton').disabled = false;
  $('#checkButton').textContent = 'Lanjutkan →';

  $('#hintButton').disabled = true;
  $('#checkButton').dataset.answered = 'yes';
}

// ========================================
// LANJUT SOAL
// ========================================

function advanceStep(){
  $('#checkButton').dataset.answered = '';
  $('#checkButton').dataset.classifyDone = '';

  if (currentSubject === 'bahasa' && currentStep === 9) {
    showQuizComplete();
    return;
  }

  if (currentStep < missions[currentSubject].steps.length - 1) {
    currentStep++;
    renderStep();
  } else {
    showResult();
  }
}

// ========================================
// HASIL PERMAINAN
// ========================================

function showResult(){
  const total = missions[currentSubject].steps.reduce(
    (sum, step) => sum + (step.type === 'classify' ? step.items.length : 1),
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
// PETUNJUK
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
// AKTIFKAN FITUR DAN TOMBOL
// ========================================

installAnswerFeedbackStyles();

$('#startButton').addEventListener('click', () => {
  showScreen('subjects');
});

const homeNote = $('.how-card p');

if (homeNote) {
  homeNote.textContent =
    'Selesaikan dahulu soal ABC pada lembar latihan Bahasa Indonesia dan Pendidikan Pancasila. Setelah itu, pilih mata pelajaran dan kerjakan tantangan di dalam game.';
}

const bahasaCount = $('.bahasa-mission .mission-footer span');

if (bahasaCount) {
  bahasaCount.textContent = '10 soal + 3 game bonus';
}

const bahasaDesc = $('.bahasa-mission .mission-body p');

if (bahasaDesc) {
  bahasaDesc.textContent =
    'Kerjakan 10 soal pilihan ganda, lalu lanjutkan dengan 3 game detektif kata.';
}

$('#homeButton').addEventListener('click', () => {
  showScreen('home');
});

$('#brandHome').addEventListener('click', e => {
  e.preventDefault();
  showScreen('home');
});

$('#backHome').addEventListener('click', () => {
  showScreen('home');
});

$('#backGate').addEventListener('click', () => {
  showScreen('home');
});

$('#doneBahasa').addEventListener('change', setGateState);
$('#donePancasila').addEventListener('change', setGateState);

$('#unlockButton').addEventListener('click', () => {
  showScreen('subjects');
});

document.querySelectorAll('[data-subject]').forEach(button => {
  button.addEventListener('click', () => {
    startMission(button.dataset.subject);
  });
});

$('#exitGame').addEventListener('click', () => {
  showScreen('subjects');
});

$('#hintButton').addEventListener('click', showHint);

$('#checkButton').addEventListener('click', () => {
  if ($('#checkButton').dataset.transition === 'bonus') {
    $('#checkButton').dataset.transition = '';
    startBonusGame();
    return;
  }

  if ($('#checkButton').dataset.answered === 'yes') {
    advanceStep();
    return;
  }

  checkAnswer();
});

$('#replayButton').addEventListener('click', () => {
  startMission(currentSubject);
});

$('#chooseOtherButton').addEventListener('click', () => {
  showScreen('subjects');
});

setGateState();
