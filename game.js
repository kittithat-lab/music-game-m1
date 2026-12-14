// เกมกิจกรรมองค์ประกอบดนตรีสากล ม.1 (มีบทเรียนภาพสัญลักษณ์+ค่าโน้ตก่อนเล่น, เกม 10 ด่าน 10 คะแนน, ดูคะแนน + ซิงค์ Google Sheet)
// ครูผู้สอน: นายกิตติทัต หล่าบุญทัน
(function () {
  const CONFIG = {
    courseTitle: 'รายวิชาดนตรี ม.1',
    teacherName: 'นายกิตติทัต หล่าบุญทัน',
    activityId: 'GAME01',
    activityTitle: 'เกมองค์ประกอบดนตรีสากล',
    maxScore: 10,
    spreadsheetId: '1zkUt6bpBYbIpfGdj4JmOkPEGnKk9-ortKZXTPFWGmqU',
    spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/1zkUt6bpBYbIpfGdj4JmOkPEGnKk9-ortKZXTPFWGmqU/edit',
    appsScriptUrl: 'https://script.google.com/macros/s/AKfycbwu0m6RH62HuRhdhQUceg2CAApIdCAsfeB5KhdJVPhgttzP8GZ_xKWMZIvH3x6iR795hg/exec'
  };

  const LS = {
    SESSION: 'music_quest_session_v1',
    SCORES: 'music_quest_scores_v1',
    STUDIED: 'music_quest_studied_v2'
  };

  const SVG = window.MusicSVG;
  const HAS_PARENT_APP = decodeURIComponent(window.location.pathname || '').includes('/ไปราชการ/');

  // ===== Web Audio Engine =====
  const NOTES = [
    { key: 'C4', freq: 261.63, thai: 'โด', west: 'C' },
    { key: 'D4', freq: 293.66, thai: 'เร', west: 'D' },
    { key: 'E4', freq: 329.63, thai: 'มี', west: 'E' },
    { key: 'F4', freq: 349.23, thai: 'ฟา', west: 'F' },
    { key: 'G4', freq: 392.00, thai: 'ซอล', west: 'G' },
    { key: 'A4', freq: 440.00, thai: 'ลา', west: 'A' },
    { key: 'B4', freq: 493.88, thai: 'ที', west: 'B' },
    { key: 'C5', freq: 523.25, thai: 'โดสูง', west: 'C5' }
  ];
  const NOTE_MAP = {};
  NOTES.forEach(n => { NOTE_MAP[n.key] = n; });

  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playNote(key, duration = 0.65, volume = 0.34, offset = 0) {
    const ctx = getCtx();
    const n = NOTE_MAP[key];
    if (!ctx || !n) return;
    const now = ctx.currentTime + offset;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const g2 = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(n.freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(n.freq * 2, now);
    g2.gain.setValueAtTime(0.16, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(volume * 0.55, now + Math.max(0.08, duration * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.04);
    osc2.stop(now + duration + 0.04);
  }

  function playClickAt(accent, offsetSec) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + offsetSec;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1120 : 760, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 520 : 380, now + 0.055);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(accent ? 0.36 : 0.2, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  // เล่นตัวอย่างค่าความสั้น-ยาวของโน้ตสากลเทียบกับจังหวะเคาะ (BPM = 96 -> 1 จังหวะ = 0.625 วิ)
  function playNoteDurationDemo(beats) {
    const beatSec = 0.6;
    if (beats === 4) {
      for (let i = 0; i < 4; i++) playClickAt(i === 0, i * beatSec + 0.04);
      playNote('G4', beatSec * 3.85, 0.32, 0.04);
    } else if (beats === 2) {
      for (let i = 0; i < 4; i++) playClickAt(i % 2 === 0, i * beatSec + 0.04);
      playNote('G4', beatSec * 1.85, 0.32, 0.04);
      playNote('E4', beatSec * 1.85, 0.32, 0.04 + beatSec * 2);
    } else if (beats === 1) {
      for (let i = 0; i < 4; i++) {
        playClickAt(i === 0, i * beatSec + 0.04);
        playNote('G4', beatSec * 0.82, 0.32, i * beatSec + 0.04);
      }
    } else if (beats === 0.5) {
      for (let i = 0; i < 2; i++) playClickAt(i === 0, i * beatSec + 0.04);
      for (let j = 0; j < 4; j++) {
        playNote(j % 2 === 0 ? 'G4' : 'A4', beatSec * 0.42, 0.3, j * (beatSec / 2) + 0.04);
      }
    } else {
      playClickAt(true, 0.04);
      playClickAt(false, beatSec + 0.04);
      for (let j = 0; j < 4; j++) {
        playNote(['C4', 'D4', 'E4', 'G4'][j], beatSec * 0.21, 0.28, j * (beatSec / 4) + 0.04);
      }
    }
  }

  function playChord(keys, duration = 1.2, volume = 0.26) {
    keys.forEach(k => playNote(k, duration, volume, 0));
  }

  function playSeq(keys, stepMs = 300, volume = 0.32) {
    keys.forEach((k, i) => playNote(k, Math.max(0.28, stepMs / 1000 * 0.9), volume, (i * stepMs) / 1000));
  }

  function playBeat(beatsPerBar = 4, bars = 2, bpm = 96) {
    const sec = 60 / bpm;
    for (let i = 0; i < beatsPerBar * bars; i++) {
      playClickAt(i % beatsPerBar === 0, i * sec + 0.05);
    }
  }

  function playDynamics(dir = 'crescendo') {
    const seq = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4'];
    const vols = dir === 'crescendo'
      ? [0.06, 0.11, 0.18, 0.28, 0.40, 0.56]
      : [0.56, 0.40, 0.28, 0.18, 0.11, 0.06];
    seq.forEach((k, i) => playNote(k, 0.34, vols[i], i * 0.25));
  }

  function playTexture(kind = 'monophony') {
    if (kind === 'monophony') {
      playSeq(['C4', 'E4', 'G4', 'E4', 'C4'], 310, 0.32);
    } else if (kind === 'homophony') {
      ['E4', 'G4', 'A4', 'G4'].forEach((n, i) => {
        playNote(n, 0.42, 0.34, i * 0.42);
        playNote('C4', 0.42, 0.14, i * 0.42);
        playNote('G4', 0.42, 0.12, i * 0.42);
      });
    } else {
      ['C5', 'B4', 'A4', 'G4'].forEach((n, i) => playNote(n, 0.38, 0.26, i * 0.32));
      ['C4', 'D4', 'E4', 'F4'].forEach((n, i) => playNote(n, 0.38, 0.24, i * 0.32 + 0.16));
    }
  }

  function playSfx(good) {
    if (good) {
      playNote('E4', 0.14, 0.22, 0);
      playNote('G4', 0.16, 0.24, 0.07);
      playNote('C5', 0.25, 0.26, 0.14);
    } else {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.22);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
  }

  // ===== 10 ด่านเกมทดสอบความรู้ + ความจำภาพสัญลักษณ์ + ค่าโน้ต + ทักษะฟัง/ปฏิบัติ (เต็ม 10 คะแนน) =====
  const STAGES = [
    {
      kind: 'choice',
      element: 'ด่านภาพสัญลักษณ์ • กุญแจประจำหลัก',
      icon: '🎼',
      prompt: 'ภาพเครื่องหมายสัญลักษณ์ดนตรีสากลด้านล่างนี้คืออะไร และกำหนดโน้ตเสียงใดบนเส้นที่ 2?',
      visualHtml: () => SVG.trebleClef(),
      soundLabel: 'ฟังเสียงโน้ตซอล (G)',
      play: () => playNote('G4', 0.8, 0.36),
      choices: ['กุญแจซอล (Treble Clef) — เส้นที่ 2 คือเสียงซอล (G)', 'กุญแจฟา (Bass Clef) — เส้นที่ 4 คือเสียงฟา (F)', 'เครื่องหมายย้อน (Repeat Sign)', 'เครื่องหมายกำหนดอัตราจังหวะ'],
      answer: 0,
      explain: 'ภาพนี้คือกุญแจซอล (Treble Clef) หัวกุญแจวนอยู่บนเส้นที่ 2 จึงกำหนดให้โน้ตบนเส้นที่ 2 เป็นเสียงซอล (G)'
    },
    {
      kind: 'choice',
      element: 'ด่านภาพสัญลักษณ์ • เครื่องหมายแปลงเสียง',
      icon: '♯',
      prompt: 'เครื่องหมายในภาพนี้มีชื่อว่าอะไร และทำหน้าที่แปลงระดับเสียงโน้ตอย่างไร?',
      visualHtml: () => SVG.sharpSymbol(),
      soundLabel: 'ฟังเสียงสูงขึ้นครึ่งเสียง',
      play: () => { playNote('C4', 0.45, 0.32, 0); playNote('D4', 0.55, 0.32, 0.42); },
      choices: ['ชาร์ป (Sharp) — ทำให้เสียงสูงขึ้นครึ่งเสียง', 'แฟลต (Flat) — ทำให้เสียงต่ำลงครึ่งเสียง', 'เนเชอรัล (Natural) — คืนเสียงสู่ปกติ', 'เส้นกั้นห้อง (Bar Line)'],
      answer: 0,
      explain: 'เครื่องหมายชาร์ป (♯ Sharp) ทำหน้าที่แปลงระดับเสียงของตัวโน้ตให้สูงขึ้นครึ่งเสียง'
    },
    {
      kind: 'choice',
      element: 'ด่านค่าความสั้น-ยาวของโน้ตสากล',
      icon: '𝅗𝅥',
      prompt: 'ภาพโน้ตสากลนี้มีชื่อว่าอะไร และมีค่าความยาวกี่จังหวะในอัตราจังหวะ 4/4?',
      visualHtml: () => SVG.halfNote(),
      soundLabel: 'ฟังความยาวเสียง 2 จังหวะ',
      play: () => playNoteDurationDemo(2),
      choices: ['โน้ตตัวขาว (Half Note) — ค่า 2 จังหวะ', 'โน้ตตัวกลม (Whole Note) — ค่า 4 จังหวะ', 'โน้ตตัวดำ (Quarter Note) — ค่า 1 จังหวะ', 'โน้ตเขบ็ตหนึ่งชั้น (Eighth Note) — ค่า ½ จังหวะ'],
      answer: 0,
      explain: 'โน้ตตัวขาว (หัวโปร่งมีหาง) มีค่าเท่ากับ 2 จังหวะ หรือเท่ากับโน้ตตัวดำ 2 ตัวรวมกัน'
    },
    {
      kind: 'choice',
      element: 'ด่านทักษะคำนวณค่าโน้ตสากล',
      icon: '🧮',
      prompt: 'จากภาพสมการโน้ตสากลด้านล่าง เมื่อนำค่าความสั้น-ยาวมารวมกัน จะเท่ากับกี่จังหวะ?',
      visualHtml: () => SVG.noteEquation([SVG.halfNote, SVG.quarterNote, SVG.quarterNote]),
      soundLabel: 'ฟังจังหวะรวม 4 จังหวะ',
      play: () => playBeat(4, 1, 96),
      choices: ['4 จังหวะ (2 + 1 + 1)', '3 จังหวะ (1 + 1 + 1)', '5 จังหวะ (3 + 1 + 1)', '2 จังหวะ (1 + ½ + ½)'],
      answer: 0,
      explain: 'ตัวขาว (2 จังหวะ) + ตัวดำ (1 จังหวะ) + ตัวดำ (1 จังหวะ) = 4 จังหวะ พอดี 1 ห้องในอัตรา 4/4'
    },
    {
      kind: 'choice',
      element: 'ด่านภาพตัวหยุดและสัญลักษณ์',
      icon: '🤫',
      prompt: 'ภาพสัญลักษณ์ดนตรีสากลนี้คือตัวหยุดชนิดใด และต้องหยุดเงียบเสียงกี่จังหวะ?',
      visualHtml: () => SVG.quarterRest(),
      soundLabel: 'ฟังเสียงเคาะ 1 จังหวะ',
      play: () => playClickAt(true, 0.05),
      choices: ['ตัวหยุดตัวดำ (Quarter Rest) — หยุด 1 จังหวะ', 'ตัวหยุดตัวกลม (Whole Rest) — หยุด 4 จังหวะ', 'ตัวหยุดตัวขาว (Half Rest) — หยุด 2 จังหวะ', 'เครื่องหมายแฟลต (Flat)'],
      answer: 0,
      explain: 'สัญลักษณ์หยักคล้ายสายฟ้านี้คือ ตัวหยุดตัวดำ (Quarter Rest) มีค่าการหยุดเสียงเท่ากับโน้ตตัวดำ (1 จังหวะ)'
    },
    {
      kind: 'choice',
      element: 'ด่านทักษะการฟัง • จังหวะ (Rhythm & Meter)',
      icon: '🥁',
      prompt: 'ฟังเสียงเคาะหนัก (ติ๊ง) ว่าวนกลับมาทุกกี่จังหวะ แล้วเลือกอัตราจังหวะให้ถูกต้อง',
      visualHtml: () => SVG.timeSignature('?', 4),
      soundLabel: 'ฟังเสียงเมโทรนอมทายอัตราจังหวะ',
      play: () => playBeat(3, 2, 98),
      choices: ['อัตราจังหวะ 3/4 (นับ 1-2-3 เช่น เพลงวอลซ์)', 'อัตราจังหวะ 2/4 (นับ 1-2 เช่น เพลงมาร์ช)', 'อัตราจังหวะ 4/4 (นับ 1-2-3-4)', 'อัตราจังหวะ 5/4'],
      answer: 0,
      explain: 'เสียงหนักตกทุกจังหวะที่ 1 ของกลุ่ม 3 จังหวะ (1-2-3, 1-2-3) คืออัตราจังหวะ 3/4'
    },
    {
      kind: 'piano',
      element: 'ด่านทักษะปฏิบัติ • ทำนองและระดับเสียง (Pitch)',
      icon: '🎹',
      prompt: 'ฟังเสียงโน้ตโจทย์ (กดเทียบเสียงอ้างอิง "โด" ได้) แล้วแตะคีย์เปียโนให้ตรงเสียง!',
      soundLabel: 'ฟังเสียงโน้ตโจทย์',
      targetPool: ['E4', 'G4', 'A4', 'C5'],
      explainTemplate: (note) => `เสียงโจทย์คือโน้ต ${NOTE_MAP[note].thai} (${NOTE_MAP[note].west}) เป็นทักษะการจำแนกระดับเสียงของทำนอง`
    },
    {
      kind: 'choice',
      element: 'ด่านทักษะการฟัง • เสียงประสาน (Harmony)',
      icon: '🌧️',
      prompt: 'ฟังเสียงคอร์ดที่บรรเลงพร้อมกัน 3 เสียง คอร์ดที่ให้ความรู้สึกเศร้า หม่น ลึกซึ้งนี้คือคอร์ดใด?',
      soundLabel: 'ฟังเสียงคอร์ดประสาน',
      play: () => playChord(['D4', 'F4', 'A4'], 1.25, 0.28),
      choices: ['คอร์ดไมเนอร์ (Minor Chord)', 'คอร์ดเมเจอร์ (Major Chord — สดใส)', 'ทำนองเดี่ยว (ไม่มีเสียงประสาน)', 'เครื่องกระทบไร้ระดับเสียง'],
      answer: 0,
      explain: 'คอร์ด D Minor (D-F-A) เป็นคอร์ดไมเนอร์ที่ให้สีสันอารมณ์เศร้า หม่น ต่างจากคอร์ดเมเจอร์ที่สดใส'
    },
    {
      kind: 'choice',
      element: 'ด่านภาพ + เสียง • ความดัง-เบา (Dynamics)',
      icon: '🔊',
      prompt: 'ดูภาพสัญลักษณ์พร้อมฟังเสียงประกอบ เครื่องหมายนี้มีชื่อและความหมายว่าอย่างไร?',
      visualHtml: () => SVG.crescendoSymbol(),
      soundLabel: 'ฟังเสียงไล่ระดับความดัง',
      play: () => playDynamics('crescendo'),
      choices: ['Crescendo — ค่อยๆ ดังเสียงขึ้น', 'Decrescendo — ค่อยๆ เบาเสียงลง', 'Pianissimo (pp) — เบามากตลอดเพลง', 'Staccato — เล่นสั้นกระชับ'],
      answer: 0,
      explain: 'สัญลักษณ์ปากอ้าออก (<) คือ Crescendo หมายถึงค่อยๆ เพิ่มความดังของเสียงจากเบาไปดัง'
    },
    {
      kind: 'choice',
      element: 'ด่านองค์ประกอบรวม • พื้นผิวและคีตลักษณ์',
      icon: '🏛️',
      prompt: 'ฟังตัวอย่างเสียงที่มีทำนองหลัก 1 แนว และมีคอร์ดบรรเลงคลอประกอบ (พบมากในเพลงป๊อป) คือพื้นผิวแบบใด?',
      visualHtml: () => SVG.repeatSign(),
      soundLabel: 'ฟังตัวอย่างพื้นผิวเสียง Homophony',
      play: () => playTexture('homophony'),
      choices: ['Homophony (โฮโมโฟนี — ทำนองหลัก + คอร์ดคลอ)', 'Monophony (โมโนโฟนี — ทำนองเดี่ยวล้วน)', 'Polyphony (โพลีโฟนี — หลายแนวทำนองสอดประสาน)', 'Atonality (ไม่มีระดับเสียงหลัก)'],
      answer: 0,
      explain: 'Homophony คือพื้นผิวเสียงที่มีแนวทำนองหลัก 1 แนวและมีคอร์ดประสานคลอสนับสนุน'
    }
  ];

  // ===== App State =====
  const appState = {
    student: null,
    tab: 'study', // เริ่มที่บทเรียนก่อนเข้าเล่นเกม! ('study' | 'play' | 'scores')
    studySubTab: 'elements', // 'elements' | 'symbols' | 'notes'
    studiedSet: new Set(['elements']),
    view: 'login', // 'login' | 'lobby' | 'playing' | 'result' | 'public-scores'
    scores: [],
    cloudOk: false,
    chosenRoom: '11',
    boardRoom: 'ALL',
    boardMode: 'rank',
    boardSearch: ''
  };

  function safeParse(str, fb) {
    try { return str ? JSON.parse(str) : fb; } catch (_) { return fb; }
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg, type = 'ok') {
    const box = document.getElementById('toast-box');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function burstConfetti() {
    const layer = document.getElementById('confetti-layer');
    layer.innerHTML = '';
    const colors = ['#4f46e5', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#a855f7'];
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
      piece.style.animationDelay = (Math.random() * 0.35) + 's';
      layer.appendChild(piece);
    }
    setTimeout(() => { layer.innerHTML = ''; }, 3600);
  }

  function saveStudied() {
    localStorage.setItem(LS.STUDIED, JSON.stringify(Array.from(appState.studiedSet)));
  }

  function loadStudied() {
    const arr = safeParse(localStorage.getItem(LS.STUDIED), ['elements']);
    appState.studiedSet = new Set(Array.isArray(arr) && arr.length ? arr : ['elements']);
  }

  function loadLocalScores() {
    return safeParse(localStorage.getItem(LS.SCORES), []);
  }

  function saveLocalScores(list) {
    localStorage.setItem(LS.SCORES, JSON.stringify(list));
  }

  function upsertScoreLocal(rec) {
    const list = loadLocalScores();
    const idx = list.findIndex(x => String(x.studentId) === String(rec.studentId));
    if (idx >= 0) {
      const prev = list[idx];
      const keepPrev = Number(prev.score || 0) > Number(rec.score || 0);
      list[idx] = keepPrev ? { ...prev, lastScore: rec.score, lastPlayedAt: rec.timestamp } : { ...prev, ...rec };
    } else {
      list.push(rec);
    }
    saveLocalScores(list);
    appState.scores = list;
    return list[idx >= 0 ? idx : list.length - 1];
  }

  async function fetchCloudScores() {
    if (!CONFIG.appsScriptUrl) return false;
    try {
      const res = await fetch(`${CONFIG.appsScriptUrl}?action=getBootstrap`, { method: 'GET', redirect: 'follow' });
      const data = await res.json();
      if (data && data.ok) {
        if (Array.isArray(data.students) && data.students.length > 0) {
          window.STUDENTS_DB.replaceFromSheet(data.students);
        }
        const gameSubs = (data.submissions || [])
          .filter(s => String(s.activityId) === CONFIG.activityId && s.score !== '' && s.score !== null)
          .map(s => ({
            studentId: String(s.studentId),
            studentName: s.studentName,
            studentNo: Number(s.studentNo || 0),
            room: String(s.room),
            roomLabel: s.roomLabel || window.STUDENTS_DB.roomLabelMap[s.room] || s.room,
            score: Number(s.score),
            maxScore: Number(s.maxScore || CONFIG.maxScore),
            maxCombo: Number(s.answerData?.maxCombo || 0),
            elapsedSec: Number(s.answerData?.elapsedSec || 0),
            timestamp: s.timestamp
          }));
        const mergedMap = {};
        loadLocalScores().forEach(r => { mergedMap[r.studentId] = r; });
        gameSubs.forEach(r => {
          const old = mergedMap[r.studentId];
          if (!old || Number(r.score) >= Number(old.score)) mergedMap[r.studentId] = r;
        });
        const merged = Object.values(mergedMap);
        saveLocalScores(merged);
        appState.scores = merged;
        appState.cloudOk = true;
        return true;
      }
    } catch (err) {
      console.warn('Cloud fetch fallback to local:', err);
    }
    appState.cloudOk = false;
    return false;
  }

  async function submitGameScore(student, score, maxCombo, elapsedSec, logs) {
    const existing = appState.scores.find(s => String(s.studentId) === String(student.id));
    const bestScore = existing ? Math.max(Number(existing.score || 0), Number(score)) : Number(score);
    const now = new Date().toISOString();

    const record = {
      timestamp: now,
      room: student.room,
      roomLabel: student.roomLabel,
      studentNo: student.no,
      studentId: student.id,
      studentName: student.fullName,
      activityId: CONFIG.activityId,
      activityTitle: CONFIG.activityTitle,
      activityType: 'interactive',
      score: bestScore,
      maxScore: CONFIG.maxScore,
      status: 'completed',
      answerData: {
        mode: 'music-quest-v2-symbols-notes',
        latestScore: score,
        bestScore,
        maxCombo,
        elapsedSec,
        logs
      },
      feedback: ''
    };

    upsertScoreLocal({
      studentId: student.id,
      studentName: student.fullName,
      studentNo: student.no,
      room: student.room,
      roomLabel: student.roomLabel,
      score: bestScore,
      lastScore: score,
      maxScore: CONFIG.maxScore,
      maxCombo,
      elapsedSec,
      timestamp: now
    });

    if (!CONFIG.appsScriptUrl) return { synced: false, bestScore };
    try {
      const res = await fetch(CONFIG.appsScriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'submitScore', record })
      });
      const json = await res.json();
      if (json && json.ok) {
        appState.cloudOk = true;
        return { synced: true, bestScore };
      }
    } catch (err) {
      console.warn('Submit score offline:', err);
    }
    return { synced: false, bestScore };
  }

  // ===== Gameplay Runtime =====
  let runStages = [];
  let stageIdx = 0;
  let curScore = 0;
  let combo = 0;
  let maxCombo = 0;
  let startTime = 0;
  let elapsedSec = 0;
  let answered = false;
  let runLogs = [];
  let lastSubmitInfo = null;

  function startRun() {
    getCtx();
    runStages = STAGES.map(st => {
      if (st.kind === 'piano') {
        const targetNote = st.targetPool[Math.floor(Math.random() * st.targetPool.length)];
        return { ...st, targetNote };
      }
      const choices = st.choices.map((text, idx) => ({ text, ok: idx === st.answer }));
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      return { ...st, shuffled: choices };
    });
    stageIdx = 0;
    curScore = 0;
    combo = 0;
    maxCombo = 0;
    startTime = Date.now();
    elapsedSec = 0;
    answered = false;
    runLogs = [];
    appState.tab = 'play';
    appState.view = 'playing';
    render();
    window.scrollTo({ top: 0 });
  }

  // ===== Renderers =====
  const root = document.getElementById('app');

  function render() {
    if (!appState.student && appState.view !== 'public-scores') {
      renderLogin();
      return;
    }

    if (!appState.student && appState.view === 'public-scores') {
      renderPublicScoreboardShell();
      return;
    }

    const st = appState.student;
    root.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <div class="player-chip">
            <div class="player-avatar">${st.prefix === 'ด.ญ.' ? '👧' : '👦'}</div>
            <div class="player-meta">
              <h3>${esc(st.fullName)}</h3>
              <span>${esc(st.roomLabel)} • เลขที่ ${st.no} • รหัส ${esc(st.id)}</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sync-tag ${appState.cloudOk ? 'ok' : 'local'}">${appState.cloudOk ? '● เชื่อมชีตแล้ว' : '● ออฟไลน์'}</span>
            ${HAS_PARENT_APP ? `<a href="../index.html" class="btn btn-ghost btn-sm" style="text-decoration:none;" title="กลับห้องเรียนหลัก">🏠</a>` : ''}
            <button type="button" class="btn btn-ghost btn-sm" id="btn-logout">ออก</button>
          </div>
        </div>
      </header>
      <main class="page" id="main-slot"></main>
      <nav class="bottom-bar">
        <div class="bottom-inner">
          <button type="button" class="bnav ${appState.tab === 'study' ? 'active' : ''}" data-tab="study">
            <span class="ic">📚</span><span>ศึกษาก่อนเล่น</span>
          </button>
          <button type="button" class="bnav ${appState.tab === 'play' ? 'active' : ''}" data-tab="play">
            <span class="ic">🎮</span><span>เล่นเกม (10)</span>
          </button>
          <button type="button" class="bnav ${appState.tab === 'scores' ? 'active' : ''}" data-tab="scores">
            <span class="ic">🏆</span><span>ดูคะแนน</span>
          </button>
        </div>
      </nav>
    `;

    root.querySelector('#btn-logout').addEventListener('click', () => {
      localStorage.removeItem(LS.SESSION);
      appState.student = null;
      appState.view = 'login';
      appState.tab = 'study';
      render();
    });

    root.querySelectorAll('.bnav').forEach(btn => {
      btn.addEventListener('click', () => {
        appState.tab = btn.dataset.tab;
        if (appState.tab === 'play' && appState.view !== 'playing') appState.view = 'lobby';
        render();
        window.scrollTo({ top: 0 });
      });
    });

    const slot = root.querySelector('#main-slot');
    if (appState.tab === 'study') {
      renderStudy(slot);
    } else if (appState.tab === 'scores') {
      renderScoreboard(slot);
    } else if (appState.view === 'playing') {
      renderPlaying(slot);
    } else if (appState.view === 'result') {
      renderResult(slot);
    } else {
      renderLobby(slot);
    }
  }

  function renderLogin() {
    root.innerHTML = `
      <div class="page" style="padding-bottom:28px;">
        <div class="hero-stage">
          <div class="hero-pill">🎵 ${esc(CONFIG.courseTitle)} • เรียนรู้ก่อนลงสนาม</div>
          <h1>🎮 เกมองค์ประกอบดนตรีสากล</h1>
          <p>ศึกษาสัญลักษณ์ • ค่าความสั้น-ยาวโน้ต • ทดสอบเกม 10 คะแนน<br/>ครูผู้สอน ${esc(CONFIG.teacherName)}</p>
        </div>

        <div class="card">
          <label class="label">1. เลือกห้องเรียนของคุณ</label>
          <div class="room-grid">
            ${window.GAME_ROOMS.map(r => `
              <button type="button" class="room-btn ${appState.chosenRoom === r.sheet ? 'active' : ''}" data-room="${esc(r.sheet)}">
                ${esc(r.label)}
              </button>
            `).join('')}
          </div>

          <label class="label" for="id-inp">2. กรอกเลขประจำตัวนักเรียน 5 หลัก</label>
          <input id="id-inp" type="tel" inputmode="numeric" maxlength="5" autocomplete="off"
            class="input input-code" placeholder="เช่น 43830" style="margin-bottom:12px;" />

          <button type="button" class="btn btn-primary btn-full" id="btn-check-id">🔍 ตรวจสอบรายชื่อเข้าใช้งาน</button>
          <div id="verify-slot"></div>
        </div>

        <button type="button" class="btn btn-outline btn-full" id="btn-public-scores" style="margin-bottom:10px;">
          🏆 ดูตารางคะแนนรวมทุกห้อง (ไม่ต้องล็อกอิน)
        </button>

        ${HAS_PARENT_APP ? `
          <a href="../index.html" class="btn btn-ghost btn-full" style="text-decoration:none;">
            ← กลับหน้าห้องเรียนดนตรีหลัก
          </a>
        ` : ''}

        <p style="text-align:center;font-size:12px;color:var(--text-muted);margin-top:10px;">
          ฐานข้อมูลรายชื่อนักเรียน ${window.STUDENTS_DB.all.length} คน • ส่งคะแนนอัตโนมัติลง Google Sheet
        </p>
      </div>
    `;

    const idInp = root.querySelector('#id-inp');
    const slot = root.querySelector('#verify-slot');

    root.querySelectorAll('.room-btn').forEach(b => {
      b.addEventListener('click', () => {
        appState.chosenRoom = b.dataset.room;
        root.querySelectorAll('.room-btn').forEach(x => x.classList.toggle('active', x.dataset.room === appState.chosenRoom));
        slot.innerHTML = '';
      });
    });

    function verify() {
      const sid = idInp.value.replace(/\D/g, '').trim();
      idInp.value = sid;
      if (sid.length < 4) {
        slot.innerHTML = `<div class="alert warn">⚠️ กรุณากรอกเลขประจำตัวนักเรียน 5 หลักครับ</div>`;
        return;
      }
      const st = window.STUDENTS_DB.findById(sid);
      if (!st) {
        slot.innerHTML = `<div class="alert err">❌ ไม่พบเลขประจำตัว <strong>${esc(sid)}</strong> ในรายชื่อนักเรียน ม.1</div>`;
        return;
      }
      let roomWarn = '';
      if (st.room !== appState.chosenRoom) {
        roomWarn = `<div class="alert warn">ℹ️ พบรายชื่อคุณอยู่ในห้อง <strong>${esc(st.roomLabel)}</strong> ระบบปรับห้องให้แล้วครับ</div>`;
        appState.chosenRoom = st.room;
        root.querySelectorAll('.room-btn').forEach(x => x.classList.toggle('active', x.dataset.room === st.room));
      }
      const ownScore = appState.scores.find(x => String(x.studentId) === String(st.id));
      slot.innerHTML = `
        ${roomWarn}
        <div class="confirm-box">
          <div style="font-size:32px;">${st.prefix === 'ด.ญ.' ? '👧' : '👦'}</div>
          <div style="font-size:12.5px;color:var(--text-sub);">ตรวจสอบข้อมูล — ใช่คุณหรือไม่?</div>
          <div class="confirm-name">${esc(st.fullName)}</div>
          <div style="font-size:13.5px;color:var(--text-sub);margin-bottom:12px;">
            ${esc(st.roomLabel)} • เลขที่ ${st.no} • รหัส ${esc(st.id)}
            ${ownScore ? `<br/><strong style="color:var(--green);">คะแนนเดิม: ${ownScore.score}/${CONFIG.maxScore}</strong>` : ''}
          </div>
          <button type="button" class="btn btn-green btn-full" id="btn-enter-game">✅ ยืนยันตัวตนและเข้าศึกษาบทเรียน</button>
        </div>
      `;
      slot.querySelector('#btn-enter-game').addEventListener('click', () => {
        getCtx();
        appState.student = st;
        appState.boardRoom = st.room;
        // พานักเรียนใหม่เข้าหน้า "ศึกษาก่อนเล่น" เพื่อทบทวนความรู้ สัญลักษณ์ และค่าโน้ตก่อนลงสนาม
        appState.tab = ownScore ? 'play' : 'study';
        appState.view = 'lobby';
        localStorage.setItem(LS.SESSION, JSON.stringify({ studentId: st.id }));
        toast(`ยินดีต้อนรับ ${st.firstName}! ศึกษาความรู้ให้ครบแล้วไปเก็บ 10 คะแนนกันเลย`, 'ok');
        render();
      });
    }

    root.querySelector('#btn-check-id').addEventListener('click', verify);
    idInp.addEventListener('input', () => {
      if (idInp.value.replace(/\D/g, '').length === 5) verify();
    });
    idInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verify();
    });
    root.querySelector('#btn-public-scores').addEventListener('click', () => {
      appState.view = 'public-scores';
      appState.boardRoom = appState.chosenRoom || '11';
      render();
    });
  }

  function renderPublicScoreboardShell() {
    root.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <button type="button" class="btn btn-outline btn-sm" id="pub-back">← กลับหน้าเข้าเกม</button>
          <strong style="font-size:14.5px;">🏆 คะแนนเกมองค์ประกอบดนตรีสากล</strong>
          <span></span>
        </div>
      </header>
      <main class="page" id="pub-slot" style="padding-bottom:24px;"></main>
    `;
    root.querySelector('#pub-back').addEventListener('click', () => {
      appState.view = 'login';
      render();
    });
    renderScoreboard(root.querySelector('#pub-slot'));
  }

  // ===== หน้าความรู้ศึกษาก่อนเข้าเล่นเกม (3 บท: องค์ประกอบ / ภาพสัญลักษณ์ / ค่าความสั้น-ยาวโน้ต) =====
  function renderStudy(slot) {
    appState.studiedSet.add(appState.studySubTab);
    saveStudied();
    const doneCount = appState.studiedSet.size;
    const allStudied = doneCount >= 3;

    let bodyHtml = '';

    if (appState.studySubTab === 'elements') {
      bodyHtml = `
        <h3 style="margin-bottom:4px;">🎵 บทที่ 1: องค์ประกอบดนตรีสากล 7 ประการ</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--text-sub);">กดปุ่มฟังเสียงจริงเปรียบเทียบ เพื่อฝึกทักษะการฟังก่อนเข้าเล่นเกม</p>

        <div class="demo-btn-grid">
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="slow">🐢 ช้า (Adagio)</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="fast">⚡ เร็ว (Allegro)</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="m3">🥁 อัตรา 3/4</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="m4">🥁 อัตรา 4/4</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="maj">☀️ คอร์ด Major</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="min">🌧️ คอร์ด Minor</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="cresc">🔊 Crescendo (&lt;)</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="decresc">🔉 Decrescendo (&gt;)</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="mono">👤 Monophony</button>
          <button type="button" class="btn btn-outline btn-sm d-btn" data-d="homo">🎸 Homophony</button>
        </div>

        <div class="study-grid">
          <div class="study-item"><strong>1. จังหวะ (Rhythm)</strong> — ความสั้น-ยาว, ความเร็ว (Largo ช้ามาก / Adagio ช้า / Allegro เร็ว) และอัตราจังหวะ (2/4, 3/4, 4/4)</div>
          <div class="study-item"><strong>2. ทำนอง (Melody)</strong> — ระดับเสียงสูง-ต่ำของโน้ตสากล (C D E F G A B) เคลื่อนที่แบบขั้นบันได (Conjunct) หรือกระโดดข้ามขั้น (Disjunct)</div>
          <div class="study-item"><strong>3. เสียงประสาน (Harmony)</strong> — เสียง 2 เสียงขึ้นไปพร้อมกันเป็นคอร์ด (Major สดใส / Minor เศร้า)</div>
          <div class="study-item"><strong>4. สีสันของเสียง (Timbre)</strong> — เอกลักษณ์เสียง 4 กลุ่ม: เครื่องสาย, เป่าลมไม้, เป่าลมทองเหลือง (ทรัมเป็ต/ทรอมโบน), เครื่องกระทบ</div>
          <div class="study-item"><strong>5. ความดัง-เบา (Dynamics)</strong> — pp เบามาก, p เบา, mf ดังปานกลาง, f ดัง, ff ดังมาก, Crescendo (&lt;) ค่อยๆ ดังขึ้น</div>
          <div class="study-item"><strong>6. พื้นผิว (Texture)</strong> — Monophony (ทำนองเดี่ยว), Homophony (ทำนอง+คอร์ดคลอ), Polyphony (หลายแนวทำนองสอดประสาน)</div>
          <div class="study-item"><strong>7. คีตลักษณ์ (Form)</strong> — โครงสร้างท่อนเพลง เช่น Binary (AB) และ Ternary (ABA)</div>
        </div>

        <button type="button" class="btn btn-primary btn-full" id="go-next-study" data-next="symbols" style="margin-top:14px;">
          ถัดไป: บทที่ 2 ภาพเครื่องหมายสัญลักษณ์ดนตรี →
        </button>
      `;
    } else if (appState.studySubTab === 'symbols') {
      const symbols = [
        { svg: SVG.staffSymbol(), name: 'บรรทัด 5 เส้น (Staff)', desc: 'มี 5 เส้น 4 ช่อง นับจากล่างขึ้นบน ใช้บันทึกตัวโน้ตและเส้นกั้นห้อง' },
        { svg: SVG.trebleClef(), name: 'กุญแจซอล (Treble Clef)', desc: 'หัววนที่เส้นที่ 2 กำหนดให้โน้ตบนเส้นที่ 2 เป็นเสียงซอล (G) ใช้กับเสียงกลาง-สูง' },
        { svg: SVG.bassClef(), name: 'กุญแจฟา (Bass Clef)', desc: 'จุด 2 จุดคร่อมเส้นที่ 4 กำหนดให้เส้นที่ 4 เป็นเสียงฟา (F) ใช้กับเสียงต่ำ' },
        { svg: SVG.timeSignature(4, 4), name: 'อัตราจังหวะ (Time Signature)', desc: 'เลขบน = จำนวนจังหวะใน 1 ห้อง, เลขล่าง 4 = โน้ตตัวดำมีค่า 1 จังหวะ' },
        { svg: SVG.sharpSymbol(), name: 'ชาร์ป (Sharp ♯)', desc: 'แปลงระดับเสียงของตัวโน้ตให้ "สูงขึ้นครึ่งเสียง"' },
        { svg: SVG.flatSymbol(), name: 'แฟลต (Flat ♭)', desc: 'แปลงระดับเสียงของตัวโน้ตให้ "ต่ำลงครึ่งเสียง"' },
        { svg: SVG.naturalSymbol(), name: 'เนเชอรัล (Natural ♮)', desc: 'ยกเลิกชาร์ปหรือแฟลต คืนระดับเสียงโน้ตกลับสู่เสียงปกติ' },
        { svg: SVG.repeatSign(), name: 'เครื่องหมายย้อน (Repeat)', desc: 'สั่งให้ผู้บรรเลงย้อนกลับไปเล่นซ้ำช่วงที่กำหนดอีกครั้ง' },
        { svg: SVG.crescendoSymbol(), name: 'Crescendo (<)', desc: 'ค่อยๆ เพิ่มความดังของเสียงจากเบา (p) ไปหาดัง (f)' },
        { svg: SVG.decrescendoSymbol(), name: 'Decrescendo (>)', desc: 'ค่อยๆ ลดความดังของเสียงจากดัง (f) ไปหาเบา (p)' }
      ];

      bodyHtml = `
        <h3 style="margin-bottom:4px;">🎼 บทที่ 2: ภาพเครื่องหมายและสัญลักษณ์ทางดนตรีสากล</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--text-sub);">จดจำรูปร่าง ชื่อ และหน้าที่ของสัญลักษณ์แต่ละตัวให้แม่น เพราะจะออกในเกม!</p>

        <div class="symbol-grid">
          ${symbols.map(s => `
            <div class="symbol-card">
              ${s.svg}
              <div class="sym-name">${esc(s.name)}</div>
              <div class="sym-desc">${esc(s.desc)}</div>
            </div>
          `).join('')}
        </div>

        <button type="button" class="btn btn-primary btn-full" id="go-next-study" data-next="notes" style="margin-top:14px;">
          ถัดไป: บทที่ 3 ค่าความสั้น-ยาวของโน้ตสากล →
        </button>
      `;
    } else {
      const noteItems = [
        {
          beats: 4,
          noteSvg: SVG.wholeNote(),
          restSvg: SVG.wholeRest(),
          name: 'โน้ตตัวกลม (Whole Note)',
          restName: 'ตัวหยุดตัวกลม',
          beatLabel: '4 จังหวะ',
          desc: 'หัวกลมโปร่ง ไม่มีหาง เสียงยาวที่สุด (ตัวหยุดห้อยใต้เส้นที่ 4)',
          bars: [100]
        },
        {
          beats: 2,
          noteSvg: SVG.halfNote(),
          restSvg: SVG.halfRest(),
          name: 'โน้ตตัวขาว (Half Note)',
          restName: 'ตัวหยุดตัวขาว',
          beatLabel: '2 จังหวะ',
          desc: 'หัวโปร่ง มีหาง เสียงยาวครึ่งหนึ่งของตัวกลม (ตัวหยุดวางบนเส้นที่ 3)',
          bars: [50, 50]
        },
        {
          beats: 1,
          noteSvg: SVG.quarterNote(),
          restSvg: SVG.quarterRest(),
          name: 'โน้ตตัวดำ (Quarter Note)',
          restName: 'ตัวหยุดตัวดำ',
          beatLabel: '1 จังหวะ',
          desc: 'หัวทึบ มีหาง เป็นจังหวะหลักในอัตรา 4/4 (ตัวหยุดคล้ายสายฟ้า)',
          bars: [25, 25, 25, 25]
        },
        {
          beats: 0.5,
          noteSvg: SVG.eighthNote(),
          restSvg: SVG.eighthRest(),
          name: 'โน้ตเขบ็ตหนึ่งชั้น (Eighth Note)',
          restName: 'ตัวหยุดเขบ็ตหนึ่งชั้น',
          beatLabel: '½ จังหวะ (ครึ่งจังหวะ)',
          desc: 'หัวทึบ มีหางและธง 1 ชั้น (2 ตัวรวมกัน = 1 จังหวะ)',
          bars: [12, 12, 12, 12, 12, 12, 12, 12]
        },
        {
          beats: 0.25,
          noteSvg: SVG.sixteenthNote(),
          restSvg: SVG.sixteenthRest(),
          name: 'โน้ตเขบ็ตสองชั้น (Sixteenth Note)',
          restName: 'ตัวหยุดเขบ็ตสองชั้น',
          beatLabel: '¼ จังหวะ',
          desc: 'หัวทึบ มีธง 2 ชั้น เสียงสั้นและเร็วมาก (4 ตัวรวมกัน = 1 จังหวะ)',
          bars: [10, 10, 10, 10]
        }
      ];

      bodyHtml = `
        <h3 style="margin-bottom:4px;">⏱️ บทที่ 3: ค่าความสั้น-ยาวของโน้ตและตัวหยุดสากล</h3>
        <p style="margin:0 0 10px;font-size:13px;color:var(--text-sub);">เทียบในอัตราจังหวะ 4/4 — แตะปุ่ม <strong>🔊 ฟัง</strong> ที่แต่ละโน้ตเพื่อฟังความยาวเสียงจริงเทียบกับจังหวะเคาะ!</p>

        ${noteItems.map(n => `
          <div class="note-val-card">
            <div class="note-val-svg" title="${esc(n.name)} และ ${esc(n.restName)}">
              ${n.noteSvg}
              ${n.restSvg}
            </div>
            <div class="note-val-info">
              <h4>${esc(n.name)}</h4>
              <div style="font-weight:800;font-size:13px;color:var(--pink);">ค่า = ${esc(n.beatLabel)}</div>
              <p>${esc(n.desc)}</p>
              <div class="beat-bar">
                ${n.bars.map(w => `<div class="beat-box" style="flex:${w};"></div>`).join('')}
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm note-dur-btn" data-beats="${n.beats}" style="flex-shrink:0;">
              🔊 ฟัง
            </button>
          </div>
        `).join('')}

        <div style="margin-top:12px;">
          <strong style="font-size:13.5px;display:block;margin-bottom:6px;color:var(--primary-dark);">📐 แผนผังความสัมพันธ์ค่าความสั้น-ยาวของโน้ต</strong>
          ${SVG.noteTreeDiagram()}
        </div>
      `;
    }

    slot.innerHTML = `
      <div class="study-progress-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong>📚 เนื้อหาความรู้ศึกษาก่อนเข้าเล่นเกม</strong>
          <span class="pill ${allStudied ? 'pill-score' : 'pill-stage'}">อ่านแล้ว ${doneCount}/3 บท</span>
        </div>
        <div class="progress" style="margin-bottom:0;height:7px;">
          <div class="progress-fill" style="width:${Math.round((doneCount / 3) * 100)}%"></div>
        </div>
      </div>

      <div class="study-tabs">
        <button type="button" class="study-tab ${appState.studySubTab === 'elements' ? 'active' : ''} ${appState.studiedSet.has('elements') ? 'done-tab' : ''}" data-st="elements">
          1. องค์ประกอบ 7 อย่าง
        </button>
        <button type="button" class="study-tab ${appState.studySubTab === 'symbols' ? 'active' : ''} ${appState.studiedSet.has('symbols') ? 'done-tab' : ''}" data-st="symbols">
          2. ภาพสัญลักษณ์
        </button>
        <button type="button" class="study-tab ${appState.studySubTab === 'notes' ? 'active' : ''} ${appState.studiedSet.has('notes') ? 'done-tab' : ''}" data-st="notes">
          3. ค่าความสั้น-ยาวโน้ต
        </button>
      </div>

      <div class="card">
        ${bodyHtml}
      </div>

      <div class="card" style="text-align:center;background:linear-gradient(135deg,#eef2ff,#fdf2f8);border-color:#c7d2fe;">
        <h4 style="margin-bottom:4px;">${allStudied ? '🎉 ศึกษาครบทั้ง 3 บทแล้ว พร้อมลงสนาม!' : '🎮 พร้อมทดสอบความรู้ความจำและทักษะหรือยัง?'}</h4>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text-sub);">
          ${allStudied ? 'ไปพิชิตเกม 10 ด่านเก็บ 10 คะแนนกันเลย!' : 'แนะนำให้อ่านครบทั้ง 3 แท็บด้านบนก่อน เพื่อให้ได้คะแนนเต็ม 10 นะครับ'}
        </p>
        <button type="button" class="btn btn-pink btn-full" id="study-start-game" style="font-size:16px;">
          🚀 เข้าสู่เกมทดสอบความรู้ 10 ด่าน (10 คะแนน)
        </button>
      </div>
    `;

    slot.querySelectorAll('.study-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        appState.studySubTab = btn.dataset.st;
        renderStudy(slot);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const nextStudyBtn = slot.querySelector('#go-next-study');
    if (nextStudyBtn) {
      nextStudyBtn.addEventListener('click', () => {
        appState.studySubTab = nextStudyBtn.dataset.next;
        renderStudy(slot);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    slot.querySelectorAll('.d-btn').forEach(b => {
      b.addEventListener('click', () => {
        const d = b.dataset.d;
        if (d === 'slow') playBeat(4, 2, 64);
        else if (d === 'fast') playBeat(4, 2, 134);
        else if (d === 'm3') playBeat(3, 2, 98);
        else if (d === 'm4') playBeat(4, 2, 98);
        else if (d === 'maj') playChord(['C4', 'E4', 'G4'], 1.2, 0.28);
        else if (d === 'min') playChord(['D4', 'F4', 'A4'], 1.2, 0.28);
        else if (d === 'cresc') playDynamics('crescendo');
        else if (d === 'decresc') playDynamics('decrescendo');
        else if (d === 'mono') playTexture('monophony');
        else if (d === 'homo') playTexture('homophony');
      });
    });

    slot.querySelectorAll('.note-dur-btn').forEach(b => {
      b.addEventListener('click', () => {
        playNoteDurationDemo(Number(b.dataset.beats));
      });
    });

    slot.querySelector('#study-start-game').addEventListener('click', startRun);
  }

  function renderLobby(slot) {
    const st = appState.student;
    const own = appState.scores.find(x => String(x.studentId) === String(st.id));
    const roomDone = appState.scores.filter(x => String(x.room) === String(st.room)).length;
    const roomTotal = window.STUDENTS_DB.getRoomStudents(st.room).length;
    const studiedCount = appState.studiedSet.size;

    slot.innerHTML = `
      <div class="hero-stage">
        <div class="hero-pill">🎮 กิจกรรมเก็บคะแนน 10 คะแนน</div>
        <h1>เกมองค์ประกอบดนตรีสากล & สัญลักษณ์โน้ต</h1>
        <p>ทดสอบความรู้ • ความจำภาพสัญลักษณ์ • ค่าความสั้น-ยาวโน้ต • ทักษะการฟัง</p>
      </div>

      <div class="card">
        <div class="stat-3" style="margin-top:0;">
          <div class="stat-box">
            <div class="v" style="color:var(--primary);">${own ? `${own.score}/10` : '-/10'}</div>
            <div class="l">คะแนนสูงสุดของคุณ</div>
          </div>
          <div class="stat-box">
            <div class="v" style="color:var(--green);">${roomDone}/${roomTotal}</div>
            <div class="l">เพื่อน ${esc(st.roomLabel)} เล่นแล้ว</div>
          </div>
          <div class="stat-box">
            <div class="v" style="color:var(--amber);">${studiedCount}/3 บท</div>
            <div class="l">ศึกษาบทเรียนแล้ว</div>
          </div>
        </div>

        <button type="button" class="btn btn-pink btn-full" id="btn-go-play" style="font-size:16.5px;margin-bottom:10px;">
          🚀 ${own ? 'เล่นเกมใหม่ (เก็บคะแนนสูงสุด)' : 'เริ่มเล่นเกม 10 ด่านเลย!'}
        </button>
        <div class="btn-row">
          <button type="button" class="btn btn-outline btn-sm" id="btn-go-study">📚 ทบทวนสัญลักษณ์ & ค่าโน้ต</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-go-board">🏆 ดูคะแนน ${esc(st.roomLabel)}</button>
        </div>
      </div>

      <div class="card">
        <h4 style="margin-bottom:8px;">📌 โครงสร้าง 10 ด่าน (ด่านละ 1 คะแนน = เต็ม 10 คะแนน)</h4>
        <ul style="margin:0;padding-left:18px;font-size:13.5px;color:var(--text-sub);line-height:1.7;">
          <li><strong>ด่าน 1–2:</strong> ทดสอบความจำภาพเครื่องหมายสัญลักษณ์ดนตรีสากล (กุญแจซอล, ชาร์ป)</li>
          <li><strong>ด่าน 3–5:</strong> ทดสอบค่าความสั้น-ยาวของโน้ตสากล คำนวณจังหวะ และภาพตัวหยุด</li>
          <li><strong>ด่าน 6–10:</strong> ทดสอบทักษะการฟังและปฏิบัติ (อัตราจังหวะ, เปียโนจำลอง, คอร์ด, ความดัง-เบา, พื้นผิวเสียง)</li>
        </ul>
      </div>
    `;

    slot.querySelector('#btn-go-play').addEventListener('click', startRun);
    slot.querySelector('#btn-go-study').addEventListener('click', () => {
      appState.tab = 'study';
      render();
    });
    slot.querySelector('#btn-go-board').addEventListener('click', () => {
      appState.boardRoom = st.room;
      appState.tab = 'scores';
      render();
    });
  }

  function renderPlaying(slot) {
    const st = runStages[stageIdx];
    const pct = Math.round((stageIdx / runStages.length) * 100);
    const letters = ['A', 'B', 'C', 'D'];

    slot.innerHTML = `
      <div class="card">
        <div class="hud">
          <span class="pill pill-stage">ด่าน ${stageIdx + 1} / ${runStages.length}</span>
          <span class="pill pill-score">⭐ ${curScore} / ${CONFIG.maxScore}</span>
          <span class="pill pill-combo">🔥 คอมโบ ${combo}</span>
        </div>
        <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>

        <span class="pill pill-tag">${st.icon} ${esc(st.element)}</span>
        <h3 style="font-size:16px;margin:8px 0 4px;">${esc(st.prompt)}</h3>

        ${typeof st.visualHtml === 'function' ? `
          <div class="stage-visual-box">
            ${st.visualHtml()}
          </div>
        ` : ''}

        <button type="button" class="sound-btn" id="btn-stage-sound">
          <span class="eq-bars"><span></span><span></span><span></span></span>
          <span>🔊 ${esc(st.soundLabel)}</span>
        </button>

        ${st.kind === 'piano' ? `
          <div style="text-align:center;margin-bottom:8px;">
            <button type="button" class="btn btn-outline btn-sm" id="btn-ref-do">🎵 ฟังเสียงอ้างอิง โด (C)</button>
          </div>
          <div class="mini-piano" id="stage-piano">
            ${NOTES.map(n => `
              <button type="button" class="pkey" data-note="${n.key}">
                <span>${n.thai}</span>
                <small>${n.west}</small>
              </button>
            `).join('')}
          </div>
        ` : `
          <div id="choice-list">
            ${st.shuffled.map((ch, idx) => `
              <button type="button" class="choice" data-cidx="${idx}">
                <span class="choice-idx">${letters[idx]}</span>
                <span>${esc(ch.text)}</span>
              </button>
            `).join('')}
          </div>
        `}

        <div id="stage-fb"></div>
      </div>
    `;

    const soundBtn = slot.querySelector('#btn-stage-sound');
    const triggerAudio = () => {
      soundBtn.classList.add('playing');
      if (st.kind === 'piano') {
        playNote(st.targetNote, 0.9, 0.42);
      } else if (typeof st.play === 'function') {
        st.play();
      }
      setTimeout(() => soundBtn.classList.remove('playing'), 950);
    };
    soundBtn.addEventListener('click', triggerAudio);
    setTimeout(triggerAudio, 250);

    const fb = slot.querySelector('#stage-fb');

    function finishStage(isRight, explanation) {
      if (isRight) {
        curScore++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        playSfx(true);
      } else {
        combo = 0;
        playSfx(false);
      }
      runLogs.push({ stage: stageIdx + 1, element: st.element, ok: isRight });

      fb.innerHTML = `
        <div class="alert ${isRight ? 'ok' : 'err'}" style="margin-bottom:12px;">
          ${isRight ? '✅' : '❌'} <div><strong>${isRight ? 'ถูกต้อง! +1 คะแนน' : 'ยังไม่ถูกครับ'}</strong><br/>💡 ${esc(explanation)}</div>
        </div>
        <button type="button" class="btn btn-primary btn-full" id="btn-next-stage">
          ${stageIdx + 1 >= runStages.length ? '🏁 สรุปคะแนนและบันทึกผล' : 'ด่านถัดไป →'}
        </button>
      `;

      fb.querySelector('#btn-next-stage').addEventListener('click', async (e) => {
        if (stageIdx + 1 >= runStages.length) {
          const btn = e.currentTarget;
          btn.disabled = true;
          btn.textContent = 'กำลังบันทึกคะแนน...';
          elapsedSec = Math.max(1, Math.round((Date.now() - startTime) / 1000));
          lastSubmitInfo = await submitGameScore(appState.student, curScore, maxCombo, elapsedSec, runLogs);
          appState.view = 'result';
          render();
          if (curScore >= 6) burstConfetti();
        } else {
          stageIdx++;
          answered = false;
          render();
          window.scrollTo({ top: 0 });
        }
      });
    }

    if (st.kind === 'piano') {
      slot.querySelector('#btn-ref-do').addEventListener('click', () => playNote('C4', 0.75, 0.36));
      const keys = slot.querySelectorAll('.pkey');
      keys.forEach(k => {
        k.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const noteKey = k.dataset.note;
          playNote(noteKey, 0.6);
          const isRight = noteKey === st.targetNote;
          if (isRight) {
            k.classList.add('ok');
          } else {
            k.classList.add('no');
            const rightKey = slot.querySelector(`.pkey[data-note="${st.targetNote}"]`);
            if (rightKey) rightKey.classList.add('ok');
          }
          finishStage(isRight, st.explainTemplate(st.targetNote));
        });
      });
    } else {
      const btns = slot.querySelectorAll('.choice');
      btns.forEach(b => {
        b.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const idx = Number(b.dataset.cidx);
          const chosen = st.shuffled[idx];
          if (chosen.ok) {
            b.classList.add('correct');
          } else {
            b.classList.add('wrong');
            const rightIdx = st.shuffled.findIndex(c => c.ok);
            if (rightIdx >= 0 && btns[rightIdx]) btns[rightIdx].classList.add('correct');
          }
          finishStage(chosen.ok, st.explain);
        });
      });
    }
  }

  function renderResult(slot) {
    const st = appState.student;
    const stars = curScore >= 8 ? '⭐⭐⭐' : curScore >= 5 ? '⭐⭐' : '⭐';
    const msg = curScore >= 8
      ? 'สุดยอดมาก! แม่นทั้งสัญลักษณ์ ค่าโน้ต และทักษะการฟัง'
      : curScore >= 5
        ? 'เก่งมาก! ผ่านเกณฑ์แล้ว'
        : 'ลองกลับไปทบทวนภาพสัญลักษณ์และค่าโน้ต แล้วมาแก้มือนะ!';

    slot.innerHTML = `
      <div class="card" style="text-align:center;padding:22px 16px;">
        <div style="font-size:40px;letter-spacing:4px;margin-bottom:6px;">${stars}</div>
        <h2>${msg}</h2>
        <p style="margin:4px 0 8px;color:var(--text-sub);font-size:13.5px;">
          ${esc(st.fullName)} • ${esc(st.roomLabel)} เลขที่ ${st.no}
        </p>

        <div style="font-family:var(--font-head);font-size:46px;font-weight:800;color:var(--primary);line-height:1.1;margin:8px 0;">
          ${curScore} <span style="font-size:22px;color:var(--text-muted);">/ ${CONFIG.maxScore}</span>
        </div>

        <div style="font-size:13px;font-weight:700;color:var(--green);margin-bottom:10px;">
          ${lastSubmitInfo?.synced
            ? `✅ บันทึกคะแนนสูงสุด (${lastSubmitInfo.bestScore}/10) ลง Google Sheet แล้ว`
            : `✅ บันทึกคะแนนสูงสุด (${lastSubmitInfo?.bestScore ?? curScore}/10) ในเครื่องแล้ว`}
        </div>

        <div class="stat-3">
          <div class="stat-box">
            <div class="v">${lastSubmitInfo?.bestScore ?? curScore}/10</div>
            <div class="l">คะแนนสูงสุด</div>
          </div>
          <div class="stat-box">
            <div class="v" style="color:#b45309;">🔥 ${maxCombo}</div>
            <div class="l">คอมโบสูงสุด</div>
          </div>
          <div class="stat-box">
            <div class="v" style="color:var(--primary);">⏱ ${elapsedSec} วิ</div>
            <div class="l">เวลาที่ใช้</div>
          </div>
        </div>

        <div class="btn-row" style="margin-bottom:10px;">
          <button type="button" class="btn btn-primary" id="res-scores">🏆 ดูคะแนนและอันดับ</button>
          <button type="button" class="btn btn-outline" id="res-again">↺ เล่นอีกครั้ง</button>
        </div>
        <button type="button" class="btn btn-ghost btn-full" id="res-study">📚 กลับไปทบทวนบทเรียน</button>
      </div>
    `;

    slot.querySelector('#res-scores').addEventListener('click', () => {
      appState.boardRoom = st.room;
      appState.tab = 'scores';
      render();
    });
    slot.querySelector('#res-again').addEventListener('click', startRun);
    slot.querySelector('#res-study').addEventListener('click', () => {
      appState.tab = 'study';
      render();
    });
  }

  function renderScoreboard(slot) {
    const scoreById = {};
    appState.scores.forEach(s => { scoreById[String(s.studentId)] = s; });

    const targetStudents = appState.boardRoom === 'ALL'
      ? window.STUDENTS_DB.all
      : window.STUDENTS_DB.getRoomStudents(appState.boardRoom);

    const q = appState.boardSearch.trim().toLowerCase();
    const filteredStudents = targetStudents.filter(st => {
      if (!q) return true;
      return st.id.includes(q) || st.fullName.toLowerCase().includes(q) || String(st.no) === q;
    });

    const ranked = filteredStudents
      .filter(st => scoreById[st.id])
      .map(st => ({ st, rec: scoreById[st.id] }))
      .sort((a, b) => {
        const diff = Number(b.rec.score || 0) - Number(a.rec.score || 0);
        if (diff !== 0) return diff;
        return Number(a.rec.elapsedSec || 9999) - Number(b.rec.elapsedSec || 9999);
      });

    const doneInRoom = targetStudents.filter(st => scoreById[st.id]).length;
    const avgScore = doneInRoom
      ? (targetStudents.reduce((acc, st) => acc + (scoreById[st.id] ? Number(scoreById[st.id].score) : 0), 0) / doneInRoom).toFixed(1)
      : '0.0';

    const medals = ['🥇', '🥈', '🥉'];
    const me = appState.student;
    const myRec = me ? scoreById[me.id] : null;

    slot.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
          <div>
            <h3>🏆 ตรวจสอบคะแนนเกม (เต็ม 10)</h3>
            <p style="margin:2px 0 0;font-size:12.5px;color:var(--text-sub);">
              ส่งแล้ว ${doneInRoom}/${targetStudents.length} คน • ค่าเฉลี่ย ${avgScore}/10
            </p>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="sb-csv">⬇ CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="sb-sync">↻ อัปเดต</button>
          </div>
        </div>

        ${me ? `
          <div class="alert info" style="margin-top:0;margin-bottom:12px;">
            👤 <div>
              <strong>คะแนนของคุณ (${esc(me.fullName)}):</strong>
              ${myRec ? `<strong style="color:var(--green);">${myRec.score} / 10 คะแนน</strong>` : 'ยังไม่ได้บันทึกคะแนน'}
            </div>
          </div>
        ` : ''}

        <div class="filter-bar">
          <button type="button" class="chip ${appState.boardRoom === 'ALL' ? 'active' : ''}" data-broom="ALL">ทุกห้อง (${window.STUDENTS_DB.all.length})</button>
          ${window.GAME_ROOMS.map(r => `
            <button type="button" class="chip ${appState.boardRoom === r.sheet ? 'active' : ''}" data-broom="${esc(r.sheet)}">${esc(r.label)}</button>
          `).join('')}
        </div>

        <div class="seg">
          <button type="button" class="${appState.boardMode === 'rank' ? 'active' : ''}" data-bmode="rank">🥇 อันดับคะแนน (${ranked.length})</button>
          <button type="button" class="${appState.boardMode === 'roster' ? 'active' : ''}" data-bmode="roster">📋 เช็กรายชื่อทั้งห้อง (${filteredStudents.length})</button>
        </div>

        <input id="sb-search" class="input" placeholder="🔍 ค้นหาชื่อ นามสกุล เลขที่ หรือเลขประจำตัว..." value="${esc(appState.boardSearch)}" style="margin-bottom:12px;" />

        ${appState.boardMode === 'rank' ? (
          ranked.length === 0 ? `
            <div style="text-align:center;padding:28px 12px;color:var(--text-sub);">
              <div style="font-size:38px;margin-bottom:6px;">🎮</div>
              <strong>ยังไม่มีคะแนนที่บันทึกในกลุ่มนี้</strong>
              <p style="font-size:13px;margin:4px 0 0;">เริ่มเล่นเกมเพื่อเป็นคนแรกที่ขึ้นอันดับ 1 กันเลย!</p>
            </div>
          ` : ranked.map(({ st, rec }, idx) => {
            const isMe = me && me.id === st.id;
            return `
              <div class="rank-item ${isMe ? 'me' : ''}">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <div class="rank-num">${medals[idx] || (idx + 1)}</div>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${esc(st.fullName)} ${isMe ? '(คุณ)' : ''}
                    </div>
                    <div style="font-size:12px;color:var(--text-sub);">
                      ${esc(st.roomLabel)} • เลขที่ ${st.no} • รหัส ${esc(st.id)}
                      ${rec.elapsedSec ? ` • ⏱ ${rec.elapsedSec} วิ` : ''}
                    </div>
                  </div>
                </div>
                <span class="score-pill">${rec.score}/10</span>
              </div>
            `;
          }).join('')
        ) : (
          filteredStudents.map(st => {
            const rec = scoreById[st.id];
            const isMe = me && me.id === st.id;
            return `
              <div class="rank-item ${isMe ? 'me' : ''}">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                  <div class="rank-num">${st.no}</div>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${esc(st.fullName)} ${isMe ? '(คุณ)' : ''}
                    </div>
                    <div style="font-size:12px;color:var(--text-sub);">
                      ${esc(st.roomLabel)} • รหัส ${esc(st.id)}
                    </div>
                  </div>
                </div>
                ${rec
                  ? `<span class="score-pill">${rec.score}/10</span>`
                  : `<span class="score-pill none">ยังไม่เล่น</span>`}
              </div>
            `;
          }).join('')
        )}
      </div>
    `;

    slot.querySelectorAll('[data-broom]').forEach(b => {
      b.addEventListener('click', () => {
        appState.boardRoom = b.dataset.broom;
        renderScoreboard(slot);
      });
    });

    slot.querySelectorAll('[data-bmode]').forEach(b => {
      b.addEventListener('click', () => {
        appState.boardMode = b.dataset.bmode;
        renderScoreboard(slot);
      });
    });

    slot.querySelector('#sb-search').addEventListener('input', (e) => {
      appState.boardSearch = e.target.value;
      renderScoreboard(slot);
    });

    slot.querySelector('#sb-sync').addEventListener('click', async () => {
      toast('กำลังดึงคะแนนล่าสุดจาก Google Sheet...', 'ok');
      const ok = await fetchCloudScores();
      renderScoreboard(slot);
      toast(ok ? 'อัปเดตคะแนนจากชีตเรียบร้อย!' : 'แสดงคะแนนในเครื่อง (ออฟไลน์)', ok ? 'ok' : 'warn');
    });

    slot.querySelector('#sb-csv').addEventListener('click', () => {
      const headers = ['ห้อง', 'เลขที่', 'เลขประจำตัว', 'ชื่อ-สกุล', 'คะแนนเกมองค์ประกอบดนตรี (เต็ม 10)', 'สถานะ'];
      const rows = targetStudents.map(st => {
        const rec = scoreById[st.id];
        return [st.roomLabel, st.no, st.id, st.fullName, rec ? rec.score : '', rec ? 'เล่นแล้ว' : 'ยังไม่เล่น'];
      });
      const csv = '\uFEFF' + [headers, ...rows]
        .map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `คะแนนเกมองค์ประกอบดนตรี_${appState.boardRoom}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // ===== Bootstrap =====
  async function init() {
    loadStudied();
    appState.scores = loadLocalScores();
    const params = new URLSearchParams(window.location.search);
    const sidFromUrl = params.get('sid');
    const saved = safeParse(localStorage.getItem(LS.SESSION), null);
    const targetId = sidFromUrl || saved?.studentId;
    if (targetId) {
      const st = window.STUDENTS_DB.findById(targetId);
      if (st) {
        appState.student = st;
        appState.boardRoom = st.room;
        appState.view = 'lobby';
        const hasScore = appState.scores.some(x => String(x.studentId) === String(st.id));
        appState.tab = hasScore ? 'play' : 'study';
        localStorage.setItem(LS.SESSION, JSON.stringify({ studentId: st.id }));
      }
    }
    await fetchCloudScores();
    render();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
