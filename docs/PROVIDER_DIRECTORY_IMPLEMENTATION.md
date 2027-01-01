# ShifoTop — real tibbiy katalog: bajarish va deploy runbook
**Sana:** 2027-01-01 · **Maqsad:** 31.12.2026 talablari uchun auditlanadigan, rozilikka asoslangan doktor, klinika, laboratoriya ma’lumotlari.

## Bugun kodda allaqachon bor narsalar
- Saytning \`shifotop/Shifotop/assets/shifo-directory.js\` modulida 41 doktor, 12 klinika, 20 laboratoriya punkti, 8 dorixona kabi **manbaga havolali dastlabki katalog nomzodlari** bor. Bu sonlar faqat statik katalog, **rasmiy tekshirilgan va Supabase'ga import qilingan yozuvlar soni emas**.
- Katalogda qidiruv/filtr, doktor va klinika profillari, manzilni Google/Yandex Maps'da ochish, mavjud ijtimoiy havolalar, doktorlarning o‘xshashlari (ko‘pi bilan 3 ta), Supabase \`reviews\`ga yuborish UI mavjud.
- Hozirgi \`reviews\` jadvalining RLS/malumotlari audit qilinmagan. Saytning haqiqiy foydalanish jarayonida uni **xavfsiz va moderatsiyali deb tasdiqlamaslik kerak**. Yangi \`st_provider_reviews\` jadvali — kelajakdagi xavfsiz migratsiya uchun alohida model.
- Portretlar mavjud kodda ko‘rsatilgan bo‘lishi mumkin; haqiqiy odam suratlarining nashr huquqi barcha kartalar uchun tasdiqlanmagan. **Huquq tasdiqlanmagan tasvirni avtomatik ko‘chirib, Storage'ga qayta yuklash mumkin emas.**
- Tasdiqlangan bron/visit integratsiyasi mavjudligi aytilmaydi; “Bron yuborildi” faqat server javob bergach ko‘rsatiladi.

## Yangi yaratilgan fayllar
1. \`supabase/migrations/20270101_01_verified_provider_directory.sql\` — **faqat stagingda qo‘llash uchun**. Yangi \`st_*\` jadvallar va \`shifo_catalog_private\` evidensiya schemalari; eski \`doctors\`, \`clinics\`, \`reviews\` va \`bookings\`ni buzmaydi. Browser uchun default deny + RLS, admin writes faqat ishonchli serverda.
2. \`data/provider-pilot-2027-01-01.json\` — 3 tashkilot, 3 filial, 2 doktorning **source-reviewed, lekin hali tasdiqlanmagan** kandidati; suratlar \`null\`, barchasi \`draft\`, xususiy telefon yoki pasport nusxalari yo‘q.
3. \`scripts/import-provider-pilot.mjs\` — Node 20+; default no-network dry-run va **faqat staging** import; mavjud yozuvni majburan yangilamaydi yoki ommaga chiqarmaydi.
4. \`tests/provider-pilot.test.cjs\` — doimiy quruq testlar.

## Ma’lumotlarni tekshirish uchun manbalar
- **AKFA Medline**, rasmiy filial/manzil/telefon: https://www.akfamedline.com/uz/about
- **Kovalev Yuriy Anatolyevich**, rasmiy mutaxassislik: https://www.akfamedline.com/uz/doctors/details/eac59ee4-f5bd-4c50-970a-6ef67a087ddc
- **Tashkent International Clinic**, rasmiy doktor ro‘yxati: https://www.tashclinic.org/en/medical/doctors
- **Kamila Shadieva**, dermatologiya sahifasi: https://www.tashclinic.org/en/medical/services/dermatology
- **Swiss Lab**, Olmazor filial manzili yordamchi xarita manbasida: https://yandex.uz/maps/org/swiss_lab/235765160659/
- Tashkilotning haqiqiy litsenziyasi alohida rasmiy reyestr orqali tekshiriladi: https://license.gov.uz/registry · https://clamo.uz/uz
- O‘zbekistonning 2026-yilda yangilangan shaxsiy ma’lumotlar qoidalari: https://lex.uz/en/docs/4831939 va Adliya sharhi https://advice.adliya.uz/en/news/3872. **Har bir ma’lumot turini qayerda saqlash masalasi alohida yuridik auditdan o‘tadi.**

## Qat’iy xavfsizlik darvozasi
1. Production Supabase sxemasi, RLS va mavjud \`reviews\`/Auth jadvallarini read-only audit. Real foydalanuvchi yozuvlarini eksport qilish/Space'da tarqatish yo‘q.
2. PostgreSQL + Storage backup va **mustaqil staging** bazada restore sinovi. GitHub branch/Vercel rollback nuqtasi.
3. Yuridik maxfiylik bahosi (rozilik, suratdan foydalanish, ma’lumotni O‘zbekistonda saqlash talablarining ayni turlarga tatbiqi); davlat reyestri va muassasalarning API/CSV ishlatish shartlari.
4. Shundan so‘ng staging'da migrationni SQL editor/CLI bilan qo‘llash. Hali hech qanday DB migration bajarilmagan.
5. Quyidagi quruq testlar:
   \`\`\`bash
   node --test tests/provider-pilot.test.cjs
   node scripts/import-provider-pilot.mjs
   \`\`\`
6. Stagingga faqat ataylab ochiq ruxsat bilan draft import:
   \`\`\`bash
   # Bash / PowerShell ichida env vars xavfsiz o‘rnatilgach:
   # SHIFO_TARGET_KIND=staging
   # SHIFO_ALLOW_STAGING_IMPORT=yes
   # SHIFO_EXPECTED_PROJECT_REF=<staging-project-ref>
   # SHIFO_SUPABASE_URL=https://<staging-project-ref>.supabase.co
   # SHIFO_SUPABASE_ADMIN_KEY=<secret, terminal historyga yozmang>
   node scripts/import-provider-pilot.mjs --apply
   \`\`\`
   Secretni repo, Page, CI log, browser yoki screenshotga chiqarmaslik shart. Staging kalitini faqat ruxsatli server muhitida kiritish.
7. Stagingdagi yozuvlar **hammasi draft**. Operator → mustaqil validator → admin ikki bosqichli tekshiruvda haqiqiy ish joyi/litsenziya va tasvir huquqlari tasdiqlangach, server-side audit yozuvi bilan \`verified_at\` va \`status=published\` beriladi. Public client ularni nashr qila olmaydi.
8. Staging'da anon faqat published; auth foydalanuvchi faqat o‘z nomidan pending sharh kiritishi; boshqa user UUID/ma’lumotlarini ko‘rmasligi; admin moderation; 1–5 rating va bir doktor uchun bir muallif testi.
9. Yangi \`st_*\` katalogdan frontendga ulanish **RLS va ma’lumot qamrovi tasdiqlangandan keyin**, branch'da flag bilan. Eski UI katalogiga aralashtirib yozmaslik kerak; migration olib o‘tishda eski \`reviews\` sxemasini ham muvofiqlashtirish va RLS audit.
10. Preview → mobile QA iPhone/Chrome va Windows/Chrome → xavfsizlik testi → yozma release gate → production. Production site hozirgi kodni ishlatishda davom etadi; ushbu PR uni almashtirmaydi.

## Doktor profili uchun QA checklist
- [ ] Ism, maxsuslik va hozirgi ish joyi birinchi manbada tasdiqlangan.
- [ ] Faqat litsenziyalash/klinika hujjati tekshirilgandan keyin “tasdiqlangan” badge.
- [ ] Haqiqiy foto va uni ommaga chiqarish huquqi yozma asoslangan; bo‘lmasa neytral avatar.
- [ ] Viloyat/tuman/ko‘cha/uy va tasdiqlangan xarita pini bor.
- [ ] Instagram/Telegram faqat rasmiy egalik aniqlangach; bo‘lmasa tugmalarni yashirish.
- [ ] Doktorning 3 ta xuddi shu sohadagi **real nashr etilgan** peer'i yoki mavjudlari chiqadi.
- [ ] Faqat moderatsiyadan o‘tgan sharhlar ko‘rinadi; bot-spam, report va muallif maxfiyligi tekshirilgan.
- [ ] UZ/RU/EN, dark/light, mobil, loading, noto‘g‘ri xarita pini, rasm yuki xatosi, back navigation.
- [ ] Source URL, reviewer, last_verified, expiry, change audit izlari.

## Bosqichlar va holat
| Faza | Ish | Hozirgi holat |
|---|---|---|
| A | Vercel/GitHub real repo va deploy inspeksiyasi | Bajarildi (GitHub DocInfo / Vercel shifotop) |
| B | Manbalar bilan pilot nomzodlar | 3 tashkilot / 3 filial / 2 doktor, *draft* |
| C | Backend SQL/RLS & dry-run importer | Kod tayyor; **stagingga qo‘llanmagan** |
| D | Registry, ruxsat, surat, filiallarga qayta tasdiq | Kutilmoqda |
| E | Supabase staging restore/migration, API & QA | Kutilmoqda |
| F | Tasdiqlangan data bilan frontend flag/preview | Kutilmoqda |
| G | O‘zbekiston 14 hududi bo‘yicha kengaytirish va production | Kutilmoqda |

**Do not confuse:** source-reviewed is **not** person-affiliation verification, independent license verification, copyright permission, published profile, or successful Supabase migration.