// คลังภาพเวกเตอร์ SVG เครื่องหมายสัญลักษณ์ทางดนตรีสากล และค่าความสั้น-ยาวของโน้ตสากล
// ออกแบบให้แสดงผลคมชัดเหมือนกันทุกอุปกรณ์ (iOS / Android / Desktop) ไม่เพี้ยนตามฟอนต์
window.MusicSVG = (function () {
  function staffLines(x1 = 10, x2 = 150, yStart = 24, gap = 10) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const y = yStart + i * gap;
      s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#94a3b8" stroke-width="1.5"/>`;
    }
    return s;
  }

  // ===== ภาพโน้ตสากล (Note Values) =====
  const wholeNote = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="โน้ตตัวกลม">
      <ellipse cx="50" cy="46" rx="18" ry="12" fill="none" stroke="#1e1b4b" stroke-width="4.5" transform="rotate(-12 50 46)"/>
      <ellipse cx="50" cy="46" rx="9" ry="6" fill="#fff" transform="rotate(14 50 46)"/>
    </svg>`;

  const halfNote = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="โน้ตตัวขาว">
      <line x1="60" y1="62" x2="60" y2="14" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
      <ellipse cx="47" cy="64" rx="14" ry="10" fill="#ffffff" stroke="#1e1b4b" stroke-width="4" transform="rotate(-22 47 64)"/>
    </svg>`;

  const quarterNote = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="โน้ตตัวดำ">
      <line x1="60" y1="62" x2="60" y2="14" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
      <ellipse cx="47" cy="64" rx="14" ry="10" fill="#1e1b4b" transform="rotate(-22 47 64)"/>
    </svg>`;

  const eighthNote = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="โน้ตเขบ็ตหนึ่งชั้น">
      <line x1="56" y1="62" x2="56" y2="14" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M56 15 C74 20, 80 34, 70 48 C74 36, 68 27, 56 24 Z" fill="#4f46e5"/>
      <ellipse cx="43" cy="64" rx="14" ry="10" fill="#1e1b4b" transform="rotate(-22 43 64)"/>
    </svg>`;

  const sixteenthNote = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="โน้ตเขบ็ตสองชั้น">
      <line x1="55" y1="62" x2="55" y2="12" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M55 13 C74 18, 80 30, 71 42 C74 32, 68 24, 55 21 Z" fill="#4f46e5"/>
      <path d="M55 26 C74 31, 80 43, 71 55 C74 45, 68 37, 55 34 Z" fill="#ec4899"/>
      <ellipse cx="42" cy="64" rx="14" ry="10" fill="#1e1b4b" transform="rotate(-22 42 64)"/>
    </svg>`;

  // ===== ภาพตัวหยุด (Rest Values) =====
  const wholeRest = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="ตัวหยุดตัวกลม">
      <line x1="16" y1="36" x2="84" y2="36" stroke="#94a3b8" stroke-width="2"/>
      <rect x="35" y="36" width="30" height="12" rx="1.5" fill="#1e1b4b"/>
      <text x="50" y="68" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">ห้อยใต้เส้นที่ 4</text>
    </svg>`;

  const halfRest = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="ตัวหยุดตัวขาว">
      <line x1="16" y1="48" x2="84" y2="48" stroke="#94a3b8" stroke-width="2"/>
      <rect x="35" y="36" width="30" height="12" rx="1.5" fill="#1e1b4b"/>
      <text x="50" y="68" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">วางบนเส้นที่ 3</text>
    </svg>`;

  const quarterRest = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="ตัวหยุดตัวดำ">
      <path d="M44 16 L58 31 L44 45 L58 58 C51 56, 44 61, 47 69 C40 65, 38 56, 46 51 L38 41 L51 28 L42 18 Z"
        fill="#1e1b4b" stroke="#1e1b4b" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`;

  const eighthRest = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="ตัวหยุดเขบ็ตหนึ่งชั้น">
      <circle cx="43" cy="30" r="6" fill="#4f46e5"/>
      <path d="M45 34 Q55 37 60 25 L47 68" fill="none" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round"/>
    </svg>`;

  const sixteenthRest = () => `
    <svg viewBox="0 0 100 84" class="msvg" aria-label="ตัวหยุดเขบ็ตสองชั้น">
      <circle cx="44" cy="24" r="5.2" fill="#4f46e5"/>
      <circle cx="40" cy="40" r="5.2" fill="#ec4899"/>
      <path d="M46 28 Q56 30 61 20 L46 70" fill="none" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M42 44 Q52 46 56 37" fill="none" stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
    </svg>`;

  // ===== ภาพเครื่องหมายและสัญลักษณ์ทางดนตรีสากล =====
  const staffSymbol = () => `
    <svg viewBox="0 0 160 88" class="msvg-wide" aria-label="บรรทัด 5 เส้น">
      ${staffLines(16, 144, 24, 10)}
      <line x1="16" y1="24" x2="16" y2="64" stroke="#1e1b4b" stroke-width="2.5"/>
      <line x1="80" y1="24" x2="80" y2="64" stroke="#4f46e5" stroke-width="2"/>
      <line x1="140" y1="24" x2="140" y2="64" stroke="#1e1b4b" stroke-width="2"/>
      <line x1="145" y1="24" x2="145" y2="64" stroke="#1e1b4b" stroke-width="4"/>
      <text x="80" y="81" text-anchor="middle" font-size="11" fill="#4f46e5" font-weight="700">เส้นที่ 1 (ล่าง) → เส้นที่ 5 (บน)</text>
    </svg>`;

  const trebleClef = () => `
    <svg viewBox="0 0 160 96" class="msvg-wide" aria-label="กุญแจซอล">
      ${staffLines(14, 146, 28, 10)}
      <circle cx="78" cy="58" r="14" fill="none" stroke="#4f46e5" stroke-width="3.2"/>
      <path d="M78 72 C62 72, 58 55, 68 45 C78 35, 92 25, 84 12 C78 6, 70 12, 72 24 L80 80 C81 88, 72 91, 68 85"
        fill="none" stroke="#1e1b4b" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="78" cy="58" r="3.5" fill="#ec4899"/>
      <text x="116" y="61" font-size="11" fill="#ec4899" font-weight="700">← เส้นที่ 2 (G)</text>
    </svg>`;

  const bassClef = () => `
    <svg viewBox="0 0 160 96" class="msvg-wide" aria-label="กุญแจฟา">
      ${staffLines(14, 146, 28, 10)}
      <path d="M52 40 C52 28, 74 26, 76 42 C78 56, 62 68, 48 73"
        fill="none" stroke="#1e1b4b" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="54" cy="40" r="5" fill="#1e1b4b"/>
      <circle cx="88" cy="33" r="3.6" fill="#ec4899"/>
      <circle cx="88" cy="43" r="3.6" fill="#ec4899"/>
      <text x="118" y="42" font-size="11" fill="#ec4899" font-weight="700">← เส้นที่ 4 (F)</text>
    </svg>`;

  const sharpSymbol = () => `
    <svg viewBox="0 0 110 88" class="msvg" aria-label="เครื่องหมายชาร์ป">
      <line x1="43" y1="14" x2="43" y2="74" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round"/>
      <line x1="67" y1="12" x2="67" y2="72" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round"/>
      <line x1="27" y1="36" x2="83" y2="29" stroke="#4f46e5" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="27" y1="57" x2="83" y2="50" stroke="#4f46e5" stroke-width="5.5" stroke-linecap="round"/>
    </svg>`;

  const flatSymbol = () => `
    <svg viewBox="0 0 110 88" class="msvg" aria-label="เครื่องหมายแฟลต">
      <line x1="40" y1="12" x2="40" y2="74" stroke="#1e1b4b" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M40 46 C56 36, 74 44, 68 58 C64 67, 50 71, 40 74"
        fill="none" stroke="#ec4899" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const naturalSymbol = () => `
    <svg viewBox="0 0 110 88" class="msvg" aria-label="เครื่องหมายเนเชอรัล">
      <line x1="42" y1="12" x2="42" y2="60" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round"/>
      <line x1="68" y1="28" x2="68" y2="76" stroke="#1e1b4b" stroke-width="4" stroke-linecap="round"/>
      <line x1="42" y1="35" x2="68" y2="30" stroke="#0d9488" stroke-width="5.2" stroke-linecap="round"/>
      <line x1="42" y1="58" x2="68" y2="53" stroke="#0d9488" stroke-width="5.2" stroke-linecap="round"/>
    </svg>`;

  const repeatSign = () => `
    <svg viewBox="0 0 160 88" class="msvg-wide" aria-label="เครื่องหมายย้อน">
      ${staffLines(14, 146, 24, 10)}
      <line x1="30" y1="24" x2="30" y2="64" stroke="#1e1b4b" stroke-width="5"/>
      <line x1="37" y1="24" x2="37" y2="64" stroke="#1e1b4b" stroke-width="2"/>
      <circle cx="46" cy="39" r="3.4" fill="#4f46e5"/>
      <circle cx="46" cy="49" r="3.4" fill="#4f46e5"/>
      <circle cx="114" cy="39" r="3.4" fill="#4f46e5"/>
      <circle cx="114" cy="49" r="3.4" fill="#4f46e5"/>
      <line x1="123" y1="24" x2="123" y2="64" stroke="#1e1b4b" stroke-width="2"/>
      <line x1="130" y1="24" x2="130" y2="64" stroke="#1e1b4b" stroke-width="5"/>
      <text x="80" y="81" text-anchor="middle" font-size="11" fill="#4f46e5" font-weight="700">ย้อนกลับไปบรรเลงซ้ำ</text>
    </svg>`;

  const timeSignature = (top = 4, bottom = 4) => `
    <svg viewBox="0 0 160 88" class="msvg-wide" aria-label="อัตราจังหวะ ${top}/${bottom}">
      ${staffLines(14, 146, 24, 10)}
      <text x="64" y="44" text-anchor="middle" font-size="25" font-weight="800" fill="#4f46e5" font-family="Prompt, sans-serif">${top}</text>
      <text x="64" y="64" text-anchor="middle" font-size="25" font-weight="800" fill="#1e1b4b" font-family="Prompt, sans-serif">${bottom}</text>
      <text x="116" y="41" text-anchor="middle" font-size="10.5" fill="#4f46e5" font-weight="700">${top} จังหวะ/ห้อง</text>
      <text x="116" y="59" text-anchor="middle" font-size="10.5" fill="#475569" font-weight="600">ตัวดำ = 1 จังหวะ</text>
    </svg>`;

  const crescendoSymbol = () => `
    <svg viewBox="0 0 160 84" class="msvg-wide" aria-label="เครื่องหมาย Crescendo">
      <path d="M24 42 L134 20 M24 42 L134 64" fill="none" stroke="#ec4899" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="30" y="77" font-size="12" fill="#64748b" font-weight="700">เบา (p)</text>
      <text x="108" y="77" font-size="12" fill="#ec4899" font-weight="800">ดังขึ้น (f)</text>
    </svg>`;

  const decrescendoSymbol = () => `
    <svg viewBox="0 0 160 84" class="msvg-wide" aria-label="เครื่องหมาย Decrescendo">
      <path d="M24 20 L134 42 M24 64 L134 42" fill="none" stroke="#4f46e5" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="24" y="77" font-size="12" fill="#4f46e5" font-weight="800">ดัง (f)</text>
      <text x="104" y="77" font-size="12" fill="#64748b" font-weight="700">เบาลง (p)</text>
    </svg>`;

  // แผนผังพีระมิดความสัมพันธ์ค่าโน้ต (1 ตัวกลม = 2 ตัวขาว = 4 ตัวดำ = 8 เขบ็ตหนึ่งชั้น)
  const noteTreeDiagram = () => `
    <svg viewBox="0 0 320 185" style="width:100%;height:auto;display:block;" aria-label="แผนผังค่าความสั้นยาวของโน้ตสากล">
      <rect x="0" y="0" width="320" height="185" rx="14" fill="#f8fafc"/>
      <!-- Row 1: Whole -->
      <rect x="122" y="8" width="76" height="30" rx="8" fill="#4f46e5"/>
      <text x="160" y="27" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">𝅝 ตัวกลม = 4</text>

      <!-- Connectors 1->2 -->
      <line x1="160" y1="38" x2="88" y2="54" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="160" y1="38" x2="232" y2="54" stroke="#94a3b8" stroke-width="1.5"/>

      <!-- Row 2: Half x 2 -->
      <rect x="44" y="54" width="88" height="28" rx="8" fill="#7c3aed"/>
      <text x="88" y="72" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">ตัวขาว = 2</text>
      <rect x="188" y="54" width="88" height="28" rx="8" fill="#7c3aed"/>
      <text x="232" y="72" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700">ตัวขาว = 2</text>

      <!-- Connectors 2->3 -->
      <line x1="88" y1="82" x2="46" y2="98" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="88" y1="82" x2="122" y2="98" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="232" y1="82" x2="198" y2="98" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="232" y1="82" x2="274" y2="98" stroke="#94a3b8" stroke-width="1.5"/>

      <!-- Row 3: Quarter x 4 -->
      ${[46, 122, 198, 274].map(cx => `
        <rect x="${cx - 32}" y="98" width="64" height="26" rx="7" fill="#db2777"/>
        <text x="${cx}" y="115" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">ตัวดำ = 1</text>
      `).join('')}

      <!-- Row 4: Eighth x 8 -->
      ${[20, 56, 92, 128, 164, 200, 236, 272].map((x) => `
        <rect x="${x}" y="142" width="30" height="28" rx="6" fill="#0d9488"/>
        <text x="${x + 15}" y="160" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">½</text>
      `).join('')}
      <text x="160" y="181" text-anchor="middle" fill="#475569" font-size="10.5" font-weight="600">เขบ็ตหนึ่งชั้น 8 ตัว (ตัวละ ½ จังหวะ) = 4 จังหวะ</text>
    </svg>`;

  // สมการภาพโน้ตสำหรับด่านคำนวณจังหวะ
  const noteEquation = (items) => `
    <div class="note-eq-row">
      ${items.map((fn, idx) => `
        <div class="note-eq-chip">${fn()}</div>
        ${idx < items.length - 1 ? `<span class="note-eq-op">+</span>` : ''}
      `).join('')}
      <span class="note-eq-op">=</span>
      <span class="note-eq-q">? จังหวะ</span>
    </div>`;

  return {
    wholeNote,
    halfNote,
    quarterNote,
    eighthNote,
    sixteenthNote,
    wholeRest,
    halfRest,
    quarterRest,
    eighthRest,
    sixteenthRest,
    staffSymbol,
    trebleClef,
    bassClef,
    sharpSymbol,
    flatSymbol,
    naturalSymbol,
    repeatSign,
    timeSignature,
    crescendoSymbol,
    decrescendoSymbol,
    noteTreeDiagram,
    noteEquation
  };
})();
