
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

const missions = {
  bahasa: {
    title: 'Detektif Kata', label: 'BAHASA INDONESIA', emoji: '🕵️‍♀️', color: 'bahasa',
    intro: 'Jadilah detektif! Temukan ide pokok, bedakan fakta dan pendapat, lalu pecahkan rahasia cerita.',
    steps: [
      {type:'choice', kicker:'PETUNJUK 1 • IDE POKOK', title:'Bacaan: Kelas Bersih, Belajar Nyaman', desc:'Siswa kelas 3 piket sebelum pelajaran. Mereka menyapu, menghapus papan tulis, dan membuang sampah. Kelas bersih membuat belajar nyaman. Apa ide pokok bacaan?', options:['Cara menghias kelas','Pentingnya menjaga kebersihan kelas','Kegiatan bermain saat istirahat'], answer:1, explain:'Benar! Seluruh bacaan menjelaskan pentingnya menjaga kebersihan kelas.', hint:'Cari hal yang paling banyak dibicarakan dalam bacaan.'},
      {type:'classify', kicker:'PETUNJUK 2 • FAKTA ATAU PENDAPAT', title:'Periksa kalimat rahasia!', desc:'Pilih apakah kalimat di kartu merupakan fakta atau pendapat.', items:[{text:'Di dalam kotak ada dua roti.',kind:'fact',why:'Jumlah roti dapat dihitung dan dibuktikan.'},{text:'Menurutku, membawa bekal lebih baik.',kind:'opinion',why:'Ada kata “menurutku” yang menunjukkan pendapat.'},{text:'Nisa membawa nasi, telur, sayur, dan buah.',kind:'fact',why:'Informasi ini disebutkan langsung dalam bacaan.'}], hint:'Fakta bisa dibuktikan. Pendapat berisi pikiran atau penilaian seseorang.'},
      {type:'choice', kicker:'PETUNJUK 3 • MAKNA KATA', title:'Apa arti “pantang menyerah”?', desc:'Raka tetap berlatih naik sepeda meskipun pernah terjatuh. Ia terus mencoba sampai berhasil.', options:['Tidak mudah putus asa','Tidak mau belajar','Takut mencoba lagi'], answer:0, explain:'Tepat! Pantang menyerah berarti terus berusaha dan tidak mudah putus asa.', hint:'Raka tetap mencoba walaupun sempat gagal.'},
      {type:'sequence', kicker:'PETUNJUK 4 • URUTAN CERITA', title:'Susun perjalanan Raka!', desc:'Ketuk kartu sesuai urutan kejadian dari awal sampai akhir.', items:['Raka berhasil mengendarai sepeda sendiri.','Raka terjatuh saat mencoba naik sepeda.','Raka bangkit dan berlatih lagi setiap sore.'], correct:[1,2,0], hint:'Mulai dari kejadian pertama, lalu usaha Raka, dan terakhir hasilnya.'},
      {type:'choice', kicker:'PETUNJUK 5 • PESAN MORAL', title:'Apa pesan dari fabel Kelinci dan Kura-kura?', desc:'Kura-kura membantu Kelinci yang terjerat jaring. Setelah bebas, mereka berjanji saling menolong.', options:['Kita harus saling menolong','Kita boleh meninggalkan teman','Kita tidak perlu berhati-hati'], answer:0, explain:'Benar! Cerita mengajarkan kita untuk saling menolong dan berhati-hati.', hint:'Ingat tindakan Kura-kura kepada Kelinci.'},
      {type:'choice', kicker:'PETUNJUK 6 • SEBAB DAN AKIBAT', title:'Mengapa air sungai meluap?', desc:'Warga membuang sampah ke sungai. Sampah menumpuk dan menyumbat aliran air. Saat hujan deras, air meluap.', options:['Karena warga menanam pohon','Karena sampah menyumbat aliran air','Karena sungai dibersihkan'], answer:1, explain:'Hebat! Sampah yang menyumbat aliran air menyebabkan air meluap saat hujan.', hint:'Cari penyebab yang disebutkan sebelum kalimat “air sungai meluap”.'}
    ]
  },
  pancasila: {
    title: 'Kampung Rukun', label: 'PENDIDIKAN PANCASILA', emoji: '🏡', color: 'pancasila',
    intro: 'Bantu warga membangun kampung yang rukun. Selesaikan misi tentang keberagaman, denah, aturan, hak, dan kewajiban.',
    steps: [
      {type:'choice', kicker:'MISI 1 • MENGHARGAI PERBEDAAN', title:'Ardi dan Lina adalah teman.', desc:'Ardi berasal dari suku Jawa dan beragama Islam. Lina berasal dari suku Batak dan beragama Kristen. Apa sikap yang tepat?', options:['Menolak bermain bersama Lina','Tetap berteman dan saling menghormati','Memaksa Lina mengikuti agama Ardi'], answer:1, explain:'Tepat! Kita tetap berteman dan menghormati perbedaan suku serta agama.', hint:'Perbedaan bukan alasan untuk menjauhi teman.'},
      {type:'choice', kicker:'MISI 2 • MAKHLUK SOSIAL', title:'Mengapa manusia disebut makhluk sosial?', desc:'Pilih jawaban yang paling tepat.', options:['Karena manusia tidak membutuhkan siapa pun','Karena manusia membutuhkan bantuan orang lain dan dapat bekerja sama','Karena manusia harus selalu bekerja sendiri'], answer:1, explain:'Benar! Manusia saling membutuhkan dan hidup berdampingan dengan orang lain.', hint:'Pikirkan kegiatan gotong royong dan saling membantu.'},
      {type:'choice', kicker:'MISI 3 • LINGKUNGAN TEMPAT TINGGAL', title:'Susun wilayah dari kecil ke besar!', desc:'Pilih urutan wilayah tempat tinggal yang benar.', options:['RT → RW → desa/kelurahan → kecamatan','Kecamatan → RW → RT → desa','RW → RT → kecamatan → desa'], answer:0, explain:'Tepat! Urutannya dimulai dari RT, RW, desa/kelurahan, lalu kecamatan.', hint:'Mulai dari lingkungan yang paling dekat dengan rumah.'},
      {type:'map', kicker:'MISI 4 • MEMBACA DENAH', title:'Bantu warga menemukan tempat!', desc:'Perhatikan denah kampung. Bangunan yang tepat di sebelah timur Taman adalah ...', answer:'Masjid', explain:'Benar! Pada denah, Masjid berada di sebelah kanan atau timur Taman.', hint:'Timur berada di sebelah kanan jika utara berada di atas.'},
      {type:'choice', kicker:'MISI 5 • KERJA SAMA WARGA', title:'Warga ingin selokan bersih.', desc:'Kegiatan apa yang menunjukkan kerja sama antarwarga?', options:['Bergotong royong membersihkan selokan','Membuang sampah di depan rumah tetangga','Mengganggu tetangga yang beristirahat'], answer:0, explain:'Bagus! Gotong royong adalah contoh kerja sama antarwarga.', hint:'Pilih kegiatan yang dilakukan bersama untuk kebaikan lingkungan.'},
      {type:'choice', kicker:'MISI 6 • ATURAN TERTULIS', title:'Manakah contoh aturan tertulis?', desc:'Pilih aturan yang ditulis dan dapat dibaca oleh siswa.', options:['Tata tertib sekolah yang ditempel di dinding','Kebiasaan menyapa tetangga','Kebiasaan mengucapkan terima kasih'], answer:0, explain:'Benar! Tata tertib sekolah merupakan aturan tertulis.', hint:'Cari aturan yang dibuat dalam bentuk tulisan.'},
      {type:'classify', kicker:'MISI 7 • HAK ATAU KEWAJIBAN', title:'Pasangkan dengan tepat!', desc:'Pilih apakah pernyataan pada kartu termasuk hak atau kewajiban.', items:[{text:'Mendapat pelajaran dari guru.',kind:'right',why:'Mendapat pelajaran merupakan hak siswa.'},{text:'Melaksanakan piket kelas.',kind:'duty',why:'Piket kelas merupakan kewajiban siswa.'},{text:'Mendapat lingkungan yang aman.',kind:'right',why:'Lingkungan aman dan nyaman merupakan hak.'}], hint:'Hak adalah sesuatu yang kita terima. Kewajiban adalah sesuatu yang harus dilakukan.'},
      {type:'choice', kicker:'MISI 8 • ATURAN SEKOLAH', title:'Bel masuk sekolah sudah berbunyi.', desc:'Apa yang sebaiknya dilakukan siswa?', options:['Tetap bermain di halaman','Segera masuk kelas dengan tertib','Berlari keluar dari sekolah'], answer:1, explain:'Hebat! Mematuhi aturan membuat kegiatan belajar tertib dan nyaman.', hint:'Pilih tindakan yang menunjukkan kepatuhan pada aturan sekolah.'}
    ]
  }
};

function showScreen(name){
  screens.forEach(s => $(`#screen-${s}`).classList.toggle('active', s===name));
  window.scrollTo({top:0,behavior:'smooth'});
}

function setGateState(){
  const b = $('#doneBahasa').checked;
  const p = $('#donePancasila').checked;
  $('#statusBahasa').textContent = b ? 'Selesai ✓' : 'Belum';
  $('#statusPancasila').textContent = p ? 'Selesai ✓' : 'Belum';
  $('#unlockButton').disabled = !(b && p);
  $('#unlockButton').innerHTML = b && p ? 'Buka permainan <span>🎮</span>' : 'Buka permainan <span>🔒</span>';
}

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

function renderStep(){
  const mission = missions[currentSubject];
  const step = mission.steps[currentStep];

  selectedAnswer = null;
  selectedClass = null;
  sequencePicks = [];
  hintUsed = false;

  $('#gameSubjectLabel').textContent = mission.label;
  $('#liveScore').textContent = score;
  $('#gameProgressBar').style.width = `${(currentStep/mission.steps.length)*100}%`;
  $('#gameProgressText').textContent = `Tantangan ${currentStep+1} dari ${mission.steps.length}`;
  $('#gameFeedback').textContent = '';
  $('#gameFeedback').className = 'game-feedback';
  $('#hintButton').disabled = false;
  $('#hintButton').textContent = '💡 Petunjuk';
  $('#checkButton').disabled = true;
  $('#checkButton').dataset.answered = '';
  $('#checkButton').dataset.classifyDone = '';
  $('#checkButton').textContent = 'Periksa jawaban →';

  let html = `<span class="challenge-kicker">${step.kicker}</span><h2 class="challenge-title">${step.title}</h2><p class="challenge-desc">${step.desc}</p>`;

  if(step.type==='choice'){
    html += `<div class="choice-grid">${step.options.map((o,i)=>`<button class="choice-button" data-choice="${i}"><span class="choice-letter">${'ABC'[i]}</span><span>${o}</span></button>`).join('')}</div>`;
  } else if(step.type==='classify'){
    html += `<div class="classify-area"><div class="classify-card" id="classifyCard">${step.items[0].text}</div><button class="bucket-button ${currentSubject==='bahasa'?'fact':'right'}" data-kind="${currentSubject==='bahasa'?'fact':'right'}">${currentSubject==='bahasa'?'🔎 Fakta':'🎁 Hak'}</button><button class="bucket-button ${currentSubject==='bahasa'?'opinion':'duty'}" data-kind="${currentSubject==='bahasa'?'opinion':'duty'}">${currentSubject==='bahasa'?'💭 Pendapat':'🧹 Kewajiban'}</button></div><p class="map-caption" id="classifyProgress">Kartu 1 dari ${step.items.length}</p>`;
  } else if(step.type==='sequence'){
    html += `<div class="sequence-list">${step.items.map((o,i)=>`<button class="sequence-choice" data-sequence="${i}"><span class="sequence-num">${i+1}</span><span>${o}</span></button>`).join('')}</div><div class="sequence-result" id="sequenceResult">Urutan pilihan: belum ada. Ketuk 3 kartu sesuai urutan cerita.</div>`;
  } else if(step.type==='map'){
    html += `<div class="map-board"><div class="map-cell"><span><span class="map-emoji">🏫</span>Sekolah</span></div><div class="map-cell highlight"><span><span class="map-emoji">🌳</span>Taman</span></div><div class="map-cell"><span><span class="map-emoji">🕌</span>Masjid</span></div><div class="map-cell"><span><span class="map-emoji">🏠</span>Rumah</span></div><div class="map-cell"><span><span class="map-emoji">🚩</span>Pos ronda</span></div><div class="map-cell"><span><span class="map-emoji">🏥</span>Puskesmas</span></div></div><p class="map-caption">⬆️ Utara di atas • Timur di kanan</p><div class="choice-grid" style="margin-top:14px">${['Sekolah','Masjid','Rumah'].map((o,i)=>`<button class="choice-button" data-choice="${o}"><span class="choice-letter">${'ABC'[i]}</span><span>${o}</span></button>`).join('')}</div>`;
  }

  $('#gameCard').innerHTML = html;
  $('#gameCard').querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>selectChoice(btn)));
  $('#gameCard').querySelectorAll('[data-kind]').forEach(btn=>btn.addEventListener('click',()=>classifyItem(btn.dataset.kind)));
  $('#gameCard').querySelectorAll('[data-sequence]').forEach(btn=>btn.addEventListener('click',()=>pickSequence(Number(btn.dataset.sequence),btn)));
}

function selectChoice(btn){
  $('#gameCard').querySelectorAll('[data-choice]').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedAnswer = btn.dataset.choice;
  $('#checkButton').disabled = false;
}

function classifyItem(kind){
  const step = missions[currentSubject].steps[currentStep];
  const idx = Number($('#classifyCard').dataset.index || 0);
  const item = step.items[idx];
  const feedback = $('#gameFeedback');

  if(kind===item.kind){
    score += 10;
    correctAnswers++;
    feedback.textContent = `Benar! ${item.why}`;
    feedback.className='game-feedback good';
  } else {
    feedback.textContent = `Belum tepat. ${item.why}`;
    feedback.className='game-feedback bad';
  }

  $('#liveScore').textContent=score;
  const next = idx+1;

  if(next<step.items.length){
    $('#classifyCard').dataset.index=next;
    $('#classifyCard').textContent=step.items[next].text;
    $('#classifyProgress').textContent=`Kartu ${next+1} dari ${step.items.length}`;
  } else {
    $('#classifyCard').dataset.index=step.items.length;
    $('#classifyCard').textContent='🎉 Semua kartu sudah diperiksa!';
    $('#classifyProgress').textContent='Selesai!';
    $('#gameCard').querySelectorAll('[data-kind]').forEach(b=>b.disabled=true);
    $('#checkButton').disabled=false;
    $('#checkButton').textContent='Lanjutkan →';
    $('#checkButton').dataset.classifyDone='yes';
  }
}

function pickSequence(n,btn){
  if(sequencePicks.includes(n)) return;
  sequencePicks.push(n);
  btn.classList.add('picked');
  btn.querySelector('.sequence-num').textContent=sequencePicks.length;
  $('#sequenceResult').textContent=`Urutan pilihan: ${sequencePicks.map(i=>i+1).join(' → ')}`;
  if(sequencePicks.length===3) $('#checkButton').disabled=false;
}

function checkAnswer(){
  const step=missions[currentSubject].steps[currentStep];

  if(step.type==='classify'){
    if($('#checkButton').dataset.classifyDone==='yes'){
      advanceStep();
    }
    return;
  }

  let isCorrect=false;
  if(step.type==='choice') isCorrect=Number(selectedAnswer)===step.answer;
  if(step.type==='map') isCorrect=selectedAnswer===step.answer;
  if(step.type==='sequence') isCorrect=sequencePicks.every((v,i)=>v===step.correct[i]);

  const feedback=$('#gameFeedback');

  if(isCorrect){
    score+=10;
    correctAnswers++;
    feedback.textContent=`🌟 Tepat sekali! ${step.explain}`;
    feedback.className='game-feedback good';
  }else{
    feedback.textContent=`Belum tepat. ${step.explain || 'Coba ingat kembali petunjuknya, ya!'}`;
    feedback.className='game-feedback bad';
  }

  $('#liveScore').textContent=score;
  $('#gameCard').querySelectorAll('[data-choice],[data-sequence]').forEach(b=>b.disabled=true);
  $('#checkButton').disabled=false;
  $('#checkButton').textContent='Lanjutkan →';
  $('#hintButton').disabled=true;
  $('#checkButton').dataset.answered='yes';
}

function advanceStep(){
  $('#checkButton').dataset.answered='';
  $('#checkButton').dataset.classifyDone='';

  if(currentStep < missions[currentSubject].steps.length-1){
    currentStep++;
    renderStep();
  } else {
    showResult();
  }
}

function showResult(){
  const total=missions[currentSubject].steps.reduce((sum, step)=>sum + (step.type==='classify' ? step.items.length : 1), 0);
  const percent=Math.round((correctAnswers/total)*100);
  const stars=percent>=85?3:percent>=60?2:1;

  completed[currentSubject]=true;
  $('#resultEmoji').textContent=stars===3?'🏆':stars===2?'🌟':'💪';
  $('#resultTitle').textContent=stars===3?'Detektif hebat!':'Misi berhasil!';
  $('#resultMessage').textContent=stars===3?'Kamu menyelesaikan misi dengan sangat baik!':stars===2?'Bagus! Terus berlatih agar makin hebat.':'Kamu sudah berani mencoba. Ayo belajar lagi!';
  $('#resultStars').textContent='⭐'.repeat(stars)+'☆'.repeat(3-stars);
  $('#finalScore').textContent=percent;
  $('#correctCount').textContent=correctAnswers;
  $('#challengeCount').textContent=total;
  $('#accuracyCount').textContent=`${percent}%`;
  showScreen('result');
}

function showHint(){
  const step=missions[currentSubject].steps[currentStep];
  $('#gameFeedback').textContent=`💡 Petunjuk: ${step.hint}`;
  $('#gameFeedback').className='game-feedback';
  hintUsed=true;
  $('#hintButton').textContent='Petunjuk dibuka ✓';
  $('#hintButton').disabled=true;
}

$('#startButton').addEventListener('click',()=>showScreen('gate'));
$('#homeButton').addEventListener('click',()=>showScreen('home'));
$('#brandHome').addEventListener('click',e=>{e.preventDefault();showScreen('home')});
$('#backHome').addEventListener('click',()=>showScreen('home'));
$('#backGate').addEventListener('click',()=>showScreen('gate'));
$('#doneBahasa').addEventListener('change',setGateState);
$('#donePancasila').addEventListener('change',setGateState);
$('#unlockButton').addEventListener('click',()=>showScreen('subjects'));
document.querySelectorAll('[data-subject]').forEach(btn=>btn.addEventListener('click',()=>startMission(btn.dataset.subject)));
$('#exitGame').addEventListener('click',()=>showScreen('subjects'));
$('#hintButton').addEventListener('click',showHint);
$('#checkButton').addEventListener('click',()=>{
  if($('#checkButton').dataset.answered==='yes'){
    advanceStep();
    return;
  }
  checkAnswer();
});
$('#replayButton').addEventListener('click',()=>startMission(currentSubject));
$('#chooseOtherButton').addEventListener('click',()=>showScreen('subjects'));
setGateState();
