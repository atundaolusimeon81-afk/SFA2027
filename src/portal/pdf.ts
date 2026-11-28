import { loadScriptOnce, showClubToast, SIMOLAT_SQUAD, getSquadPosGroup } from './shared';

async function ensureJsPDF(): Promise<any> {
  const w = window as unknown as { jspdf?: { jsPDF?: any } };
  if (w.jspdf && w.jspdf.jsPDF) return w.jspdf.jsPDF;
  const cdns = [
    'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
    'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
  ];
  for (const url of cdns) {
    try {
      await loadScriptOnce(url);
      if (w.jspdf && w.jspdf.jsPDF) return w.jspdf.jsPDF;
    } catch {
      /* Try next CDN mirror */
    }
  }
  return null;
}

export async function exportSquadRosterPDF(): Promise<void> {
  const btnExportPdf = document.getElementById('squadExportPdfBtn') as HTMLButtonElement | null;
  const originalBtnHtml = btnExportPdf ? btnExportPdf.innerHTML : '';
  if (btnExportPdf) {
    btnExportPdf.disabled = true;
    btnExportPdf.innerHTML = '<span>⏳ Exporting PDF...</span>';
  }
  try {
    showClubToast('⏳ Generating 23-player club squad PDF...');
    const jsPDF = await ensureJsPDF();
    if (!jsPDF) {
      showClubToast('⚠️ Unable to load PDF generator. Check connection and retry.');
      return;
    }

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 12;
    const contentW = pageW - margin * 2;

    const CLUB_EMERALD_DEEP: [number, number, number] = [2, 44, 34];
    const CLUB_EMERALD_DARK: [number, number, number] = [6, 78, 59];
    const CLUB_EMERALD: [number, number, number] = [4, 120, 87];
    const CLUB_EMERALD_MINT: [number, number, number] = [240, 253, 244];
    const CLUB_EMERALD_SOFT: [number, number, number] = [209, 250, 229];
    const CLUB_GOLD: [number, number, number] = [250, 204, 21];
    const CLUB_GOLD_METALLIC: [number, number, number] = [212, 175, 55];
    const CLUB_GOLD_DEEP: [number, number, number] = [161, 98, 7];
    const CLUB_INK: [number, number, number] = [15, 23, 42];
    const CLUB_MUTED: [number, number, number] = [71, 85, 105];

    const fullSquad = SIMOLAT_SQUAD.slice().sort((a, b) => Number(a.number) - Number(b.number));

    doc.setFillColor(...CLUB_EMERALD_DEEP);
    doc.rect(0, 0, pageW, 34, 'F');
    doc.setFillColor(...CLUB_EMERALD_DARK);
    doc.rect(0, 24, pageW, 10, 'F');
    doc.setFillColor(...CLUB_GOLD_METALLIC);
    doc.rect(0, 34, pageW, 2.2, 'F');

    const shieldX = pageW - margin - 26;
    doc.setFillColor(...CLUB_EMERALD);
    doc.setDrawColor(...CLUB_GOLD);
    doc.setLineWidth(0.75);
    doc.roundedRect(shieldX, 6, 26, 22, 3.2, 3.2, 'FD');
    doc.setTextColor(...CLUB_GOLD);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('SFA', shieldX + 13, 13.5, { align: 'center' });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.5);
    doc.text('THE LIONS', shieldX + 13, 18.8, { align: 'center' });
    doc.setTextColor(...CLUB_EMERALD_SOFT);
    doc.setFontSize(6.2);
    doc.text(`${fullSquad.length} PLAYERS`, shieldX + 13, 24.2, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17.5);
    doc.text('SIMOLAT FOOTBALL ACADEMY', margin, 13.5);
    doc.setTextColor(...CLUB_GOLD);
    doc.setFontSize(10);
    doc.text('OFFICIAL FIRST TEAM SQUAD ROSTER · 23 PLAYERS', margin, 20.5);
    doc.setTextColor(...CLUB_EMERALD_SOFT);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(`Ikoyi SW, Lagos & Isokun Ilesha, Osun State  •  Issued ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`, margin, 29.2);

    const gkCount = fullSquad.filter((p) => getSquadPosGroup(p) === 'GK').length;
    const defCount = fullSquad.filter((p) => getSquadPosGroup(p) === 'DEF').length;
    const midCount = fullSquad.filter((p) => getSquadPosGroup(p) === 'MID').length;
    const fwdCount = fullSquad.filter((p) => getSquadPosGroup(p) === 'FWD').length;
    const avgAge = (fullSquad.reduce((s, p) => s + Number(p.age || 0), 0) / fullSquad.length).toFixed(1);
    const avgPace = Math.round(fullSquad.reduce((s, p) => s + Number(p.stats.pace || 0), 0) / fullSquad.length);
    const avgDrib = Math.round(fullSquad.reduce((s, p) => s + Number(p.stats.dribbling || 0), 0) / fullSquad.length);
    const avgShot = Math.round(fullSquad.reduce((s, p) => s + Number(p.stats.shooting || 0), 0) / fullSquad.length);

    let y = 40.5;
    doc.setFillColor(...CLUB_EMERALD_MINT);
    doc.setDrawColor(...CLUB_EMERALD);
    doc.setLineWidth(0.45);
    doc.roundedRect(margin, y, contentW, 12.5, 2.2, 2.2, 'FD');
    doc.setFillColor(...CLUB_GOLD_METALLIC);
    doc.rect(margin, y, 2.4, 12.5, 'F');
    doc.setTextColor(...CLUB_EMERALD_DARK);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(`SQUAD DEPTH: ${fullSquad.length} PLAYERS   |   GK: ${gkCount}   •   DEF: ${defCount}   •   MID: ${midCount}   •   FWD: ${fwdCount}`, margin + 5.5, y + 5.3);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(...CLUB_MUTED);
    doc.text(`AVG AGE: ${avgAge} YRS   •   TEAM AVG PACE: ${avgPace}   •   AVG DRIBBLING: ${avgDrib}   •   AVG SHOOTING: ${avgShot}`, margin + 5.5, y + 10.1);

    y += 16.5;
    const colX = { idx: margin + 2.5, no: margin + 10.5, unit: margin + 21.5, name: margin + 33.5, pos: margin + 74, age: margin + 123, foot: margin + 132, nat: margin + 145.5, pace: margin + 170.5, drib: margin + 177.5, shot: margin + 184.2 };

    const drawTableHeader = (topY: number) => {
      doc.setFillColor(...CLUB_EMERALD);
      doc.rect(margin, topY, contentW, 8.5, 'F');
      doc.setFillColor(...CLUB_GOLD);
      doc.rect(margin, topY + 8.5, contentW, 0.85, 'F');
      doc.setTextColor(...CLUB_GOLD);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.2);
      doc.text('#', colX.idx, topY + 5.8);
      doc.text('NO.', colX.no, topY + 5.8);
      doc.text('UNIT', colX.unit, topY + 5.8);
      doc.text('PLAYER NAME', colX.name, topY + 5.8);
      doc.text('POSITION', colX.pos, topY + 5.8);
      doc.text('AGE', colX.age, topY + 5.8, { align: 'center' });
      doc.text('FOOT', colX.foot, topY + 5.8);
      doc.text('NATION', colX.nat, topY + 5.8);
      doc.text('PAC', colX.pace, topY + 5.8, { align: 'right' });
      doc.text('DRI', colX.drib, topY + 5.8, { align: 'right' });
      doc.text('SHO', colX.shot, topY + 5.8, { align: 'right' });
      return topY + 9.35;
    };

    const unitColors: Record<string, { fill: [number, number, number]; text: [number, number, number] }> = {
      GK: { fill: [254, 249, 195], text: [133, 77, 14] },
      DEF: { fill: [219, 234, 254], text: [30, 64, 175] },
      MID: { fill: [209, 250, 229], text: [6, 95, 70] },
      FWD: { fill: [254, 226, 226], text: [153, 27, 27] }
    };

    y = drawTableHeader(y);
    const rowH = 8.4;

    fullSquad.forEach((p, i) => {
      if (y + rowH > pageH - 17) {
        doc.addPage();
        doc.setFillColor(...CLUB_EMERALD_DEEP);
        doc.rect(0, 0, pageW, 10, 'F');
        doc.setFillColor(...CLUB_GOLD_METALLIC);
        doc.rect(0, 10, pageW, 1.2, 'F');
        y = drawTableHeader(15);
      }

      if (i % 2 === 0) doc.setFillColor(...CLUB_EMERALD_MINT);
      else doc.setFillColor(255, 255, 255);
      doc.setDrawColor(...CLUB_EMERALD_SOFT);
      doc.setLineWidth(0.25);
      doc.rect(margin, y, contentW, rowH, 'FD');

      doc.setTextColor(...CLUB_MUTED);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(String(i + 1).padStart(2, '0'), colX.idx, y + 5.6);

      doc.setTextColor(...CLUB_EMERALD_DARK);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.text(`#${p.number}`, colX.no, y + 5.6);

      const unit = getSquadPosGroup(p);
      const uc = unitColors[unit] || unitColors.FWD;
      doc.setFillColor(...uc.fill);
      doc.roundedRect(colX.unit, y + 1.8, 9.5, 4.7, 1.1, 1.1, 'F');
      doc.setTextColor(...uc.text);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.4);
      doc.text(unit, colX.unit + 4.75, y + 5.1, { align: 'center' });

      doc.setTextColor(...CLUB_INK);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.7);
      doc.text(`${p.firstName} ${p.lastName}`, colX.name, y + 5.6);

      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.3);
      doc.text(p.position, colX.pos, y + 5.6);
      doc.text(String(p.age), colX.age, y + 5.6, { align: 'center' });
      doc.text(p.preferredFoot, colX.foot, y + 5.6);
      doc.text(p.nationality, colX.nat, y + 5.6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.6);
      doc.setTextColor(...CLUB_EMERALD);
      doc.text(String(p.stats.pace), colX.pace, y + 5.6, { align: 'right' });
      doc.setTextColor(...CLUB_GOLD_DEEP);
      doc.text(String(p.stats.dribbling), colX.drib, y + 5.6, { align: 'right' });
      doc.setTextColor(...CLUB_EMERALD_DARK);
      doc.text(String(p.stats.shooting), colX.shot, y + 5.6, { align: 'right' });

      y += rowH;
    });

    const totalPages = doc.getNumberOfPages();
    for (let pg = 1; pg <= totalPages; pg++) {
      doc.setPage(pg);
      doc.setDrawColor(...CLUB_EMERALD);
      doc.setLineWidth(0.5);
      doc.line(margin, pageH - 13, pageW - margin, pageH - 13);
      doc.setFillColor(...CLUB_GOLD_METALLIC);
      doc.rect(margin, pageH - 13, 18, 0.7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.3);
      doc.setTextColor(...CLUB_EMERALD_DARK);
      doc.text('SIMOLAT FOOTBALL ACADEMY • OFFICIAL 23-PLAYER FIRST TEAM ROSTER', margin, pageH - 8.2);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...CLUB_MUTED);
      doc.text(`registrations@simolatfootballacademy.ng  •  Page ${pg} of ${totalPages}`, pageW - margin, pageH - 8.2, { align: 'right' });
    }

    doc.save('Simolat_First_Team_23_Player_Roster.pdf');
    showClubToast('📄 Exported 23-Player Squad Roster PDF in Simolat club colors!');
  } catch {
    showClubToast('⚠️ Failed to export Squad PDF. Please try again.');
  } finally {
    if (btnExportPdf) {
      btnExportPdf.disabled = false;
      if (originalBtnHtml) btnExportPdf.innerHTML = originalBtnHtml;
    }
  }
}

export async function downloadRegularRegPDF(): Promise<void> {
  showClubToast('⏳ Preparing A4 Regular Registration PDF...');
  const jsPDF = await ensureJsPDF();
  const printFallback = (window as unknown as { printRegularRegForm?: () => void }).printRegularRegForm;
  if (!jsPDF) {
    if (printFallback) printFallback();
    return;
  }
  const getVals = (window as unknown as { getRegularRegFormValues?: () => any }).getRegularRegFormValues;
  const d = getVals ? getVals() : {};
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, pageWidth, 32, 'F');
  doc.setFillColor(250, 204, 21);
  doc.rect(0, 32, pageWidth, 2.5, 'F');
  doc.setTextColor(250, 204, 21);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SIMOLAT FOOTBALL ACADEMY', margin, 14);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10.5);
  doc.text('REGULAR ACADEMY REGISTRATION FORM (OFFICIAL A4 EDITION)', margin, 21.5);
  doc.setTextColor(209, 250, 229);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Admissions Desk: registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com  •  77 Awolowo Road, Ikoyi SW, Lagos', margin, 28);

  const rows = [
    ['Registration Category', d.category],
    ['Full Name', d.fullName],
    ['Date of Birth', d.dob],
    ['Age', String(d.age || '')],
    ['Age Pathway', d.ageGroup],
    ['Playing Position', d.position],
    ['NIN', d.nin],
    ['Phone Number', d.phoneNumber],
    ['Email Address', d.email],
    ['Parent / Guardian (Under-18)', d.guardian],
    ['School / Academic Result', d.school],
    ['Residential Address', d.address],
    ['Medical Clearance & Note', d.notes]
  ];
  let y = 44;
  rows.forEach(([label, value], idx) => {
    const valLines = doc.splitTextToSize(String(value || '—'), contentWidth - 68);
    const rowH = Math.max(10, valLines.length * 5 + 5);
    doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, contentWidth, rowH, 'FD');
    doc.setTextColor(4, 120, 87);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(label, margin + 4, y + 6.5);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.text(valLines, margin + 64, y + 6.5);
    y += rowH;
  });

  y += 8;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');
  doc.setTextColor(4, 120, 87);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SUBMISSION INSTRUCTIONS', margin + 4, y + 7);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const instr = doc.splitTextToSize('Send completed form and supporting documents (Medical Clearance, Birth Certificate, NIN Slip, 2 Passport Photos, School Results) to registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com.', contentWidth - 8);
  doc.text(instr, margin + 4, y + 13);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated by Simolat Football Academy Official Portal • ${new Date().toLocaleDateString('en-GB')}`, margin, 285);
  doc.save('Simolat_Regular_Registration_Form.pdf');
  showClubToast('📄 Downloaded PDF Regular Registration Form!');
}

export async function downloadMatchdayProgramPDF(): Promise<void> {
  showClubToast('⏳ Preparing A4 Matchday Program PDF...');
  const jsPDF = await ensureJsPDF();
  if (!jsPDF) {
    showClubToast('⚠️ Could not load PDF generator. Please try again.');
    return;
  }
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth(), margin = 16, contentWidth = pageWidth - margin * 2;
  doc.setFillColor(15, 23, 42); doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(250, 204, 21); doc.rect(0, 34, pageWidth, 2.5, 'F');
  doc.setTextColor(250, 204, 21); doc.setFont('helvetica', 'bold'); doc.setFontSize(17);
  doc.text('SIMOLAT FOOTBALL ACADEMY', margin, 15);
  doc.setTextColor(255, 255, 255); doc.setFontSize(10.5);
  doc.text('OFFICIAL MATCHDAY PROGRAM & UPCOMING FIXTURES (A4 EDITION)', margin, 23);
  doc.setTextColor(203, 213, 225); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
  doc.text('77 Awolowo Road, Ikoyi SW, Lagos • Isokun Ilesha, Osun State • info@simolatfootballacademy.ng', margin, 29.5);
  let y = 46;
  doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
  doc.text('UPCOMING ACADEMY FIXTURES', margin, y); y += 6;
  document.querySelectorAll('#upcomingFixturesGrid .fixture-card-item').forEach((card, idx) => {
    const comp = card.getAttribute('data-comp') || '', match = card.getAttribute('data-match') || '';
    const date = card.getAttribute('data-date') || '', time = card.getAttribute('data-time') || '';
    const venue = card.getAttribute('data-venue') || '', squad = card.getAttribute('data-squad') || '';
    doc.setFillColor(248, 250, 252); doc.setDrawColor(203, 213, 225); doc.roundedRect(margin, y, contentWidth, 30, 2.5, 2.5, 'FD');
    doc.setFillColor(4, 120, 87); doc.rect(margin, y, 2.5, 30, 'F');
    doc.setTextColor(4, 120, 87); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
    doc.text(`${idx + 1}. ${comp.toUpperCase()}`, margin + 6, y + 7);
    doc.setTextColor(15, 23, 42); doc.setFontSize(11.5); doc.text(match, margin + 6, y + 14);
    doc.setTextColor(51, 65, 85); doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(`Date & Kickoff: ${date} at ${time}   |   Squad: ${squad}`, margin + 6, y + 20.5);
    doc.text(`Venue: ${venue}`, margin + 6, y + 26); y += 35;
  });
  y += 4; doc.setDrawColor(234, 179, 8); doc.line(margin, y, pageWidth - margin, y); y += 8;
  doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5);
  doc.text('MATCHDAY INFORMATION & SUPPORTER GUIDELINES', margin, y); y += 6;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(51, 65, 85);
  [
    '• Gates open 60 minutes before kickoff. Accredited scouts and parents should check in at the Secretariat Desk.',
    '• Medical & Safeguarding personnel are on duty throughout all home and away academy fixtures.',
    '• For media accreditation, scouting passes, or schedule updates: info@simolatfootballacademy.ng'
  ].forEach((line) => {
    const wrapped = doc.splitTextToSize(line, contentWidth);
    doc.text(wrapped, margin, y); y += wrapped.length * 5 + 1.5;
  });
  doc.setFontSize(8); doc.setTextColor(100, 116, 139);
  doc.text(`Generated by Simolat Football Academy Official Portal • ${new Date().toLocaleDateString('en-GB')}`, margin, 285);
  doc.save('Simolat_Matchday_Program_2027.pdf');
  showClubToast('📄 Downloaded A4 Matchday Program PDF (Simolat_Matchday_Program_2027.pdf).');
}

Object.assign(window, { exportSquadRosterPDF, downloadRegularRegPDF, downloadMatchdayProgramPDF });
