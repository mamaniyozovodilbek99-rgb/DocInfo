
        const SUPABASE_URL = 'https://sdsdevmrkoczdjdxutwx.supabase.co';
        const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_qMna41INOAeEE6_SyTD4VQ_KTw8tOKN';
        const supabaseClient = (window.supabase && !SUPABASE_URL.includes('YOUR_PROJECT') && !SUPABASE_PUBLISHABLE_KEY.startsWith('YOUR_'))
            ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;
        let currentLang = 'uz';
        let currentTab = 'doctors';
        let favorites = (() => { try { const value = JSON.parse(localStorage.getItem('shifotop:favorites') || '[]'); return Array.isArray(value) ? value : []; } catch { return []; } })();
        let uploadedImagesBase64 = [];
        let secretClickCount = 0;
        let secretClickTimer = null;
        let reviewStarRating = 5;

        const regionsHierarchy = {
            "Toshkent sh.": ["Shayxontohur", "Yunusobod", "Mirzo Ulug'bek", "Chilonzor", "Yakkasaroy", "Mirobod", "Yashnobod", "Olmazor", "Uchtepa", "Sergeli", "Bektemir", "Yangihayot"],
            "Toshkent vil.": ["Nurafshon", "Chirchiq", "Olmaliq", "Angren", "Yangiyo'l", "Bekobod", "Bo'stonliq", "Qibray", "Zangiota", "Toshkent tumani"],
            "Samarqand": ["Samarqand sh.", "Urgut", "Pastdarg'om", "Ishtixon", "Bulung'ur", "Jomboy", "Kattaqo'rg'on", "Payariq", "Toyloq"],
            "Buxoro": ["Buxoro sh.", "G'ijduvon", "Kogon", "Jondor", "Shofirkon", "Vobkent", "Qorako'l", "Romitan"],
            "Farg'ona": ["Farg'ona sh.", "Marg'ilon", "Qo'qon", "Quva", "Oltiariq", "Rishton", "Bag'dod", "Uchko'prik", "Beshariq"],
            "Andijon": ["Andijon sh.", "Asaka", "Shahrixon", "Xo'jaobod", "Baliqchi", "Marhamat", "Buloqboshi", "Paxtaobod"],
            "Namangan": ["Namangan sh.", "Chust", "Pop", "Kosonsoy", "Uychi", "To'raqo'rg'on", "Uchqo'rg'on", "Chortoq"],
            "Qashqadaryo": ["Qarshi sh.", "Shahrisabz", "Kitob", "Koson", "Nishon", "Muborak", "Yakkabog'", "G'uzor", "Chiroqchi"],
            "Surxondaryo": ["Termiz sh.", "Denov", "Sherobod", "Sho'rchi", "Boysun", "Jarqo'rg'on", "Qumqo'rg'on", "Sariosiyo"],
            "Xorazm": ["Urganch sh.", "Xiva", "Xonqa", "Shovot", "Gurlan", "Bog'ot", "Qo'shko'pir", "Yangiariq"],
            "Navoiy": ["Navoiy sh.", "Zarafshon", "Karmana", "Qiziltepa", "Xatirchi", "Nurota", "Uchquduq"],
            "Jizzax": ["Jizzax sh.", "G'allaorol", "Zomin", "Sharof Rashidov", "Do'stlik", "Zarbdor", "Paxtakor"],
            "Sirdaryo": ["Guliston sh.", "Shirin", "Yangiyer", "Boyovut", "Sayxunobod", "Sardoba", "Oqoltin"],
            "Qoraqalpog'iston": ["Nukus sh.", "Beruniy", "To'rtko'l", "Qo'ng'irot", "Amudaryo", "Chimboy", "Xo'jayli", "Mo'ynoq"],
            "Xorij": ["Turkiya", "Germaniya", "Janubiy Koreya", "Hindiston", "Tailand"]
        };

        const i18n = {
            uz: {
                appSubtitle: "Milliy Tibbiyot Platformasi",
                heroBadge: "100% Rasmiy Tibbiy Katalog & Sug'urta",
                heroTitle: "O'zbekistondagi eng yaxshi shifokor va xizmatlarni toping",
                heroSubtitle: "Barcha hududlar va tibbiy sug'urta xizmatlari bitta platformada.",
                searchPlaceholder: "Qidirish (ism, sug'urta, tuman)...",
                allRegions: "Barcha hududlar",
                allDistricts: "Barcha tumanlar",
                results: "ta natija",
                noResults: "Hech qanday ma'lumot topilmadi",
                bookBtn: "Qabulga yozilish",
                detailBookBtn: "Murojaat qilish / Bog'lanish",
                experience: "tajriba",
                addressLabel: "Manzil & Lokatsiya:",
                viewMap: "Google Xaritada ko'rish",
                contactsLabel: "Aloqa va Ijtimoiy tarmoqlar:",
                insuranceLabel: "Qabul qilinadigan sug'urta polislari:",
                aboutEntityLabel: "Batafsil ma'lumot",
                reviewsLabel: "Bemorlar fikrlari va baholar",
                writeReviewLabel: "Fikr bildirish va baholash",
                yourName: "Ismingiz",
                yourReview: "Fikringizni yozing...",
                sendReview: "Fikrni yuborish",
                recommendLabel: "Tavsiya etiladiganlar",
                joinCatalog: "Ro'yxatdan o'tish",
                aboutMenu: "Biz haqimizda",
                aboutTitle: "ShifoTop haqida",
                aboutDesc: "O'zbekistondagi eng qulay va ishonchli tibbiy ma'lumotlar platformasi. Bizning rasmiy sahifalarimizga obuna bo'ling:",
                aboutTg: "Telegram kanalimiz",
                aboutInsta: "Instagram sahifamiz",
                sectionsMenu: "Bo'limlar",
                doctors: "Shifokorlar",
                clinics: "Klinikalar",
                insurance: "Tibbiy sug'urta",
                pharmacies: "Dorixonalar",
                medical_store: "Tibbiy buyumlar",
                abroad_treatment: "Xorijda davolanish"
            },
            ru: {
                appSubtitle: "Национальный медицинский портал",
                heroBadge: "100% Официальный медкаталог & Страхование",
                heroTitle: "Найдите лучших врачей и клиники в Узбекистане",
                heroSubtitle: "Медицинские специалисты и медицинское страхование на единой платформе.",
                searchPlaceholder: "Поиск (имя, страховка, район)...",
                allRegions: "Все регионы",
                allDistricts: "Все районы",
                results: "результатов",
                noResults: "Ничего не найдено",
                bookBtn: "Записаться",
                detailBookBtn: "Записаться / Связаться",
                experience: "опыт",
                addressLabel: "Адрес и локация:",
                viewMap: "Посмотреть на Google Карте",
                contactsLabel: "Контакты и соцсети:",
                insuranceLabel: "Принимаемые страховые полисы:",
                aboutEntityLabel: "Подробная информация",
                reviewsLabel: "Отзывы и оценки пациентов",
                writeReviewLabel: "Оставить отзыв и оценку",
                yourName: "Ваше имя",
                yourReview: "Напишите ваш отзыв...",
                sendReview: "Отправить отзыв",
                recommendLabel: "Рекомендуемые",
                joinCatalog: "Регистрация в каталоге",
                aboutMenu: "О нас",
                aboutTitle: "O ShifoTop",
                aboutDesc: "Удобная и надежная медицинская платформа в Узбекистане. Подписывайтесь на наши официальные страницы:",
                aboutTg: "Наш Telegram канал",
                aboutInsta: "Наша страница в Instagram",
                sectionsMenu: "Разделы",
                doctors: "Врачи",
                clinics: "Клиники",
                insurance: "Медицинская страховка",
                pharmacies: "Аптеки",
                medical_store: "Медтовары",
                abroad_treatment: "Лечение за рубежом"
            },
            en: {
                appSubtitle: "National Medical Platform",
                heroBadge: "100% Official Medical Catalog & Insurance",
                heroTitle: "Find the best doctors and clinics in Uzbekistan",
                heroSubtitle: "Verified doctors, clinics, and medical insurance in one place.",
                searchPlaceholder: "Search (name, insurance, district)...",
                allRegions: "All regions",
                allDistricts: "All districts",
                results: "results",
                noResults: "No results found",
                bookBtn: "Book appointment",
                detailBookBtn: "Book / Contact",
                experience: "experience",
                addressLabel: "Address & Location:",
                viewMap: "View on Google Maps",
                contactsLabel: "Contacts & Social Media:",
                insuranceLabel: "Accepted Insurance Policies:",
                aboutEntityLabel: "Detailed overview",
                reviewsLabel: "Patient Reviews & Ratings",
                writeReviewLabel: "Leave a Review & Rating",
                yourName: "Your name",
                yourReview: "Write your review...",
                sendReview: "Submit Review",
                recommendLabel: "Recommended in this category",
                joinCatalog: "Register / Join",
                aboutMenu: "About us",
                aboutTitle: "About ShifoTop",
                aboutDesc: "The most convenient and reliable medical platform in Uzbekistan. Follow our official pages:",
                aboutTg: "Our Telegram channel",
                aboutInsta: "Our Instagram page",
                sectionsMenu: "Categories",
                doctors: "Doctors",
                clinics: "Clinics",
                insurance: "Health Insurance",
                pharmacies: "Pharmacies",
                medical_store: "Medical Supplies",
                abroad_treatment: "Treatment Abroad"
            }
        };

        const tabConfigs = {
            doctors: { icon: 'fa-user-doctor' },
            clinics: { icon: 'fa-hospital' },
            insurance: { icon: 'fa-shield-heart' },
            pharmacies: { icon: 'fa-pills' },
            medical_store: { icon: 'fa-stethoscope' },
            abroad_treatment: { icon: 'fa-globe' }
        };

        const sampleData = {
            doctors: [
                {
                    id: 1,
                    name: { uz: "Dr. Alisher Qodirov", ru: "Др. Алишер Кадыров", en: "Dr. Alisher Kadirov" },
                    specialty: { uz: "Kardiolog-Aritmolog", ru: "Кардиолог-Аритмолог", en: "Cardiologist" },
                    region: "Toshkent sh.",
                    district: "Shayxontohur",
                    exp: { uz: "15 yil", ru: "15 лет", en: "15 years" },
                    phone: "+998 90 123 45 67",
                    insurance: ["Apex Insurance", "Gross", "Alfa Life"],
                    address: { uz: "Navoiy ko'chasi, 21-uy", ru: "ул. Навои, 21", en: "Navoi st, 21" },
                    mapUrl: "https://maps.google.com/?q=Tashkent,Navoiy+street",
                    telegram: "dralisher_kardiolog",
                    instagram: "dr.alisher_cardio",
                    rating: 4.9,
                    bio: {
                        uz: "Toshkent Tibbiyot Akademiyasi bitiruvchisi. Germaniya va Turkiyada malaka oshirgan oliy toifali kardiolog. Yurak-qon tomir kasalliklarini zamonaviy tashxislash bo'yicha mutaxassis.",
                        ru: "Выпускник Ташкентской медицинской академии. Кардиолог высшей категории, стажировавшийся в Германии и Турции.",
                        en: "Graduate of Tashkent Medical Academy. Senior Cardiologist trained in Germany and Turkey."
                    },
                    images: [
                        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700",
                        "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=700",
                        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=700"
                    ],
                    reviews: [
                        { author: "Azizbek R.", text: "Apex sug'urta orqali bepul qabulga kirdim, shifokor juda tajribali ekan.", rating: 5, date: "3 kun oldin" }
                    ]
                },
                {
                    id: 2,
                    name: { uz: "Dr. Malika Umarova", ru: "Др. Малика Умарова", en: "Dr. Malika Umarova" },
                    specialty: { uz: "Pediatr & Bolalar kardiologi", ru: "Педиатр и детский кардиолог", en: "Pediatric Cardiologist" },
                    region: "Toshkent sh.",
                    district: "Yunusobod",
                    exp: { uz: "11 yil", ru: "11 лет", en: "11 years" },
                    phone: "+998 93 456 78 90",
                    insurance: ["Gross Insurance", "Euroasia Insurance"],
                    address: { uz: "Amir Temur shox ko'chasi, 12", ru: "пр. Амира Темура, 12", en: "Amir Temur ave, 12" },
                    mapUrl: "https://maps.google.com/?q=Tashkent,Amir+Temur",
                    telegram: "dr_malika_cardio",
                    instagram: "dr_malika_cardio",
                    rating: 4.8,
                    bio: {
                        uz: "Bolalar salomatligi, EKG va ExoKG bo'yicha yetakchi mutaxassis. Xalqaro anjumanlar ma'ruzachisi.",
                        ru: "Ведущий специалист по детской кардиологии, ЭКГ и ЭхоКГ.",
                        en: "Leading expert in pediatric cardiology, ECG, and echocardiography."
                    },
                    images: [
                        "https://images.unsplash.com/photo-1594824813627-8488e14674d8?w=700",
                        "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700"
                    ],
                    reviews: []
                },
                {
                    id: 3,
                    name: { uz: "Dr. Jasur Karimov", ru: "Др. Жасур Каримов", en: "Dr. Jasur Karimov" },
                    specialty: { uz: "Nevropatolog-Vertebrolog", ru: "Невропатолог-Вертебролог", en: "Neurologist" },
                    region: "Toshkent sh.",
                    district: "Mirzo Ulug'bek",
                    exp: { uz: "9 yil", ru: "9 лет", en: "9 years" },
                    phone: "+998 97 765 43 21",
                    address: { uz: "Mustaqillik shox ko'chasi, 88", ru: "пр. Мустакиллик, 88", en: "Mustaqillik ave, 88" },
                    mapUrl: "https://maps.google.com/?q=Tashkent,Mustaqillik",
                    telegram: "dr_jasur_neuro",
                    instagram: "jasur_karimov_dr",
                    rating: 4.7,
                    bio: { uz: "Bosh og'riqlari, umurtqa pog'onasi churrasi va asab tizimi buzilishlarini kompleks davolash.", ru: "Комплексное лечение головных болей, грыж позвоночника и нарушений нервной системы.", en: "Treatment of spine disorders, migraines, and peripheral nervous system." },
                    images: [
                        "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=700",
                        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=700"
                    ],
                    reviews: []
                },
                {
                    id: 4,
                    name: { uz: "Dr. Nodir Zokirov", ru: "Др. Нодир Закиров", en: "Dr. Nodir Zokirov" },
                    specialty: { uz: "Travmatolog-Ortoped", ru: "Травматолог-Ортопед", en: "Orthopedic Surgeon" },
                    region: "Samarqand",
                    district: "Samarqand sh.",
                    exp: { uz: "14 yil", ru: "14 лет", en: "14 years" },
                    phone: "+998 91 333 22 11",
                    address: { uz: "Registon ko'chasi, 15", ru: "ул. Регистан, 15", en: "Registan st, 15" },
                    mapUrl: "https://maps.google.com/?q=Samarkand",
                    telegram: "dr_nodir_sam",
                    instagram: "dr_nodir_orto",
                    rating: 4.9,
                    bio: { uz: "Bo'g'imlarni artroskopik davolash va protezlash bo'yicha mutaxassis.", ru: "Специалист по артроскопии и эндопротезированию суставов.", en: "Specialist in joint arthroscopy and joint replacement." },
                    images: [
                        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=700",
                        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700"
                    ],
                    reviews: []
                }
            ],
            clinics: [
                {
                    id: 101,
                    name: { uz: "Akfa Medline", ru: "Акфа Медлайн", en: "Akfa Medline" },
                    specialty: { uz: "Ko'p tarmoqli tibbiyot markazi", ru: "Многопрофильный медицинский центр", en: "Multidisciplinary Medical Center" },
                    region: "Toshkent sh.",
                    district: "Olmazor",
                    exp: { uz: "Statsionar 24/7", ru: "Стационар 24/7", en: "Inpatient 24/7" },
                    phone: "+998 71 203 30 03",
                    insurance: ["Apex Insurance", "Gross", "Alfa Life", "Euroasia Insurance"],
                    address: { uz: "Kichik halqa yo'li, 5A", ru: "Малая кольцевая, 5А", en: "Little Ring Road, 5A" },
                    mapUrl: "https://maps.google.com/?q=Akfa+Medline",
                    telegram: "akfamedline_uz",
                    instagram: "akfamedline",
                    rating: 4.9,
                    bio: { uz: "O'rta Osiyodagi eng yirik zamonaviy xususiy tibbiyot markazi va operatsiya bloklari.", ru: "Крупнейший частный медицинский центр в Центральной Азии с передовой хирургией.", en: "Largest modern private medical center with advanced surgery in Central Asia." },
                    images: [
                        "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=700",
                        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=700"
                    ],
                    reviews: []
                },
                {
                    id: 102,
                    name: { uz: "Shox Med Center", ru: "Шох Мед Центр", en: "Shox Med Center" },
                    specialty: { uz: "Diagnostika va jarrohlik statsionari", ru: "Диагностика и хирургический стационар", en: "Diagnostic & Surgical Inpatient" },
                    region: "Toshkent sh.",
                    district: "Yakkasaroy",
                    exp: { uz: "24/7 Statsionar", ru: "24/7 Стационар", en: "24/7 Inpatient" },
                    phone: "+998 71 202 02 03",
                    insurance: ["Apex Insurance", "Gross"],
                    address: { uz: "Shota Rustaveli ko'chasi, 32", ru: "ул. Шота Руставели, 32", en: "Shota Rustaveli st, 32" },
                    mapUrl: "https://maps.google.com/?q=Tashkent,Rustaveli",
                    telegram: "shoxmed_uz",
                    instagram: "shox.med",
                    rating: 4.8,
                    bio: { uz: "Aniq MRT, MSKT diagnostikasi va kam invaziv jarrohlik amaliyotlari.", ru: "Точная диагностика МРТ, МСКТ и малоинвазивная хирургия.", en: "Precise MRI, CT diagnostics and minimally invasive surgery." },
                    images: [
                        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=700",
                        "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=700"
                    ],
                    reviews: []
                }
            ],
            insurance: [
                {
                    id: 501,
                    name: { uz: "Apex Insurance Tibbiy Sug'urta", ru: "Апекс Иншуранс Медстрахование", en: "Apex Medical Insurance" },
                    specialty: { uz: "Ixtiyoriy tibbiy sug'urta (VMS)", ru: "Добровольное медицинское страхование (ДМС)", en: "Voluntary Health Insurance" },
                    region: "Toshkent sh.",
                    district: "Mirobod",
                    exp: { uz: "100+ klinika hamkori", ru: "100+ клиник-партнеров", en: "100+ Partner Clinics" },
                    phone: "+998 71 200 00 20",
                    insurance: ["Polis bo'yicha to'liq qamrov"],
                    address: { uz: "Amir Temur shox ko'chasi, 107B", ru: "пр. Амира Темура, 107Б", en: "Amir Temur ave, 107B" },
                    mapUrl: "https://maps.google.com/?q=Apex+Insurance+Tashkent",
                    telegram: "apexinsurance_uz",
                    instagram: "apexinsurance",
                    rating: 4.9,
                    bio: { 
                        uz: "Akfa Medline, Shox Med va O'zbekistonning 100 dan ortiq eng yaxshi xususiy klinikalarida bepul ko'rik, dori-darmon xarajatlari va statsionarni qoplaydigan tibbiy polislar.",
                        ru: "Медицинские полисы, покрывающие диагностику, стационар и медикаменты в более чем 100 лучших клиниках Узбекистана.",
                        en: "Comprehensive health insurance policies covering medical examinations, hospital stay, and medications across 100+ top clinics."
                    },
                    images: [
                        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=700",
                        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=700"
                    ],
                    reviews: [
                        { author: "Sanjar", text: "Kompaniyamiz xodimlariga oldik, klinikalarda to'lovsiz muammosiz qabul qilishdi.", rating: 5, date: "1 hafta oldin" }
                    ]
                },
                {
                    id: 502,
                    name: { uz: "Gross Insurance Sug'urta Kompaniyasi", ru: "Гросс Иншуранс", en: "Gross Insurance" },
                    specialty: { uz: "Oilaviy va korporativ tibbiy sug'urta", ru: "Семейное и корпоративное страхование", en: "Family & Corporate Health Insurance" },
                    region: "Toshkent sh.",
                    district: "Yakkasaroy",
                    exp: { uz: "24/7 Koll-markaz", ru: "24/7 Колл-центр", en: "24/7 Assistance" },
                    phone: "+998 71 207 00 11",
                    insurance: ["Respublika bo'ylab"],
                    address: { uz: "Kichik Beshyog'och ko'chasi, 126", ru: "ул. Кичик Бешёгоч, 126", en: "Kichik Beshyogoch st, 126" },
                    mapUrl: "https://maps.google.com/?q=Gross+Insurance+Tashkent",
                    telegram: "gross_uz",
                    instagram: "gross.insurance",
                    rating: 4.8,
                    bio: { 
                        uz: "Tez tibbiy yordam, stomatologiya, ambulatoriya va kasalxona xarajatlarini kafolatlovchi qulay tibbiy sug'urta rejalari.",
                        ru: "Программы медицинского страхования: скорая помощь, амбулатория, стоматология и стационарное лечение.",
                        en: "Flexible health insurance programs: emergency care, outpatient, dental, and hospitalization."
                    },
                    images: [
                        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=700",
                        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=700"
                    ],
                    reviews: []
                }
            ],
            pharmacies: [
                {
                    id: 201,
                    name: { uz: "OxyMed Markaziy Dorixona", ru: "ОксиМед Центральная Аптека", en: "OxyMed Central Pharmacy" },
                    specialty: { uz: "Dori vositalari & Yetkazib berish", ru: "Лекарства и доставка", en: "Medicines & Delivery" },
                    region: "Toshkent sh.",
                    district: "Mirobod",
                    exp: { uz: "24/7 ochiq", ru: "Круглосуточно 24/7", en: "Open 24/7" },
                    phone: "+998 71 200 03 03",
                    address: { uz: "Oybek ko'chasi, 28", ru: "ул. Ойбека, 28", en: "Oybek st, 28" },
                    mapUrl: "https://maps.google.com/?q=OxyMed+Tashkent",
                    telegram: "oxymed_uz",
                    instagram: "oxymed.uz",
                    rating: 4.8,
                    bio: { uz: "10 000 dan ortiq sertifikatlangan dori-darmonlar va ekspress yetkazib berish.", ru: "Более 10 000 сертифицированных лекарств и экспресс-доставка.", en: "Over 10,000 certified medicines and express delivery." },
                    images: [
                        "https://images.unsplash.com/photo-1586015555751-63c25aa42d45?w=700"
                    ],
                    reviews: []
                }
            ],
            medical_store: [
                {
                    id: 301,
                    name: { uz: "MedTexnika Ortopediya", ru: "МедТехника Ортопедия", en: "MedTechnics Orthopedics" },
                    specialty: { uz: "Tibbiy uskunalar & Reabilitatsiya", ru: "Медоборудование и реабилитация", en: "Medical Equipment & Rehab" },
                    region: "Toshkent sh.",
                    district: "Chilonzor",
                    exp: { uz: "Rasmiy kafolat", ru: "Официальная гарантия", en: "Official warranty" },
                    phone: "+998 90 987 65 43",
                    address: { uz: "Bunyodkor ko'chasi, 15", ru: "ул. Бунёдкор, 15", en: "Bunyodkor st, 15" },
                    mapUrl: "https://maps.google.com/?q=Chilonzor+Tashkent",
                    telegram: "medtexnika_toshkent",
                    instagram: "medtexnika_uz",
                    rating: 4.8,
                    bio: { uz: "Tonometrlar, aravachalar, ingalyatorlar va ortopediya korsetlari.", ru: "Тонометры, инвалидные коляски, ингаляторы и корсеты.", en: "Blood pressure monitors, wheelchairs, nebulizers and braces." },
                    images: [
                        "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=700"
                    ],
                    reviews: []
                }
            ],
            abroad_treatment: [
                {
                    id: 401,
                    name: { uz: "Acıbadem Healthcare (Turkiya)", ru: "Аджибадем (Турция)", en: "Acıbadem Healthcare (Turkey)" },
                    specialty: { uz: "Onkologiya, Neyroxirurgiya & Transplantatsiya", ru: "Онкология, Нейрохирургия и Transplantatsiya", en: "Oncology, Neurosurgery & Transplantation" },
                    region: { uz: "Xorij", ru: "Зарубежье", en: "Abroad" },
                    district: { uz: "Turkiya", ru: "Турция", en: "Turkey" },
                    exp: { uz: "JCI Akkreditatsiya", ru: "JCI Аккредитация", en: "JCI Accredited" },
                    phone: "+998 95 144 54 44",
                    insurance: ["Xalqaro tibbiy polislar"],
                    address: { uz: "Istanbul (Toshkent vakolatxonasi: Afrosiyob 12)", ru: "Стамбул (Офис в Ташкенте: Афросиаб 12)", en: "Istanbul (Tashkent office: Afrosiyob 12)" },
                    mapUrl: "https://maps.google.com/?q=Acibadem+Istanbul",
                    telegram: "acibadem_uz",
                    instagram: "acibadem.uzbekistan",
                    rating: 5.0,
                    bio: { uz: "Xorijda yuqori aniqlikdagi davolash va murakkab operatsiyalar. Toshkentdan to'liq bepul konsultatsiya va hamrohlik.", ru: "Высокоточное лечение и сложнейшие операции в Турции. Полное бесплатное сопровождение из Ташкента.", en: "High-precision treatment and complex surgeries in Turkey with full local guidance." },
                    images: [
                        "https://images.unsplash.com/photo-1512678080530-7760d81faba6?w=700"
                    ],
                    reviews: []
                }
            ]
        };

        let pendingSubmissions = [];
        let currentBookingTarget = null;

        async function loadApprovedSubmissions() {
            if (!supabaseClient) return;
            const { data, error } = await supabaseClient.from('submissions').select('id,category,payload').eq('status', 'approved');
            if (error) { console.error('Approved listings load failed:', error.message); return; }
            (data || []).forEach(row => {
                if (!sampleData[row.category]) sampleData[row.category] = [];
                if (!sampleData[row.category].some(x => String(x.id) === String(row.id)))
                    sampleData[row.category].push({ ...row.payload, id: row.id, category: row.category, reviews: row.payload.reviews || [] });
            });
        }

        window.onload = async function() {
            if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker unavailable:', err));
            if (window.Telegram?.WebApp) {
                window.Telegram.WebApp.ready();
                window.Telegram.WebApp.expand();
            }
            populateRegionsDropdowns();
            updateLanguageUI();
            await loadApprovedSubmissions();
            renderGrid();

            setTimeout(() => {
                const splash = document.getElementById('appSplashScreen');
                if (splash) {
                    splash.style.opacity = '0';
                    setTimeout(() => {
                        splash.style.display = 'none';
                    }, 500);
                }
            }, 150);
        };

        function populateRegionsDropdowns() {
            const regionSelect = document.getElementById('regionFilter');
            const formRegionSelect = document.getElementById('newItemRegion');
            
            let optionsHtml = `<option value="">${t('allRegions')}</option>`;
            let formOptionsHtml = '';
            
            Object.keys(regionsHierarchy).forEach(reg => {
                optionsHtml += `<option value="${reg}">${reg}</option>`;
                formOptionsHtml += `<option value="${reg}">${reg}</option>`;
            });

            if (regionSelect) regionSelect.innerHTML = optionsHtml;
            if (formRegionSelect) {
                formRegionSelect.innerHTML = formOptionsHtml;
                updateFormDistricts();
            }
        }

        function onRegionSelected() {
            const reg = document.getElementById('regionFilter').value;
            const distSelect = document.getElementById('districtFilter');
            
            if (!reg || !regionsHierarchy[reg] || regionsHierarchy[reg].length === 0) {
                distSelect.classList.add('hidden');
                distSelect.innerHTML = `<option value="">${t('allDistricts')}</option>`;
            } else {
                distSelect.classList.remove('hidden');
                let html = `<option value="">${t('allDistricts')}</option>`;
                regionsHierarchy[reg].forEach(d => {
                    html += `<option value="${d}">${d}</option>`;
                });
                distSelect.innerHTML = html;
            }
            filterData();
        }

        function updateFormDistricts() {
            const reg = document.getElementById('newItemRegion').value;
            const distSelect = document.getElementById('newItemDistrict');
            if (!distSelect) return;

            if (regionsHierarchy[reg]) {
                distSelect.innerHTML = regionsHierarchy[reg].map(d => `<option value="${d}">${d}</option>`).join('');
            }
        }

        function changeLanguage(lang) {
            currentLang = lang;
            document.getElementById('currentLangBadge').innerText = lang.toUpperCase();
            closeLangDropdown();
            updateLanguageUI();
            populateRegionsDropdowns();
            renderGrid();
            switchTab(currentTab);
        }

        function toggleLangDropdown(e) {
            e.stopPropagation();
            const menu = document.getElementById('langDropdownMenu');
            if(menu) menu.classList.toggle('hidden');
        }

        function closeLangDropdown() {
            const menu = document.getElementById('langDropdownMenu');
            if(menu) menu.classList.add('hidden');
        }

        function t(key) {
            return i18n[currentLang][key] || key;
        }

        function getLocalized(obj) {
            return escapeHtml(getLocalizedText(obj));
        }
        function getLocalizedText(obj) {
            if (!obj) return '';
            return typeof obj === 'string' ? obj : (obj[currentLang] || obj.uz || '');
        }
        function safePhone(value) { return String(value || '').replace(/[^0-9+().\- ]/g, ''); }
        function safeHandle(value) { return String(value || '').replace(/^@/, '').replace(/[^a-zA-Z0-9._]/g, ''); }
        function toggleFav(id) {
            const key = String(id);
            favorites = favorites.some(x => String(x) === key) ? favorites.filter(x => String(x) !== key) : [...favorites, key];
            try { localStorage.setItem('shifotop:favorites', JSON.stringify(favorites)); } catch (error) { console.warn('Favorites could not be saved:', error); }
        }
        function onFavoriteButton(event, id) {
            event.stopPropagation();
            toggleFav(id);
            const query = document.getElementById('searchInput')?.value.trim();
            const region = document.getElementById('regionFilter')?.value;
            const district = document.getElementById('districtFilter')?.value;
            if (query || region || district) filterData(); else renderGrid();
        }
        function setAdminImage(src) { const img = document.getElementById('adminModalMainImg'); if (img) img.src = src; }
        function setDetailImage(src) { const img = document.getElementById('modalMainImage'); if (img) img.src = src; }
        function safeMapUrl(value) {
            try { const url = new URL(value || 'https://maps.google.com'); return ['https://maps.google.com','https://www.google.com','https://maps.app.goo.gl'].includes(url.origin) ? url.href : 'https://maps.google.com'; }
            catch { return 'https://maps.google.com'; }
        }

        function escapeHtml(value) {
            return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
        }
        function requireSupabase() {
            if (supabaseClient) return true;
            alert('Supabase sozlanmagan. README-SUPABASE.md dagi ko\'rsatma bo\'yicha URL va anon key kiriting.');
            return false;
        }

        function updateLanguageUI() {
            const tr = i18n[currentLang];
            document.getElementById('lblAppSubtitle').innerText = tr.appSubtitle;
            document.getElementById('heroBadge').innerHTML = `<i class="fa-solid fa-shield-halved text-[11px]"></i> ${tr.heroBadge}`;
            document.getElementById('heroTitle').innerText = tr.heroTitle;
            document.getElementById('heroSubtitle').innerText = tr.heroSubtitle;
            document.getElementById('searchInput').placeholder = tr.searchPlaceholder;
            document.getElementById('lblSectionsMenu').innerText = tr.sectionsMenu;
            document.getElementById('lblJoinCatalog').innerText = tr.joinCatalog;
            document.getElementById('lblAboutMenu').innerText = tr.aboutMenu;
            document.getElementById('optAllDistricts').innerText = tr.allDistricts;
            
            // Biz haqimizda modal tarjimalari
            document.getElementById('lblAboutTitle').innerText = tr.aboutTitle;
            document.getElementById('lblAboutDesc').innerText = tr.aboutDesc;
            document.getElementById('lblAboutTg').innerText = tr.aboutTg;
            document.getElementById('lblAboutInsta').innerText = tr.aboutInsta;

            document.querySelectorAll('.txt-doctors').forEach(el => el.innerText = tr.doctors);
            document.querySelectorAll('.txt-clinics').forEach(el => el.innerText = tr.clinics);
            document.querySelectorAll('.txt-insurance').forEach(el => el.innerText = tr.insurance);
            document.querySelectorAll('.txt-pharmacies').forEach(el => el.innerText = tr.pharmacies);
            document.querySelectorAll('.txt-medical_store').forEach(el => el.innerText = tr.medical_store);
            document.querySelectorAll('.txt-abroad_treatment').forEach(el => el.innerText = tr.abroad_treatment);
        }

        function handleSecretAdminClick() {
            secretClickCount++;
            clearTimeout(secretClickTimer);
            secretClickTimer = setTimeout(() => {
                secretClickCount = 0;
            }, 2000);

            if (secretClickCount === 5) {
                secretClickCount = 0;
                openAdminLoginModal();
            }
        }

        // SOS Modal boshqaruvi
        function openSosModal() {
            const sm = document.getElementById('sosModal');
            if(sm) sm.classList.remove('hidden');
        }
        function closeSosModal() {
            const sm = document.getElementById('sosModal');
            if(sm) sm.classList.add('hidden');
        }

        // AI Chat Modal boshqaruvi
        function openAiModal() {
            const aim = document.getElementById('aiModal');
            if(aim) aim.classList.remove('hidden');
        }
        function closeAiModal() {
            const aim = document.getElementById('aiModal');
            if(aim) aim.classList.add('hidden');
        }

        function handleAiSubmit(e) {
            e.preventDefault();
            const input = document.getElementById('aiInput');
            const query = input.value.trim().toLowerCase();
            if(!query) return;

            const chatContainer = document.getElementById('aiChatMessages');
            
            chatContainer.innerHTML += `
                <div class="flex items-end justify-end gap-2.5">
                    <div class="bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-3.5 rounded-2xl rounded-tr-none max-w-[85%] leading-relaxed shadow-sm">
                        ${escapeHtml(input.value)}
                    </div>
                </div>
            `;
            const userTyped = input.value;
            input.value = '';
            chatContainer.scrollTop = chatContainer.scrollHeight;

            setTimeout(() => {
                let foundResults = [];
                const allCategories = Object.keys(sampleData);

                allCategories.forEach(cat => {
                    sampleData[cat].forEach(item => {
                        const name = getLocalizedText(item.name).toLowerCase();
                        const spec = getLocalizedText(item.specialty).toLowerCase();
                        const reg = (item.region || '').toLowerCase();
                        const dist = (item.district || '').toLowerCase();
                        const insur = (item.insurance || []).join(' ').toLowerCase();

                        if (name.includes(query) || spec.includes(query) || reg.includes(query) || dist.includes(query) || insur.includes(query)) {
                            foundResults.push({ cat, item });
                        }
                    });
                });

                let replyHtml = "";
                if (foundResults.length > 0) {
                    replyHtml = `Sizning so'rovingiz bo'yicha bazamizdan <b>${foundResults.length} ta</b> mos natija topildi:`;
                    replyHtml += `<div class="mt-2.5 space-y-2">`;
                    foundResults.slice(0, 3).forEach(res => {
                        const entityName = getLocalized(res.item.name);
                        const entitySpec = getLocalized(res.item.specialty);
                        replyHtml += `
                            <div onclick="closeAiModal(); openDetailModal('${res.cat}', '${res.item.id}')" class="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-cyan-500/30 cursor-pointer hover:border-cyan-500 transition shadow-xs flex items-center justify-between">
                                <div>
                                    <div class="font-bold text-slate-900 dark:text-white">${entityName}</div>
                                    <div class="text-[10px] text-cyan-600 font-semibold">${entitySpec} • ${escapeHtml(res.item.region)}</div>
                                </div>
                                <span class="text-xs text-cyan-600 font-bold">&rarr;</span>
                            </div>
                        `;
                    });
                    replyHtml += `</div>`;
                } else {
                    replyHtml = `Kechirasiz, "${escapeHtml(userTyped)}" bo'yicha aniq natija topilmadi. Iltimos, boshqa kalit so'z (masalan: <i>kardiolog</i>, <i>klinika</i>, <i>dorixona</i>) yozib ko'ring.`;
                }

                chatContainer.innerHTML += `
                    <div class="flex items-start gap-2.5">
                        <div class="w-7 h-7 bg-gradient-to-tr from-cyan-600 to-blue-600 text-white rounded-xl flex items-center justify-center shrink-0 font-bold text-xs shadow">AI</div>
                        <div class="bg-slate-100 dark:bg-slate-700/70 p-3.5 rounded-2xl rounded-tl-none text-slate-800 dark:text-slate-200 leading-relaxed max-w-[90%] shadow-sm">
                            ${replyHtml}
                        </div>
                    </div>
                `;
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }, 600);
        }

        function openAdminLoginModal() {
            closeAllDropdowns();
            const alm = document.getElementById('adminLoginModal');
            if(alm) alm.classList.remove('hidden');
        }
        function closeAdminLoginModal() { 
            const alm = document.getElementById('adminLoginModal');
            if(alm) alm.classList.add('hidden'); 
        }

                if (new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery') {
            const modal = document.getElementById('passwordRecoveryModal');
            if (modal) modal.classList.remove('hidden');
        }

        async function updateRecoveredPassword(event) {
            event.preventDefault();
            if (!requireSupabase()) return;

            const password = document.getElementById('recoveryPasswordInput').value;
            const confirmation = document.getElementById('recoveryPasswordConfirmInput').value;
            if (password !== confirmation) {
                alert('Ikkala parol bir xil emas. Qayta tekshiring.');
                return;
            }

                       const { data: { session } } = await supabaseClient.auth.getSession();
            if (!session) {
                const recoveryParams = new URLSearchParams(window.location.hash.slice(1));
                const accessToken = recoveryParams.get('access_token');
                const refreshToken = recoveryParams.get('refresh_token');

                if (!accessToken || !refreshToken) {
                    alert('Tiklash havolasi to‘liq emas yoki eskirgan. Yangi xat so‘rang.');
                    return;
                }

                const { error: sessionError } = await supabaseClient.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken
                });

                if (sessionError) {
                    alert('Tiklash sessiyasi ochilmadi: ' + sessionError.message);
                    return;
                }
            }

            const { error } = await supabaseClient.auth.updateUser({ password });
            if (error) {
                alert('Parolni yangilab bo‘lmadi: ' + error.message);
                return;
            }

            await supabaseClient.auth.signOut();
            document.getElementById('recoveryPasswordInput').value = '';
            document.getElementById('recoveryPasswordConfirmInput').value = '';
            document.getElementById('passwordRecoveryModal').classList.add('hidden');
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
            alert('Parol yangilandi. Endi admin oynasiga yangi parol bilan kiring.');
        }

        async function verifyAdminPassword(e) {
            e.preventDefault();
            if (!requireSupabase()) return;
            const email = document.getElementById('adminEmailInput').value.trim();
            const pass = document.getElementById('adminPasswordInput').value;
            const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password: pass });
            if (!error && data.user) {
                const { data: admin, error: adminError } = await supabaseClient.from('app_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
                if (adminError || !admin) {
                    await supabaseClient.auth.signOut();
                    alert('Bu hisob admin sifatida ro‘yxatdan o‘tmagan.');
                    return;
                }
                closeAdminLoginModal();
                document.getElementById('adminPasswordInput').value = '';
                await openAdminPanel();
            } else {
                alert('Email yoki parol noto‘g‘ri.');
            }
        }

        async function openAdminPanel() {
            if (!supabaseClient) return;
            const { data: rows, error } = await supabaseClient.from('submissions').select('id,category,payload,created_at').eq('status', 'pending').order('created_at', { ascending: false });
            if (error) { alert('Arizalarni yuklab bo‘lmadi: ' + error.message); return; }
            pendingSubmissions = (rows || []).map(row => ({ ...row.payload, id: row.id, category: row.category }));
            const container = document.getElementById('pendingListContainer');
            if (pendingSubmissions.length === 0) {
                container.innerHTML = `<p class="text-xs text-slate-400 text-center py-8">Hozircha tekshiruvni kutayotgan arizalar yo'q.</p>`;
            } else {
                container.innerHTML = pendingSubmissions.map((item, index) => {
                    const previewImg = (item.images && item.images.length > 0) ? item.images[0] : "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700";
                    return `
                    <div class="bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-600 flex flex-col justify-between gap-3">
                        <div onclick="openAdminFullDetailModal(${index})" class="cursor-pointer">
                            <div class="flex items-center justify-between mb-2">
                                <span class="text-[10px] font-black px-2.5 py-0.5 bg-cyan-100 text-cyan-800 rounded-md uppercase tracking-wider">${escapeHtml(item.category)}</span>
                                <span class="text-[11px] text-cyan-600 font-bold hover:underline"><i class="fa-solid fa-expand mr-1"></i> To'liq ko'rish (${item.images ? item.images.length : 0} rasm)</span>
                            </div>
                            <div class="flex gap-3 items-center">
                                <img loading="lazy" decoding="async" src="${previewImg}" class="w-13 h-13 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-600">
                                <div class="overflow-hidden">
                                    <h4 class="font-bold text-sm text-slate-900 dark:text-white truncate">${getLocalized(item.name)}</h4>
                                    <p class="text-xs text-cyan-600 font-semibold truncate">${getLocalized(item.specialty)} • ${escapeHtml(item.region)}</p>
                                    <p class="text-[11px] text-slate-400 truncate mt-0.5">${escapeHtml(item.phone)}</p>
                                </div>
                            </div>
                        </div>

                        <div class="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-600">
                            <button onclick="approveSubmission(${index})" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-3 rounded-xl cursor-pointer shadow transition flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-check"></i> E'lon qilish
                            </button>
                            <button onclick="rejectSubmission(${index})" class="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2 px-3 rounded-xl cursor-pointer shadow transition flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-trash"></i> Rad etish
                            </button>
                        </div>
                    </div>
                `}).join('');
            }
            const bookingsContainer = document.getElementById('adminBookingsContainer');
            const { data: bookings, error: bookingError } = await supabaseClient.from('bookings').select('patient_name,phone,item_name,created_at').order('created_at', { ascending: false }).limit(50);
            if (bookingsContainer) {
                bookingsContainer.innerHTML = bookingError
                    ? `<p class="text-xs text-rose-500">Bronlarni yuklab bo‘lmadi.</p>`
                    : (bookings || []).length
                        ? bookings.map(b => `<div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/40 text-xs"><b>${escapeHtml(b.patient_name)}</b> · ${escapeHtml(b.phone)}<div class="text-slate-500 mt-1">${escapeHtml(b.item_name)} · ${escapeHtml(new Date(b.created_at).toLocaleString())}</div></div>`).join('')
                        : `<p class="text-xs text-slate-400">Hozircha murojaatlar yo‘q.</p>`;
            }
            const apm = document.getElementById('adminPanelModal');
            if(apm) apm.classList.remove('hidden');
        }

        function closeAdminPanel() { 
            const apm = document.getElementById('adminPanelModal');
            if(apm) apm.classList.add('hidden'); 
        }
        async function adminSignOut() {
            if (supabaseClient) await supabaseClient.auth.signOut();
            closeAdminPanel();
        }

        function openAdminFullDetailModal(index) {
            const item = pendingSubmissions[index];
            if (!item) return;

            const allImgs = (item.images && item.images.length > 0) ? item.images : ["https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700"];
            const mainImg = allImgs[0];

            const container = document.getElementById('adminFullDetailContent');
            container.innerHTML = `
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
                    <span class="text-xs font-black px-3 py-1 bg-cyan-100 text-cyan-800 rounded-lg uppercase tracking-wider">${escapeHtml(item.category)}</span>
                    <span class="text-xs font-semibold text-slate-400">Moderatsiya arizasi</span>
                </div>

                <div class="flex gap-4 items-center my-4">
                    <img id="adminModalMainImg" src="${escapeHtml(mainImg)}" class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-cyan-600 shrink-0 shadow-md">
                    <div>
                        <h3 class="text-xl font-extrabold text-slate-900 dark:text-white">${getLocalized(item.name)}</h3>
                        <p class="text-xs font-bold text-cyan-600 mt-0.5">${getLocalized(item.specialty)}</p>
                        <p class="text-xs text-slate-400 mt-1"><i class="fa-solid fa-location-dot mr-1 text-cyan-600"></i> ${escapeHtml(item.region)}, ${escapeHtml(item.district || '')} • <b>${getLocalized(item.exp)}</b></p>
                    </div>
                </div>

                <div class="mb-4">
                    <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Yuklangan rasmlar (${allImgs.length}/5)</h5>
                    <div class="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                        ${allImgs.map(img => `
                            <img loading="lazy" decoding="async" src="${escapeHtml(img)}" onclick="setAdminImage(this.src)" class="w-16 h-16 rounded-xl object-cover border-2 border-slate-200 hover:border-cyan-600 cursor-pointer transition shrink-0">
                        `).join('')}
                    </div>
                </div>

                <div class="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-600 mb-5">
                    <div><b>Telefon raqam:</b> <a href="tel:${safePhone(item.phone)}" class="text-cyan-600 font-bold ml-1">${escapeHtml(item.phone)}</a></div>
                    <div><b>Hamkor sug'urtalar:</b> <span class="ml-1 font-bold text-emerald-600">${item.insurance ? item.insurance.map(escapeHtml).join(', ') : 'Kiritilmagan'}</span></div>
                    <div><b>Hudud va tuman:</b> <span class="ml-1">${escapeHtml(item.region)}, ${escapeHtml(item.district || '')}</span></div>
                    <div><b>Aniq manzil:</b> <span class="ml-1">${getLocalized(item.address)}</span></div>
                    <div><b>Telegram / Instagram:</b> <span class="ml-1">${escapeHtml(item.telegram || 'Kiritilmagan')}</span></div>
                    <div class="pt-2 border-t border-slate-200 dark:border-slate-600">
                        <b>Biografiya / Qo'shimcha tavsif:</b>
                        <p class="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700">${getLocalized(item.bio) || "Ma'lumot kiritilmagan"}</p>
                    </div>
                </div>

                <div class="flex gap-3">
                    <button onclick="approveSubmission(${index}); closeAdminFullDetailModal();" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3.5 rounded-xl shadow cursor-pointer transition">
                        <i class="fa-solid fa-check mr-1.5"></i> Saytda e'lon qilish
                    </button>
                    <button onclick="rejectSubmission(${index}); closeAdminFullDetailModal();" class="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-3.5 rounded-xl shadow cursor-pointer transition">
                        <i class="fa-solid fa-trash mr-1.5"></i> Rad etish
                    </button>
                </div>
            `;

            const afm = document.getElementById('adminFullDetailModal');
            if (afm) afm.classList.remove('hidden');
        }

        function closeAdminFullDetailModal() {
            const afm = document.getElementById('adminFullDetailModal');
            if (afm) afm.classList.add('hidden'); 
        }

        async function approveSubmission(index) {
            const item = pendingSubmissions[index];
            if (!item || !supabaseClient) return;
            const { error } = await supabaseClient.from('submissions').update({ status: 'approved' }).eq('id', item.id);
            if (error) { alert('Tasdiqlash amalga oshmadi: ' + error.message); return; }
            if (!sampleData[item.category]) sampleData[item.category] = [];
            sampleData[item.category].unshift(item);
            await openAdminPanel();
            renderGrid();
            alert("Ariza tasdiqlandi va ShifoTop ilovasida e'lon qilindi!");
        }

        async function rejectSubmission(index) {
            if (confirm("Ushbu arizani rad etmoqchimisiz?")) {
                const item = pendingSubmissions[index];
                if (!item || !supabaseClient) return;
                const { error } = await supabaseClient.from('submissions').update({ status: 'rejected' }).eq('id', item.id);
                if (error) { alert('Rad etish amalga oshmadi: ' + error.message); return; }
                await openAdminPanel();
            }
        }

        function openRoleModalFromMenu() {
            closeAllDropdowns();
            const srm = document.getElementById('roleSelectModal');
            if(srm) srm.classList.remove('hidden');
        }

        function skipRoleSelection() {
            const srm = document.getElementById('roleSelectModal');
            if(srm) srm.classList.add('hidden');
        }

        function openRegisterForm(categoryKey, roleKey) {
            skipRoleSelection();
            uploadedImagesBase64 = [];
            updateImagePreview();
            
            document.getElementById('newItemCategory').value = categoryKey;
            document.getElementById('modalFormTitle').innerText = `${t(roleKey)} ${t('joinCatalog')}`;
            
            const aim = document.getElementById('addItemModal');
            if(aim) aim.classList.remove('hidden');
        }

        function closeAddItemModal() {
            const aim = document.getElementById('addItemModal');
            if(aim) aim.classList.add('hidden');
        }

        async function handleImageUpload(e) {
            const files = Array.from(e.target.files);
            if (uploadedImagesBase64.length + files.length > 5) {
                alert("Maksimal 5 tagacha rasm yuklash mumkin!");
                e.target.value = '';
                return;
            }
            for (const file of files) {
                if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
                    alert('Faqat 10 MB gacha bo‘lgan rasm fayllarini tanlang.');
                    continue;
                }
                try {
                    const objectUrl = URL.createObjectURL(file);
                    const image = new Image();
                    image.src = objectUrl;
                    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; });
                    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
                    URL.revokeObjectURL(objectUrl);
                    uploadedImagesBase64.push(canvas.toDataURL('image/jpeg', 0.78));
                    updateImagePreview();
                } catch (error) { alert('Rasmni o‘qib bo‘lmadi. Boshqa rasm tanlang.'); }
            }
            e.target.value = '';
        }

        function updateImagePreview() {
            const container = document.getElementById('imagePreviewContainer');
            const countText = document.getElementById('uploadedCountText');
            if (countText) countText.innerText = `${uploadedImagesBase64.length}/5`;
            
            if (!container) return;
            container.innerHTML = uploadedImagesBase64.map((img, i) => `
                <div class="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-slate-200">
                    <img loading="lazy" decoding="async" src="${img}" class="w-full h-full object-cover">
                    <button type="button" onclick="removeUploadedImage(${i})" class="absolute top-0 right-0 bg-rose-500 text-white w-4 h-4 rounded-bl-lg text-[9px] flex items-center justify-center">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `).join('');
        }

        function removeUploadedImage(index) {
            uploadedImagesBase64.splice(index, 1);
            updateImagePreview();
        }

        async function handleAddItemSubmit(e) {
            e.preventDefault();
            if (!requireSupabase()) return;
            const cat = document.getElementById('newItemCategory').value;
            const name = document.getElementById('newItemName').value;
            const spec = document.getElementById('newItemSpecialty').value;
            const region = document.getElementById('newItemRegion').value;
            const district = document.getElementById('newItemDistrict').value;
            const exp = document.getElementById('newItemExp').value || 'Tajribali';
            const phone = document.getElementById('newItemPhone').value;
            const insurText = document.getElementById('newItemInsurance').value.trim();
            const telegram = document.getElementById('newItemTelegram').value || '';
            const addr = document.getElementById('newItemAddress').value;
            const bio = document.getElementById('newItemBio').value;

            const insuranceList = insurText ? insurText.split(',').map(s => s.trim()) : [];
            const finalImages = uploadedImagesBase64.length > 0 
                ? [...uploadedImagesBase64] 
                : ["https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700"];

            const payload = {
                name: { uz: name, ru: name, en: name },
                specialty: { uz: spec, ru: spec, en: spec },
                region: region,
                district: district,
                exp: { uz: exp, ru: exp, en: exp },
                phone: phone,
                insurance: insuranceList,
                telegram: telegram,
                address: { uz: addr, ru: addr, en: addr },
                mapUrl: `https://maps.google.com/?q=${encodeURIComponent(addr + ' ' + district + ' ' + region)}`,
                rating: 5.0,
                bio: { uz: bio, ru: bio, en: bio },
                images: finalImages,
                reviews: []
            };
            const { error } = await supabaseClient.from('submissions').insert({ category: cat, payload });
            if (error) { alert('Ariza yuborilmadi: ' + error.message); return; }

            closeAddItemModal();
            document.getElementById('addItemForm').reset();
            uploadedImagesBase64 = [];
            alert("Arizangiz adminga yuborildi! Admin tasdiqlagach, ilovada e'lon qilinadi.");
        }

        function renderGrid() {
            const container = document.getElementById('contentGrid');
            if(!container) return;
            const data = sampleData[currentTab] || [];
            const rcb = document.getElementById('resultCountBadge');
            if(rcb) rcb.innerText = `${data.length} ${t('results')}`;

            if (data.length === 0) {
                container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 font-semibold">${t('noResults')}</div>`;
                return;
            }

            container.innerHTML = data.map(item => {
                const mainImg = (item.images && item.images.length > 0) ? item.images[0] : "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700";
                return `
                <div class="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between group">
                    <div onclick="openDetailModal('${currentTab}', '${item.id}')" class="cursor-pointer">
                        <div class="relative overflow-hidden rounded-2xl mb-4 h-48 bg-slate-100 dark:bg-slate-700">
                            <img loading="lazy" decoding="async" src="${escapeHtml(mainImg)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out">
                            
                            <div class="absolute top-3 left-3 flex flex-col gap-1 items-start">
                                ${item.exp ? `<span class="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">${getLocalized(item.exp)}</span>` : ''}
                                ${item.insurance && item.insurance.length > 0 ? `<span class="bg-emerald-600/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1"><i class="fa-solid fa-shield-halved"></i> Sug'urta</span>` : ''}
                            </div>
                            
                            <button type="button" onclick="onFavoriteButton(event, '${item.id}')" aria-label="Saralanganlarga qo‘shish yoki olib tashlash" class="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/90 flex items-center justify-center shadow-sm border border-slate-100/30"><i class="${favorites.some(fav => String(fav) === String(item.id)) ? 'fa-solid text-rose-500' : 'fa-regular text-slate-500'} fa-heart"></i></button>
                            <span class="absolute bottom-3 right-3 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white text-[11px] font-black px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1 border border-slate-100/30">
                                <i class="fa-solid fa-star text-amber-400 text-[10px]"></i> ${Number(item.rating || 5).toFixed(1)}
                            </span>
                        </div>
                        
                        <div class="flex items-center gap-1 text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wide">
                            <span>${getLocalized(item.specialty)}</span>
                            <i class="fa-solid fa-circle-check text-emerald-500 text-[10px] ml-1"></i>
                        </div>
                        
                        <h3 class="font-extrabold text-base text-slate-900 dark:text-white mt-1 group-hover:text-cyan-600 transition-colors line-clamp-1">
                            ${getLocalized(item.name)}
                        </h3>
                        
                        <p class="text-xs text-slate-400 mt-2 flex items-center gap-1.5 truncate">
                            <i class="fa-solid fa-location-dot text-slate-400 text-[11px]"></i> ${getLocalized(item.region)}, ${getLocalized(item.district) || getLocalized(item.address)}
                        </p>
                    </div>

                    <div class="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2">
                        <a href="tel:${safePhone(item.phone)}" class="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-cyan-600 flex items-center gap-1.5">
                            <i class="fa-solid fa-phone text-slate-400 text-[11px]"></i> ${escapeHtml(item.phone)}
                        </a>
                        <button onclick="openBookingModalById('${currentTab}', '${item.id}')" class="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-blue-700 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-sm transition cursor-pointer">
                            ${t('bookBtn')}
                        </button>
                    </div>
                </div>
            `}).join('');
        }

        function filterData() {
            const query = document.getElementById('searchInput').value.toLowerCase();
            const region = document.getElementById('regionFilter').value;
            const district = document.getElementById('districtFilter').value;
            const original = sampleData[currentTab] || [];

            const filtered = original.filter(item => {
                const name = getLocalizedText(item.name).toLowerCase();
                const spec = getLocalizedText(item.specialty).toLowerCase();
                const addr = getLocalized(item.address).toLowerCase();
                const reg = getLocalized(item.region).toLowerCase();
                const dist = getLocalized(item.district).toLowerCase();
                const insur = (item.insurance || []).join(' ').toLowerCase();
                
                const matchesQuery = name.includes(query) || spec.includes(query) || addr.includes(query) || dist.includes(query) || insur.includes(query);
                const matchesRegion = !region || item.region === region;
                const matchesDistrict = !district || item.district === district;

                return matchesQuery && matchesRegion && matchesDistrict;
            });
            
            const container = document.getElementById('contentGrid');
            if(!container) return;
            const rcb = document.getElementById('resultCountBadge');
            if(rcb) rcb.innerText = `${filtered.length} ${t('results')}`;
            
            if (filtered.length === 0) {
                container.innerHTML = `<div class="col-span-full text-center py-12 text-slate-400 font-semibold">${t('noResults')}</div>`;
                return;
            }
            container.innerHTML = filtered.map(item => {
                const mainImg = (item.images && item.images.length > 0) ? item.images[0] : "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700";
                return `
                <div class="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between group">
                    <div onclick="openDetailModal('${currentTab}', '${item.id}')" class="cursor-pointer">
                        <div class="relative overflow-hidden rounded-2xl mb-4 h-48 bg-slate-100 dark:bg-slate-700">
                            <img loading="lazy" decoding="async" src="${escapeHtml(mainImg)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out">
                            <div class="absolute top-3 left-3 flex flex-col gap-1 items-start">
                                ${item.exp ? `<span class="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">${getLocalized(item.exp)}</span>` : ''}
                                ${item.insurance && item.insurance.length > 0 ? `<span class="bg-emerald-600/90 backdrop-blur-md text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm flex items-center gap-1"><i class="fa-solid fa-shield-halved"></i> Sug'urta</span>` : ''}
                            </div>
                            <button type="button" onclick="onFavoriteButton(event, '${item.id}')" aria-label="Saralanganlarga qo‘shish yoki olib tashlash" class="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/90 flex items-center justify-center shadow-sm border border-slate-100/30"><i class="${favorites.some(fav => String(fav) === String(item.id)) ? 'fa-solid text-rose-500' : 'fa-regular text-slate-500'} fa-heart"></i></button>
                            <span class="absolute bottom-3 right-3 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-white text-[11px] font-black px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1 border border-slate-100/30">
                                <i class="fa-solid fa-star text-amber-400 text-[10px]"></i> ${Number(item.rating || 5).toFixed(1)}
                            </span>
                        </div>
                        <div class="flex items-center gap-1 text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wide">
                            <span>${getLocalized(item.specialty)}</span>
                            <i class="fa-solid fa-circle-check text-emerald-500 text-[10px] ml-1"></i>
                        </div>
                        <h3 class="font-extrabold text-base text-slate-900 dark:text-white mt-1 group-hover:text-cyan-600 transition-colors line-clamp-1">
                            ${getLocalized(item.name)}
                        </h3>
                        <p class="text-xs text-slate-400 mt-2 flex items-center gap-1.5 truncate">
                            <i class="fa-solid fa-location-dot text-slate-400 text-[11px]"></i> ${getLocalized(item.region)}, ${getLocalized(item.district) || getLocalized(item.address)}
                        </p>
                    </div>
                    <div class="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">${escapeHtml(item.phone)}</span>
                        <button onclick="openBookingModalById('${currentTab}', '${item.id}')" class="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-blue-700 hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer">${t('bookBtn')}</button>
                    </div>
                </div>
            `}).join('');
        }

        async function openDetailModal(categoryKey, itemId) {
            const list = sampleData[categoryKey] || [];
            const item = list.find(x => String(x.id) === String(itemId));
            if (!item) return;

            if (supabaseClient) {
                const { data: remoteReviews, error } = await supabaseClient.from('reviews').select('author,body,rating,created_at').eq('item_id', String(itemId)).eq('category', categoryKey).order('created_at', { ascending: false });
                if (error) console.error('Reviews load failed:', error.message);
                else item.reviews = (remoteReviews || []).map(r => ({ author: r.author, text: r.body, rating: r.rating, date: new Date(r.created_at).toLocaleDateString() }));
            }

            const recommended = list.filter(x => x.id !== item.id).slice(0, 3);
            const allImages = (item.images && item.images.length > 0) ? item.images : ["https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700"];
            const mainImg = allImages[0];
            const reviewsList = item.reviews || [];

            reviewStarRating = 5;

            const detailContainer = document.getElementById('detailContentContainer');
            detailContainer.innerHTML = `
                <div class="flex flex-col sm:flex-row gap-5 items-start sm:items-center border-b border-slate-100 dark:border-slate-700 pb-6">
                    <img id="modalMainImage" src="${escapeHtml(mainImg)}" class="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shadow-md border-2 border-slate-100 dark:border-slate-700 shrink-0">
                    <div class="flex-grow">
                        <div class="flex items-center gap-2">
                            <span class="text-[11px] font-black px-2.5 py-0.5 bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 rounded-lg uppercase tracking-wide">
                                ${getLocalized(item.specialty)}
                            </span>
                            <span class="text-xs font-black text-amber-500 flex items-center gap-1">
                                <i class="fa-solid fa-star"></i> ${Number(item.rating || 5).toFixed(1)}
                            </span>
                        </div>
                        <h2 class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5">${getLocalized(item.name)}</h2>
                        <p class="text-xs text-slate-400 mt-1 flex items-center gap-2">
                            <span><i class="fa-solid fa-briefcase text-cyan-600 mr-1"></i> <b>${getLocalized(item.exp)}</b></span>
                            <span>•</span>
                            <span><i class="fa-solid fa-city text-cyan-600 mr-1"></i> ${getLocalized(item.region)}, ${getLocalized(item.district) || ''}</span>
                        </p>
                    </div>
                </div>

                ${item.insurance && item.insurance.length > 0 ? `
                    <div class="mt-4 p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200/70 dark:border-emerald-800/40">
                        <div class="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1.5">
                            <i class="fa-solid fa-shield-heart text-emerald-600"></i> ${t('insuranceLabel')}
                        </div>
                        <div class="flex flex-wrap gap-1.5">
                            ${item.insurance.map(ins => `<span class="bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold px-2.5 py-1 rounded-lg border border-emerald-200/80 dark:border-emerald-700 shadow-xs">${escapeHtml(ins)}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}

                ${allImages.length > 1 ? `
                    <div class="mt-4">
                        <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Rasmlar galereyasi (${allImages.length})</h4>
                        <div class="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                            ${allImages.map(img => `
                                <img loading="lazy" decoding="async" src="${escapeHtml(img)}" onclick="setDetailImage(this.src)" class="w-16 h-16 rounded-xl object-cover border-2 border-transparent hover:border-cyan-600 cursor-pointer transition shrink-0 shadow-sm">
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="my-5">
                    <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">${t('aboutEntityLabel')}</h4>
                    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-700/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                        ${getLocalized(item.bio)}
                    </p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                    <div class="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-100 dark:border-slate-700">
                        <div class="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                            <i class="fa-solid fa-location-dot text-cyan-600"></i> ${t('addressLabel')}
                        </div>
                        <p class="text-xs text-slate-500 dark:text-slate-400">${getLocalized(item.region)}, ${getLocalized(item.district) || ''}, ${getLocalized(item.address)}</p>
                        <a href="${safeMapUrl(item.mapUrl)}" target="_blank" class="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 dark:text-cyan-400 mt-2 hover:underline">
                            <i class="fa-solid fa-map-location-dot"></i> ${t('viewMap')}
                        </a>
                    </div>

                    <div class="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-2">
                        <div class="text-xs font-bold text-slate-900 dark:text-white mb-1">${t('contactsLabel')}</div>
                        <div class="flex items-center justify-between text-xs">
                            <a href="tel:${safePhone(item.phone)}" class="font-bold text-cyan-600 flex items-center gap-1.5">
                                <i class="fa-solid fa-phone text-emerald-500"></i> ${escapeHtml(item.phone)}
                            </a>
                        </div>
                        <div class="flex gap-2 pt-1">
                            ${item.telegram ? `
                                <a href="https://t.me/${safeHandle(item.telegram)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-1.5 px-3 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition">
                                    <i class="fa-brands fa-telegram text-sm"></i> Telegram
                                </a>
                            ` : ''}
                            ${item.instagram ? `
                                <a href="https://instagram.com/${safeHandle(item.instagram)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-1.5 px-3 bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition">
                                    <i class="fa-brands fa-instagram text-sm"></i> Instagram
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>

                <div class="mb-6">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-comments text-cyan-600"></i> ${t('reviewsLabel')} (${reviewsList.length})
                        </h4>
                    </div>

                    <div class="space-y-2 max-h-40 overflow-y-auto pr-1 mb-3" id="reviewsContainer">
                        ${reviewsList.length > 0 ? reviewsList.map(r => `
                            <div class="p-3 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700">
                                <div class="flex items-center justify-between">
                                    <span class="text-xs font-bold text-slate-800 dark:text-white">${escapeHtml(r.author)}</span>
                                    <span class="text-[10px] text-slate-400">${escapeHtml(r.date)}</span>
                                </div>
                                <div class="text-amber-400 text-[10px] my-0.5">
                                    ${'<i class="fa-solid fa-star"></i>'.repeat(r.rating || 5)}
                                </div>
                                <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${escapeHtml(r.text)}</p>
                            </div>
                        `).join('') : `<p class="text-xs text-slate-400 italic">Hozircha fikrlar mavjud emas.</p>`}
                    </div>

                    <div class="p-4 bg-slate-50 dark:bg-slate-700/40 rounded-2xl border border-slate-200/70 dark:border-slate-600">
                        <div class="text-xs font-bold mb-2 flex items-center justify-between text-slate-800 dark:text-slate-200">
                            <span>${t('writeReviewLabel')}</span>
                            <div class="flex gap-1 text-amber-400 cursor-pointer" id="starRatingContainer">
                                <i class="fa-solid fa-star" onclick="setRating(1)"></i>
                                <i class="fa-solid fa-star" onclick="setRating(2)"></i>
                                <i class="fa-solid fa-star" onclick="setRating(3)"></i>
                                <i class="fa-solid fa-star" onclick="setRating(4)"></i>
                                <i class="fa-solid fa-star" onclick="setRating(5)"></i>
                            </div>
                        </div>
                        <input type="text" id="reviewAuthorInput" placeholder="${t('yourName')}" class="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-xs mb-2 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
                        <textarea id="reviewTextInput" rows="2" placeholder="${t('yourReview')}" class="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-xs dark:text-white mb-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
                        <button onclick="submitReview('${categoryKey}', '${item.id}')" class="w-full bg-gradient-to-r from-cyan-600 to-blue-700 text-white text-xs font-bold py-2.5 rounded-xl shadow cursor-pointer transition">
                            ${t('sendReview')}
                        </button>
                    </div>
                </div>

                <button onclick="closeDetailModal(); openBookingModalById('${categoryKey}', '${item.id}')" class="w-full bg-gradient-to-r from-cyan-600 to-blue-700 hover:opacity-95 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-cyan-600/25 transition mb-6 cursor-pointer">
                    <i class="fa-solid fa-calendar-check mr-2"></i> ${t('detailBookBtn')}
                </button>

                ${recommended.length > 0 ? `
                    <div class="border-t border-slate-100 dark:border-slate-700 pt-5">
                        <h4 class="text-sm font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                            <i class="fa-solid fa-thumbs-up text-cyan-600"></i> ${t('recommendLabel')}
                        </h4>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            ${recommended.map(rec => {
                                const recImg = (rec.images && rec.images.length > 0) ? rec.images[0] : "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700";
                                return `
                                <div onclick="openDetailModal('${categoryKey}', '${rec.id}')" class="p-3 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-700/30 hover:border-cyan-500 transition cursor-pointer flex flex-col justify-between">
                                    <div>
                                        <img loading="lazy" decoding="async" src="${recImg}" class="w-full h-24 object-cover rounded-xl mb-2">
                                        <h5 class="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">${getLocalized(rec.name)}</h5>
                                        <p class="text-[11px] text-cyan-600 font-semibold line-clamp-1">${getLocalized(rec.specialty)}</p>
                                        <p class="text-[10px] text-slate-400 mt-0.5"><i class="fa-solid fa-briefcase"></i> ${getLocalized(rec.exp)}</p>
                                    </div>
                                    <div class="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-600 flex items-center justify-between text-[11px]">
                                        <span class="text-amber-500 font-bold"><i class="fa-solid fa-star text-[9px]"></i> ${Number(rec.rating || 5).toFixed(1)}</span>
                                        <span class="text-cyan-600 font-bold hover:underline">&rarr;</span>
                                    </div>
                                </div>
                            `}).join('')}
                        </div>
                    </div>
                ` : ''}
            `;

            const dm = document.getElementById('detailModal');
            if(dm) dm.classList.remove('hidden');
        }

        function setRating(val) {
            reviewStarRating = val;
            const container = document.getElementById('starRatingContainer');
            if (!container) return;
            const stars = container.querySelectorAll('i');
            stars.forEach((s, idx) => {
                if (idx < val) {
                    s.className = "fa-solid fa-star text-amber-400";
                } else {
                    s.className = "fa-regular fa-star text-slate-300";
                }
            });
        }

        async function submitReview(categoryKey, itemId) {
            const author = document.getElementById('reviewAuthorInput').value.trim();
            const text = document.getElementById('reviewTextInput').value.trim();
            if (!author || !text) {
                alert("Iltimos, ismingiz va fikringizni yozing!");
                return;
            }

            const list = sampleData[categoryKey] || [];
            const item = list.find(x => String(x.id) === String(itemId));
            if (!item) return;

            if (supabaseClient) {
                const { error } = await supabaseClient.from('reviews').insert({ item_id: String(itemId), category: categoryKey, author, body: text, rating: reviewStarRating });
                if (error) { alert('Fikr yuborilmadi: ' + error.message); return; }
            } else if (!requireSupabase()) return;

            if (!item.reviews) item.reviews = [];
            item.reviews.unshift({
                author,
                text,
                rating: reviewStarRating,
                date: "Hozirgina"
            });

            const totalRating = item.reviews.reduce((acc, cur) => acc + (cur.rating || 5), 0);
            item.rating = (totalRating / item.reviews.length).toFixed(1);

            alert("Fikringiz muvaffaqiyatli qabul qilindi!");
            openDetailModal(categoryKey, itemId);
            renderGrid();
        }

        function closeDetailModal() {
            const dm = document.getElementById('detailModal');
            if(dm) dm.classList.add('hidden');
        }

        function switchTab(tab) {
            currentTab = tab;
            const cfg = tabConfigs[tab] || { icon: 'fa-user-doctor' };

            const stt = document.getElementById('sectionTitleText');
            if(stt) stt.innerText = t(tab);
            const sIcon = document.getElementById('sectionIcon');
            if(sIcon) sIcon.className = `fa-solid ${cfg.icon} text-cyan-600`;

            renderGrid();
            closeAllDropdowns();
        }

        function toggleMenuDropdown(e) { e.stopPropagation(); document.getElementById('menuDropdown').classList.toggle('hidden'); }
        function closeAllDropdowns() { 
            const md = document.getElementById('menuDropdown'); 
            if(md) md.classList.add('hidden');
            const ld = document.getElementById('langDropdownMenu');
            if(ld) ld.classList.add('hidden');
        }
        function toggleDarkMode() { document.documentElement.classList.toggle('dark'); }
        function closeAboutModal() { const am = document.getElementById('aboutModal'); if(am) am.classList.add('hidden'); }
        function openAboutModal() { closeAllDropdowns(); const am = document.getElementById('aboutModal'); if(am) am.classList.remove('hidden'); }
        
        function openBookingModal(name, itemId = null) { 
            currentBookingTarget = itemId ? String(itemId) : null;
            const bin = document.getElementById('bookingItemName');
            if(bin) bin.innerText = name; 
            const bm = document.getElementById('bookingModal');
            if(bm) bm.classList.remove('hidden'); 
        }
        function closeBookingModal() { 
            const bm = document.getElementById('bookingModal');
            if(bm) bm.classList.add('hidden'); 
        }
        async function submitBooking(e) {
            e.preventDefault();
            if (!requireSupabase()) return;
            const name = document.getElementById('bookingInputName').value.trim();
            const phone = document.getElementById('bookingInputPhone').value.trim();
            const { error } = await supabaseClient.from('bookings').insert({ patient_name: name, phone, item_id: currentBookingTarget, item_name: document.getElementById('bookingItemName').innerText });
            if (error) { alert('Bron yuborilmadi: ' + error.message); return; }
            closeBookingModal();
            document.querySelector('#bookingModal form').reset();
            alert('Murojaatingiz qabul qilindi.');
        }
        function openBookingModalById(category, id) {
            const item = (sampleData[category] || []).find(x => String(x.id) === String(id));
            if (item) openBookingModal(getLocalizedText(item.name), item.id);
        }

        function openFavoritesModal() {
            const list = document.getElementById('favoritesList');
            if(!list) return;
            if (favorites.length === 0) {
                list.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">Saralanganlar ro'yxati bo'sh</p>`;
            } else {
                const allItems = [].concat(...Object.values(sampleData));
                list.innerHTML = favorites.map(id => {
                    const item = allItems.find(x => String(x.id) === String(id));
                    return item ? `<div class="p-3 bg-white dark:bg-slate-700 rounded-xl text-xs font-bold flex justify-between items-center border border-slate-200 dark:border-slate-600 shadow-sm">
                        <span>${getLocalized(item.name)}</span>
                        <button onclick="toggleFav('${item.id}'); openFavoritesModal();" class="text-rose-500 cursor-pointer"><i class="fa-solid fa-trash"></i></button>
                    </div>` : '';
                }).join('');
            }
            const fm = document.getElementById('favoritesModal');
            if(fm) fm.classList.remove('hidden');
        }
        function closeFavoritesModal() { 
            const fm = document.getElementById('favoritesModal');
            if(fm) fm.classList.add('hidden'); 
        }
    

// Consistent keyboard dismissal for the topmost open dialog.
// Reuses the same close actions as the visible X buttons.
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const dialogs = [
        ['adminFullDetailModal', 'closeAdminFullDetailModal'],
        ['bookingModal', 'closeBookingModal'],
        ['detailModal', 'closeDetailModal'],
        ['favoritesModal', 'closeFavoritesModal'],
        ['aiModal', 'closeAiModal'],
        ['sosModal', 'closeSosModal'],
        ['aboutModal', 'closeAboutModal'],
        ['adminLoginModal', 'closeAdminLoginModal']
    ];
    for (const [id, closeName] of dialogs) {
        const dialog = document.getElementById(id);
        if (dialog && !dialog.classList.contains('hidden') && typeof window[closeName] === 'function') {
            window[closeName]();
            event.preventDefault();
            break;
        }
    }
});
