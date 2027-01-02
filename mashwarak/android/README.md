# مشوارك — مشروع الأندرويد (APK)

الـAPK بيتبني من غير Gradle: aapt2 + javac + d8 + zipalign + apksigner.

    STORE_PASS=... KEY_PASS=... bash build.sh <version-name> <version-code> [out-dir]
    bash build.sh 2.9.134 109            # لما KSPASS_FILE يكون موجود

بيحتاج (مش موجود في الريبو، بيتحمل مرة واحدة):

- JDK 8+ على `/home/sandbox/jdk`
- Android SDK build-tools 33.0.2 و platform android-33 على `/home/sandbox/sdk`
- مفتاح التوقيع `/home/sandbox/keys/mashwarak.jks` (alias: mashwarak)

المفتاح مش في الريبو عن قصد: مفتاح التوقيع الخاص مينفعش يبقى عام. لو المفتاح اتضاع، أي نسخة جديدة بتتحمل لازم تتعمل من الأول (uninstall ثم install) لأن أندرويد بيرفض تحديث موقّع بمفتاح مختلف.

الملفات المهمة:

- `AndroidManifest.xml` — الصلاحيات، الثيم، و`usesCleartextTraffic` لو محتاج
- `java/eg/mashwarak/app/MainActivity.java` — WebView بيفتح الموقع، وفيه سطر
  `MashwarakApp/<version>` اللي لازم يتحدث مع كل نسخة
- `res/` — الأيقونات و`launch_bg` (خلفية شاشة البداية؛ لو اتشالت، التطبيق بيقع عند الفتح)

الأيقونة والثيم متلمسوش من غير تجربة على جهاز حقيقي: النسخة 2.9.58 وقعت عند الفتح بسبب حزمة أيقونات كسرت `launch_bg`.

## كلمة سر المفتاح

مش في الريبو ولا في أي ملف متدفيعه. محفوظة في الخزنة تحت اسم
**"Mashwarak Android signing key"**، وبتتجاب وقت البناء في متغيرات
`STORE_PASS` و `KEY_PASS` (أو من ملف محلي بره الريبو عبر `KSPASS_FILE`).

نسخة من الملف نفسه (`mashwarak.jks`) على Google Drive بتاع صاحب المشروع،
اسمها `mashwarak-signing-key.jks`.
