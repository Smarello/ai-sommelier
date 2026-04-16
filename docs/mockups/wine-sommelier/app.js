/* AiSommelier mockup — prototype interactions */

/* ── Tab switching (home page) ─────────────────────────────────── */
function switchTab(name) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

  const btn   = document.getElementById('tab-' + name);
  const panel = document.getElementById('panel-' + name);
  if (btn)   { btn.classList.add('active');   btn.setAttribute('aria-selected', 'true'); }
  if (panel) { panel.classList.add('active'); }
}

/* ── Photo upload simulation (home page) ──────────────────────── */
function showPhotoPreview() {
  const empty   = document.getElementById('upload-zone');
  const preview = document.getElementById('upload-preview');
  if (!empty || !preview) return;
  empty.style.display   = 'none';
  preview.style.display = 'block';
}

function removePhoto() {
  const empty   = document.getElementById('upload-zone');
  const preview = document.getElementById('upload-preview');
  if (!empty || !preview) return;
  preview.style.display = 'none';
  empty.style.display   = 'block';
}

/* ── Mic button simulation (home page) ────────────────────────── */
let micActive = false;

function toggleMic() {
  const btn        = document.getElementById('mic-btn');
  const transcript = document.getElementById('voice-transcript');
  if (!btn) return;
  micActive = !micActive;
  if (micActive) {
    btn.style.background = 'rgba(196,152,67,0.25)';
    btn.style.boxShadow  = '0 0 0 14px rgba(196,152,67,0.1)';
    btn.setAttribute('aria-label', 'Interrompi registrazione');
    if (transcript) {
      setTimeout(() => {
        transcript.style.display    = 'block';
        transcript.style.opacity    = '0';
        transcript.style.transition = 'opacity 0.4s';
        requestAnimationFrame(() => { transcript.style.opacity = '1'; });
      }, 1800);
    }
  } else {
    btn.style.background = '';
    btn.style.boxShadow  = '';
    btn.setAttribute('aria-label', 'Avvia registrazione vocale');
  }
}

/* ── Input recap mode toggle (result page) ────────────────────── */
function switchRecap(mode) {
  /* Update toggle buttons */
  document.querySelectorAll('.recap-mode-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = [...document.querySelectorAll('.recap-mode-btn')]
    .find(b => b.getAttribute('onclick') === `switchRecap('${mode}')`);
  if (activeBtn) activeBtn.classList.add('active');

  /* Show/hide states */
  const photoEl = document.getElementById('recap-photo');
  const textEl  = document.getElementById('recap-text');
  const voiceEl = document.getElementById('recap-voice');
  const warning = document.getElementById('warning-banner');

  if (photoEl) photoEl.style.display = mode === 'photo' ? '' : 'none';
  if (textEl)  textEl.style.display  = mode === 'text'  ? '' : 'none';
  if (voiceEl) voiceEl.style.display = mode === 'voice' ? '' : 'none';

  /* Warning only for low-confidence photo (68%) */
  if (warning) warning.style.display = mode === 'photo' ? '' : 'none';
}

/* ── Accordion (result page) ──────────────────────────────────── */
function toggleAccordion() {
  const btn  = document.querySelector('.accordion-short-btn');
  const body = document.getElementById('acc-body');
  if (!btn || !body) return;
  const isOpen = body.classList.toggle('open');
  btn.classList.toggle('open', isOpen);
  btn.setAttribute('aria-expanded', String(isOpen));
}

/* ── Streaming indicator auto-hide (result page) ──────────────── */
(function initResultPage() {
  const bar = document.getElementById('streaming-bar');
  if (!bar) return;
  setTimeout(() => {
    bar.style.transition = 'opacity 0.5s';
    bar.style.opacity    = '0';
    setTimeout(() => { bar.style.display = 'none'; }, 500);
  }, 2000);
})();
