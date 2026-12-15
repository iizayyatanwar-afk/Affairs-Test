# موقع شرطة البلدة الغامضة (Affairs Web)

## 1) الرفع على GitHub
المجلد جاهز للرفع مباشرة (بدون `node_modules`، عدد الملفات قليل ومناسب للرفع بالسحب والإفلات):
1. أنشئ مستودع (Repository) جديد في GitHub.
2. اضغط **uploading an existing file** واسحب جميع ملفات ومجلدات `Affairs_web` ما عدا `node_modules` و `data` (إن وُجدت)، ثم اضغط **Commit changes**.

---

## 2) النشر على Vercel
1. ادخل https://vercel.com وسجّل دخولك بحساب GitHub.
2. اضغط **Add New → Project** واختر المستودع، ثم اضغط **Deploy** (Vercel يثبّت الحزم تلقائياً).
3. من إعدادات المشروع **Settings → Environment Variables** أضف:
   - `SESSION_SECRET`: أي نص طويل وعشوائي.
   - *(لتفعيل ديسكورد)* `DISCORD_CLIENT_ID` و `DISCORD_CLIENT_SECRET`.
4. *(مهم لحفظ الحسابات والتذاكر بشكل دائم)* من تبويب **Storage** في Vercel اضغط **Create Database → Upstash Redis** (أو Vercel KV) واربطها بالمشروع؛ ستنضاف متغيرات `KV_REST_API_URL` و `KV_REST_API_TOKEN` تلقائياً.
   > بدون ربط Redis سيعمل الموقع أيضاً لكن ببيانات مؤقتة تُصفّر عند إعادة تشغيل السيرفر.
5. أعد النشر (**Redeploy**) بعد إضافة المتغيرات.

---

## 3) التشغيل محلياً على جهازك

1. ثبّت **Node.js** (نسخة 18 أو أحدث) من: https://nodejs.org
2. افتح مجلد المشروع في الـ Terminal واكتب:
   ```bash
   npm install
   ```
3. انسخ ملف `.env.example` وسمّه `.env` وعدّل القيم اللي فيه.
4. شغّل الموقع:
   ```bash
   npm start
   ```
5. افتح المتصفح على: http://localhost:3000

> أو بكل بساطة: اضغط دبل كلك على `start.bat` (يسوي الخطوات 2 و 3 و 4 تلقائياً).

---

## تفعيل تسجيل الدخول عبر ديسكورد

1. ادخل https://discord.com/developers/applications واضغط **New Application**.
2. من قائمة **OAuth2**:
   - انسخ **Client ID** و **Client Secret** وحطهم في ملف `.env`:
     ```
     DISCORD_CLIENT_ID=xxxxxxxx
     DISCORD_CLIENT_SECRET=xxxxxxxx
     ```
   - في **Redirects** أضف الرابط:
     ```
     http://localhost:3000/auth/discord/callback
     https://your-project.vercel.app/auth/discord/callback
     ```
     *(استبدل `your-project.vercel.app` برابط موقعك على Vercel)*
3. أعد تشغيل الموقع أو أعد النشر على Vercel.

---

## هيكل الملفات

```
Affairs_web/
├── api/index.js         ← نقطة التشغيل لـ Vercel Serverless
├── vercel.json          ← إعدادات التوجيه والملفات لـ Vercel
├── server.js            ← السيرفر للتشغيل المحلي
├── .env.example         ← الإعدادات (انسخه باسم .env محلياً)
├── src/
│   ├── app.js           ← تطبيق Express المشترك
│   ├── session.js       ← الجلسات الموقّعة داخل الكوكيز
│   ├── auth.js          ← تسجيل الدخول (ديسكورد + يوزر/إيميل وباسوورد)
│   ├── api.js           ← واجهات البيانات (لوحة التحكم، التذاكر، النماذج...)
│   ├── db.js            ← قاعدة البيانات (JSON محلياً أو Upstash Redis على Vercel)
│   └── seed.js          ← البيانات الافتراضية (الأخبار، الأسئلة، الدليل...)
├── public/              ← الملفات العامة (تظهر للكل)
│   ├── index.html       ← الصفحة الرئيسية + نافذة تسجيل الدخول
│   ├── css/style.css    ← التصميم
│   ├── js/common.js     ← الهيدر/الفوتر/تسجيل الدخول + إعدادات اسم الموقع
│   ├── js/panel.js      ← أدوات صفحات لوحة التحكم
│   └── img/hero.jpg     ← صورة الخلفية
├── views/               ← الصفحات المحمية (تحتاج تسجيل دخول)
│   ├── dashboard.html   ← لوحة التحكم
│   ├── guide.html       ← الدليل
│   ├── live.html        ← البث المباشر
│   ├── leaderboard.html ← المتصدرين
│   ├── forms.html       ← النماذج والتقديمات
│   ├── tickets.html     ← التذاكر
│   ├── cases.html       ← القضايا
│   └── settings.html    ← الإعدادات (ربط ديسكورد، كلمة المرور)
└── data/db.json         ← يُنشأ تلقائياً أول تشغيل (كل بيانات الموقع)
```

## الصفحات

| الصفحة | الرابط | من يشوفها |
|---|---|---|
| الرئيسية (Hero + الأخبار + الأسئلة الشائعة) | `/` | الكل |
| لوحة التحكم | `/dashboard` | بعد تسجيل الدخول |
| الدليل | `/guide` | بعد تسجيل الدخول |
| البث المباشر | `/live` | بعد تسجيل الدخول |
| المتصدرين | `/leaderboard` | بعد تسجيل الدخول |
| النماذج / التذاكر / القضايا / الإعدادات | `/forms` `/tickets` `/cases` `/settings` | بعد تسجيل الدخول |

لو أحد حاول يدخل صفحة محمية بدون تسجيل دخول، يرجع للرئيسية وتفتح له نافذة تسجيل الدخول تلقائياً، وبعد ما يسجل يرجع للصفحة اللي كان يبيها.

## تعديل المحتوى

- **اسم الموقع والشعار ونصوص الواجهة**: أعلى ملف `public/js/common.js` (كائن `SITE`).
- **الأخبار، الأسئلة الشائعة، النماذج، الدليل، البثوث، المواعيد، القضايا**: من ملف `data/db.json` (بعد أول تشغيل)،
  أو من `src/seed.js` قبل أول تشغيل. بعد تعديل `db.json` أعد تشغيل السيرفر.
- **صورة الخلفية**: استبدل `public/img/hero.jpg`.

### أمثلة على `data/db.json`

إضافة موعد في التقويم:
```json
"events": [
  { "id": "e1", "title": "دورة تدريبية للمستجدين", "date": "2026-12-20", "time": "21:00" }
]
```

إضافة قضية ضد مستخدم (حط `id` المستخدم من قائمة `users`):
```json
"cases": [
  { "id": "c1", "number": 1, "againstUserId": "USER_ID", "title": "مخالفة سرعة", "description": "...", "status": "open", "filedBy": "الضابط فلان", "createdAt": "2026-12-15T20:00:00.000Z" }
]
```
حالات القضية: `open` / `guilty` / `dismissed` / `closed` — حالات التقديم: `pending` / `accepted` / `rejected`.

بث مباشر (`platform`: `twitch` أو `youtube` أو `kick`):
```json
"streams": [ { "id": "s1", "name": "بث الضابط أحمد", "platform": "twitch", "channel": "channel_name" } ]
```

## ملاحظات أمنية
- كلمات المرور مشفّرة بـ bcrypt.
- غيّر `SESSION_SECRET` في `.env` لنص طويل وعشوائي.
- عند الرفع على دومين بـ `https` غيّر `BASE_URL` وسيتم تفعيل الكوكيز الآمنة تلقائياً.
- أول حساب يتسجل في الموقع يأخذ صلاحية `admin` (محفوظة في `db.json` لاستخدامها مستقبلاً في لوحة الإدارة).
