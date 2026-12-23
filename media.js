// 📷 Photos and videos for the web version (iPhone, computer), with the same rules as the Android app:
// one photo or one video per report, videos up to 30 seconds, and a nudity check on the device itself first.
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';

const MAX_SEK = 30, MAX_VIDEO_MB = 25, MAX_FOTO_BYTES = 3 * 1024 * 1024, FOTO_KANT = 1600, FOTOS_PER_DAG = 10, VIDEOS_PER_DAG = 3;
const T = {
  af: { foto: '📷 Foto', video: '🎥 Video', fotoReg: '📷 Foto gereed', videoReg: '🎥 Video gereed', verwyder: 'Verwyder', kyk: '🛡️ Kyk of dit geskik is om te stuur...',
    stop: '🚫 Dit lyk of hier naaktheid in is, so dit kan nie gestuur word nie. As dit \'n fout is, probeer \'n ander foto of video.', fout: 'Kon dit nie nagaan nie, so dit is nie bygevoeg nie. Probeer weer.',
    lank: 'Die video is langer as 30 sekondes. Sny dit eers korter in jou foon se Foto\'s-app, of neem \'n korter een.', groot: 'Die video is te groot. Die maksimum is 25 MB.',
    dagF: 'Jy het vandag al 10 foto\'s gestuur. Probeer môre weer.', dagV: 'Jy het vandag al 3 video\'s gestuur. Probeer môre weer.', laai: 'Laai op...', kykF: '📷 Kyk foto', kykV: '▶ Kyk video', toe: 'Maak toe', oop: 'Kon dit nie oopmaak nie.',
    reel: 'Een foto of een video van tot 30 sekondes. Verdwyn saam met die verslag.' },
  en: { foto: '📷 Photo', video: '🎥 Video', fotoReg: '📷 Photo ready', videoReg: '🎥 Video ready', verwyder: 'Remove', kyk: '🛡️ Checking that it\'s okay to send...',
    stop: '🚫 This looks like it contains nudity, so it can\'t be sent. If that\'s wrong, try another photo or video.', fout: 'Couldn\'t check it, so it wasn\'t added. Please try again.',
    lank: 'The video is longer than 30 seconds. Trim it in your phone\'s Photos app first, or record a shorter one.', groot: 'The video is too big. The maximum is 25 MB.',
    dagF: 'You\'ve already sent 10 photos today. Try again tomorrow.', dagV: 'You\'ve already sent 3 videos today. Try again tomorrow.', laai: 'Uploading...', kykF: '📷 View photo', kykV: '▶ Watch video', toe: 'Close', oop: 'Couldn\'t open it.',
    reel: 'One photo or one video of up to 30 seconds. Disappears with the report.' }
};
const wag = (p, ms) => Promise.race([p, new Promise((_, f) => setTimeout(() => f(new Error('timeout')), ms))]);
const gebeur = (el, naam) => new Promise((ok, f) => { el.addEventListener(naam, ok, { once: true }); el.addEventListener('error', () => f(new Error('media')), { once: true }); });

// ---------- Nudity check (filter/, the same one as the Android app). Any problem = not allowed through. ----------
let filter = null;
function laaiFilter() {
  if (!filter) filter = wag(new Promise((ok, f) => {
    const r = document.createElement('iframe');
    r.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;border:0'; r.tabIndex = -1; r.setAttribute('aria-hidden', 'true'); r.title = 'filter';
    r.onload = () => { const w = r.contentWindow; w.Filter = { ready: () => ok(w), failed: e => f(new Error(e)), result() {} }; if (w.net) ok(w); };
    r.src = 'filter/filter.html'; document.body.appendChild(r);
  }), 90000).catch(e => { filter = null; throw e; });
  return filter;
}
async function isSleg(prent) {
  const w = await laaiFilter(), p = w.scores(prent);
  if (p.length !== 5 || p.some(x => !isFinite(x))) throw new Error('scores');
  return w.isBad(p);
}
async function maakFoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const i = new Image(), k = gebeur(i, 'load'); i.src = url; await wag(k, 30000);
    const s = Math.min(1, FOTO_KANT / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    if (await isSleg(c)) return 'stop';
    const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.8)); // saved again, so hidden details such as the GPS spot are gone
    if (!b || b.size >= MAX_FOTO_BYTES) throw new Error('size');
    return { soort: 'foto', blob: b, tipe: 'image/jpeg' };
  } finally { URL.revokeObjectURL(url); }
}
async function maakVideo(file) {
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) return 'groot';
  const url = URL.createObjectURL(file), v = document.createElement('video');
  try {
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
    const k = gebeur(v, 'loadedmetadata'); v.src = url; v.load(); await wag(k, 30000);
    if (!isFinite(v.duration) || v.duration <= 0) throw new Error('duration');
    if (v.duration > MAX_SEK + 1.5) return 'lank';
    try { await wag(v.play(), 5000); v.pause(); } catch (e) { } // an iPhone only shows frames once the video has started
    const n = Math.min(16, Math.max(3, Math.ceil(v.duration / 2)));
    for (let i = 0; i < n; i++) {
      const s = gebeur(v, 'seeked'); v.currentTime = v.duration * (2 * i + 1) / (2 * n); await wag(s, 15000);
      if (v.readyState < 2) await wag(gebeur(v, 'loadeddata'), 15000);
      if (await isSleg(v)) return 'stop';
    }
    return { soort: 'video', blob: file, tipe: /^video\//.test(file.type) ? file.type : 'video/mp4' };
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
const vandag = () => new Date().toISOString().slice(0, 10);
const tel = s => { try { const x = JSON.parse(localStorage.getItem('wwwa_media_' + s) || '{}'); return x.dag === vandag() ? x.n : 0; } catch (e) { return 0; } };
const telBy = s => { try { localStorage.setItem('wwwa_media_' + s, JSON.stringify({ dag: vandag(), n: tel(s) + 1 })); } catch (e) { } };

export function maakMedia(plek, taal, verander) {
  let gereed = null, besig = false, boodskap = '', beurt = 0;
  const t = k => (T[taal() === 'af' ? 'af' : 'en'])[k];
  const invoer = soort => { const i = document.createElement('input'); i.type = 'file'; i.accept = soort === 'foto' ? 'image/*' : 'video/*'; i.hidden = true; i.dataset.media = soort;
    i.onchange = () => { const f = i.files[0]; i.value = ''; if (f) kies(soort, f); }; return i; };
  const inF = invoer('foto'), inV = invoer('video');
  const ry = document.createElement('div'); ry.className = 'ry'; ry.style.marginTop = '8px';
  const knop = (kl, doen) => { const b = document.createElement('button'); b.type = 'button'; b.className = kl; b.onclick = doen; return b; };
  const bF = knop('omlyn groei', () => inF.click()), bV = knop('omlyn groei', () => inV.click()), bX = knop('teks', () => { gereed = null; teken(); verander(); });
  const reel = document.createElement('div'); reel.className = 'klein'; const uit = document.createElement('div'); uit.setAttribute('aria-live', 'polite');
  ry.append(bF, bV); plek.append(inF, inV, ry, reel, uit, bX);
  function teken() {
    bF.textContent = t('foto'); bV.textContent = t('video'); bX.textContent = t('verwyder'); reel.textContent = t('reel');
    bF.disabled = bV.disabled = bX.disabled = besig; bX.hidden = !gereed;
    uit.className = boodskap && !besig ? 'fout' : 'medium';
    uit.textContent = besig ? (boodskap || t('kyk')) : boodskap ? t(boodskap) : gereed ? t(gereed.soort + 'Reg') + ' · ' + (gereed.blob.size / 1048576).toFixed(1) + ' MB' : '';
  }
  async function kies(soort, f) {
    const my = ++beurt; gereed = null; boodskap = ''; besig = true; teken(); verander();
    let r; try { r = await (soort === 'foto' ? maakFoto(f) : maakVideo(f)); } catch (e) { console.warn('media', e); r = 'fout'; }
    if (my !== beurt) return;
    besig = false; if (typeof r === 'string') boodskap = r; else gereed = r; teken(); verander();
  }
  teken();
  return {
    teken, besig: () => besig, teks: () => boodskap || t('kyk'),
    leeg() { gereed = null; boodskap = ''; teken(); },
    /** Uploads what is attached. Returns the two fields for the report, or null when a daily limit stops it. */
    async laaiOp(uid) {
      if (!gereed) return { videoUrl: '', videoPath: '' };
      const g = gereed, foto = g.soort === 'foto';
      if (tel(g.soort) >= (foto ? FOTOS_PER_DAG : VIDEOS_PER_DAG)) { boodskap = foto ? 'dagF' : 'dagV'; teken(); return null; }
      besig = true; boodskap = t('laai'); teken();
      try {
        const pad = (foto ? 'photos/' : 'videos/') + uid + '/' + Date.now() + (foto ? '.jpg' : '.mp4');
        const taak = uploadBytesResumable(ref(getStorage(), pad), g.blob, { contentType: g.tipe });
        taak.on('state_changed', s => { boodskap = t('laai') + ' ' + Math.round(100 * s.bytesTransferred / s.totalBytes) + '%'; teken(); }, () => { });
        await taak;
        const url = await getDownloadURL(taak.snapshot.ref); telBy(g.soort);
        return { videoUrl: url, videoPath: pad };
      } finally { besig = false; boodskap = ''; teken(); }
    },
    knoppie: r => !r.videoUrl ? '' : `<button class="teks" data-kykmedia="${String(r.id).replace(/[^\w-]/g, '')}">${t(String(r.videoPath).startsWith('photos/') ? 'kykF' : 'kykV')}</button>`,
    wys(r) {
      if (!r || !/^https:\/\/firebasestorage\.googleapis\.com\//.test(r.videoUrl || '')) return;
      const vorige = document.activeElement, d = document.createElement('div'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:env(safe-area-inset-top,0) 8px env(safe-area-inset-bottom,0)';
      const foto = String(r.videoPath).startsWith('photos/'), m = document.createElement(foto ? 'img' : 'video');
      m.style.cssText = 'max-width:100%;max-height:78vh;object-fit:contain'; if (foto) m.alt = ''; else { m.controls = true; m.playsInline = true; m.setAttribute('playsinline', ''); m.autoplay = true; }
      const x = knop('vol', toe); x.textContent = '✕ ' + t('toe');
      m.onerror = () => { const p = document.createElement('div'); p.style.color = '#fff'; p.textContent = t('oop'); m.replaceWith(p); };
      function toe() { document.removeEventListener('keydown', esc); if (!foto) m.pause(); d.remove(); if (vorige) vorige.focus(); }
      function esc(e) { if (e.key === 'Escape') toe(); }
      d.onclick = e => { if (e.target === d) toe(); }; document.addEventListener('keydown', esc);
      d.append(m, x); document.body.appendChild(d); m.src = r.videoUrl; x.focus();
    }
  };
}
