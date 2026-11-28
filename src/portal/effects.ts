import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { IkoyiOfficeMap } from '../components/IkoyiOfficeMap';
import { loadStyleOnce, parseJsonResponse } from './shared';

let audioCtx: AudioContext | null = null;
function getAudioContext(): AudioContext {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function playAcousticSound(type: string): void {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    if (type === 'horn') {
      osc1.type = 'sawtooth'; osc2.type = 'sawtooth';
      osc1.frequency.setValueAtTime(233.08, now); osc2.frequency.setValueAtTime(277.18, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc2.start(now); osc1.stop(now + 0.9); osc2.stop(now + 0.9);
    } else if (type === 'whistle') {
      osc1.type = 'sine'; osc2.type = 'sine';
      osc1.frequency.setValueAtTime(2800, now); osc2.frequency.setValueAtTime(2880, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc1.connect(gain); osc2.connect(gain); gain.connect(ctx.destination);
      osc1.start(now); osc2.start(now); osc1.stop(now + 0.42); osc2.stop(now + 0.42);
    }
  } catch {
    /* AudioContext autoplay restricted */
  }
}

export function triggerConfetti(): void {
  const colors = ['#10b981', '#ffffff', '#34d399', '#059669', '#facc15'];
  const frag = document.createDocumentFragment();
  const pieces: HTMLDivElement[] = [];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('div');
    piece.style.cssText = `position:fixed;top:50%;left:50%;width:8px;height:12px;background:${colors[i % colors.length]};z-index:9999;pointer-events:none;transform:translate(-50%,-50%);border-radius:2px;will-change:transform,opacity;`;
    frag.appendChild(piece);
    pieces.push(piece);
  }
  document.body.appendChild(frag);
  pieces.forEach((piece) => {
    const destX = (Math.random() - 0.5) * window.innerWidth * 0.7;
    const destY = (Math.random() - 0.7) * window.innerHeight * 0.6;
    const rot = Math.random() * 720;
    piece.animate([
      { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${destX}px), calc(-50% + ${destY}px)) scale(0.6) rotate(${rot}deg)`, opacity: 0 }
    ], { duration: 1100 + Math.random() * 450, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' }).onfinish = () => piece.remove();
  });
}

let mapStylePromise: Promise<unknown> | null = null;
let academyMapRoot: Root | null = null;
let pendingFullscreenLaunch = false;

export async function initAcademyInlineMap(): Promise<void> {
  const mapEl = document.getElementById('academyInlineMap');
  if (!mapEl) return;
  if (mapEl.dataset.mapLoaded && academyMapRoot) return;
  mapEl.dataset.mapLoaded = '1';

  if (!mapStylePromise) {
    mapStylePromise = loadStyleOnce('/css/leaflet.css').catch(() =>
      loadStyleOnce('https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css')
    );
  }
  try {
    await mapStylePromise;
  } catch {
    /* continue rendering even if external CSS failed */
  }

  if (!academyMapRoot) {
    academyMapRoot = createRoot(mapEl);
  }
  const launchFs = pendingFullscreenLaunch;
  pendingFullscreenLaunch = false;
  academyMapRoot.render(
    React.createElement(IkoyiOfficeMap, {
      height: 360,
      initialFullscreen: launchFs,
    })
  );
}

export async function openFullscreenOfficeMap(): Promise<void> {
  const mapEl = document.getElementById('academyInlineMap');
  const alreadyMounted = Boolean(mapEl && mapEl.dataset.mapLoaded && academyMapRoot);
  if (!alreadyMounted) {
    pendingFullscreenLaunch = true;
    await initAcademyInlineMap();
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('simolat:open-fullscreen-map'));
    }, 60);
    return;
  }
  window.dispatchEvent(new CustomEvent('simolat:open-fullscreen-map'));
}

let voiceInitialized = false;
export function initContactVoiceInput(): void {
  if (voiceInitialized) return;
  const btn = document.getElementById('contactMicBtn') as HTMLButtonElement | null;
  const btnText = document.getElementById('contactMicBtnText');
  const langSelect = document.getElementById('contactMicLang') as HTMLSelectElement | null;
  const clearBtn = document.getElementById('contactMicClearBtn') as HTMLButtonElement | null;
  const statusRow = document.getElementById('contactMicStatusRow');
  const statusText = document.getElementById('contactMicStatusText');
  const barsWrap = document.getElementById('contactMicBars');
  const errBox = document.getElementById('contactMicErrorBox');
  const textarea = document.getElementById('contactMessage') as HTMLTextAreaElement | null;
  if (!btn || !textarea) return;
  voiceInitialized = true;

  let recording = false, transcribing = false, seconds = 0, speechCaptured = false;
  let stream: MediaStream | null = null, ctxAudio: AudioContext | null = null, rafId: number | null = null, secTimer: number | null = null;
  let recognition: any = null, recorder: MediaRecorder | null = null, chunks: BlobPart[] = [];

  const updateClearVis = () => {
    if (clearBtn) clearBtn.style.display = textarea.value.trim().length > 0 ? 'inline-block' : 'none';
  };
  textarea.addEventListener('input', updateClearVis);
  if (clearBtn) clearBtn.addEventListener('click', () => {
    textarea.value = '';
    updateClearVis();
    if (statusText) statusText.textContent = 'Message cleared.';
  });

  const showError = (msg: string) => {
    if (!errBox) return;
    errBox.textContent = msg;
    errBox.style.display = msg ? 'block' : 'none';
  };
  const showStatus = (msg: string, showMeter: boolean) => {
    if (!statusRow || !statusText) return;
    statusText.textContent = msg;
    statusRow.style.display = msg ? 'flex' : 'none';
    if (barsWrap) barsWrap.style.display = showMeter ? 'inline-flex' : 'none';
  };
  const cleanup = () => {
    if (secTimer) { clearInterval(secTimer); secTimer = null; }
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (ctxAudio) { ctxAudio.close().catch(() => {}); ctxAudio = null; }
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    if (barsWrap) barsWrap.querySelectorAll<HTMLElement>('.contact-mic-bar').forEach((b) => { b.style.transform = 'scaleY(0.22)'; });
  };
  const appendTranscript = (chunk: string) => {
    const clean = String(chunk || '').trim();
    if (!clean) return;
    textarea.value = textarea.value.trim() ? `${textarea.value.trim()} ${clean}` : clean;
    updateClearVis();
  };
  const formatMMSS = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const transcribeServerFallback = async (blob: Blob, mimeType: string) => {
    transcribing = true;
    btn.disabled = true;
    if (btnText) btnText.textContent = 'Transcribing...';
    showStatus('Transcribing recorded audio...', false);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const s = String(reader.result || '');
          const c = s.indexOf(',');
          resolve(c >= 0 ? s.slice(c + 1) : s);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioBase64: base64, mimeType, language: langSelect ? langSelect.value : 'en-US' })
      });
      const data = await parseJsonResponse<{ ok?: boolean; error?: string; transcript?: string }>(res);
      if (!data.ok) {
        showError(data.error || 'Transcription could not complete.');
        showStatus('', false);
        return;
      }
      if (data.transcript && String(data.transcript).trim()) {
        appendTranscript(data.transcript);
        showStatus('Voice inquiry transcribed into your message.', false);
      } else {
        showStatus('No speech detected in the recording.', false);
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Network error while transcribing voice recording.');
      showStatus('', false);
    } finally {
      transcribing = false;
      btn.disabled = false;
      if (btnText) btnText.textContent = 'Dictate Inquiry';
    }
  };

  const stopRecording = () => {
    if (!recording) return;
    recording = false;
    btn.classList.remove('recording');
    if (langSelect) langSelect.disabled = false;
    if (btnText) btnText.textContent = 'Dictate Inquiry';
    try { if (recognition) recognition.stop(); } catch { /* ignore */ }
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      cleanup();
    }
  };
  (window as unknown as { __stopContactMicIfActive?: () => void }).__stopContactMicIfActive = stopRecording;

  btn.addEventListener('click', async () => {
    if (transcribing) return;
    if (recording) { stopRecording(); return; }
    showError('');
    speechCaptured = false;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showError('Microphone access is not supported in this browser.');
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recording = true;
      seconds = 0;
      btn.classList.add('recording');
      if (langSelect) langSelect.disabled = true;
      if (btnText) btnText.textContent = `Stop (${formatMMSS(0)})`;
      showStatus('Listening... speak your inquiry clearly.', true);

      secTimer = window.setInterval(() => {
        seconds++;
        if (btnText && recording) btnText.textContent = `Stop (${formatMMSS(seconds)})`;
      }, 1000);

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx && barsWrap) {
        ctxAudio = new AudioCtx();
        const src = ctxAudio.createMediaStreamSource(stream);
        const analyser = ctxAudio.createAnalyser();
        analyser.fftSize = 32;
        src.connect(analyser);
        const arr = new Uint8Array(analyser.frequencyBinCount);
        const barEls = barsWrap.querySelectorAll<HTMLElement>('.contact-mic-bar');
        const indices = [1, 3, 5, 7, 9];
        const tick = () => {
          analyser.getByteFrequencyData(arr);
          barEls.forEach((el, bi) => {
            const level = Math.max(0.2, Math.min(1, (arr[indices[bi]] || 0) / 190));
            el.style.transform = `scaleY(${level.toFixed(2)})`;
          });
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      }

      const SpeechRec = (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          recognition = new SpeechRec();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = langSelect ? langSelect.value : 'en-US';
          recognition.onresult = (ev: any) => {
            let finalTxt = '', interimTxt = '';
            for (let i = ev.resultIndex; i < ev.results.length; i++) {
              if (ev.results[i].isFinal) finalTxt += ev.results[i][0].transcript + ' ';
              else interimTxt += ev.results[i][0].transcript;
            }
            if (interimTxt.trim()) showStatus(`Hearing: "${interimTxt.trim()}"`, true);
            if (finalTxt.trim()) {
              speechCaptured = true;
              appendTranscript(finalTxt);
            }
          };
          recognition.onerror = () => {};
          recognition.start();
        } catch { /* ignore */ }
      }

      if (typeof MediaRecorder !== 'undefined') {
        const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
        const mime = types.find((t) => MediaRecorder.isTypeSupported(t)) || '';
        recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        chunks = [];
        recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        recorder.onstop = () => {
          const outMime = recorder!.mimeType || mime || 'audio/webm';
          const blob = new Blob(chunks, { type: outMime });
          cleanup();
          if (!speechCaptured && blob.size > 512) {
            transcribeServerFallback(blob, outMime);
          } else if (speechCaptured) {
            showStatus('Live voice dictation added to your message.', false);
          } else {
            showStatus('Recording stopped.', false);
          }
        };
        recorder.start(250);
      }
    } catch (err: any) {
      cleanup();
      recording = false;
      btn.classList.remove('recording');
      if (langSelect) langSelect.disabled = false;
      if (btnText) btnText.textContent = 'Dictate Inquiry';
      if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
        showError('Microphone permission denied. Please allow microphone access to record.');
      } else {
        showError('Could not access microphone device. Please check your input settings.');
      }
    }
  });
}

Object.assign(window, { playAcousticSound, triggerConfetti, initAcademyInlineMap, openFullscreenOfficeMap, initContactVoiceInput });
