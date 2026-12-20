// MD Run·MD 파크골프 (안드로이드 앱) ↔ Map Diary 웹 화면을 잇는 다리.
// build.mjs가 esbuild로 묶어서 www/native.js로 만들고, index.html의 다른 스크립트보다 먼저 읽혀요.
// 웹 화면 코드는 그대로 두고, 웹에서 쓰던 기능(위치·목소리·공유·저장)을 휴대폰 기능으로 바꿔 끼워요.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { Media } from '@capacitor-community/media';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { LocalNotifications } from '@capacitor/local-notifications';
import { App } from '@capacitor/app';
import { SpeechRecognition as NSR } from '@capacitor-community/speech-recognition';

if (Capacitor.isNativePlatform()) {
  window.MD_NATIVE = true;
  window.MD_INTENT = 1;   // 이 판부터 웹 화면의 intent:// (카카오톡 공유·네이버지도)를 앱이 열어 줘요 (MdAppPlugin.shouldOverrideLoad)
  // 남에게 보내는 링크(짧은 지도 링크·모임방)는 앱 안 주소(https://localhost)가 아니라 웹 주소로
  window.MD_WEB_BASE = 'https://gilbertgo.github.io/mapdiary/';

  // 처음 열면 바로 그 앱의 시작 화면 (MD Run = 러닝, MD 파크골프 = 파크골프, Map Diary = 첫 화면). build.mjs가 window.MD_APP을 넣어요
  const APP = window.MD_APP || { mode: 'run', name: 'MPD Run', noti: '달린 길' };
  // 새 화면으로 바꾸며 다시 열렸으면, 보던 곳(주소 ? 뒤)으로 돌아가요
  try { const back = sessionStorage.getItem('mdBack'); if (back != null) { sessionStorage.removeItem('mdBack'); if (back && !location.search) location.replace(location.pathname + back); } } catch {}
  // 앱을 처음 켤 때 한 번만 넘겨요 (그 뒤 '처음으로'를 누르면 첫 화면에서 내 MD 등을 볼 수 있게)
  let first = true; try { first = !sessionStorage.getItem('mdStarted'); sessionStorage.setItem('mdStarted', '1'); } catch {}
  if (first && !location.search && APP.mode) location.replace(location.pathname + '?walk=1&mode=' + APP.mode);   // Map Diary(전체) 앱은 mode가 비어 첫 화면

  // ---------- 위치: 화면을 꺼도(주머니에 넣어도) 계속 받기 ----------
  // 알림 창에 "기록 중"을 띄워 두는 동안 안드로이드가 앱을 멈추지 않아요
  const BG = registerPlugin('BackgroundGeolocation');
  const watchers = new Map(); let seq = 0, askedNoti = false;
  // 화면을 옮기면(주소가 바뀌면) 웹 화면이 새로 열려 지난 화면의 위치 받기가 주인 없이 남아요 → 지난 것은 지우고, 지금 것만 적어 둬요(2026-11-15 자동 기록)
  const BGK = 'mdBgIds', bgKeep = () => { try { sessionStorage.setItem(BGK, JSON.stringify([...watchers.values()].filter(v => v !== 'gone'))); } catch {} };
  try { const old = JSON.parse(sessionStorage.getItem(BGK) || '[]'); sessionStorage.removeItem(BGK); (Array.isArray(old) ? old : []).forEach(id => BG.removeWatcher({ id }).catch(() => {})); } catch {}
  // opt.mdBg = { title, message, distanceFilter }: 자동 기록은 알림 글을 'MPD 자동 기록 중'으로, 20m 움직일 때만 받아 배터리를 아껴요
  navigator.geolocation.watchPosition = (ok, err, opt) => {
    const key = ++seq, mb = (opt && opt.mdBg) || {};
    (async () => {
      if (!askedNoti) { askedNoti = true; try { await LocalNotifications.requestPermissions(); } catch {} }   // 안드로이드 13+: 알림 허락이 있어야 화면이 꺼져도 기록돼요
      const id = await BG.addWatcher({
        backgroundTitle: mb.title || `${APP.name} 기록 중`,
        backgroundMessage: mb.message || `화면을 꺼도 ${APP.noti}을 계속 기록해요`,
        requestPermissions: true, stale: false, distanceFilter: mb.distanceFilter || 0,
      }, (loc, e) => {
        if (e) {
          // 판 -540(플레이 공개 전): 설정을 바로 열지 않고 화면에 알려요 — 화면이 까닭과 '설정 열기' 단추를 보여 줘요(사람이 고른 뒤에만 설정으로). 한 번 켜는 동안 한 번만
          if (e.code === 'NOT_AUTHORIZED' && !window.__mdPermOpened) { window.__mdPermOpened = 1;
            dispatchEvent(new CustomEvent('md-native-perm')); }
          if (err) err({ code: e.code === 'NOT_AUTHORIZED' ? 1 : 2, message: e.message || String(e) });
          return;
        }
        if (!loc) return;
        ok({ coords: { latitude: loc.latitude, longitude: loc.longitude, accuracy: loc.accuracy, altitude: loc.altitude ?? null, altitudeAccuracy: loc.altitudeAccuracy ?? null, speed: loc.speed ?? null, heading: loc.bearing ?? null }, timestamp: loc.time || Date.now() });
      });
      if (watchers.has(key) && watchers.get(key) === 'gone') { BG.removeWatcher({ id }); watchers.delete(key); } else watchers.set(key, id);
      bgKeep();
    })().catch(e => err && err({ code: 2, message: String(e) }));
    return key;
  };
  window.mdNativeOpenSettings = () => BG.openSettings();   // 판 -540: 화면의 '설정 열기' 단추가 불러요
  navigator.geolocation.clearWatch = key => {
    const id = watchers.get(key);
    if (id && id !== 'gone') { BG.removeWatcher({ id }); watchers.delete(key); } else watchers.set(key, 'gone');   // 아직 시작 중이면 시작하자마자 끄기
    bgKeep();
  };

  // ---------- 목소리 안내: 안드로이드 웹뷰에는 speechSynthesis가 없어서 휴대폰 TTS로 ----------
  let speaking = false;
  window.SpeechSynthesisUtterance = function (text) { this.text = text; this.lang = 'ko-KR'; this.rate = 1; this.onend = null; };
  const synth = {
    get speaking() { return speaking; },
    speak(u) {
      speaking = true;
      TextToSpeech.speak({ text: u.text, lang: u.lang || 'ko-KR', rate: u.rate || 1, pitch: 1, volume: 1, category: 'playback', queueStrategy: 0 })
        .catch(() => {}).finally(() => { speaking = false; if (typeof u.onend === 'function') u.onend(); });
    },
    cancel() { speaking = false; TextToSpeech.stop().catch(() => {}); },
    getVoices: () => [],
  };
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true }); } catch { window.speechSynthesis = synth; }

  // ---------- 음성 듣기(대화 정리): 웹뷰의 webkitSpeechRecognition은 마이크를 못 써서 휴대폰 음성 인식으로 ----------
  // 웹과 같은 모양(lang·continuous·interimResults·onresult·onend·onerror, start/stop)으로 흉내 내요.
  // 휴대폰 인식은 한 마디가 끝나면 멈춰서, 멈추면 마지막 글을 확정(isFinal)하고 onend → 화면이 다시 켜요
  function MdSR() { this.lang = 'ko-KR'; this.continuous = false; this.interimResults = false; this.onresult = this.onend = this.onerror = this.onstart = null; this._on = false; this._stop = null; }
  const srFire = (r, k, e) => { if (typeof r['on' + k] === 'function') { try { r['on' + k](e || {}); } catch {} } };
  MdSR.prototype.start = function () {
    if (this._on) return; this._on = true;
    const r = this, handles = []; let text = '', timer = null, endT = null, done = false;
    const result = (x, fin) => srFire(r, 'result', { resultIndex: 0, results: [Object.assign([{ transcript: x, confidence: 1 }], { isFinal: fin })] });
    const finish = err => {
      if (done) return; done = true; clearInterval(timer); clearTimeout(endT);
      handles.forEach(h => { try { h.remove(); } catch {} });
      if (text) result(text, true);
      if (err) srFire(r, 'error', { error: err });
      r._on = false; r._stop = null; srFire(r, 'end');
    };
    r._stop = () => { NSR.stop().catch(() => {}); clearTimeout(endT); endT = setTimeout(() => finish(), 900); };
    (async () => {
      try {
        if (!(await NSR.available()).available) return finish('service-not-allowed');
        let p = (await NSR.checkPermissions()).speechRecognition;
        if (p !== 'granted') p = (await NSR.requestPermissions()).speechRecognition;   // 휴대폰이 '마이크 허용?' 창을 띄워요
        if (p !== 'granted') return finish('not-allowed');
        if (done) return;
        handles.push(await NSR.addListener('partialResults', d => { const x = ((d && d.matches) || [])[0]; if (x && !done) { text = x; if (r.interimResults) result(x, false); } }));
        await NSR.start({ language: r.lang || 'ko-KR', partialResults: true, popup: false, maxResults: 1 });
        srFire(r, 'start');
        // 말이 끝나거나 조용하거나 오류면 듣기가 꺼져요 → 마지막 글이 올 때까지 잠깐 기다렸다 끝
        timer = setInterval(async () => { if (done || endT) return; try { if (!(await NSR.isListening()).listening) endT = setTimeout(() => finish(), 700); } catch {} }, 600);
      } catch (e) { finish(/permission/i.test(String(e && e.message)) ? 'not-allowed' : 'network'); }
    })();
  };
  MdSR.prototype.stop = MdSR.prototype.abort = function () { if (this._stop) this._stop(); };
  for (const k of ['SpeechRecognition', 'webkitSpeechRecognition']) { try { Object.defineProperty(window, k, { value: MdSR, configurable: true, writable: true }); } catch { window[k] = MdSR; } }
  window.mdNativeSpeech = true;

  // ---------- 저장: 사진은 갤러리 'MapDiary' 앨범, 그 밖(백업 등)은 Documents/MapDiary ----------
  const toB64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(blob); });
  let albumId = null;
  async function album() {
    if (albumId) return albumId;
    const find = async () => { const { albums } = await Media.getAlbums(); const a = (albums || []).find(x => x.name === 'MapDiary'); return a && a.identifier; };
    albumId = await find();
    if (!albumId) { try { await Media.createAlbum({ name: 'MapDiary' }); } catch {} albumId = await find(); }
    return albumId;
  }
  const say = t => { try { window.dispatchEvent(new CustomEvent('md-native-toast', { detail: t })); } catch {} };
  window.mdNativeSave = async (blob, name) => {
    try {
      const url = await toB64(blob);
      if ((blob.type || '').startsWith('image/')) {
        await Media.savePhoto({ path: url, albumIdentifier: await album(), fileName: name.replace(/\.[a-z0-9]+$/i, '') });
        say('갤러리 "MapDiary" 앨범에 저장했어요');
      } else {
        await Filesystem.writeFile({ path: 'MapDiary/' + name, data: url.split(',')[1], directory: Directory.Documents, recursive: true });
        say(`"내 파일 > Documents > MapDiary"에 ${name}(으)로 저장했어요`);
      }
    } catch (e) { say('저장하지 못했어요: ' + (e && e.message || e)); }
  };

  // ---------- 공유: 웹뷰에는 navigator.share가 없어서 휴대폰 공유 창으로 (사진 파일도) ----------
  navigator.canShare = () => true;
  navigator.share = async d => {
    let files;
    if (d && d.files && d.files.length) {
      files = [];
      for (const f of d.files) {
        const r = await Filesystem.writeFile({ path: 'share/' + (f.name || 'MapDiary.png'), data: (await toB64(f)).split(',')[1], directory: Directory.Cache, recursive: true });
        files.push(r.uri);
      }
    }
    await Share.share({ title: d.title, text: d.text, url: d.url, files, dialogTitle: d.title || '공유하기' });
  };

  // ---------- 화면 저절로 새로: 웹(gilbertgo.github.io/mapdiary)의 index.html이 앱 속 화면과 다르면 받아서 바꿔 끼워요 ----------
  // 앱 주소(https://localhost)는 그대로라 기록(localStorage·사진)은 그대로예요. 위치·잠금 같은 휴대폰 기능을 바꿀 때만 새 판(APK)이 필요해요
  const WEB = window.MD_WEB_BASE, MdApp = registerPlugin('MdApp');
  const recording = () => { try { return !!JSON.parse(localStorage.getItem('walkNow') || 'null'); } catch { return false; } };
  const hex = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  let luAt = 0;
  async function liveUpdate() {
    luAt = Date.now();
    const r = await fetch(WEB + 'index.html?u=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const txt = await r.text(), at = txt.indexOf('<script');
    if (txt.length < 100000 || at < 0 || !/Map (Photo )?Diary/.test(txt)) return;   // 와이파이 로그인 화면 같은 엉뚱한 쪽이면 안 써요
    const h = await hex(txt);
    if (h === APP.h) return;
    if ((touched || recording()) && localStorage.getItem('mdWebNext') === h) {   // 이미 다음 판으로 받아 둠
      // 판 -518: 받아 둔 폴더가 정말 있을 때만(예전엔 폴더가 지워져도 표시만 보고 다시 안 받아서 APK 속 예전 판에 멈췄음)
      let ok = false; for (const d of ['webn/', 'web/']) { try { await Filesystem.stat({ path: d + h.slice(0, 16) + '/index.html', directory: Directory.Data }); ok = true; break; } catch {} }
      if (ok) return;
    }
    const dir = 'web/' + h.slice(0, 16);
    const html = txt.slice(0, at) + `<script>window.MD_APP=${JSON.stringify({ ...APP, h })}</script>\n<script src="native.js"></script>\n` + txt.slice(at);
    await Filesystem.writeFile({ path: dir + '/index.html', data: html, directory: Directory.Data, encoding: Encoding.UTF8, recursive: true });
    await Filesystem.writeFile({ path: dir + '/native.js', data: await (await fetch('/native.js')).text(), directory: Directory.Data, encoding: Encoding.UTF8, recursive: true });
    for (const f of ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
      try { const b = await (await fetch('/' + f)).blob(); await Filesystem.writeFile({ path: dir + '/' + f, data: (await toB64(b)).split(',')[1], directory: Directory.Data, recursive: true }); } catch {}
    }
    const { uri } = await Filesystem.getUri({ path: dir, directory: Directory.Data });
    const path = decodeURIComponent(uri.replace(/^file:\/\//, ''));
    // 판 -296 (사용자 'MPD는 좀 불안해, 가끔씩 딴 화면으로 바뀌고'): 예전엔 받자마자 지금 화면을 다시 열어서, 쓰는 도중에 화면이 바뀌었음
    //   → 켠 뒤 아직 화면을 안 만졌을 때만 바로 바꾸고, 그 밖엔 다음에 앱을 켤 때부터 새 화면(지금 화면은 그대로)
    if (!touched && !recording() && !document.querySelector('.sheet-bg')) {   // 기록 중이면 다음에 켤 때부터(판 -373 사용자 '기록중에도 앱 업데이트는 되게 해')
      try { sessionStorage.setItem('mdBack', location.search + location.hash); sessionStorage.setItem('mdToast', '새 화면으로 바꿨어요'); } catch {}
      await MdApp.setWeb({ path });
    } else {
      try { await MdApp.setWebNext({ path }); localStorage.setItem('mdWebNext', h); } catch {}   // 다음에 켤 때부터 (예전 판 앱엔 이 기능이 없어 그냥 넘어감)
    }
  }
  let touched = false;
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(e => addEventListener(e, () => { touched = true; }, { capture: true, passive: true }));
  // 지난 화면 폴더는 지워요 (지금 쓰는 것만 남기고)
  async function cleanWeb() {
    try { const { files } = await Filesystem.readdir({ path: 'web', directory: Directory.Data });
      const nx = localStorage.getItem('mdWebNext') || '';   // 판 -518: 받아 둔 다음 판 폴더는 지우지 않아요(예전엔 화면을 옮길 때마다 지워서 다음에 켜면 APK 속 예전 판으로 돌아갔음)
      for (const f of files) if (APP.h && !APP.h.startsWith(f.name) && !(nx && nx.startsWith(f.name))) await Filesystem.rmdir({ path: 'web/' + f.name, directory: Directory.Data, recursive: true }).catch(() => {}); } catch {}
  }
  // 새 판(APK) 알림: 휴대폰 기능이 바뀌어 다시 설치해야 할 때만 GitHub에 새 판이 올라와요(mdrun-번호 = 판 번호)
  const PAGE = { run: 'run.html', pgolf: 'golf.html' }[APP.mode] || 'md.html';
  async function checkBinary() {
    if (APP.store === 'play') return;   // 판 -540: 플레이 스토어 판은 플레이가 업데이트해요(앱 안에서 APK를 받아 설치하지 않음 — 플레이 규칙)
    if (recording()) return;
    const cur = Number((await App.getInfo()).build) || 0;
    const j = await (await fetch('https://api.github.com/repos/GilbertGo/mapdiary/releases/latest', { cache: 'no-store' })).json();
    const n = Number((String(j.tag_name || '').match(/^mdrun-(\d+)$/) || [])[1]) || 0;
    if (!n || n <= cur || localStorage.getItem('mdUpdAsk') === String(n) || recording()) return;
    localStorage.setItem('mdUpdAsk', String(n));
    updDialog(cur, n, (String(j.body || '').match(/새로워진 점:\s*(.+)/) || [])[1] || '');
  }
  // '새 판이 있어요' 창 (2026-10-19 사용자가 다른 앱의 업데이트 창을 보여 주며 '이런 화면'): 선물 그림 · 새로워진 점 · 지금 → 새 · [업데이트](받는 중… %) · 나중에
  // 새 판 앱이면 앱 안에서 받아 바로 설치(MdApp.installApk), 예전 판이면 받는 쪽(run/golf/md.html)으로
  const APK = { run: 'MPD_run.apk', pgolf: 'MPD_golf.apk' }[APP.mode] || 'MPD.apk';
  function updDialog(cur, n, notes) {
    const bg = document.createElement('div');
    bg.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(16,42,67,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px;box-sizing:border-box;font-family:Pretendard,system-ui,sans-serif';
    const card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:440px;background:#F3F6FA;border-radius:30px;padding:30px 22px 14px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.25);margin-bottom:24px';
    card.innerHTML = `<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#0277BD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.6-5-1.4C7 8 9.8 8 12 8zm0 0c1.5-3 5-3.6 5-1.4C17 8 14.2 8 12 8z"/></svg>
      <div style="font-size:24px;font-weight:800;color:#102A43;margin:10px 0 8px">새 판이 있어요</div>
      <div style="font-size:15px;color:#33475B;line-height:1.5">${(notes || '더 좋아진 새 판이에요').replace(/[<>&]/g, '')}</div>
      <div style="font-size:14px;color:#5F7A92;margin:10px 0 6px">지금 ${cur} → 새 ${n}</div>
      <button id="mdUpGo" style="display:block;width:100%;border:0;background:none;color:#0277BD;font:inherit;font-size:19px;font-weight:800;padding:16px 0">업데이트</button>
      <div id="mdUpMsg" style="font-size:13px;color:#5F7A92;min-height:0"></div>
      <button id="mdUpLater" style="display:block;width:100%;border:0;background:none;color:#5F7A92;font:inherit;font-size:16px;padding:14px 0">나중에</button>`;
    bg.append(card); document.body.append(bg);
    const go = card.querySelector('#mdUpGo'), msg = card.querySelector('#mdUpMsg');
    card.querySelector('#mdUpLater').onclick = () => bg.remove();
    let busy = false;
    go.onclick = async () => {
      if (busy) return;
      if (!MdApp.installApk) { location.href = WEB + PAGE; return; }
      try {
        const ok = (await MdApp.canInstall()).ok;
        if (!ok) { msg.textContent = "설정에서 '이 출처 허용'을 켠 뒤 돌아와 '업데이트'를 다시 눌러 주세요"; await MdApp.openInstallSettings(); return; }
      } catch { location.href = WEB + PAGE; return; }   // 예전 판 앱(이 기능이 없어요)
      busy = true; go.textContent = '받는 중… 0%'; msg.textContent = '';
      const h = await MdApp.addListener('updProgress', e => { go.textContent = `받는 중… ${e.p}%`; });
      try {
        await MdApp.installApk({ url: `https://github.com/GilbertGo/mapdiary/releases/download/mdrun-${n}/${APK}` });
        go.textContent = '받는 중… 100%'; msg.textContent = "설치 창이 뜨면 '업데이트'를 눌러 주세요. 기록은 그대로 남아요";
      } catch (e) { go.textContent = '다시 받기'; msg.textContent = '받지 못했어요. 인터넷을 확인해 주세요'; }
      finally { busy = false; h.remove(); }
    };
  }
  addEventListener('load', () => {
    try { const t = sessionStorage.getItem('mdToast'); if (t) { sessionStorage.removeItem('mdToast'); setTimeout(() => say(t), 800); } } catch {}
    setTimeout(() => { cleanWeb(); liveUpdate().catch(() => {}).finally(() => checkBinary().catch(() => {})); }, 2500);
  });
  // 2026-10-19 사용자 '앱에서 그렇게 나오게': 앱을 닫지 않고 다시 펼쳐도(다른 앱 갔다가 돌아와도) 3분 넘었으면 새 화면을 확인해요
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - luAt > 3 * 60000) setTimeout(() => liveUpdate().catch(() => {}), 1200);
  });

  // ---------- 🎙 알림 창 '대화 기록' 단추 (2026-11-15 '내가 나눈 대화도 자동으로'): 자동 기록이 켜져 있는 동안 조용한 알림 하나 → 누르면 앱이 열리며 바로 받아 적기 ----------
  const TALK_NID = 7707;
  window.mdNativeTalkNoti = async on => {
    try {
      if (!on) { await LocalNotifications.cancel({ notifications: [{ id: TALK_NID }] }); return; }
      await LocalNotifications.createChannel({ id: 'mdtalk', name: '대화 기록 단추', description: '누르면 바로 대화를 받아 적어요', importance: 2, vibration: false, visibility: 1 }).catch(() => {});
      await LocalNotifications.registerActionTypes({ types: [{ id: 'MD_TALK', actions: [{ id: 'talk', title: '🎙 대화 기록 시작' }] }] }).catch(() => {});
      const { notifications } = await LocalNotifications.getPending().catch(() => ({ notifications: [] }));
      const shown = await LocalNotifications.getDeliveredNotifications().catch(() => ({ notifications: [] }));
      if ([...(notifications || []), ...((shown && shown.notifications) || [])].some(n => n.id === TALK_NID)) return;
      await LocalNotifications.schedule({ notifications: [{ id: TALK_NID, title: '🎙 대화 기록', body: '누르면 바로 받아 적고, 끝나면 정리해서 그 시간 MPD에 붙여요', channelId: 'mdtalk', ongoing: true, autoCancel: false, actionTypeId: 'MD_TALK' }] });
    } catch {}
  };
  LocalNotifications.addListener('localNotificationActionPerformed', a => {
    if (!a || !a.notification || a.notification.id !== TALK_NID) return;
    if (/[?&]talk=1/.test(location.search)) return;   // 이미 대화 화면
    location.href = location.pathname + '?talk=1&go=1';
  }).catch(() => {});

  // ---------- 갤러리 사진: 기록한 시간에 휴대폰 카메라로 찍은 사진 찾기 ----------
  window.mdNativePhotos = {
    between: async (from, to) => (await MdApp.photosBetween({ from: Math.round(from), to: Math.round(to) })).items || [],
    blob: async uri => (await fetch(Capacitor.convertFileSrc(uri))).blob(),
    range: async (from, to, bucket) => await MdApp.photosRange(Object.assign({ from: Math.round(from), to: Math.round(to) }, bucket != null ? { bucket } : {})),   // 판 -457 bucket: 그 앨범(폴더)만
    small: async (uri, max) => { const r = await MdApp.photoSmall({ uri, max: max || 1280 }), b = atob(r.b64), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); },   // 판 -441: 휴대폰이 바로 작게 풀어 JPEG로
    scan: async (from, to, ask) => await MdApp.photosScan({ from: Math.round(from), to: Math.round(to), ask: !!ask, gap: 1800000 }),   // 판 -434 지난 여행 찾기: { perm, ts:[…], geo:[[ts,lat,lng]] }   // 판 -340 사진으로 지난 여행 만들기: { items:[{uri,ts,name,lat,lng}], loc }
  };

  // ---------- 판 -363 걸음 센서: 화면을 꺼도 걸음 세기 (MdApp.stepsNow, 예전 판 앱엔 없어서 안 만들어요) ----------
  //   { n: 휴대폰이 켠 뒤 걸은 수(-1이면 아직 모름), boot: 켠 시각(ms), perm, has: 센서 있음 }. ask:true면 '신체 활동' 권한을 물어요
  window.mdNativeSteps = { now: ask => MdApp.stepsNow({ ask: !!ask }) };
  window.mdNativeBattery = { free: ask => MdApp.batteryFree({ ask: !!ask }) };
  window.mdNativeFaces = { find: b64 => MdApp.faces({ b64 }) };   // 판 -665 얼굴 수 { n, big } (예전 판 앱은 '없는 기능' 오류 → 화면이 예전 방식으로)
  window.mdNativeShare = { take: () => MdApp.shareTake() };   // 판 -530: 다른 앱에서 '공유 → MPD'로 받은 글 { t, at } (가져가면 비움)   // 판 -386: 화면을 꺼도 위치를 촘촘히(배터리 최적화에서 빼기)

  // ---------- 저절로 백업: 내 파일 > Documents > MapDiary 에 조금씩 이어 써요(사진이 많아도 되게). 최근 3개만 남겨요 ----------
  const BK = { run: 'MDRun', pgolf: 'MDGolf' }[APP.mode] || 'MapDiary';
  let bkName = '';
  const bkOpt = path => ({ path: 'MapDiary/' + path, directory: Directory.Documents });
  window.mdNativeBackup = {
    start: async head => {
      const d = new Date(), pad = n => String(n).padStart(2, '0');
      bkName = `${BK}_autobackup_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
      await Filesystem.writeFile({ ...bkOpt(bkName + '.part'), data: head, encoding: Encoding.UTF8, recursive: true });
    },
    add: chunk => Filesystem.appendFile({ ...bkOpt(bkName + '.part'), data: chunk, encoding: Encoding.UTF8 }),
    end: async tail => {
      try {
        await Filesystem.appendFile({ ...bkOpt(bkName + '.part'), data: tail, encoding: Encoding.UTF8 });
        await Filesystem.deleteFile(bkOpt(bkName)).catch(() => {});
        await Filesystem.rename({ from: 'MapDiary/' + bkName + '.part', to: 'MapDiary/' + bkName, directory: Directory.Documents, toDirectory: Directory.Documents });
        try { const { files } = await Filesystem.readdir({ path: 'MapDiary', directory: Directory.Documents });
          const mine = files.map(f => f.name).filter(n => n.startsWith(BK + '_autobackup_') && n.endsWith('.json')).sort();
          for (const n of mine.slice(0, -3)) await Filesystem.deleteFile(bkOpt(n)).catch(() => {}); } catch {}
        return 'Documents/MapDiary/' + bkName;
      } catch { return ''; }
    },
  };

  // ---------- 앱끼리 기록 넘기기: MD Run·MD 파크골프가 끝낸 기록을 내놓고, Map Diary 앱이 읽어 가요 (같은 열쇠로 서명한 앱끼리만) ----------
  window.mdNativeSync = {
    put: (id, data) => MdApp.syncPut({ id, data }),
    del: id => MdApp.syncDel({ id }),
    list: async () => (await MdApp.syncList({ apps: ['io.github.gilbertgo.mdrun', 'io.github.gilbertgo.mdgolf'] })).items || [],
    read: async (app, id) => (await MdApp.syncRead({ app, id })).data,
  };

  // ---------- 화면 잠금: 안드로이드 '앱 고정'으로 홈·최근 앱 버튼까지 막기 (patch-android.mjs가 넣는 MdPin) ----------
  const Pin = registerPlugin('MdPin');
  window.mdNativePin = on => { (on ? Pin.start() : Pin.stop()).catch(() => {}); };
  // 휴대폰 뒤로 버튼: 화면 잠금 중엔 아무것도 안 해요. 아니면 웹처럼 한 칸 뒤로(맨 처음이면 앱 닫기)
  App.addListener('backButton', ({ canGoBack }) => {
    if (document.querySelector('.lock-ov')) return;
    if (canGoBack) history.back(); else App.exitApp();
  });
}
