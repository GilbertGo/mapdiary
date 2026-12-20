// npx cap add android 뒤에: 앱 아이콘, 판 번호(깃허브 실행 번호), 알림 채널 이름을 넣어요
import { readFileSync, writeFileSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';

const res = 'android/app/src/main/res', app = process.env.MD_APP || 'run';
// md(전체 Map Diary)는 icons/에 그림이 없어서 저장소 맨 위 icon-512.png·splash.png를 써요
// 앱 아이콘(시안 A안, 2026-10-01): Map Diary 아이콘 + 모서리 배지. icons/{run,pgolf}.png (원본 svg도 같은 곳)
const ICON = existsSync(`icons/${app}.png`) ? `icons/${app}.png` : '../icon-512.png', SPLASH = existsSync(`icons/${app}-splash.png`) ? `icons/${app}-splash.png` : 'splash.png';
for (const d of readdirSync(res).filter(d => d.startsWith('mipmap-'))) {
  if (d.startsWith('mipmap-anydpi')) { rmSync(`${res}/${d}`, { recursive: true, force: true }); continue; }   // 모양 아이콘(xml) 대신 우리 그림(png)을 쓰게
  for (const f of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) if (existsSync(`${res}/${d}/${f}`)) copyFileSync(ICON, `${res}/${d}/${f}`);
}
// 시작 화면(스플래시): Capacitor 그림 대신 종이 색 바탕 + 우리 아이콘
for (const d of readdirSync(res).filter(d => d.startsWith('drawable')))
  if (existsSync(`${res}/${d}/splash.png`)) copyFileSync(SPLASH, `${res}/${d}/splash.png`);
const n = Number(process.env.RUN_NUMBER || 1);
// 서명: 저장소의 runapp/debug.keystore로 꼭 서명해요. (예전엔 ~/.android에 두었는데 GitHub에선 쓰이지 않아 판마다 열쇠가 달라져
// '앱이 설치되지 않음'이 났어요, 2026-10-01) 늘 같은 열쇠라야 새 판을 덮어 설치할 수 있어요
const SIGN = `\n    signingConfigs {\n        debug {\n            storeFile file('../../debug.keystore')\n            storePassword 'android'\n            keyAlias 'androiddebugkey'\n            keyPassword 'android'\n        }\n    }\n    buildTypes {\n        debug {\n            signingConfig signingConfigs.debug\n        }\n    }\n`;
const g = 'android/app/build.gradle';
// 판 -540 플레이 스토어 판(MD_STORE=play): 사용자가 정한 A안 — 새 업로드 열쇠(GitHub 비밀 칸 MD_UPLOAD_*)로 서명한 AAB.
//   판 번호는 1000+실행 번호(플레이는 늘 커져야 함), 스스로 설치 권한(REQUEST_INSTALL_PACKAGES)·APK 새 판 창은 빼요(플레이 규칙: 앱은 플레이로만 업데이트)
const PLAY = process.env.MD_STORE === 'play';
const SIGN_PLAY = `\n    signingConfigs {\n        release {\n            storeFile file(System.getenv('MD_UPLOAD_KS'))\n            storePassword System.getenv('MD_UPLOAD_PW')\n            keyAlias System.getenv('MD_UPLOAD_ALIAS')\n            keyPassword System.getenv('MD_UPLOAD_KPW') ?: System.getenv('MD_UPLOAD_PW')\n        }\n    }\n    buildTypes {\n        release {\n            signingConfig signingConfigs.release\n            minifyEnabled false\n        }\n    }\n`;
const vc = PLAY ? 1000 + n : n;
writeFileSync(g, readFileSync(g, 'utf8').replace(/versionCode \d+/, `versionCode ${vc}`).replace(/versionName "[^"]*"/, `versionName "${PLAY ? '1.0.' : '0.1.'}${n}"`).replace(/\nandroid \{\n/, m => m + (PLAY ? SIGN_PLAY : SIGN)));
if (!PLAY && !readFileSync(g, 'utf8').includes("storeFile file('../../debug.keystore')")) throw new Error('서명 설정을 못 넣었어요');
if (PLAY && !readFileSync(g, 'utf8').includes("System.getenv('MD_UPLOAD_KS')")) throw new Error('플레이 서명 설정을 못 넣었어요');
const s = `${res}/values/strings.xml`;
let x = readFileSync(s, 'utf8');
if (!x.includes('capacitor_background_geolocation_notification_channel_name'))
  x = x.replace('</resources>', `    <string name="capacitor_background_geolocation_notification_channel_name">${JSON.parse(readFileSync('apps.json', 'utf8'))[app].channel || '길 기록'}</string>\n</resources>`);
writeFileSync(s, x);
console.log('android 손질 끝 · 판 번호', n);

// 앱 고정(MdPin): 화면 잠금 중 홈·최근 앱 버튼을 막는 작은 자바 플러그인을 넣고 MainActivity에 등록해요
const appId = JSON.parse(readFileSync('capacitor.config.json', 'utf8')).appId, jdir = 'android/app/src/main/java/' + appId.replace(/\./g, '/');
writeFileSync(`${jdir}/MdPinPlugin.java`, `package ${appId};

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "MdPin")
public class MdPinPlugin extends Plugin {
    @PluginMethod
    public void start(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try { getActivity().startLockTask(); call.resolve(); } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try { getActivity().stopLockTask(); } catch (Exception e) { }
            call.resolve();
        });
    }
}
`);
// MdApp: ① 새 화면(웹에서 받은 index.html)으로 바꾸기 setWeb ② 앱끼리 기록 넘기기 syncPut/syncDel(내 기록 내놓기)·syncList/syncRead(다른 앱 기록 읽기)
writeFileSync(`${jdir}/MdAppPlugin.java`, `package ${appId};

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentUris;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.provider.Settings;
import java.net.HttpURLConnection;
import java.net.URL;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.provider.MediaStore;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "MdApp", permissions = {
    @Permission(strings = { "android.permission.READ_MEDIA_IMAGES" }, alias = "photos"),
    @Permission(strings = { "android.permission.READ_EXTERNAL_STORAGE" }, alias = "photosOld"),
    @Permission(strings = { "android.permission.READ_MEDIA_VIDEO" }, alias = "videos"),
    @Permission(strings = { "android.permission.ACCESS_MEDIA_LOCATION" }, alias = "mediaLoc"),
    @Permission(strings = { "android.permission.ACTIVITY_RECOGNITION" }, alias = "steps")
})
public class MdAppPlugin extends Plugin {
    // 판 -363 화면을 꺼도 걸음 세기 (2026-11-24 사용자 '화면꺼도 걸음 세개해'): 휴대폰 걸음 센서(TYPE_STEP_COUNTER, 켠 뒤 걸은 수를 휴대폰이 셈)를
    // 앱이 살아 있는 동안 계속 붙잡아 두고(붙잡은 앱이 없으면 세지 않는 휴대폰도 있어서), 웹 화면은 stepsNow로 지금 값만 읽어 기록 시작 때 값과 빼요.
    // 안드로이드 10부터 '신체 활동' 권한이 있어야 해요(ask:true일 때만 물어요)
    static SensorManager stSm; static SensorEventListener stL; static volatile float stN = -1; static volatile long stAt = 0;
    void stReg() {
        if (stL != null) return;
        SensorManager sm = (SensorManager) getContext().getApplicationContext().getSystemService(Context.SENSOR_SERVICE);
        Sensor sn = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (sn == null) return;
        SensorEventListener l = new SensorEventListener() {
            @Override public void onSensorChanged(SensorEvent e) { stN = e.values[0]; stAt = System.currentTimeMillis(); }
            @Override public void onAccuracyChanged(Sensor x, int a) { }
        };
        if (sm.registerListener(l, sn, SensorManager.SENSOR_DELAY_NORMAL, 10000000)) { stSm = sm; stL = l; }   // 10초까지 모아서 받아 배터리를 아껴요(읽을 땐 flush)
    }
    boolean stPermOk() { return Build.VERSION.SDK_INT < 29 || getPermissionState("steps") == PermissionState.GRANTED; }
    @PluginMethod
    public void stepsNow(PluginCall call) {
        if (!stPermOk() && Boolean.TRUE.equals(call.getBoolean("ask", false))) { requestPermissionForAlias("steps", call, "stepsPerm"); return; }
        stRead(call);
    }
    @PermissionCallback
    private void stepsPerm(PluginCall call) { stRead(call); }
    void stRead(PluginCall call) {
        boolean ok = stPermOk();
        if (ok) stReg();
        if (stSm != null && stL != null) try { stSm.flush(stL); } catch (Exception e) { }
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            JSObject r = new JSObject();
            r.put("perm", ok); r.put("has", stL != null); r.put("n", (double) stN); r.put("at", stAt);
            r.put("boot", System.currentTimeMillis() - SystemClock.elapsedRealtime());
            call.resolve(r);
        }, stN < 0 ? 1500 : 400);
    }

    // 판 -386 (사용자 장가계 '핸드폰 닫았을 때, 아닐 때 차이도 있어. 고쳐'): 화면을 끄면 삼성·안드로이드 배터리 절약이 위치를 띄엄띄엄 줘서
    //   길이 도로를 곧게 가로질렀음 → '배터리 사용량 최적화'에서 MPD를 빼 달라고 휴대폰 창으로 한 번 물어요(ask), 지금 상태는 ok로
    @PluginMethod
    public void batteryFree(PluginCall call) {
        android.os.PowerManager pm = (android.os.PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        boolean ok = Build.VERSION.SDK_INT < 23 || (pm != null && pm.isIgnoringBatteryOptimizations(getContext().getPackageName()));
        if (!ok && Boolean.TRUE.equals(call.getBoolean("ask", false))) {
            try { Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); }
            catch (Exception e) { try { Intent j = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS); j.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(j); } catch (Exception e2) { } }
        }
        JSObject r = new JSObject(); r.put("ok", ok); call.resolve(r);
    }

    // 갤러리 사진 찾기: 기록한 시간(from~to, ms)에 찍은 사진. 이 앱이 넣은 'MapDiary' 앨범과 스크린샷은 빼요
    String photoAlias() { return Build.VERSION.SDK_INT >= 33 ? "photos" : "photosOld"; }

    @PluginMethod
    public void photosBetween(PluginCall call) {
        if (getPermissionState(photoAlias()) != PermissionState.GRANTED) { requestPermissionForAlias(photoAlias(), call, "photosPerm"); return; }
        queryPhotos(call);
    }

    @PermissionCallback
    private void photosPerm(PluginCall call) {
        if (getPermissionState(photoAlias()) != PermissionState.GRANTED) { call.reject("denied"); return; }
        queryPhotos(call);
    }

    void queryPhotos(PluginCall call) {
        long from = call.getLong("from", 0L), to = call.getLong("to", 0L);
        JSArray items = new JSArray();
        Uri base = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        String[] proj = { MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.BUCKET_DISPLAY_NAME, MediaStore.Images.Media.MIME_TYPE };
        String sel = MediaStore.Images.Media.DATE_TAKEN + " >= ? AND " + MediaStore.Images.Media.DATE_TAKEN + " <= ?";
        try (Cursor c = getContext().getContentResolver().query(base, proj, sel, new String[] { String.valueOf(from), String.valueOf(to) }, MediaStore.Images.Media.DATE_TAKEN + " ASC")) {
            while (c != null && c.moveToNext() && items.length() < 200) {
                String bucket = c.getString(3), b = bucket == null ? "" : bucket.toLowerCase();
                if (b.equals("mapdiary") || b.contains("screenshot") || b.contains("스크린샷")) continue;
                JSObject o = new JSObject();
                o.put("uri", ContentUris.withAppendedId(base, c.getLong(0)).toString());
                o.put("ts", c.getLong(1)); o.put("name", c.getString(2)); o.put("type", c.getString(4));
                items.put(o);
            }
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); return; }
        JSObject r = new JSObject(); r.put("items", items); call.resolve(r);
    }

    // 사진으로 지난 여행 만들기 (판 -340, 2026-11-22 사용자 '다른 사람도 쉽게 할수 있게해보자'): from~to(ms)에 찍은 사진 전부(3000장까지) + 사진 속 위치
    // 안드로이드 10부터 사진 위치는 '사진 위치 보기'(ACCESS_MEDIA_LOCATION) 권한 + setRequireOriginal로만 읽혀요. 권한을 안 줘도 사진은 가져와요(위치 없이)
    // 판 -441 (사용자 '사진 넣는 중 5/19'에서 멈춤 · '뭐 이렇게 잘 되는게 없냐?'): 사진첩 사진을 화면(WebView)으로 원본 그대로(5~15MB) 넘겨 풀다 메모리가 모자라
    //   느려지거나 화면이 죽었어요 → 휴대폰이 바로 작게(긴 쪽 max px, 돌림 맞춤) 풀어 JPEG로 넘겨요. HEIC도 휴대폰이 풀어요
    @PluginMethod
    public void photoSmall(PluginCall call) {
        String us = call.getString("uri", ""); final int M = Math.max(64, call.getInt("max", 1280));
        android.graphics.Bitmap bm = null;
        try {
            Uri u = Uri.parse(us);
            String mt = getContext().getContentResolver().getType(u);
            if (mt != null && mt.startsWith("video/")) {   // 판 -487 동영상: 첫 장면 작은 그림
                if (Build.VERSION.SDK_INT >= 29) bm = getContext().getContentResolver().loadThumbnail(u, new android.util.Size(M, M), null);
                else { android.media.MediaMetadataRetriever mr = new android.media.MediaMetadataRetriever();
                    try { mr.setDataSource(getContext(), u); android.graphics.Bitmap f0 = mr.getFrameAtTime(0); if (f0 == null) throw new IOException("frame");
                        float k = Math.min(1f, (float) M / Math.max(f0.getWidth(), f0.getHeight())); bm = android.graphics.Bitmap.createScaledBitmap(f0, Math.max(1, Math.round(f0.getWidth() * k)), Math.max(1, Math.round(f0.getHeight() * k)), true); if (bm != f0) f0.recycle();
                    } finally { try { mr.release(); } catch (Exception ignore) {} } }
            } else if (Build.VERSION.SDK_INT >= 28) {
                android.graphics.ImageDecoder.Source src = android.graphics.ImageDecoder.createSource(getContext().getContentResolver(), u);
                bm = android.graphics.ImageDecoder.decodeBitmap(src, (dec, info, so) -> {
                    int w = info.getSize().getWidth(), h = info.getSize().getHeight(); float k = Math.min(1f, (float) M / Math.max(w, h));
                    dec.setTargetSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
                    dec.setAllocator(android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE);
                });
            } else {
                android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options(); o.inJustDecodeBounds = true;
                try (InputStream in = getContext().getContentResolver().openInputStream(u)) { android.graphics.BitmapFactory.decodeStream(in, null, o); }
                int ss = 1; while (Math.max(o.outWidth, o.outHeight) / (ss * 2) >= M) ss *= 2;
                o = new android.graphics.BitmapFactory.Options(); o.inSampleSize = ss;
                try (InputStream in = getContext().getContentResolver().openInputStream(u)) { bm = android.graphics.BitmapFactory.decodeStream(in, null, o); }
                if (bm == null) throw new IOException("decode");
                int rot = 0;
                try (InputStream in = getContext().getContentResolver().openInputStream(u)) { int or = new android.media.ExifInterface(in).getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1);
                    rot = or == 6 ? 90 : or == 3 ? 180 : or == 8 ? 270 : 0; } catch (Exception ignore) {}
                float k = Math.min(1f, (float) M / Math.max(bm.getWidth(), bm.getHeight()));
                android.graphics.Matrix mx = new android.graphics.Matrix(); mx.postScale(k, k); mx.postRotate(rot);
                android.graphics.Bitmap b2 = android.graphics.Bitmap.createBitmap(bm, 0, 0, bm.getWidth(), bm.getHeight(), mx, true);
                if (b2 != bm) { bm.recycle(); bm = b2; }
            }
            ByteArrayOutputStream bo = new ByteArrayOutputStream(); bm.compress(android.graphics.Bitmap.CompressFormat.JPEG, 85, bo);
            JSObject r = new JSObject(); r.put("b64", android.util.Base64.encodeToString(bo.toByteArray(), android.util.Base64.NO_WRAP)); r.put("w", bm.getWidth()); r.put("h", bm.getHeight());
            call.resolve(r);
        } catch (Throwable e) { call.reject(String.valueOf(e.getMessage())); }
        finally { if (bm != null) bm.recycle(); }
    }

    // 판 -665 얼굴 찾기 (사용자 '왜 이사진을 대표로?' — 성산대교 사진: 빨간 철골을 살빛으로 봐서 '사람 사진'으로 셈):
    //   화면이 보낸 작은 JPEG(긴 쪽 640)에서 ML Kit(앱 안에 든 모델, 인터넷 없이)로 얼굴 수를 셈 → { n, big: 가장 큰 얼굴이 사진에서 차지하는 몫 }
    static com.google.mlkit.vision.face.FaceDetector faceDet;
    @PluginMethod
    public void faces(PluginCall call) {   // 점검자: Tasks.await로 기다리면 플러그인 줄(모든 MdApp·파일·위치 호출) 전체가 멈춰서, ML Kit 자기 줄에서 끝나면 알려 주게
        try {
            byte[] d = android.util.Base64.decode(call.getString("b64", ""), android.util.Base64.DEFAULT);
            final android.graphics.Bitmap bm = android.graphics.BitmapFactory.decodeByteArray(d, 0, d.length);
            if (bm == null) { call.reject("decode"); return; }
            if (faceDet == null) faceDet = com.google.mlkit.vision.face.FaceDetection.getClient(new com.google.mlkit.vision.face.FaceDetectorOptions.Builder()
                .setPerformanceMode(com.google.mlkit.vision.face.FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE).setMinFaceSize(0.04f).build());
            final double all = (double) bm.getWidth() * bm.getHeight();
            faceDet.process(com.google.mlkit.vision.common.InputImage.fromBitmap(bm, 0))
                .addOnSuccessListener(fs -> {
                    double big = 0; for (com.google.mlkit.vision.face.Face f : fs) { android.graphics.Rect b = f.getBoundingBox(); big = Math.max(big, (double) b.width() * b.height() / all); }
                    JSObject r = new JSObject(); r.put("n", fs.size()); r.put("big", big); bm.recycle(); call.resolve(r); })
                .addOnFailureListener(e -> { bm.recycle(); call.reject(String.valueOf(e.getMessage())); });
        } catch (Throwable e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void photosRange(PluginCall call) {
        if (getPermissionState(photoAlias()) != PermissionState.GRANTED) { requestPermissionForAlias(photoAlias(), call, "rangePerm"); return; }
        rangeLoc(call);
    }

    @PermissionCallback
    private void rangePerm(PluginCall call) {
        if (getPermissionState(photoAlias()) != PermissionState.GRANTED) { call.reject("denied"); return; }
        rangeLoc(call);
    }

    void rangeLoc(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 29 && getPermissionState("mediaLoc") != PermissionState.GRANTED) { requestPermissionForAlias("mediaLoc", call, "rangeLocPerm"); return; }
        rangeVid(call);
    }

    @PermissionCallback
    private void rangeLocPerm(PluginCall call) { rangeVid(call); }

    // 판 -487 (사용자 '자동으로 여행 만들 때 동영상까지 다 긁어서 만들었나?' → '고치자'): vid:true면 동영상도. 안드로이드 13부터는 '동영상' 권한이 따로라 한 번만 물어요(거절해도 사진은 그대로)
    void rangeVid(PluginCall call) {
        if (call.getBoolean("vid", false) && Build.VERSION.SDK_INT >= 33 && getPermissionState("videos") != PermissionState.GRANTED) {
            android.content.SharedPreferences sp = getContext().getSharedPreferences("mdapp", Context.MODE_PRIVATE);
            if (!sp.getBoolean("vidAsked", false)) { sp.edit().putBoolean("vidAsked", true).apply(); requestPermissionForAlias("videos", call, "rangeVidPerm"); return; }
        }
        queryRange(call);
    }

    @PermissionCallback
    private void rangeVidPerm(PluginCall call) { queryRange(call); }

    void queryRange(PluginCall call) {
        long from = call.getLong("from", 0L), to = call.getLong("to", 0L);
        String only = call.getString("bucket", null);   // 판 -457 앨범(폴더) 하나만
        boolean loc = Build.VERSION.SDK_INT >= 24 && (Build.VERSION.SDK_INT < 29 || getPermissionState("mediaLoc") == PermissionState.GRANTED);
        JSArray items = new JSArray();
        Uri base = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        // 판 -573 사진첩과 맞추기: 고친 때(DATE_MODIFIED 초)·즐겨찾기(IS_FAVORITE, 안드로이드 11+)도 넘겨요. 고른 사진만 허락(안드로이드 14 '일부 사진')이면 part:true
        boolean favOk = Build.VERSION.SDK_INT >= 30;
        String[] proj = favOk ? new String[] { MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.BUCKET_DISPLAY_NAME, MediaStore.Images.Media.MIME_TYPE, MediaStore.MediaColumns.DATE_MODIFIED, MediaStore.MediaColumns.IS_FAVORITE }
            : new String[] { MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.DISPLAY_NAME, MediaStore.Images.Media.BUCKET_DISPLAY_NAME, MediaStore.Images.Media.MIME_TYPE, MediaStore.MediaColumns.DATE_MODIFIED };
        boolean part = false;
        if (Build.VERSION.SDK_INT >= 34) try { android.content.Context cx = getContext(); part = cx.checkSelfPermission(android.Manifest.permission.READ_MEDIA_IMAGES) != android.content.pm.PackageManager.PERMISSION_GRANTED
            && cx.checkSelfPermission("android.permission.READ_MEDIA_VISUAL_USER_SELECTED") == android.content.pm.PackageManager.PERMISSION_GRANTED; } catch (Exception ignore) {}
        String sel = MediaStore.Images.Media.DATE_TAKEN + " >= ? AND " + MediaStore.Images.Media.DATE_TAKEN + " <= ?" + (only != null ? " AND " + MediaStore.Images.Media.BUCKET_DISPLAY_NAME + " = ?" : "");
        String[] args = only != null ? new String[] { String.valueOf(from), String.valueOf(to), only } : new String[] { String.valueOf(from), String.valueOf(to) };
        try (Cursor c = getContext().getContentResolver().query(base, proj, sel, args, MediaStore.Images.Media.DATE_TAKEN + " ASC")) {
            while (c != null && c.moveToNext() && items.length() < 3000) {
                String bucket = c.getString(3), b = bucket == null ? "" : bucket.toLowerCase();
                if (b.equals("mapdiary") || b.contains("screenshot") || b.contains("스크린샷")) continue;
                Uri u = ContentUris.withAppendedId(base, c.getLong(0));
                JSObject o = new JSObject();
                o.put("uri", u.toString()); o.put("ts", c.getLong(1)); o.put("name", c.getString(2)); o.put("type", c.getString(4)); o.put("bucket", bucket == null ? "" : bucket);
                o.put("mod", c.getLong(5) * 1000L); if (favOk && c.getInt(6) == 1) o.put("fav", 1);   // 판 -573
                // 판 -476 (사용자 일본 여행 '공항이 마지막인게 분명한데 · 원인분석해봐' → 내려받은 사진): 사진 속 찍은 시각(EXIF)도 같이 넘겨요.
                //   DATE_TAKEN은 찍은 시각이 빠진 사진(내려받은·받은 사진)이면 받은 때라서, 화면이 EXIF·GPS 시각으로 바로잡거나 '시각 없음'(ex만, dto 없음)을 알아요
                if (Build.VERSION.SDK_INT >= 24) try (InputStream in = getContext().getContentResolver().openInputStream(loc && Build.VERSION.SDK_INT >= 29 ? MediaStore.setRequireOriginal(u) : u)) {
                    if (in != null) { android.media.ExifInterface ex = new android.media.ExifInterface(in); o.put("ex", 1);
                        if (loc) { float[] ll = new float[2]; if (ex.getLatLong(ll) && (ll[0] != 0f || ll[1] != 0f)) { o.put("lat", (double) ll[0]); o.put("lng", (double) ll[1]); } }
                        String dto = ex.getAttribute("DateTimeOriginal"), oto = ex.getAttribute("OffsetTimeOriginal"), gd = ex.getAttribute("GPSDateStamp"), gt = ex.getAttribute("GPSTimeStamp");
                        if (dto != null) o.put("dto", dto); if (oto != null) o.put("oto", oto); if (gd != null) o.put("gd", gd); if (gt != null) o.put("gt", gt); }
                } catch (Exception ignore) {}
                items.put(o);
            }
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); return; }
        // 판 -487 동영상(vid:true, 권한이 있을 때만): 찍은 시각·길이(dur ms)·크기(size)·위치(동영상 속 위치 글자 '+37.5665+126.9780/') · v:1
        boolean vidOk = call.getBoolean("vid", false) && (Build.VERSION.SDK_INT < 33 || getPermissionState("videos") == PermissionState.GRANTED);
        boolean vcap = false;   // 판 -575 동영상 300개에서 끊었으면 맞대기에서 동영상을 빼게
        if (vidOk) {
            java.util.ArrayList<JSObject> all = new java.util.ArrayList<>();
            for (int i = 0; i < items.length(); i++) try { all.add(JSObject.fromJSONObject(items.getJSONObject(i))); } catch (Exception ignore) {}
            Uri vb = MediaStore.Video.Media.EXTERNAL_CONTENT_URI; int nv = 0;
            String[] vp = { MediaStore.Video.Media._ID, MediaStore.Video.Media.DATE_TAKEN, MediaStore.Video.Media.DISPLAY_NAME, MediaStore.Video.Media.BUCKET_DISPLAY_NAME, MediaStore.Video.Media.MIME_TYPE, MediaStore.Video.Media.DURATION, MediaStore.Video.Media.SIZE, MediaStore.MediaColumns.DATE_MODIFIED };
            String vs = MediaStore.Video.Media.DATE_TAKEN + " >= ? AND " + MediaStore.Video.Media.DATE_TAKEN + " <= ?" + (only != null ? " AND " + MediaStore.Video.Media.BUCKET_DISPLAY_NAME + " = ?" : "");
            try (Cursor c = getContext().getContentResolver().query(vb, vp, vs, args, MediaStore.Video.Media.DATE_TAKEN + " ASC")) {
                while (c != null && c.moveToNext() && nv < 300) {
                    String bucket = c.getString(3), b = bucket == null ? "" : bucket.toLowerCase();
                    if (b.equals("mapdiary") || b.contains("screenshot") || b.contains("스크린샷") || b.contains("screen record") || b.contains("화면 녹화")) continue;
                    Uri u = ContentUris.withAppendedId(vb, c.getLong(0)); nv++;
                    JSObject o = new JSObject();
                    o.put("uri", u.toString()); o.put("ts", c.getLong(1)); o.put("name", c.getString(2)); o.put("type", c.getString(4)); o.put("bucket", bucket == null ? "" : bucket);
                    o.put("v", 1); o.put("dur", c.getLong(5)); o.put("size", c.getLong(6)); o.put("mod", c.getLong(7) * 1000L);
                    if (loc) { android.media.MediaMetadataRetriever mr = new android.media.MediaMetadataRetriever();
                        try { mr.setDataSource(getContext(), Build.VERSION.SDK_INT >= 29 ? MediaStore.setRequireOriginal(u) : u);
                            String l = mr.extractMetadata(android.media.MediaMetadataRetriever.METADATA_KEY_LOCATION);
                            java.util.regex.Matcher mm = l == null ? null : java.util.regex.Pattern.compile("([+-][0-9]+(?:[.][0-9]+)?)([+-][0-9]+(?:[.][0-9]+)?)").matcher(l);
                            if (mm != null && mm.find()) { double la = Double.parseDouble(mm.group(1)), ln = Double.parseDouble(mm.group(2)); if (la != 0 || ln != 0) { o.put("lat", la); o.put("lng", ln); } }
                        } catch (Exception ignore) {} finally { try { mr.release(); } catch (Exception ignore) {} } }
                    all.add(o);
                }
            } catch (Exception ignore) {}
            vcap = nv >= 300;
            all.sort((x, y) -> Long.compare(x.optLong("ts"), y.optLong("ts")));
            items = new JSArray(); for (JSObject o : all) items.put(o);
        }
        JSObject r = new JSObject(); r.put("items", items); r.put("loc", loc); r.put("vid", vidOk); r.put("gm", 1); r.put("part", part); r.put("cap", items.length() >= 3000); r.put("vcap", vcap); call.resolve(r);
    }

    // 판 -434 지난 여행 찾기 (2026-11-30 사용자 '자동으로 찾아서 추천해주는 방식으로 해봐'): from~to 사진을 훑어 찍은 시각 전부(ts)와
    //   위치는 띄엄띄엄(앞 위치에서 gap ms 지난 사진만 EXIF를 읽어요, 최대 3000번) geo [[ts, lat, lng]] — 사진 파일은 안 넘겨요
    //   ask:false면 권한을 묻지 않고, 권한이 없으면 {perm:false}로 끝나요(저절로 찾기는 조용히)
    @PluginMethod
    public void photosScan(PluginCall call) {
        boolean ask = call.getBoolean("ask", false);
        boolean ph = getPermissionState(photoAlias()) == PermissionState.GRANTED, ml = Build.VERSION.SDK_INT < 29 || getPermissionState("mediaLoc") == PermissionState.GRANTED;
        if (!ph || !ml) {
            if (!ask) { JSObject r = new JSObject(); r.put("perm", false); call.resolve(r); return; }
            if (!ph) { requestPermissionForAlias(photoAlias(), call, "scanPerm"); return; }
            requestPermissionForAlias("mediaLoc", call, "scanLocPerm"); return;
        }
        scanQuery(call);
    }
    @PermissionCallback
    private void scanPerm(PluginCall call) {
        if (getPermissionState(photoAlias()) != PermissionState.GRANTED) { call.reject("denied"); return; }
        if (Build.VERSION.SDK_INT >= 29 && getPermissionState("mediaLoc") != PermissionState.GRANTED) { requestPermissionForAlias("mediaLoc", call, "scanLocPerm"); return; }
        scanQuery(call);
    }
    @PermissionCallback
    private void scanLocPerm(PluginCall call) { scanQuery(call); }
    void scanQuery(PluginCall call) {
        long from = call.getLong("from", 0L), to = call.getLong("to", 0L), gap = call.getLong("gap", 1800000L);
        boolean loc = Build.VERSION.SDK_INT >= 24 && (Build.VERSION.SDK_INT < 29 || getPermissionState("mediaLoc") == PermissionState.GRANTED);
        JSArray ts = new JSArray(), geo = new JSArray(), bn = new JSArray(), bk = new JSArray(); long lastGeo = Long.MIN_VALUE / 2; int reads = 0;
        // 판 -660 날짜 잃은 사진: 카톡·옛 휴대폰에서 옮긴 사진은 찍은 시각(EXIF)이 지워져 사진첩 시각이 '저장한 때'예요 → 사진마다 lt 1/0
        java.util.ArrayList<Long> lid = new java.util.ArrayList<>(), ltm = new java.util.ArrayList<>(); java.util.ArrayList<Integer> lbk = new java.util.ArrayList<>(), lf = new java.util.ArrayList<>();
        java.util.HashMap<String, Integer> bix = new java.util.HashMap<>();   // 판 -457 사진마다 앨범(폴더) 이름 번호 — 앨범마다 여행 찾기
        Uri base = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        String[] proj = { MediaStore.Images.Media._ID, MediaStore.Images.Media.DATE_TAKEN, MediaStore.Images.Media.BUCKET_DISPLAY_NAME, MediaStore.Images.Media.DISPLAY_NAME };
        String sel = MediaStore.Images.Media.DATE_TAKEN + " >= ? AND " + MediaStore.Images.Media.DATE_TAKEN + " <= ?";
        try (Cursor c = getContext().getContentResolver().query(base, proj, sel, new String[] { String.valueOf(from), String.valueOf(to) }, MediaStore.Images.Media.DATE_TAKEN + " ASC")) {
            while (c != null && c.moveToNext() && ts.length() < 60000) {
                String bucket = c.getString(2), b = bucket == null ? "" : bucket.toLowerCase();
                if (b.equals("mapdiary") || b.contains("screenshot") || b.contains("스크린샷") || b.contains("kakaotalk") || b.contains("download")) continue;
                long t = c.getLong(1); ts.put(t);
                String bnm = bucket == null ? "" : bucket; Integer ix = bix.get(bnm); if (ix == null) { ix = bn.length(); bix.put(bnm, ix); bn.put(bnm); } bk.put(ix);
                lid.add(c.getLong(0)); ltm.add(t); lbk.add(ix); lf.add(lostName(c.getString(3), t) ? 1 : 0);
                if (loc && t - lastGeo >= gap && reads < 3000) {
                    reads++;
                    Uri u = ContentUris.withAppendedId(base, c.getLong(0));
                    try (InputStream in = getContext().getContentResolver().openInputStream(Build.VERSION.SDK_INT >= 29 ? MediaStore.setRequireOriginal(u) : u)) {
                        if (in != null) { android.media.ExifInterface ex = new android.media.ExifInterface(in); float[] ll = new float[2];
                            if (ex.getLatLong(ll) && (ll[0] != 0f || ll[1] != 0f)) { JSArray g = new JSArray(); g.put(t); g.put((double) ll[0]); g.put((double) ll[1]); geo.put(g); lastGeo = t; } }
                    } catch (Exception ignore) {}
                }
            }
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); return; }
        // 한 앨범에서 3분 안 간격으로 8장 넘게 이어진 묶음은 처음·가운데·끝 세 장의 사진 속 찍은 시각을 봐요 — 셋 다 없으면 묶음 전체가 날짜 잃은 사진(옮기며 한꺼번에 저장)
        java.util.HashMap<Integer, java.util.ArrayList<Integer>> byB = new java.util.HashMap<>();
        for (int i = 0; i < lid.size(); i++) { java.util.ArrayList<Integer> L = byB.get(lbk.get(i)); if (L == null) { L = new java.util.ArrayList<>(); byB.put(lbk.get(i), L); } L.add(i); }
        int er = 0; long tE = System.currentTimeMillis();   // 점검자: 한 번 부를 때 EXIF 읽기는 900번·4초까지(처음 전체 훑기가 반년씩 여러 번 불러서)
        // 이름만 맞는 사진(카톡 '원본 보내기'는 이름이 숫자여도 찍은 시각이 남아요)은 그 사진의 찍은 시각을 봐서 있으면 날짜 잃음이 아니에요
        for (int i = 0; i < lid.size(); i++) { if (lf.get(i) != 1 || er >= 900 || System.currentTimeMillis() - tE > 4000) continue; er++;
            Uri u = ContentUris.withAppendedId(base, lid.get(i));
            try (InputStream in = getContext().getContentResolver().openInputStream(loc && Build.VERSION.SDK_INT >= 29 ? MediaStore.setRequireOriginal(u) : u)) {
                if (in != null) { android.media.ExifInterface ex = new android.media.ExifInterface(in);
                    if (ex.getAttribute(android.media.ExifInterface.TAG_DATETIME_ORIGINAL) != null || ex.getAttribute(android.media.ExifInterface.TAG_DATETIME_DIGITIZED) != null) lf.set(i, 0); }
            } catch (Exception e) { } }
        for (java.util.ArrayList<Integer> L : byB.values()) {
            int a = 0;
            for (int j = 1; j <= L.size(); j++) {
                if (j < L.size() && ltm.get(L.get(j)) - ltm.get(L.get(j - 1)) <= 180000L) continue;
                int nG = j - a;
                if (nG >= 8 && er < 900 && System.currentTimeMillis() - tE < 4000) { int[] pick = { L.get(a), L.get(a + nG / 2), L.get(j - 1) }; boolean any = false;
                    for (int q : pick) { er++; Uri u = ContentUris.withAppendedId(base, lid.get(q));
                        try (InputStream in = getContext().getContentResolver().openInputStream(loc && Build.VERSION.SDK_INT >= 29 ? MediaStore.setRequireOriginal(u) : u)) {
                            if (in == null) { any = true; break; } android.media.ExifInterface ex = new android.media.ExifInterface(in);
                            if (ex.getAttribute(android.media.ExifInterface.TAG_DATETIME_ORIGINAL) != null || ex.getAttribute(android.media.ExifInterface.TAG_DATETIME_DIGITIZED) != null) { any = true; break; }
                        } catch (Exception e) { any = true; break; } }
                    if (!any) for (int k = a; k < j; k++) lf.set(L.get(k), 1); }
                a = j;
            }
        }
        JSArray lt = new JSArray(); for (Integer v : lf) lt.put(v);
        JSObject r = new JSObject(); r.put("perm", true); r.put("loc", loc); r.put("ts", ts); r.put("geo", geo); r.put("bn", bn); r.put("bk", bk); r.put("lt", lt); call.resolve(r);
    }
    // 판 -660 파일 이름 맨 앞 숫자가 저장 시각(1608809716526-7.jpg = 2020-12-24 20:35:16)과 10분 안이면 받은·옮긴 사진
    static boolean lostName(String nm, long t) {
        if (nm == null) return false;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("^([0-9]{13}|[0-9]{10})(?![0-9])").matcher(nm);
        if (!m.find()) return false;
        String d = m.group(1); long v; try { v = Long.parseLong(d); } catch (Exception e) { return false; } if (d.length() == 10) v *= 1000L;
        return Math.abs(v - t) < 600000L;
    }

    // 웹 화면이 intent:// 주소로 다른 앱을 열려고 할 때 (2026-10-27 사용자 '앱 안에서도 카톡 보내기 되게 해')
    // 카카오톡 공유(Kakao JS SDK)·네이버지도 길찾기가 intent:// 로 앱을 여는데, Capacitor 기본은 그냥 VIEW로 열어 아무 일도 안 일어났어요.
    // 여기서 Intent.parseUri로 풀어 열고, 그 앱이 없으면 browser_fallback_url(웹) → 그것도 없으면 플레이 스토어로
    @Override
    public Boolean shouldOverrideLoad(Uri url) {
        String sc = url.getScheme();
        if (sc == null || !sc.equals("intent")) return null;
        Intent it;
        try { it = Intent.parseUri(url.toString(), Intent.URI_INTENT_SCHEME); }
        catch (Exception e) { return true; }
        it.addCategory(Intent.CATEGORY_BROWSABLE); it.setComponent(null); it.setSelector(null);
        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { getContext().startActivity(it); return true; } catch (Exception e) { }
        String fb = it.getStringExtra("browser_fallback_url");
        try {
            if (fb != null && !fb.isEmpty()) { getContext().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(fb)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
            else if (it.getPackage() != null) { getContext().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + it.getPackage())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        } catch (Exception e) { }
        return true;
    }

    // 새 판(APK)을 앱 안에서 받아 바로 설치 (2026-10-19 사용자가 다른 앱의 '새 버전이 있어요 · 받는 중 100%' 창을 보여 줌)
    // 받는 동안 'updProgress' {p} 를 알려 주고, 다 받으면 안드로이드 설치 확인 창(MdUpdateReceiver)을 띄워요. 같은 열쇠라 덮어 설치(기록 그대로)
    // 판 -530 (사용자 '맛집 찾아서 추가하기 편하려면' → 구글 지도 앱 '공유 → MPD'): 다른 앱이 보낸 글(가게 이름 + 구글 지도 링크)을 MainActivity가 받아 두면 화면이 가져가요
    static volatile String shareText = null; static volatile long shareAt = 0;
    static volatile java.util.ArrayList<String> shareUris = null;   // 판 -579 카톡 등에서 '공유 → MPD'로 보낸 사진·동영상
    @PluginMethod
    public void shareTake(PluginCall call) {
        JSObject r = new JSObject(); String t = shareText; r.put("t", t == null ? "" : t); r.put("at", shareAt); shareText = null;
        java.util.ArrayList<String> us = shareUris; shareUris = null; JSArray ua = new JSArray(); if (us != null) for (String x : us) ua.put(x); r.put("u", ua);
        call.resolve(r);
    }
    // 판 -579 공유로 받은 사진 한 장의 이름·크기·사진 속 찍은 시각·위치(EXIF). 받은 쪽 앱이 지웠으면 빈 값
    @PluginMethod
    public void uriInfo(PluginCall call) {
        JSObject o = new JSObject(); String us = call.getString("uri", "");
        try {
            Uri u = Uri.parse(us); String mt = getContext().getContentResolver().getType(u); o.put("type", mt == null ? "" : mt);
            try (Cursor c = getContext().getContentResolver().query(u, new String[] { android.provider.OpenableColumns.DISPLAY_NAME, android.provider.OpenableColumns.SIZE }, null, null, null)) {
                if (c != null && c.moveToFirst()) { o.put("name", c.getString(0)); o.put("size", c.getLong(1)); }
            } catch (Exception ignore) {}
            if (mt == null || !mt.startsWith("video/")) try (InputStream in = getContext().getContentResolver().openInputStream(u)) {
                if (in != null) { android.media.ExifInterface ex = new android.media.ExifInterface(in); o.put("ex", 1);
                    float[] ll = new float[2]; if (ex.getLatLong(ll) && (ll[0] != 0f || ll[1] != 0f)) { o.put("lat", (double) ll[0]); o.put("lng", (double) ll[1]); }
                    String dto = ex.getAttribute("DateTimeOriginal"), oto = ex.getAttribute("OffsetTimeOriginal"), gd = ex.getAttribute("GPSDateStamp"), gt = ex.getAttribute("GPSTimeStamp");
                    if (dto != null) o.put("dto", dto); if (oto != null) o.put("oto", oto); if (gd != null) o.put("gd", gd); if (gt != null) o.put("gt", gt); }
            } catch (Exception ignore) {}
            o.put("ok", true);
        } catch (Exception e) { o.put("ok", false); }
        call.resolve(o);
    }
    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject(); r.put("ok", Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls()); call.resolve(r);
    }
    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        try { Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName())); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i); } catch (Exception e) { }
        call.resolve();
    }
    @PluginMethod
    public void installApk(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("https://github.com/GilbertGo/mapdiary/releases/")) { call.reject("bad url"); return; }
        new Thread(() -> {
            try {
                PackageInstaller pi = getContext().getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                sp.setAppPackageName(getContext().getPackageName());
                int id = pi.createSession(sp);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                    c.setInstanceFollowRedirects(true); c.setConnectTimeout(30000); c.setReadTimeout(60000); c.setRequestProperty("User-Agent", "MPD-App");
                    if (c.getResponseCode() != 200) throw new IOException("받기 " + c.getResponseCode());
                    long total = c.getContentLengthLong(), got = 0; int last = -1;
                    try (OutputStream out = s.openWrite("app.apk", 0, -1); InputStream in = c.getInputStream()) {
                        byte[] buf = new byte[65536]; int n;
                        while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); got += n;
                            if (total > 0) { int p = (int) (got * 100 / total); if (p != last) { last = p; JSObject o = new JSObject(); o.put("p", p); notifyListeners("updProgress", o); } } }
                        s.fsync(out);
                    }
                    int fl = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    s.commit(PendingIntent.getBroadcast(getContext(), id, new Intent(getContext(), MdUpdateReceiver.class), fl).getIntentSender());
                }
                call.resolve();
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        }).start();
    }

    static boolean okId(String id) { return id != null && id.matches("[A-Za-z0-9_]{1,40}"); }

    File dir() { File d = new File(getContext().getFilesDir(), "mdsync"); d.mkdirs(); return d; }

    // 화면 파일 자리를 바꾸고(다음에 켤 때도 그대로) 바로 다시 열어요. 새 판(APK)을 깔면 Capacitor가 알아서 앱 속 화면으로 되돌려요
    @PluginMethod
    public void setWeb(PluginCall call) {
        String p = call.getString("path");
        if (p == null) { call.reject("no path"); return; }
        if (!new File(p, "index.html").isFile()) { call.reject("no index.html"); return; }   // 판 -642: 화면 파일이 없는 폴더로는 안 바꿈(빈 화면 'localhost 웹페이지를 사용할 수 없음')
        getContext().getSharedPreferences("CapWebViewSettings", Activity.MODE_PRIVATE).edit().putString("serverBasePath", p).commit();
        call.resolve();
        getActivity().runOnUiThread(() -> bridge.setServerBasePath(p));
    }

    // 판 -296: 다음에 켤 때부터만 새 화면으로(지금 보는 화면은 그대로). 쓰는 도중에 화면이 바뀌던 것 고침
    @PluginMethod
    public void setWebNext(PluginCall call) {
        String p = call.getString("path");
        if (p == null) { call.reject("no path"); return; }
        if (!new File(p, "index.html").isFile()) { call.reject("no index.html"); return; }   // 판 -642
        getContext().getSharedPreferences("CapWebViewSettings", Activity.MODE_PRIVATE).edit().putString("serverBasePath", p).commit();
        call.resolve();
    }

    @PluginMethod
    public void syncPut(PluginCall call) {
        String id = call.getString("id"), data = call.getString("data");
        if (!okId(id) || data == null) { call.reject("bad"); return; }
        try {
            File tmp = new File(dir(), id + ".tmp");
            try (OutputStream o = new FileOutputStream(tmp)) { o.write(data.getBytes(StandardCharsets.UTF_8)); }
            if (!tmp.renameTo(new File(dir(), id + ".json"))) throw new IOException("rename");
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void syncDel(PluginCall call) {
        String id = call.getString("id");
        if (okId(id)) new File(dir(), id + ".json").delete();
        call.resolve();
    }

    @PluginMethod
    public void syncList(PluginCall call) {
        JSArray items = new JSArray();
        try {
            JSArray apps = call.getArray("apps");
            for (int i = 0; apps != null && i < apps.length(); i++) {
                String app = apps.getString(i);
                try (Cursor c = getContext().getContentResolver().query(Uri.parse("content://" + app + ".mdsync/list"), null, null, null, null)) {
                    if (c == null) continue;
                    while (c.moveToNext()) { JSObject o = new JSObject(); o.put("app", app); o.put("id", c.getString(0)); o.put("mtime", c.getLong(1)); items.put(o); }
                } catch (Exception e) { }   // 그 앱이 없거나 옛 판이면 건너뛰어요
            }
        } catch (Exception e) { }
        JSObject r = new JSObject(); r.put("items", items); call.resolve(r);
    }

    @PluginMethod
    public void syncRead(PluginCall call) {
        String app = call.getString("app"), id = call.getString("id");
        if (!okId(id) || app == null || !app.matches("[a-z0-9.]+")) { call.reject("bad"); return; }
        try (InputStream in = getContext().getContentResolver().openInputStream(Uri.parse("content://" + app + ".mdsync/" + id))) {
            ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[65536]; int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            JSObject r = new JSObject(); r.put("data", new String(b.toByteArray(), StandardCharsets.UTF_8)); call.resolve(r);
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }
}
`);
// 내 기록을 같은 열쇠로 서명한 앱(Map Diary)에게만 내놓는 창구 (signature 권한)
writeFileSync(`${jdir}/MdUpdateReceiver.java`, `package ${appId};

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.widget.Toast;

// 새 판 설치가 '사용자 확인'을 기다리면 확인 창을 띄우고, 안 되면 알려 줘요
public class MdUpdateReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -999);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirm = Build.VERSION.SDK_INT >= 33 ? i.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class) : i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirm != null) { confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); try { c.startActivity(confirm); } catch (Exception e) { } }
        } else if (st != PackageInstaller.STATUS_SUCCESS) Toast.makeText(c, "업데이트가 안 됐어요: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE), Toast.LENGTH_LONG).show();
    }
}
`);
writeFileSync(`${jdir}/MdSyncProvider.java`, `package ${appId};

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.File;
import java.io.FileNotFoundException;

public class MdSyncProvider extends ContentProvider {
    File dir() { return new File(getContext().getFilesDir(), "mdsync"); }
    @Override public boolean onCreate() { return true; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        MatrixCursor c = new MatrixCursor(new String[] { "id", "mtime", "size" });
        File[] fs = dir().listFiles();
        if (fs != null) for (File f : fs) { String n = f.getName(); if (n.endsWith(".json")) c.addRow(new Object[] { n.substring(0, n.length() - 5), f.lastModified(), f.length() }); }
        return c;
    }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        String id = u.getLastPathSegment();
        if (id == null || !id.matches("[A-Za-z0-9_]{1,40}") || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(new File(dir(), id + ".json"), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public String getType(Uri u) { return "application/json"; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
`);
writeFileSync(`${jdir}/MainActivity.java`, `package ${appId};

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.File;

public class MainActivity extends BridgeActivity {
    static boolean webFixed = false;
    // 판 -642 (사용자 아침 캡처 'https://localhost/ 웹페이지를 사용할 수 없음' — 강제 중지해도 그대로): 받아 둔 화면 폴더에 index.html이 없으면
    //   Capacitor는 폴더가 있다는 것만 보고 그 폴더를 열어 빈 화면이 됨 → 켤 때 index.html이 없으면 앱 속 화면으로 되돌림
    void webCheck() {
        try {
            SharedPreferences sp = getSharedPreferences("CapWebViewSettings", MODE_PRIVATE);
            String p = sp.getString("serverBasePath", "");
            if (p != null && !p.isEmpty() && !(new File(p, "index.html").isFile() && new File(p, "native.js").isFile())) sp.edit().putString("serverBasePath", "").commit();
        } catch (Exception e) { }
    }
    @Override
    public void onCreate(Bundle savedInstanceState) {
        webCheck();
        registerPlugin(MdPinPlugin.class);
        registerPlugin(MdAppPlugin.class);
        super.onCreate(savedInstanceState);
        takeShare(getIntent());
        try {   // 켜 있는 동안 화면 폴더를 못 열면(앱 첫 화면이 안 뜨면) 한 번 앱 속 화면으로 다시 열어요
            getBridge().setWebViewClient(new BridgeWebViewClient(getBridge()) {
                @Override
                public void onReceivedError(WebView view, WebResourceRequest req, WebResourceError err) {
                    super.onReceivedError(view, req, err);
                    try {
                        if (webFixed || req == null || !req.isForMainFrame() || req.getUrl() == null || !"localhost".equals(req.getUrl().getHost())) return;
                        String cur = getBridge().getServerBasePath();   // 점검자: 지금 연 폴더에 index.html이 정말 없을 때만(다른 오류로 좋은 새 판을 지우지 않게)
                        if (cur == null || cur.isEmpty() || new File(cur, "index.html").isFile()) return;
                        webFixed = true;
                        getSharedPreferences("CapWebViewSettings", MODE_PRIVATE).edit().putString("serverBasePath", "").commit();
                        getBridge().setServerAssetPath("public");
                    } catch (Exception e) { }
                }
            });
        } catch (Exception e) { }
    }
    @Override
    protected void onNewIntent(Intent it) { super.onNewIntent(it); takeShare(it); }
    void takeShare(Intent it) {   // 판 -530: 구글 지도 앱 등에서 '공유 → MPD'로 보낸 글
        try {
            if (it == null) return;
            String act = it.getAction(), ty = it.getType();
            if ((Intent.ACTION_SEND.equals(act) || Intent.ACTION_SEND_MULTIPLE.equals(act)) && ty != null && (ty.startsWith("image/") || ty.startsWith("video/") || ty.equals("*/*"))) {   // 판 -579 사진·동영상
                java.util.ArrayList<String> L = new java.util.ArrayList<>();
                if (Intent.ACTION_SEND_MULTIPLE.equals(act)) { java.util.ArrayList<android.net.Uri> a = it.getParcelableArrayListExtra(Intent.EXTRA_STREAM); if (a != null) for (android.net.Uri u : a) if (u != null && L.size() < 300) L.add(u.toString()); }
                else { android.net.Uri u = it.getParcelableExtra(Intent.EXTRA_STREAM); if (u != null) L.add(u.toString()); }
                if (!L.isEmpty()) { MdAppPlugin.shareUris = L; MdAppPlugin.shareAt = System.currentTimeMillis(); if (getBridge() != null) getBridge().triggerWindowJSEvent("mdShareIn"); }
                return;
            }
            if (!Intent.ACTION_SEND.equals(act)) return;
            String t = it.getStringExtra(Intent.EXTRA_TEXT); if (t == null || t.isEmpty()) return;
            String sub = it.getStringExtra(Intent.EXTRA_SUBJECT);
            MdAppPlugin.shareText = (sub != null && !sub.isEmpty() && !t.contains(sub) ? sub + "\\n" : "") + (t.length() > 2000 ? t.substring(0, 2000) : t);
            MdAppPlugin.shareAt = System.currentTimeMillis();
            if (getBridge() != null) getBridge().triggerWindowJSEvent("mdShareIn");
        } catch (Exception e) { }
    }
}
`);
// AndroidManifest: 같은 열쇠 앱끼리만 쓰는 권한 + 기록 창구(provider) + 다른 MD 앱을 볼 수 있게(queries)
const mf = 'android/app/src/main/AndroidManifest.xml', PERM = 'io.github.gilbertgo.mapdiary.SYNC';
let m = readFileSync(mf, 'utf8');
if (!m.includes('</application>') || !m.includes('</manifest>')) throw new Error('AndroidManifest 모양이 달라요');
m = m.replace('</application>', `    <receiver android:name="${appId}.MdUpdateReceiver" android:exported="false" />\n    <provider android:name="${appId}.MdSyncProvider" android:authorities="${appId}.mdsync" android:exported="true" android:readPermission="${PERM}" />\n    </application>`)
  .replace('</manifest>', `${PLAY ? '' : '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n'}    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />\n    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />\n    <uses-permission android:name="android.permission.ACCESS_MEDIA_LOCATION" />\n    <uses-permission android:name="android.permission.ACTIVITY_RECOGNITION" />\n    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />\n    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />\n    <permission android:name="${PERM}" android:protectionLevel="signature" />\n    <uses-permission android:name="${PERM}" />\n    <queries>\n${Object.values(JSON.parse(readFileSync('apps.json', 'utf8'))).map(a => `        <package android:name="${a.appId}" />`).join('\n')}\n    </queries>\n</manifest>`);
if (appId === 'io.github.gilbertgo.mapdiary') {   // 판 -530: 휴대폰 공유 목록에 MPD (글만 — 가게 이름·지도 링크)
  const k = m.indexOf('</intent-filter>'); if (k < 0) throw new Error('MainActivity intent-filter를 못 찾았어요');
  m = m.slice(0, k + 16) + '\n            <intent-filter>\n                <action android:name="android.intent.action.SEND" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <data android:mimeType="text/plain" />\n            </intent-filter>\n            <intent-filter>\n                <action android:name="android.intent.action.SEND" />\n                <action android:name="android.intent.action.SEND_MULTIPLE" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <data android:mimeType="image/*" />\n                <data android:mimeType="video/*" />\n            </intent-filter>' + m.slice(k + 16);
}
writeFileSync(mf, m);
console.log('앱 고정·화면 바꾸기·기록 넘기기 플러그인 넣음 ·', jdir);
// 판 -665 얼굴 찾기(MdApp.faces): ML Kit 얼굴 모델을 앱 안에 넣음(구글 플레이 서비스·인터넷 없이 모든 안드로이드 휴대폰에서)
{ const gf = readFileSync(g, 'utf8'); if (!/\ndependencies \{/.test(gf)) throw new Error('build.gradle dependencies를 못 찾았어요');
  writeFileSync(g, gf.replace(/\ndependencies \{/, m => m + "\n    implementation 'com.google.mlkit:face-detection:16.1.7'")); }
// 시계 기록 받기 (2026-10-20 사용자 '와치에 러닝 데이터 폰으로 보내기 어렵다' → '저절로 연결'): 시계 MPD Run(같은 이름 io.github.gilbertgo.mdrun·같은 서명)이
// 블루투스(Wearable Data Layer)로 보낸 기록(/mpd/run/{ID}, 압축한 기록 파일)을 받아 files/mdsync/{ID}.json에 둬요 → 휴대폰 MPD 앱이 켤 때 저절로 가져가요(syncPull)
if (appId === 'io.github.gilbertgo.mdrun') {
  writeFileSync(`${jdir}/MdWearService.java`, `package ${appId};

import com.google.android.gms.tasks.Tasks;
import com.google.android.gms.wearable.Asset;
import com.google.android.gms.wearable.DataEvent;
import com.google.android.gms.wearable.DataEventBuffer;
import com.google.android.gms.wearable.DataItem;
import com.google.android.gms.wearable.DataMapItem;
import com.google.android.gms.wearable.Wearable;
import com.google.android.gms.wearable.WearableListenerService;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.zip.GZIPInputStream;

public class MdWearService extends WearableListenerService {
    @Override public void onDataChanged(DataEventBuffer events) {
        for (DataEvent e : events) {
            if (e.getType() != DataEvent.TYPE_CHANGED) continue;
            DataItem it = e.getDataItem(); String path = it.getUri().getPath();
            if (path == null || !path.startsWith("/mpd/run/")) continue;
            String id = path.substring(9);
            if (!id.matches("[A-Za-z0-9_]{1,40}")) continue;
            try {
                Asset a = DataMapItem.fromDataItem(it).getDataMap().getAsset("d"); if (a == null) continue;
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                try (InputStream in = new GZIPInputStream(Tasks.await(Wearable.getDataClient(this).getFdForAsset(a)).getInputStream())) {
                    byte[] buf = new byte[65536]; int n; while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                }
                File dir = new File(getFilesDir(), "mdsync"); dir.mkdirs();
                File tmp = new File(dir, id + ".tmp");
                try (OutputStream o = new FileOutputStream(tmp)) { o.write(b.toByteArray()); }
                tmp.renameTo(new File(dir, id + ".json"));
            } catch (Exception ex) { }
        }
    }
}
`);
  // 시계가 '받는 휴대폰이 있나' 알아볼 수 있게(capability mpd_phone)
  writeFileSync(`${res}/values/wear.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources xmlns:tools="http://schemas.android.com/tools" tools:keep="@array/android_wear_capabilities">\n    <string-array name="android_wear_capabilities">\n        <item>mpd_phone</item>\n    </string-array>\n</resources>\n`);
  let mm = readFileSync(mf, 'utf8');
  mm = mm.replace('</application>', `    <service android:name="${appId}.MdWearService" android:exported="true">\n        <intent-filter>\n            <action android:name="com.google.android.gms.wearable.DATA_CHANGED" />\n            <data android:scheme="wear" android:host="*" android:pathPrefix="/mpd/run/" />\n        </intent-filter>\n    </service>\n    </application>`);
  writeFileSync(mf, mm);
  const gg = readFileSync(g, 'utf8');
  if (!/\ndependencies \{/.test(gg)) throw new Error('build.gradle dependencies를 못 찾았어요');
  writeFileSync(g, gg.replace(/\ndependencies \{/, m => m + "\n    implementation 'com.google.android.gms:play-services-wearable:18.2.0'"));
  console.log('시계 기록 받기(MdWearService) 넣음');
}

