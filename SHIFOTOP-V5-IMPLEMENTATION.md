# ShifoTop V5 — staging integration
This branch is a preview, not a subscription entitlement. Free site remains the default.
Open `/premium-preview.html` on the preview deployment. Existing catalog tabs are opened by allowlisted URL parameters and keep their existing data source. SOS opens the existing workflow (does not place a call automatically). Missing modules explicitly report their status. No fabricated patient data, payment or step count. No production deployment.

## Next requirements
- Verify Supabase RLS and actual patient identity and entitlement model before exposing private information.
- Set up server-side payment webhooks and active subscription checks, admin media, news, patient bookings and step source. Do not create a payment bypass.
- Confirm actual catalog entries; the inherited catalog includes sample listings.
- Run end-to-end tests against a staging Supabase project before production approval.

## Approved design specification
ShifoTop Premium — dasturlash uchun yakuniy prompt

Biriktirilgan ShifoTop-v5.html va JPG maket asosida mavjud ShifoTop loyihasiga Premium bosh sahifani qo‘sh. Avval loyiha tuzilishi, Supabase, autentifikatsiya, to‘lov va admin panelini tekshir. Mavjud Free sahifa, ma’lumotlar va ishlayotgan funksiyalar saqlansin. HTML fayl faqat interfeys demosidir. Uni ishlab turgan saytning index.html fayli ustiga ko‘chirma.

1. Kirish
Profilim → Premiumga o‘tish → tarif tanlash → to‘lov. Faqat server to‘lovni tasdiqlab, foydalanuvchining faol obunasini tekshirgach Premium ochilsin. Faol obuna bilan qayta kirganda Premium avtomatik ochilsin. To‘lov kutilayotganda, rad etilganda yoki obuna tugaganda Free ko‘rinsin. Premium API va ma’lumotlarga kirishni serverda ham tekshir. Supabase RLS orqali foydalanuvchi faqat o‘z ma’lumotlarini ko‘rsin. To‘lov integratsiyasi yo‘q bo‘lsa xaridni faollashtirma. Demo rejimini ishlab turgan saytga olib o‘tma.

2. Dizayn
Mobil ekran uchun ko‘k gradientli Premium sahifa yarat. Rasmni alohida komponentlar bilan tikla. Faqat yurakcha belgisi (ichidagi EKG bilan) qizil. Shifo yozuvi oq, Top oltin rangda. Shifo va Top balandligi va qalinligi teng. Top so‘ziga metall oltin jilosi va hajmli 3D soya ber. Binoni yuqoriroq joylashtir, uning kirish eshigi qidiruv paneli ustida ko‘rinsin. Boshqa elementlarni siljitma. O‘ngda UZ/RU/EN, kunduzgi/tungi rejim va bildirishnomalar bo‘lsin. Telefon soati va kamerani chizma. viewport-fit=cover, env(safe-area-inset-top) va ustki oraliq uchun max(15cqw, calc(env(safe-area-inset-top,0px) + 12px)) ishlat. Reklama qidiruvdan pastda, to‘liq ko‘rinsin. Logotip kameraga tegmasin. Xush kelibsiz ostida ism va otasining ismini profildan ol. Shaxsiy ism faqat autentifikatsiya va rozilik orqali olinadi. O‘ngdagi shifoxona tasviriga yengil harakat va oynaga nur effekti ber. Harakatni kamaytirish sozlamasini hurmat qil.
Qidiruv shifokor, klinika va dori bazasiga ulansin. Natija yo‘qligi va xato holatlarini ko‘rsat.

3. Video
Qidiruv ostida Binafsha Shifo klinikasi uslubidagi reklama banneri. Admin 5 tagacha video, muqova, sarlavha va havolani boshqarsin. Reklama ovozsiz, playsinline rejimida boshlansin. Har 60 soniyada o‘ngdan chapga 1 soniyada silliq surilsin. Oxiridan birinchisiga qaytsin. Nuqtalar kerak emas. Bitta video bo‘lsa takrorlansin. Video yuklanmasa muqova ko‘rinsin.
Xizmatlardan pastda “ShifoTop’dan qanday foydalanish kerak?” banneri. Alohida 5 tagacha nomli va muqovali qo‘llanma. Foydalanuvchi tanlaganda video boshqaruvlari bilan ochilsin. Reklama va qo‘llanma ro‘yxatlarini alohida saqla.

4. Xizmatlar
Ko‘k kartochkalar, moviy chegara, hajmli 3D ikonka va oq yozuv. Bir qatorda 3 ta to‘liq va keyingisining bir qismi ko‘rinsin. Barmoq bilan gorizontal surilsin. Har biriga mavjud sahifani bog‘la.
Shifokor, Shifoxona, Dorixona, Laboratoriya, Tibbiy buyumlar, Xorijda davolanish, Vakansiyalar, ShifoHome, ShifoCare, Navigator, Smart Check-up, Sog‘lom hayot, Sug‘urta, ShifoBody, Aloqa.

5. Shaxsiy bo‘lim
Mening sog‘lig‘im ostida Qabullarim va Qadamlar. Qadamlar kartasida son va kunlik maqsad doirasi. Tibbiy kartam Profilim orqali ochilsin. Namuna sonlarini haqiqiy sensorga almashtir.
Pastki menyu doim ko‘rinib tursin. Asosiy, Xizmatlar, SOS, Yangiliklar, Profilim. Yangiliklarda tibbiyot xabarlari, shifokor maslahatlari, klinika aksiyalari va videolar bo‘lsin. Faqat fon yarim shaffof, xira shisha effektida. Matn va belgilar tiniq. Markazda qizil SOS barcha tariflarda ochiq. Mavjud SOS jarayonini saqla. Pastki xavfsiz oraliqni va oxirgi kartani yopmaslikni hisobga ol.

6. Tekshiruv
iPhone, Android, PWA va desktopda sinab ko‘r. Obunasiz to‘g‘ridan-to‘g‘ri kirish, faol va muddati tugagan obuna, qidiruv, tillar, tungi rejim, 0/1/5 video va 60 soniyalik aylanishni tekshir. O‘zgargan fayllar, test natijalari va ulanmagan xizmatlarni yoz. Jonli saytga joylashni alohida kelish.
Qishki ko‘rinish. Bino sekin harakatlansin. Faqat bino atrofida 1,7–3,4 piksel kattalikdagi yarim shaffof qor parchalari turli tezlikda ohista yog‘sin. Yozuv va boshqaruv tugmalarini yopmasin. prefers-reduced-motion holatida harakat o‘chsin.

## 2026-12-27 staging validation
- GitHub V5 feature branch: code committed, baseline main unchanged.
- Vercel Git-source deployment failed with git_info_fail. Direct file deployment is READY: https://shifotop-foq4jr91e-doc-info.vercel.app/premium-preview.html.
- Preview, catalog route, and service worker HTTP responses were 200.
- `node v5-smoke-test.cjs`: passed mock-DOM tests for service count, language and theme, search and SOS navigation, and unconnected module status.
- JS syntax validated. Interactive browser layout is not yet verified: preview is protected by Vercel login and local browser runtime is unavailable.
- Admin/patient auth, RLS, real payments, actual visit data, content/media and sensors remain unverified or not connected. Do not promote to production.

## Updated product decision — 2026-12-27
The owner postponed the paid subscription launch for three months. V5 is now the free home design; keep all existing public catalog and SOS routes. The 399,000 UZS annual, one-time subscription concept and post-payment SMS confirmation are retained only for future product planning; do not activate payment or expose the premium purchase flow. The new `free-home.html` route is staged as the default home, while index.html retains existing catalog routes and auth callbacks. The navigation has a translucent glass surface, with solid labels, icons and SOS. Merge/release only after real browser and PWA tests; the five older Vercel sample projects have no custom production domain, but their source should be backed up before removal. Keep one repository (DocInfo) and one production project (shifotop); preserve the unique partner-integration and test-branch changes until reviewed.
