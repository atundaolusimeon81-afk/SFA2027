import { showClubToast, copyTextWithFallback, parseJsonResponse } from './shared';

const EFFECTS_URL = '/js/portal-effects.min.js';
const PDF_URL = '/js/portal-pdf.min.js';

const loadEffects = (): Promise<any> => import(/* @vite-ignore */ EFFECTS_URL);
const loadPdf = (): Promise<any> => import(/* @vite-ignore */ PDF_URL);

/* ============================================================================
   TICKET OFFICE MODAL
   ============================================================================ */
export function calcTicketPrice(): void {
  const sel = document.getElementById('ticketStandSelect') as HTMLSelectElement | null;
  const qtyEl = document.getElementById('ticketQty') as HTMLInputElement | null;
  const out = document.getElementById('ticketTotalAmount');
  if (!sel || !qtyEl || !out) return;
  out.textContent = '€' + ((parseFloat(sel.value) || 0) * (parseInt(qtyEl.value, 10) || 1)).toFixed(2);
}

export function openTicketModal(): void {
  const m = document.getElementById('ticketModal');
  if (m) m.classList.add('open');
  calcTicketPrice();
}

export function closeTicketModal(e?: Event): void {
  const t = e?.target as HTMLElement | null;
  if (e && t !== e.currentTarget && !t?.classList.contains('cinema-close-btn')) return;
  const m = document.getElementById('ticketModal');
  if (m) m.classList.remove('open');
}

export function confirmTicketOrder(): void {
  showClubToast('🎟 Official Matchday Pass generated! Digital QR e-ticket issued for St. Simolat Arena.');
  closeTicketModal();
  loadEffects().then((m) => m.triggerConfetti?.()).catch(() => {});
}

export function openTicketModalForMatch(matchSummary?: string): void {
  const sub = document.getElementById('ticketModalSubtitle');
  if (sub && matchSummary) sub.textContent = matchSummary;
  openTicketModal();
  const sel = document.getElementById('ticketStandSelect') as HTMLElement | null;
  if (sel) setTimeout(() => sel.focus(), 60);
}

/* ============================================================================
   CONTACT SECRETARIAT, CONFIDENCE READ MORE & COPY UTILITIES
   ============================================================================ */
export function handleContactSubmit(e: Event): void {
  e.preventDefault();
  const stopMic = (window as unknown as { __stopContactMicIfActive?: () => void }).__stopContactMicIfActive;
  if (typeof stopMic === 'function') stopMic();
  const msg = document.getElementById('contactSuccessMsg');
  if (msg) msg.style.display = 'block';
  loadEffects().then((m) => m.playAcousticSound?.('whistle')).catch(() => {});
  (e.target as HTMLFormElement | null)?.reset();
}

export function toggleConfidenceReadMore(): void {
  const wrap = document.getElementById('confidenceDescWrap');
  const btn = document.getElementById('confidenceReadMoreBtn');
  if (!wrap || !btn) return;
  const isExpanded = wrap.classList.toggle('expanded');
  btn.setAttribute('aria-expanded', String(isExpanded));
  btn.textContent = isExpanded ? 'Read Less ↑' : 'Read More ↓';
}

export function copyLsdflMatchdayResults(btn: HTMLElement | null): void {
  const card = btn ? btn.closest('.lsdfl-matchday-card') : null;
  if (!card) return;
  const heading = card.querySelector('h4, h3, span');
  const items = Array.from(card.querySelectorAll('li')).map((li) => (li.textContent || '').replace(/\s+/g, ' ').trim());
  const titleText = heading ? (heading.textContent || '').replace(/\s+/g, ' ').trim() : 'LSDFL Matchday Results';
  copyTextWithFallback([titleText, ...items].filter(Boolean).join('\n'), `📋 Copied ${titleText} to clipboard!`);
}

export function copyAcademyFeePolicy(): void {
  const policyText = [
    'SIMOLAT FOOTBALL ACADEMY — OFFICIAL FEE NON-REFUNDABILITY POLICY (2026/2027)',
    'All paid academy registration, documentation, and trial processing fees are strictly non-refundable once submitted and verified.',
    'Admissions Desk: admissions@simolatfootballacademy.ng • +234 805 454 5933 / +234 803 040 1744'
  ].join('\n');
  copyTextWithFallback(policyText, '📋 Fee Non-Refundability Policy notice copied to clipboard!');
}

export function toggleDocChecklistItem(btn: HTMLElement | null): void {
  if (!btn) return;
  const next = btn.getAttribute('aria-pressed') !== 'true';
  btn.setAttribute('aria-pressed', next ? 'true' : 'false');
  btn.textContent = next ? '✓ Document Marked Ready' : '☐ Mark Document Ready';
  showClubToast(next ? '✅ Mandatory document marked ready for screening.' : '☐ Document checklist item unmarked.');
}

export function copyOfficeAddresses(): void {
  const text = [
    'SIMOLAT FOOTBALL ACADEMY — OFFICIAL SECRETARIAT ADDRESSES',
    '1. Main Administrative Office (Ikoyi SW, Lagos): 77 Awolowo Road, Ikoyi SW, Lagos State, Nigeria (Postcode: 101233)',
    '2. Osun State Office: Ax14a Surulere Street, Isokun Ilesha, Osun State, Nigeria (Postcode: 233282)',
    'Box Office: +234 805 454 5933 | Scouting Hotline: +234 803 040 1744 | info@simolatfootballacademy.ng'
  ].join('\n');
  copyTextWithFallback(text, '📋 Copied Lagos & Osun State office addresses to clipboard!');
}

export function copyIkoyiLandmarks(): void {
  const text = [
    'SIMOLAT FOOTBALL ACADEMY (77 Awolowo Road, Ikoyi SW, Lagos 101233) — LANDMARKS & HOURS',
    '• Right next to Mobil Filling Station near Ribadu Junction & Falomo.',
    '• YMCA Building (approx. 100m north along Awolowo Road).',
    '• 2 blocks north of SPAR Market on Awolowo Road.',
    '• Falomo Bridge / Ribadu Roundabout access corridor.',
    'Operating Hours: 8:00 AM – 5:30 PM (Monday – Friday)'
  ].join('\n');
  copyTextWithFallback(text, '📋 Copied Ikoyi landmarks & operating hours to clipboard!');
}

/* ============================================================================
   TECHNICAL STAFF DIRECTORY FILTER, PRINT, CAMERA & NEWSLETTER
   ============================================================================ */
let activeStaffDept = 'all';

export function filterTechnicalStaff(): void {
  const input = document.getElementById('staffSearchInput') as HTMLInputElement | null;
  const query = (input ? input.value : '').toLowerCase().trim();
  const cards = document.querySelectorAll<HTMLElement>('.staff-profile-card');
  let visibleCount = 0;
  cards.forEach((card) => {
    const name = (card.getAttribute('data-staff-name') || '').toLowerCase();
    const dept = (card.getAttribute('data-staff-dept') || '').toLowerCase();
    const show = (activeStaffDept === 'all' || dept === activeStaffDept.toLowerCase()) && (!query || name.includes(query) || dept.includes(query));
    card.style.display = show ? 'block' : 'none';
    if (show) visibleCount++;
  });
  const countEl = document.getElementById('staffMatchCount');
  if (countEl) countEl.textContent = `Showing ${visibleCount} Staff Profile${visibleCount === 1 ? '' : 's'}`;
  const noResultsEl = document.getElementById('staffNoResultsMsg');
  if (noResultsEl) noResultsEl.style.display = visibleCount === 0 ? 'block' : 'none';
}

export function setStaffDeptFilter(dept: string, btn: HTMLElement | null): void {
  activeStaffDept = dept;
  const dropdown = document.getElementById('staffDeptDropdown') as HTMLSelectElement | null;
  if (dropdown) dropdown.value = dept;
  document.querySelectorAll<HTMLElement>('.staff-dept-btn').forEach((b) => {
    b.style.background = '#13347a'; b.style.color = '#eff6ff'; b.style.borderColor = '#60a5fa'; b.classList.remove('active');
  });
  if (btn) {
    btn.style.background = '#facc15'; btn.style.color = '#0f172a'; btn.style.borderColor = '#facc15'; btn.classList.add('active');
  }
  filterTechnicalStaff();
}

export function setStaffDeptFromDropdown(dept: string): void {
  const matchingBtn = Array.from(document.querySelectorAll<HTMLElement>('.staff-dept-btn')).find((b) => (b.getAttribute('onclick') || '').includes(`'${dept}'`));
  setStaffDeptFilter(dept, matchingBtn || null);
}

export function resetStaffSearch(): void {
  const input = document.getElementById('staffSearchInput') as HTMLInputElement | null;
  if (input) input.value = '';
  const dropdown = document.getElementById('staffDeptDropdown') as HTMLSelectElement | null;
  if (dropdown) dropdown.value = 'all';
  setStaffDeptFilter('all', document.querySelector<HTMLElement>('.staff-dept-btn'));
}

export function printStaffProfile(cardId?: string): void {
  const cards = document.querySelectorAll('.staff-profile-card');
  document.body.classList.add('printing-staff-profile');
  cards.forEach((c) => {
    if (cardId && c.id !== cardId) c.classList.add('print-hidden');
    else c.classList.remove('print-hidden');
  });
  const cleanup = () => {
    document.body.classList.remove('printing-staff-profile');
    cards.forEach((c) => c.classList.remove('print-hidden'));
    window.removeEventListener('afterprint', cleanup);
    window.removeEventListener('focus', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.addEventListener('focus', cleanup, { once: true });
  window.print();
}

let activeStaffCardId: string | null = null;
let activeStaffStream: MediaStream | null = null;
let capturedStaffDataUrl = '';

export function stopStaffCameraStream(): void {
  if (activeStaffStream) {
    activeStaffStream.getTracks().forEach((t) => t.stop());
    activeStaffStream = null;
  }
}

export async function openStaffCameraModal(cardId: string, staffName: string): Promise<void> {
  activeStaffCardId = cardId; capturedStaffDataUrl = '';
  const modal = document.getElementById('staffCameraModal');
  const label = document.getElementById('staffCameraTargetLabel');
  const video = document.getElementById('staffCameraVideo') as HTMLVideoElement | null;
  const preview = document.getElementById('staffCameraPreviewImg') as HTMLImageElement | null;
  const status = document.getElementById('staffCameraStatusMsg');
  const btnCapture = document.getElementById('btnCaptureStaffPhoto');
  const btnRetake = document.getElementById('btnRetakeStaffPhoto');
  const btnApply = document.getElementById('btnApplyStaffPhoto');
  if (label) label.textContent = `Take Staff Photo — ${staffName}`;
  if (preview) { preview.style.display = 'none'; preview.src = ''; }
  if (video) video.style.display = 'block';
  if (btnCapture) btnCapture.style.display = 'inline-block';
  if (btnRetake) btnRetake.style.display = 'none';
  if (btnApply) btnApply.style.display = 'none';
  if (modal) modal.classList.add('open');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (status) status.textContent = 'Camera API unavailable in this browser. Use "Upload / Device Camera" below.';
    return;
  }
  try {
    if (status) status.textContent = 'Requesting high-resolution camera access (1920×1080)...';
    activeStaffStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
    if (video) video.srcObject = activeStaffStream;
    if (status) status.textContent = 'Camera ready — click "Capture High-Res Photo" when posed.';
  } catch {
    if (status) status.textContent = 'Camera permission denied or no camera detected. Use "Upload / Device Camera" below.';
  }
}

export function closeStaffCameraModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  stopStaffCameraStream();
  const modal = document.getElementById('staffCameraModal');
  if (modal) modal.classList.remove('open');
}

export function captureStaffPhoto(): void {
  const video = document.getElementById('staffCameraVideo') as HTMLVideoElement | null;
  const canvas = document.getElementById('staffCameraCanvas') as HTMLCanvasElement | null;
  const preview = document.getElementById('staffCameraPreviewImg') as HTMLImageElement | null;
  const status = document.getElementById('staffCameraStatusMsg');
  const btnCapture = document.getElementById('btnCaptureStaffPhoto');
  const btnRetake = document.getElementById('btnRetakeStaffPhoto');
  const btnApply = document.getElementById('btnApplyStaffPhoto');
  if (!video || !canvas || !video.videoWidth) {
    if (status) status.textContent = 'Camera stream not ready yet. Use "Upload / Device Camera" or allow camera access.';
    return;
  }
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
  capturedStaffDataUrl = canvas.toDataURL('image/jpeg', 0.95);
  if (preview) { preview.src = capturedStaffDataUrl; preview.style.display = 'block'; }
  video.style.display = 'none';
  if (btnCapture) btnCapture.style.display = 'none';
  if (btnRetake) btnRetake.style.display = 'inline-block';
  if (btnApply) btnApply.style.display = 'inline-block';
  if (status) status.textContent = `Captured high-resolution image (${canvas.width}×${canvas.height}). Click "Save to Staff Card".`;
}

export function retakeStaffPhoto(): void {
  const video = document.getElementById('staffCameraVideo');
  const preview = document.getElementById('staffCameraPreviewImg');
  const status = document.getElementById('staffCameraStatusMsg');
  const btnCapture = document.getElementById('btnCaptureStaffPhoto');
  const btnRetake = document.getElementById('btnRetakeStaffPhoto');
  const btnApply = document.getElementById('btnApplyStaffPhoto');
  capturedStaffDataUrl = '';
  if (preview) preview.style.display = 'none';
  if (video) video.style.display = 'block';
  if (btnCapture) btnCapture.style.display = 'inline-block';
  if (btnRetake) btnRetake.style.display = 'none';
  if (btnApply) btnApply.style.display = 'none';
  if (status) status.textContent = 'Camera ready — click "Capture High-Res Photo" when posed.';
}

export function handleStaffPhotoFileUpload(e: Event): void {
  const input = e.target as HTMLInputElement;
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    capturedStaffDataUrl = String(reader.result || '');
    const video = document.getElementById('staffCameraVideo');
    const preview = document.getElementById('staffCameraPreviewImg') as HTMLImageElement | null;
    const status = document.getElementById('staffCameraStatusMsg');
    const btnCapture = document.getElementById('btnCaptureStaffPhoto');
    const btnRetake = document.getElementById('btnRetakeStaffPhoto');
    const btnApply = document.getElementById('btnApplyStaffPhoto');
    if (video) video.style.display = 'none';
    if (preview) { preview.src = capturedStaffDataUrl; preview.style.display = 'block'; }
    if (btnCapture) btnCapture.style.display = 'none';
    if (btnRetake) btnRetake.style.display = 'inline-block';
    if (btnApply) btnApply.style.display = 'inline-block';
    if (status) status.textContent = 'High-resolution photo loaded. Click "Save to Staff Card".';
  };
  reader.readAsDataURL(file);
}

export function applyStaffPhoto(): void {
  if (!activeStaffCardId || !capturedStaffDataUrl) return;
  const card = document.getElementById(activeStaffCardId);
  if (card) {
    const slot = card.querySelector('.staff-captured-photo-slot') as HTMLElement | null;
    const img = card.querySelector('.staff-card-photo-img') as HTMLImageElement | null;
    if (img) img.src = capturedStaffDataUrl;
    if (slot) slot.style.display = 'block';
  }
  showClubToast('📸 High-resolution staff profile photo updated!');
  closeStaffCameraModal();
}

export function submitStaffMemberNewsletter(e: Event): void {
  e.preventDefault();
  const name = (document.getElementById('nlMemberName') as HTMLInputElement | null)?.value.trim() || 'Member';
  const role = (document.getElementById('nlMemberRole') as HTMLSelectElement | null)?.value || 'Academy Member';
  const email = (document.getElementById('nlMemberEmail') as HTMLInputElement | null)?.value.trim() || '';
  const confirmEl = document.getElementById('nlConfirmationMsg');
  if (confirmEl) {
    confirmEl.style.display = 'block';
    confirmEl.textContent = `✅ Subscribed ${name} (${role}) — ${email} will now receive urgent schedule changes and administrative updates.`;
  }
  showClubToast(`📢 ${name} (${role}) subscribed to urgent club schedule & admin alerts.`);
  (e.target as HTMLFormElement | null)?.reset();
}

/* ============================================================================
   TRYOUTS REGISTRATION, WAIVER, SAFEGUARDING & REGULATIONS
   ============================================================================ */
export function openTryoutModal(): void {
  const statusBox = document.getElementById('tryoutRegStatus');
  if (statusBox) statusBox.style.display = 'none';
  const modal = document.getElementById('tryoutRegistrationModal');
  if (modal) modal.classList.add('open');
}

export function closeTryoutModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  const modal = document.getElementById('tryoutRegistrationModal');
  if (modal) modal.classList.remove('open');
}

function getTryoutFormValues() {
  const val = (id: string, fallback = '____________________') => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    return el && el.value ? el.value.trim() : fallback;
  };
  return {
    category: val('tryCategory', 'Category (A) - Academic Standard Registration'),
    fullName: val('tryFullName'), dob: val('tryDob'), ageGroup: val('tryAgeGroup', 'Under-18'),
    position: val('tryPosition', 'Midfielder (MF)'), foot: val('tryFoot', 'Right'), nin: val('tryNin'),
    school: val('trySchool'), phone: val('tryPhone'), email: val('tryEmail'), guardian: val('tryGuardian'),
    address: val('tryAddress'), medical: val('tryMedical', 'None / Cleared by Physician')
  };
}

function getTryoutFormText(): string {
  const d = getTryoutFormValues();
  return [
    'SIMOLAT FOOTBALL ACADEMY OPEN TRYOUTS REGISTRATION FORM 2027',
    '================================================================',
    'Main Office: 77 Awolowo Road, Ikoyi SW, Lagos State, Nigeria (101233)',
    'Osun State Office: Ax14a Surulere Street, Isokun Ilesha, Osun State (233282)',
    '', `Registration Category : ${d.category}`, `Player Full Name      : ${d.fullName}`, `Date of Birth         : ${d.dob}`,
    `Age Group             : ${d.ageGroup}`, `Playing Position      : ${d.position}`, `Preferred Foot        : ${d.foot}`,
    `NIN                   : ${d.nin}`, `School / Results      : ${d.school}`, `Phone Number          : ${d.phone}`,
    `Email Address         : ${d.email}`, `Parent / Guardian     : ${d.guardian}`, `Residential Address   : ${d.address}`,
    `Medical History Note  : ${d.medical}`, '',
    'ITEMS TO SUBMIT WITH YOUR REGISTRATION: REGULAR & OPEN TRYOUTS:',
    '1. Certified Medical History and Physical Clearance (ECG, PCMA)',
    '2. Birth Certificate or Authorized Age Declaration',
    '3. National Identification Number (NIN) Slip',
    '4. Two Passport Photographs (+1 Parent/Guardian photo for Under-18)',
    '5. School Results (Primary/Secondary or WAEC/NECO)', '',
    'MANDATORY SAFEGUARDING NOTICE: Players of "UNDER 18" must be accompanied by their parents for the tryout.'
  ].join('\n');
}

export function printTryoutForm(): void {
  const modal = document.getElementById('tryoutRegistrationModal');
  const wasOpen = Boolean(modal && modal.classList.contains('open'));
  if (modal && !wasOpen) modal.classList.add('open');
  document.body.classList.add('printing-tryout-form');
  const cleanup = () => {
    document.body.classList.remove('printing-tryout-form');
    if (modal && !wasOpen) modal.classList.remove('open');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

export function downloadTryoutWord(): void {
  const d = getTryoutFormValues();
  const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Simolat Tryouts Registration Form 2027</title></head><body style="font-family:Arial,sans-serif;color:#0f172a;padding:24px;"><h2 style="color:#1e3a8a;text-align:center;">SIMOLAT FOOTBALL ACADEMY OPEN TRYOUTS REGISTRATION FORM 2027</h2><p style="text-align:center;font-size:12px;color:#475569;">77 Awolowo Road, Ikoyi SW, Lagos State, Nigeria (101233)</p><hr style="border:2px solid #facc15;"/><table border="1" cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;"><tr><td><strong>Registration Category</strong></td><td>${d.category}</td></tr><tr><td><strong>Player Full Name</strong></td><td>${d.fullName}</td></tr><tr><td><strong>Date of Birth</strong></td><td>${d.dob}</td></tr><tr><td><strong>Age Group</strong></td><td>${d.ageGroup}</td></tr><tr><td><strong>Playing Position</strong></td><td>${d.position}</td></tr><tr><td><strong>Preferred Foot</strong></td><td>${d.foot}</td></tr><tr><td><strong>NIN</strong></td><td>${d.nin}</td></tr><tr><td><strong>School / Academic Result</strong></td><td>${d.school}</td></tr><tr><td><strong>Phone Number</strong></td><td>${d.phone}</td></tr><tr><td><strong>Email Address</strong></td><td>${d.email}</td></tr><tr><td><strong>Parent / Guardian (Under-18)</strong></td><td>${d.guardian}</td></tr><tr><td><strong>Residential Address</strong></td><td>${d.address}</td></tr><tr><td><strong>Medical History &amp; Clearance</strong></td><td>${d.medical}</td></tr></table><p style="margin-top:16px;font-size:12px;background:#fef08a;padding:10px;"><strong>MANDATORY SAFEGUARDING NOTICE:</strong> Players of "UNDER 18" must be accompanied by their parents for the tryout.</p></body></html>`;
  const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'Simolat_Tryouts_Registration_Form_2027.doc'; a.click();
  URL.revokeObjectURL(url);
  showClubToast('📘 Downloaded Word (.DOC) Tryouts Registration Form!');
}

export function downloadTryoutTxt(): void {
  const blob = new Blob([getTryoutFormText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'Simolat_Tryouts_Registration_Form_2027.txt'; a.click();
  URL.revokeObjectURL(url);
  showClubToast('📃 Downloaded Text (.TXT) Tryouts Registration Form!');
}

export function copyTryoutForm(): void {
  copyTextWithFallback(getTryoutFormText(), '📋 Tryouts Registration Form copied to clipboard!');
}

export async function submitTryoutRegistration(e: Event): Promise<void> {
  e.preventDefault();
  const form = document.getElementById('tryoutRegForm') as HTMLFormElement | null;
  const statusBox = document.getElementById('tryoutRegStatus');
  const submitBtn = document.getElementById('tryoutRegSubmitBtn') as HTMLButtonElement | null;
  const rawVal = (id: string, fallback = '') => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    return el && el.value ? el.value.trim() : fallback;
  };
  const payload = {
    category: rawVal('tryCategory', 'Category (A) - Academic Standard Registration'),
    fullName: rawVal('tryFullName'), dob: rawVal('tryDob'), ageGroup: rawVal('tryAgeGroup', 'Under-18'),
    position: rawVal('tryPosition', 'Midfielder (MF)'), foot: rawVal('tryFoot', 'Right'),
    nin: rawVal('tryNin'), school: rawVal('trySchool'), phoneNumber: rawVal('tryPhone'),
    email: rawVal('tryEmail'), guardian: rawVal('tryGuardian'), address: rawVal('tryAddress'),
    medical: rawVal('tryMedical', 'None / Cleared by Physician')
  };
  const formattedBodyText = getTryoutFormText();
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Delivering to tryouts@simolatfootballacademy.ng, info.simolatfa@gmail.com...';
  }
  if (statusBox) statusBox.style.display = 'none';

  try {
    const res = await fetch('/api/tryouts-registration', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const data = await parseJsonResponse<{ ok?: boolean; error?: string; referenceId?: string; emailSent?: boolean; recipient?: string }>(res);
    if (!data.ok) throw new Error(data.error || 'Could not deliver tryouts application.');
    const subject = encodeURIComponent(`Open Tryouts Registration 2027: ${payload.fullName} (${payload.ageGroup}) [Ref: ${data.referenceId}]`);
    const body = encodeURIComponent(`Reference ID: ${data.referenceId}\n\n${formattedBodyText}`);
    const mailtoHref = `mailto:tryouts@simolatfootballacademy.ng,info.simolatfa@gmail.com?subject=${subject}&body=${body}`;
    if (statusBox) {
      statusBox.style.display = 'block';
      if (data.emailSent) {
        statusBox.style.background = '#ecfdf5'; statusBox.style.border = '1.5px solid #10b981'; statusBox.style.color = '#065f46';
        statusBox.innerHTML = `✅ Open Tryouts 2027 Registration delivered directly to <strong>${data.recipient}</strong>! Reference ID: <strong>${data.referenceId}</strong>.`;
      } else {
        statusBox.style.background = '#fefce8'; statusBox.style.border = '1.5px solid #eab308'; statusBox.style.color = '#854d0e';
        statusBox.innerHTML = `✅ Application recorded on server (Ref: <strong>${data.referenceId}</strong>) for <strong>${data.recipient}</strong>. <a href="${mailtoHref}" style="color:#1d4ed8;font-weight:900;text-decoration:underline;margin-left:6px;">Open Email Client to Send to tryouts@simolatfootballacademy.ng, info.simolatfa@gmail.com ↗</a>`;
        const mailLink = document.createElement('a');
        mailLink.href = mailtoHref;
        mailLink.click();
      }
    }
    if (form) form.reset();
    showClubToast(data.emailSent
      ? `📨 Tryouts 2027 form delivered directly to tryouts@simolatfootballacademy.ng, info.simolatfa@gmail.com (${data.referenceId})`
      : `📨 Tryouts 2027 form saved (${data.referenceId}) and prepared for tryouts@simolatfootballacademy.ng, info.simolatfa@gmail.com`);
  } catch (err) {
    if (statusBox) {
      statusBox.style.display = 'block'; statusBox.style.background = '#fef2f2'; statusBox.style.border = '1.5px solid #ef4444'; statusBox.style.color = '#991b1b';
      statusBox.textContent = `⚠️ ${err instanceof Error ? err.message : 'Could not deliver tryouts registration.'}`;
    }
    showClubToast(`⚠️ ${err instanceof Error ? err.message : 'Could not deliver tryouts registration.'}`);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = '📨 Submit to tryouts@simolatfootballacademy.ng, info.simolatfa@gmail.com';
    }
  }
}

export function openTryoutForPathway(ageGroup: string, category: string): void {
  const ageEl = document.getElementById('tryAgeGroup') as HTMLSelectElement | null;
  const catEl = document.getElementById('tryCategory') as HTMLSelectElement | null;
  if (ageEl) ageEl.value = ageGroup;
  if (catEl) catEl.value = category;
  openTryoutModal();
}

export function openWaiverModal(): void {
  document.getElementById('liabilityWaiverModal')?.classList.add('open');
}

export function closeWaiverModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('liabilityWaiverModal')?.classList.remove('open');
}

export function printWaiverModalForm(): void {
  const modal = document.getElementById('liabilityWaiverModal');
  const wasOpen = Boolean(modal && modal.classList.contains('open'));
  if (modal && !wasOpen) modal.classList.add('open');
  document.body.classList.add('printing-waiver-modal');
  const cleanup = () => {
    document.body.classList.remove('printing-waiver-modal');
    if (modal && !wasOpen) modal.classList.remove('open');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

export function submitWaiverModal(e: Event): void {
  e.preventDefault();
  const name = (document.getElementById('wvrParticipantName') as HTMLInputElement | null)?.value.trim() || 'Participant';
  showClubToast(`✅ Liability Waiver digitally signed for ${name}. Use Download PDF or Print / Save as PDF for physical filing.`);
}

export function openSafeguardingModal(): void {
  document.getElementById('safeguardingPolicyModal')?.classList.add('open');
}

export function closeSafeguardingModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('safeguardingPolicyModal')?.classList.remove('open');
}

export function openSquadDirectoryModal(): void {
  const modal = document.getElementById('squadDirectoryModal');
  if (!modal) return;
  modal.classList.add('open');
  window.dispatchEvent(new CustomEvent('simolat:squad-modal-opened'));
  const focusTarget = document.getElementById('squadCompareSelectA') || document.getElementById('closeSquadDirectoryModalBtn');
  if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
}

export function closeSquadDirectoryModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('squadDirectoryModal')?.classList.remove('open');
}

export function printAcademyRegulations(): void {
  document.body.classList.add('printing-academy-regulations');
  const cleanup = () => {
    document.body.classList.remove('printing-academy-regulations');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

export function printSafeguardingPolicy(): void {
  document.body.classList.add('printing-safeguarding-policy');
  const cleanup = () => {
    document.body.classList.remove('printing-safeguarding-policy');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

/* ============================================================================
   REGULAR REGISTRATION MODAL
   ============================================================================ */
export function openRegularRegModal(): void {
  const statusBox = document.getElementById('regularRegStatus');
  if (statusBox) statusBox.style.display = 'none';
  document.getElementById('regularRegistrationModal')?.classList.add('open');
}

export function closeRegularRegModal(e?: Event): void {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('regularRegistrationModal')?.classList.remove('open');
}

export function syncRegularRegAgeFromDob(): void {
  const dobInput = document.getElementById('regDob') as HTMLInputElement | null;
  const ageInput = document.getElementById('regAge') as HTMLInputElement | null;
  if (!dobInput || !ageInput || !dobInput.value) return;
  const dobDate = new Date(dobInput.value);
  if (isNaN(dobDate.getTime())) return;
  const today = new Date();
  let calc = today.getFullYear() - dobDate.getFullYear();
  const mDiff = today.getMonth() - dobDate.getMonth();
  if (mDiff < 0 || (mDiff === 0 && today.getDate() < dobDate.getDate())) calc -= 1;
  if (calc >= 6 && calc <= 45) ageInput.value = String(calc);
}

export function getRegularRegFormValues() {
  const val = (id: string, fallback = '____________________') => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    return el && el.value ? el.value.trim() : fallback;
  };
  const dobStr = val('regDob', '');
  let ageStr = val('regAge', '');
  if (!ageStr && dobStr) {
    const dobDate = new Date(dobStr);
    if (!isNaN(dobDate.getTime())) {
      const today = new Date();
      let calc = today.getFullYear() - dobDate.getFullYear();
      const mDiff = today.getMonth() - dobDate.getMonth();
      if (mDiff < 0 || (mDiff === 0 && today.getDate() < dobDate.getDate())) calc -= 1;
      if (calc >= 6 && calc <= 45) ageStr = String(calc);
    }
  }
  return {
    category: val('regCategory', 'Category (A) - Academic Standard Registration'),
    fullName: val('regFullName'),
    dob: dobStr || '____________________',
    age: ageStr || '____',
    ageGroup: val('regAgeGroup', 'U-15 Category'),
    position: val('regPosition', 'Midfielder (MF)'),
    nin: val('regNin'),
    phoneNumber: val('regPhone'),
    email: val('regEmail'),
    guardian: val('regGuardian'),
    school: val('regSchool'),
    address: val('regAddress'),
    notes: val('regNotes', 'None / Provided upon request')
  };
}

function getRegularRegFormText(referenceId?: string): string {
  const d = getRegularRegFormValues();
  return [
    'SIMOLAT FOOTBALL ACADEMY REGULAR REGISTRATION FORM',
    '==================================================',
    'Main Office: 77 Awolowo Road, Ikoyi SW, Lagos State, Nigeria (101233)',
    'Admissions Desk: registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com',
    ...(referenceId ? [`Reference ID          : ${referenceId}`] : []),
    '',
    `Registration Category : ${d.category}`, `Full Name             : ${d.fullName}`,
    `Date of Birth         : ${d.dob}`, `Age                   : ${d.age}`,
    `Age Pathway           : ${d.ageGroup}`, `Playing Position      : ${d.position}`,
    `NIN                   : ${d.nin}`, `Phone Number          : ${d.phoneNumber}`,
    `Email Address         : ${d.email}`, `Parent / Guardian     : ${d.guardian}`,
    `School / Academic     : ${d.school}`, `Residential Address   : ${d.address}`,
    `Medical / Other Note  : ${d.notes}`, '',
    'ITEMS TO SUBMIT WITH YOUR REGISTRATION:',
    '1. Certified Medical History and Physical Clearance (ECG, PCMA)',
    '2. Birth Certificate or Authorized Age Declaration',
    '3. National Identification Number (NIN) Slip',
    '4. Two Passport Photographs (+1 Parent/Guardian photo for Under-18)',
    '5. School Results (Primary/Secondary or WAEC/NECO)'
  ].join('\n');
}

function buildRegularRegMailtoHref(referenceId?: string): string {
  const d = getRegularRegFormValues();
  const hasName = d.fullName && d.fullName !== '____________________';
  const subjectName = hasName ? d.fullName : 'New Player Application';
  const refTag = referenceId ? ` [Ref: ${referenceId}]` : '';
  const subject = encodeURIComponent(`Regular Registration Form: ${subjectName} (${d.ageGroup})${refTag}`);
  const body = encodeURIComponent(getRegularRegFormText(referenceId));
  return `mailto:registrations@simolatfootballacademy.ng,info.simolatfa@gmail.com?subject=${subject}&body=${body}`;
}

export function openRegularRegMailtoBackup(e?: Event, anchorEl?: HTMLAnchorElement | null): boolean {
  const href = buildRegularRegMailtoHref();
  if (anchorEl) anchorEl.href = href;
  if (e && !anchorEl) {
    e.preventDefault();
    const link = document.createElement('a');
    link.href = href;
    link.click();
  }
  showClubToast('📧 Opening pre-filled email to registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com...');
  return true;
}

export function printRegularRegForm(): void {
  const modal = document.getElementById('regularRegistrationModal');
  const wasOpen = Boolean(modal && modal.classList.contains('open'));
  if (modal && !wasOpen) modal.classList.add('open');
  document.body.classList.add('printing-regular-form');
  const cleanup = () => {
    document.body.classList.remove('printing-regular-form');
    if (modal && !wasOpen) modal.classList.remove('open');
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
}

export function downloadRegularRegWord(): void {
  const d = getRegularRegFormValues();
  const esc = (s: unknown) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Simolat Regular Registration Form</title></head><body style="font-family:Arial,sans-serif;color:#0f172a;padding:24px;"><h2 style="color:#047857;text-align:center;">SIMOLAT FOOTBALL ACADEMY REGULAR REGISTRATION FORM</h2><p style="text-align:center;font-size:12px;color:#475569;">Admissions Desk: registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com • 77 Awolowo Road, Ikoyi SW, Lagos State, Nigeria (101233)</p><hr style="border:2px solid #10b981;"/><table border="1" cellpadding="8" cellspacing="0" style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;"><tr><td><strong>Registration Category</strong></td><td>${esc(d.category)}</td></tr><tr><td><strong>Full Name</strong></td><td>${esc(d.fullName)}</td></tr><tr><td><strong>Date of Birth</strong></td><td>${esc(d.dob)}</td></tr><tr><td><strong>Age</strong></td><td>${esc(d.age)}</td></tr><tr><td><strong>Age Pathway</strong></td><td>${esc(d.ageGroup)}</td></tr><tr><td><strong>Playing Position</strong></td><td>${esc(d.position)}</td></tr><tr><td><strong>NIN</strong></td><td>${esc(d.nin)}</td></tr><tr><td><strong>Phone Number</strong></td><td>${esc(d.phoneNumber)}</td></tr><tr><td><strong>Email Address</strong></td><td>${esc(d.email)}</td></tr><tr><td><strong>Parent / Guardian (Under-18)</strong></td><td>${esc(d.guardian)}</td></tr><tr><td><strong>School / Academic Result</strong></td><td>${esc(d.school)}</td></tr><tr><td><strong>Residential Address</strong></td><td>${esc(d.address)}</td></tr><tr><td><strong>Medical &amp; Additional Note</strong></td><td>${esc(d.notes)}</td></tr></table><p style="margin-top:16px;font-size:12px;background:#ecfdf5;padding:10px;border:1px solid #10b981;"><strong>ADMISSIONS DESK:</strong> Submit completed application via email to registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com.</p></body></html>`;
  const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'Simolat_Regular_Registration_Form.doc'; a.click();
  URL.revokeObjectURL(url);
  showClubToast('📘 Downloaded Word (.DOC) Regular Registration Form!');
}

export function downloadRegularRegTxt(): void {
  const blob = new Blob([getRegularRegFormText()], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'Simolat_Regular_Registration_Form.txt'; a.click();
  URL.revokeObjectURL(url);
  showClubToast('📃 Downloaded Text (.TXT) Regular Registration Form!');
}

export function copyRegularRegForm(): void {
  copyTextWithFallback(getRegularRegFormText(), '📋 Regular Registration Form copied to clipboard!');
}

export async function submitRegularRegistration(e: Event): Promise<void> {
  e.preventDefault();
  const form = document.getElementById('regularRegForm') as HTMLFormElement | null;
  const statusBox = document.getElementById('regularRegStatus');
  const submitBtn = document.getElementById('regularRegSubmitBtn') as HTMLButtonElement | null;
  const val = (id: string, fallback = '') => {
    const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
    return el && el.value ? el.value.trim() : fallback;
  };
  const dobStr = val('regDob');
  const explicitAge = Number(val('regAge'));
  let derivedAge = Number.isInteger(explicitAge) && explicitAge >= 6 && explicitAge <= 45 ? explicitAge : 16;
  if (!explicitAge && dobStr) {
    const dobDate = new Date(dobStr);
    if (!isNaN(dobDate.getTime())) {
      const today = new Date();
      let calc = today.getFullYear() - dobDate.getFullYear();
      const mDiff = today.getMonth() - dobDate.getMonth();
      if (mDiff < 0 || (mDiff === 0 && today.getDate() < dobDate.getDate())) calc -= 1;
      if (calc >= 6 && calc <= 45) derivedAge = calc;
    }
  }
  const payload = {
    category: val('regCategory', 'Category (A) - Academic Standard Registration'),
    fullName: val('regFullName'), dob: dobStr || 'N/A', ageGroup: val('regAgeGroup', 'U-15 Category'),
    age: derivedAge, position: val('regPosition', 'Midfielder (MF)'), nin: val('regNin', 'N/A'),
    phoneNumber: val('regPhone'), email: val('regEmail'), guardian: val('regGuardian', 'N/A'), school: val('regSchool', 'N/A'),
    address: val('regAddress', 'Not Provided'),
    notes: [`DOB: ${dobStr || 'N/A'}`, `Pathway: ${val('regAgeGroup', 'N/A')}`, `NIN: ${val('regNin', 'N/A')}`, `Guardian: ${val('regGuardian', 'N/A')}`, `School: ${val('regSchool', 'N/A')}`, val('regNotes')].filter(Boolean).join(' | ')
  };
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '⏳ Preparing pre-filled email for registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com...'; }
  if (statusBox) statusBox.style.display = 'none';

  let referenceId = `SFA-REG-${Date.now().toString(36).toUpperCase()}`;
  try {
    const res = await fetch('/api/academy-registration', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await parseJsonResponse<{ ok?: boolean; error?: string; referenceId?: string }>(res);
    if (data.ok && data.referenceId) referenceId = data.referenceId;
    else if (data && data.error) throw new Error(data.error);
  } catch (err) {
    if (
      err instanceof Error &&
      /Expected JSON response|valid Full Name|valid Age|Playing Position|Phone Number|Email address/i.test(err.message)
    ) {
      if (statusBox) {
        statusBox.style.display = 'block'; statusBox.style.background = '#fef2f2'; statusBox.style.border = '1.5px solid #ef4444'; statusBox.style.color = '#991b1b';
        statusBox.textContent = `⚠️ ${err.message}`;
      }
      showClubToast(`⚠️ ${err.message}`);
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '📨 Submit & Email registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com'; }
      return;
    }
  }

  const mailtoHref = buildRegularRegMailtoHref(referenceId);
  if (statusBox) {
    statusBox.style.display = 'block';
    statusBox.style.background = '#ecfdf5'; statusBox.style.border = '1.5px solid #10b981'; statusBox.style.color = '#065f46';
    statusBox.innerHTML = `✅ Regular Registration recorded (Ref: <strong>${referenceId}</strong>). Your pre-filled email to <strong>registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com</strong> is ready: <a href="${mailtoHref}" style="display:inline-flex;align-items:center;gap:5px;background:#047857;color:#ffffff;padding:5px 12px;border-radius:7px;font-weight:900;text-decoration:none;margin-left:6px;">📧 Send Pre-Filled Email to registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com ↗</a>`;
  }
  const mailLink = document.createElement('a');
  mailLink.href = mailtoHref;
  mailLink.click();
  if (form) form.reset();
  showClubToast(`📧 Pre-filled registration email prepared for registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com (${referenceId})`);
  if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '📨 Submit & Email registrations@simolatfootballacademy.ng, info.simolatfa@gmail.com'; }
}

export function downloadRegularRegPDF(): void {
  loadPdf().then((m) => m.downloadRegularRegPDF?.()).catch(() => printRegularRegForm());
}

/* ============================================================================
   ORDER STATUS MODAL & LIVE SHIPPING TELEMETRY CONTROLLER
   ============================================================================ */
let activeOrderPollTimer: number | null = null;
let activeTrackedOrderNumber = '';

function getRecentUserOrders(): string[] {
  try {
    const raw = localStorage.getItem('simolatRecentOrders');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function stopOrderStatusPolling(): void {
  if (activeOrderPollTimer !== null) {
    clearInterval(activeOrderPollTimer);
    activeOrderPollTimer = null;
  }
}

function renderRecentUserOrderChips(): void {
  const wrap = document.getElementById('recentUserOrdersChips');
  if (!wrap) return;
  const list = getRecentUserOrders();
  wrap.innerHTML = '';
  list.forEach((ord) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = `${ord} (Your Order)`;
    b.style.cssText = 'background:#064e3b;color:#fef08a;border:1px solid #facc15;border-radius:9999px;padding:4px 11px;font-size:.74rem;font-weight:800;cursor:pointer;';
    b.addEventListener('click', () => trackOrderNumber(ord));
    wrap.appendChild(b);
  });
}

function renderOrderStatusSnapshot(order: any): void {
  const errBox = document.getElementById('orderStatusErrorBox');
  const panel = document.getElementById('orderStatusLivePanel');
  if (errBox) errBox.style.display = 'none';
  if (panel) panel.style.display = 'block';

  const setText = (id: string, val: string) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('osOrderNumber', order.orderNumber);
  setText('osCurrentStage', order.currentStageLabel);
  setText('osCarrierWaybill', `${order.carrier} · ${order.trackingWaybill}`);
  setText('osEtaText', order.eta);
  setText('osCustomerDest', `${order.customerName} (${order.destination})`);
  setText('osCurrentLocation', order.currentLocation);
  setText('osTotalLabel', order.totalLabel || 'Paid');
  setText('osLastSyncedAt', `Synced ${new Date(order.serverCheckedAt || Date.now()).toLocaleTimeString()}`);
  setText('osLiveBadgeText', order.delivered ? 'DELIVERY COMPLETED · VERIFIED' : 'LIVE TRACKING · AUTO-SYNCING EVERY 5S');

  const stepper = document.getElementById('osStepperGrid');
  if (stepper && Array.isArray(order.stages)) {
    stepper.innerHTML = '';
    order.stages.forEach((st: any, i: number) => {
      const card = document.createElement('div');
      const bg = st.active ? '#047857' : st.completed ? '#ecfdf5' : '#ffffff';
      const border = st.active ? '#facc15' : st.completed ? '#10b981' : '#cbd5e1';
      const titleColor = st.active ? '#ffffff' : st.completed ? '#065f46' : '#64748b';
      const numColor = st.active ? '#facc15' : st.completed ? '#059669' : '#94a3b8';
      card.style.cssText = `background:${bg};border:2px solid ${border};border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:4px;`;
      card.innerHTML = `<span style="font-size:.68rem;font-weight:900;color:${numColor};text-transform:uppercase;">Step ${i + 1} ${st.completed ? '✓' : ''}</span><span style="font-size:.76rem;font-weight:800;color:${titleColor};line-height:1.25;">${st.label}</span>`;
      stepper.appendChild(card);
    });
  }

  const itemsList = document.getElementById('osItemsList');
  if (itemsList && Array.isArray(order.items)) {
    itemsList.innerHTML = '';
    order.items.forEach((it: any) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding-bottom:8px;border-bottom:1px dashed #e2e8f0;';
      row.innerHTML = `<div><strong style="color:#0f172a;display:block;">${it.name}</strong><span style="font-size:.74rem;color:#475569;">${it.details}</span></div><strong style="color:#047857;white-space:nowrap;">${it.price}</strong>`;
      itemsList.appendChild(row);
    });
  }

  const timelineList = document.getElementById('osTimelineList');
  if (timelineList && Array.isArray(order.timeline)) {
    timelineList.innerHTML = '';
    order.timeline.forEach((ev: any, idx: number) => {
      const row = document.createElement('div');
      const dotColor = idx === 0 ? '#047857' : '#94a3b8';
      row.style.cssText = `padding-left:12px;border-left:2.5px solid ${dotColor};`;
      row.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;"><strong style="color:#0f172a;">${ev.label}</strong><span style="font-size:.7rem;color:#64748b;white-space:nowrap;">${new Date(ev.timestamp).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span></div><div style="font-size:.74rem;color:#047857;font-weight:700;">${ev.hub}</div><div style="font-size:.74rem;color:#475569;">${ev.detail}</div>`;
      timelineList.appendChild(row);
    });
  }
}

async function fetchAndRenderOrderStatus(orderNum: string, quiet = false): Promise<void> {
  const errBox = document.getElementById('orderStatusErrorBox');
  const panel = document.getElementById('orderStatusLivePanel');
  const submitBtn = document.getElementById('orderStatusSubmitBtn') as HTMLButtonElement | null;
  const clean = String(orderNum || '').trim().toUpperCase();
  if (!clean) return;
  if (!quiet && submitBtn) submitBtn.disabled = true;

  try {
    const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`);
    const data = await parseJsonResponse<{ ok?: boolean; error?: string; order?: any }>(res);
    if (!data.ok || !data.order) {
      stopOrderStatusPolling();
      if (panel) panel.style.display = 'none';
      if (errBox) {
        errBox.textContent = (data && data.error) || `Order "${clean}" was not found.`;
        errBox.style.display = 'block';
      }
      return;
    }
    activeTrackedOrderNumber = data.order.orderNumber;
    renderOrderStatusSnapshot(data.order);
    if (data.order.delivered) stopOrderStatusPolling();
  } catch (err) {
    if (!quiet && errBox) {
      errBox.textContent = err instanceof Error ? err.message : 'Unable to reach live logistics server. Please try again.';
      errBox.style.display = 'block';
    }
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

export function trackOrderNumber(orderNum: string): void {
  const clean = String(orderNum || '').trim().toUpperCase();
  const input = document.getElementById('orderNumberSearchInput') as HTMLInputElement | null;
  if (input) input.value = clean;
  stopOrderStatusPolling();
  fetchAndRenderOrderStatus(clean, false);
  activeOrderPollTimer = window.setInterval(() => {
    const modal = document.getElementById('orderStatusModal');
    if (!modal || !modal.classList.contains('open') || !activeTrackedOrderNumber) {
      stopOrderStatusPolling();
      return;
    }
    fetchAndRenderOrderStatus(activeTrackedOrderNumber, true);
  }, 5000);
}

export function handleOrderStatusSubmit(e: Event): void {
  e.preventDefault();
  const input = document.getElementById('orderNumberSearchInput') as HTMLInputElement | null;
  if (input && input.value.trim()) trackOrderNumber(input.value);
}

export function openOrderStatusModal(prefillOrderNumber = ''): void {
  const modal = document.getElementById('orderStatusModal');
  if (!modal) return;
  renderRecentUserOrderChips();
  modal.classList.add('open');
  const input = document.getElementById('orderNumberSearchInput') as HTMLInputElement | null;
  if (prefillOrderNumber) trackOrderNumber(prefillOrderNumber);
  else if (input && !input.value.trim()) setTimeout(() => input.focus(), 60);
}

export function closeOrderStatusModal(e?: Event): void {
  const t = e?.target as HTMLElement | null;
  if (e && t !== e.currentTarget && !t?.closest('button')) return;
  const modal = document.getElementById('orderStatusModal');
  if (modal) modal.classList.remove('open');
  stopOrderStatusPolling();
}

Object.assign(window, {
  openTicketModal,
  closeTicketModal,
  calcTicketPrice,
  confirmTicketOrder,
  openTicketModalForMatch,
  handleContactSubmit,
  toggleConfidenceReadMore,
  copyLsdflMatchdayResults,
  copyAcademyFeePolicy,
  toggleDocChecklistItem,
  copyOfficeAddresses,
  copyIkoyiLandmarks,
  setStaffDeptFilter,
  setStaffDeptFromDropdown,
  filterTechnicalStaff,
  resetStaffSearch,
  printStaffProfile,
  openStaffCameraModal,
  closeStaffCameraModal,
  captureStaffPhoto,
  retakeStaffPhoto,
  handleStaffPhotoFileUpload,
  applyStaffPhoto,
  submitStaffMemberNewsletter,
  openTryoutModal,
  closeTryoutModal,
  printTryoutForm,
  downloadTryoutWord,
  downloadTryoutTxt,
  copyTryoutForm,
  submitTryoutRegistration,
  openTryoutForPathway,
  openWaiverModal,
  closeWaiverModal,
  printWaiverModalForm,
  submitWaiverModal,
  openSafeguardingModal,
  closeSafeguardingModal,
  openSquadDirectoryModal,
  closeSquadDirectoryModal,
  printAcademyRegulations,
  printSafeguardingPolicy,
  openRegularRegModal,
  closeRegularRegModal,
  syncRegularRegAgeFromDob,
  getRegularRegFormValues,
  openRegularRegMailtoBackup,
  printRegularRegForm,
  downloadRegularRegPDF,
  downloadRegularRegWord,
  downloadRegularRegTxt,
  copyRegularRegForm,
  submitRegularRegistration,
  trackOrderNumber,
  handleOrderStatusSubmit,
  openOrderStatusModal,
  closeOrderStatusModal
});
