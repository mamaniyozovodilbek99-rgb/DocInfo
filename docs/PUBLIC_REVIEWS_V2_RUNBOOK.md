# ShifoTop — haqiqiy va hammaga ko‘rinadigan izohlar (v2)

**01.01.2027** — User story: tizimga SMS bilan kirgan haqiqiy foydalanuvchi shifokor, klinika, laboratoriya, dorixona yoki boshqa katalog profiliga 1–5 yulduz va yozma izoh qoldiradi; izoh Supabase’da saqlanadi; **har bir boshqa foydalanuvchi, hatto mehmon ham**, profilni ochganda nashr etilgan izohni o‘qiy oladi.

## Hozirgi holat va qat’iy chegara

- Mavjud `public.reviews` jadvali ishlatiladigan sayt o‘zgarmagan. Undagi tarixiy izohlar **o‘chirilmaydi**, ularning ownership/RLS holati masofadan tekshirilmagan. Frontendning mavjud o‘qish/yozish kodi server xavfsizligini tasdiqlamaydi.
- Yangi `public.shifotop_public_reviews` jadvali alohida migratsiya: [20270101_02_public_reviews.sql](../supabase/migrations/20270101_02_public_reviews.sql). Bu skript **hali hech qaysi Supabase DBda bajarilgani tasdiqlanmagan**.
- Frontend ikkita backendni qo‘llashga tayyor. Default eski `reviews`. Faqat **mustaqil backup, staging va haqiqiy RLS testi**dan so‘ng HTML ichidagi `window.SHIFOTOP_REVIEWS_BACKEND = 'v2'` konfiguratsiyasini `shifo-directory.js` yuklanishidan oldin kiritish yoki server konfiguratsiyasidan berish mumkin. Bu switch hozir yoqilmagan.
- Faqat Auth sessiyasi bor, `is_anonymous != true` foydalanuvchi izoh kiritadi. DB default `author_user_id = auth.uid()`; browserga boshqa mualliflar UUIDsi chiqmaydi. Bir akkaunt bir profilga bitta izoh qoldira oladi. Faqat `moderation_status=published` umumiy o‘qiladi.
- Yangi foydalanuvchi izohi (spamsiz tasdiqlangan telefonli akkaunt) default `published` bo‘ladi va server insert muvaffaqiyatli bo‘lsa mehmonlar o‘qiy oladi. Admin suiiste’mol bo‘lgan izohni serverdan `hidden`ga o‘tkaza olishi kerak. Telefon tasdiqlanganligi **haqiqiy davolangan bemor** bo‘lganini bildirmaydi; “tasdiqlangan bemor” badge bermang.

## Ishga tushirish tartibi (vakolatli Supabase operatori)

1. Production jadvallari `reviews`, `profiles`, `auth.users`, policy va grants bo‘yicha **faqat o‘qish** audit. Backup va mustaqil staging restore test. UZ personal-data/hosting bahosi, muallifning tibbiy maxfiy ma’lumotlarini himoyalash.
2. `20270101_02_public_reviews.sql`ni **staging** SQL Editor orqali bajaring. Xatolik bo‘lsa prod’da sinamang. Jadvallar hali bo‘sh bo‘lsa ham SQL bajarilishi faqat schema tayyorligini bildiradi.
3. Staging frontend’da `window.SHIFOTOP_REVIEWS_BACKEND='v2'`ni external script **`shifo-directory.js`dan oldin** o‘rnating; `index.html`ning global kodida ham o‘qiladi. Public `anon/publishable` key qoladi; `service_role`/admin secret browserda bo‘lmaydi.
4. **Akkount A** bilan telefon orqali login → bitta doktor profilida 5 yulduz va izoh yozing → refresh. Insert serverdan muvaffaqiyat qaytishi kerak. **Akkount B** va yangi incognito/mehmon brauzeridan o‘sha doktorni oching: aynan bitta izohni ko‘rish kerak. Boshqa doktor profilida ko‘rinmasin.
5. **RLS negative tests:** anon INSERT rad; boshqa userning `author_user_id` ustunini SELECT rad; `UPDATE/DELETE` rad; `rating=6` rad; bir akkauntdan takror izoh unique violation; `moderation_status='hidden'`ga o‘tgan izoh public SELECTdan yo‘q; begona user niqobi bilan insert rad.
6. Xatolik/signal: 4xx/5xx/PostgREST/RLS monitoring, test log, userga aniq xabar. Testlardan keyin tayyor preview kod va migrations bilan rollout, rollback. Production’da flag faqat migratsiya tasdiqlangach yoqiladi.
7. Eski `public.reviews` izohlari avtomatik ko‘chirilmaydi: ular yozilgan paytdagi muallifni tekshirish/huquqni qayta olish, spamni saralash, shaxsiy ma’lumotni olib tashlash va import/auditdan so‘ng selektiv migratsiya qilinadi. Tarixiy izohlar yo‘qotilmaydi. Eski API huquqlari faqat bog‘liqlik tekshiruvidan keyin yopiladi.

## Testlar

```bash
node tests/shifo-directory.test.cjs
node --test tests/shifo-public-reviews-v2.test.cjs
node --test tests/shifotop-navigation-v43.test.cjs
```

Bu testlar kod, soxta ikkita akkaunt, RLS SQL siyosat matnini tekshiradi. **Real DB’dagi ikki akkaunt sinovi o‘rnini bosmaydi.** Supabase bevosita ulanganidan keyin haqiqiy integratsiya QA shart.

## Asosiy sxema

`shifotop_public_reviews(id,category,item_id,author_user_id,author,body,rating,moderation_status,created_at,updated_at)`; Auth `auth.users` bilan FK; `(category,item_id,created_at)` partial index; `(author_user_id,category,item_id)` unique.

Nashr qoidasi: `anon` va `authenticated` uchun `published` o‘qish; muallif UUID, ichki status va audit maydonlar oshkor qilinmaydi. Faqat `authenticated` yangi izoh yozadi, `author_user_id` serverda JWTdan keladi. Admin boshqaruvi faqat server secret va audit bilan.

[Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Column-level security](https://supabase.com/docs/guides/database/postgres/column-level-security).
