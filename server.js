require('dotenv').config();

const app = require('./src/app');
const { ensureDb } = require('./src/db');

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

ensureDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n✅ الموقع شغال على: ${BASE_URL}`);
      if (!process.env.DISCORD_CLIENT_ID) {
        console.log('ℹ️  تسجيل الدخول عبر ديسكورد غير مفعّل - أضف DISCORD_CLIENT_ID و DISCORD_CLIENT_SECRET في ملف .env');
      }
    });
  })
  .catch(err => {
    console.error('❌ فشل تشغيل قاعدة البيانات:', err);
    process.exit(1);
  });
