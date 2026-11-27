import type { Language } from '../types/car.ts';

export interface TranslationPack {
  brand: string;
  motto: string;
  heroTitle: string;
  heroSubtitle: string;
  nav: {
    identify: string;
    catalog: string;
    compare: string;
    history: string;
    admin: string;
    cta: string;
  };
  theme: {
    dark: string;
    light: string;
  };
  upload: {
    title: string;
    subtitle: string;
    formatsHint: string;
    browseBtn: string;
    galleryHint: string;
    replaceBtn: string;
    removeBtn: string;
    addMoreBtn: string;
    identifyBtn: string;
    identifyAllBtn: string;
    analyzing: string;
    analyzingSub: string;
    samplesTitle: string;
    privacyNote: string;
    queueTitle: string;
    maintenanceTitle: string;
    maintenanceDesc: string;
    fileTooLarge: string;
    invalidFormat: string;
  };
  result: {
    header: string;
    unknown: string;
    disclaimer: string;
    qualityWarningTitle: string;
    nonVehicleTitle: string;
    fields: {
      manufacturer: string;
      brand: string;
      model: string;
      generation: string;
      productionYear: string;
      bodyType: string;
      trim: string;
      engine: string;
      fuelType: string;
      transmission: string;
      drivetrain: string;
      color: string;
      faceliftStatus: string;
      confidenceScore: string;
    };
    candidatesTitle: string;
    designElementsTitle: string;
    overviewTitle: string;
    catalogVerified: string;
    faceliftGuide: string;
    actions: {
      savePdf: string;
      copyResult: string;
      copied: string;
      compare: string;
      addedToCompare: string;
    };
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allBrands: string;
    empty: string;
    years: string;
    visualCues: string;
    faceliftNotes: string;
    specs: string;
    compareBtn: string;
    closeBtn: string;
  };
  compare: {
    title: string;
    subtitle: string;
    addSlot: string;
    selectVehicle: string;
    clearAll: string;
    emptyTitle: string;
    emptyDesc: string;
    goToCatalog: string;
    rows: {
      brand: string;
      model: string;
      generation: string;
      years: string;
      bodyType: string;
      engines: string;
      transmission: string;
      drivetrain: string;
      fuelType: string;
      facelift: string;
    };
  };
  history: {
    title: string;
    subtitle: string;
    clearAll: string;
    emptyTitle: string;
    emptyDesc: string;
    viewResult: string;
    deleteBtn: string;
    privacyBanner: string;
  };
  admin: {
    title: string;
    subtitle: string;
    loginTitle: string;
    loginDesc: string;
    setupTitle: string;
    setupDesc: string;
    passcodePlaceholder: string;
    confirmPlaceholder: string;
    loginBtn: string;
    setupBtn: string;
    logoutBtn: string;
    tabs: {
      overview: string;
      database: string;
      logs: string;
      users: string;
      settings: string;
    };
    stats: {
      totalAnalyses: string;
      activeUsers: string;
      successRate: string;
      avgConfidence: string;
      avgLatency: string;
      catalogSize: string;
      topBrands: string;
      topGenerations: string;
      apiStatus: string;
      testAiBtn: string;
      testingAi: string;
    };
    dbForm: {
      addBtn: string;
      brand: string;
      model: string;
      generation: string;
      years: string;
      bodyTypes: string;
      engines: string;
      visualCues: string;
      overview: string;
      saveBtn: string;
      deleteBtn: string;
    };
    logs: {
      all: string;
      success: string;
      issues: string;
      empty: string;
    };
    users: {
      addUser: string;
      name: string;
      email: string;
      role: string;
      status: string;
      analyses: string;
      toggleStatus: string;
    };
    settings: {
      maxUploadMb: string;
      confidenceThreshold: string;
      maintenanceMode: string;
      defaultLanguage: string;
      saveSettings: string;
      saved: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  uz: {
    brand: 'CAR AI',
    motto: 'ONE IMAGE. ONE CAR. POWERFUL AI.',
    heroTitle: 'Avtomobilni bitta rasmdan aniq avlodigacha aniqlang',
    heroSubtitle:
      'Faralar, radiator panjarasi, bamper va kuzov chiziqlarini tahlil qilib, nafaqat marka va modelni, balki aniq shassi avlodini ham aniqlaymiz.',
    nav: {
      identify: 'Aniqlash',
      catalog: 'Katalog',
      compare: 'Taqqoslash',
      history: 'Tarix',
      admin: 'Admin',
      cta: 'Rasm yuklash',
    },
    theme: {
      dark: 'Tungi',
      light: 'Yorug‘',
    },
    upload: {
      title: 'Avtomobil rasmini yuklang',
      subtitle: 'Rasmni shu yerga sudrab tashlang yoki qurilmadan tanlang',
      formatsHint: 'Qo‘llab-quvvatlanadigan formatlar: JPG, JPEG, PNG, WEBP',
      browseBtn: 'Fayl tanlash',
      galleryHint: 'Telefon galereyasidan yoki kompyuterdan tanlang',
      replaceBtn: 'Almashtirish',
      removeBtn: 'O‘chirish',
      addMoreBtn: 'Yana rasm qo‘shish',
      identifyBtn: 'IDENTIFY MY CAR',
      identifyAllBtn: 'Barchasini alohida tahlil qilish',
      analyzing: 'Sun’iy intellekt tahlil qilmoqda...',
      analyzingSub: 'Faralar, panjara, kuzov geometriyasi va shassi avlodi tekshirilmoqda',
      samplesTitle: 'Sinov uchun namuna avtomobillar',
      privacyNote: 'Yuklangan rasmlar faqat xotirada tahlil qilinadi va serverda ruxsatsiz saqlanmaydi.',
      queueTitle: 'Yuklangan rasmlar navbati',
      maintenanceTitle: 'Texnik xizmat rejimi yoqilgan',
      maintenanceDesc: 'Hozirda AI tahlil tizimi yangilanmoqda. Birozdan so‘ng qayta urinib ko‘ring.',
      fileTooLarge: 'Fayl hajmi ruxsat etilgan chegaradan katta',
      invalidFormat: 'Faqat JPG, JPEG, PNG va WEBP formatidagi rasmlar qabul qilinadi.',
    },
    result: {
      header: 'CAR IDENTIFICATION RESULT',
      unknown: 'Noma’lum',
      disclaimer:
        'Bu foiz kafolatlangan aniqlik emas, sun’iy intellekt modelining taxminiy ishonch ko‘rsatkichidir.',
      qualityWarningTitle: 'Tasvir sifati bo‘yicha ogohlantirish',
      nonVehicleTitle: 'Rasmda avtomobil aniq topilmadi',
      fields: {
        manufacturer: 'Ishlab chiqaruvchi',
        brand: 'Marka',
        model: 'Model',
        generation: 'Avlod (Shassi)',
        productionYear: 'Ishlab chiqarilgan yil',
        bodyType: 'Kuzov turi',
        trim: 'Komplektatsiya',
        engine: 'Dvigatel',
        fuelType: 'Yoqilg‘i turi',
        transmission: 'Uzatmalar qutisi',
        drivetrain: 'Uzatma (Drive)',
        color: 'Rangi',
        faceliftStatus: 'Restyling holati',
        confidenceScore: 'Ishonchlilik darajasi',
      },
      candidatesTitle: 'Ehtimoliy natijalar reytingi',
      designElementsTitle: 'Aniqlangan vizual dizayn elementlari',
      overviewTitle: 'Avtomobil haqida batafsil ma’lumot',
      catalogVerified: 'Katalog bazasi bilan tasdiqlandi',
      faceliftGuide: 'Restyling va avlod farqlari',
      actions: {
        savePdf: 'PDF saqlash',
        copyResult: 'Nusxalash',
        copied: 'Nusxalandi',
        compare: 'Taqqoslashga qo‘shish',
        addedToCompare: 'Taqqoslashga qo‘shildi',
      },
    },
    catalog: {
      title: 'Ommabop avtomobillar va avlodlar katalogi',
      subtitle: 'Shassi kodlari, ishlab chiqarish yillari va vizual farqlash belgilari bo‘yicha qidiring',
      searchPlaceholder: 'Marka, model yoki avlod kodi (masalan: W213, G30, Land Cruiser)...',
      allBrands: 'Barchasi',
      empty: 'Qidiruv bo‘yicha avtomobil topilmadi.',
      years: 'Yillar',
      visualCues: 'Vizual aniqlash belgilari',
      faceliftNotes: 'Restyling xususiyatlari',
      specs: 'Texnik asoslar',
      compareBtn: 'Taqqoslash',
      closeBtn: 'Yopish',
    },
    compare: {
      title: 'Avtomobillarni o‘zaro taqqoslash',
      subtitle: 'Turli avlodlar va modellarning texnik hamda vizual farqlarini yonma-yon ko‘ring',
      addSlot: 'Katalogdan qo‘shish',
      selectVehicle: 'Avtomobilni tanlang...',
      clearAll: 'Tozalash',
      emptyTitle: 'Taqqoslash ro‘yxati bo‘sh',
      emptyDesc: 'Tahlil natijalaridan yoki katalogdan kamida 2 ta avtomobilni tanlang.',
      goToCatalog: 'Katalogga o‘tish',
      rows: {
        brand: 'Marka',
        model: 'Model',
        generation: 'Avlod',
        years: 'Ishlab chiqarilgan yillar',
        bodyType: 'Kuzov turi',
        engines: 'Dvigatellar',
        transmission: 'Uzatmalar qutisi',
        drivetrain: 'Uzatma',
        fuelType: 'Yoqilg‘i turi',
        facelift: 'Restyling izohlari',
      },
    },
    history: {
      title: 'Oldingi tahlillar tarixi',
      subtitle: 'Aniqlangan avtomobillar bo‘yicha saqlangan tahlil yozuvlari',
      clearAll: 'Tarixni tozalash',
      emptyTitle: 'Tahlillar tarixi hozircha bo‘sh',
      emptyDesc: 'Birinchi avtomobil rasmini yuklab tahlil qilganingizda natija shu yerda saqlanadi.',
      viewResult: 'Natijani ochish',
      deleteBtn: 'O‘chirish',
      privacyBanner: 'Maxfiylik himoyasi: tarixda faqat tahlil natijalari saqlanadi, foydalanuvchi rasmlari serverda saqlanmaydi.',
    },
    admin: {
      title: 'Administrator boshqaruv paneli',
      subtitle: 'Statistika, avtomobillar ma’lumotlar bazasi, AI loglar va tizim sozlamalari',
      loginTitle: 'Administrator kirishi',
      loginDesc: 'Boshqaruv paneliga kirish uchun administrator parolini kiriting.',
      setupTitle: 'Birinchi marta administrator parolini sozlash',
      setupDesc: 'Server uchun administrator parolini o‘rnating (kamida 6 ta belgi). Bu amal faqat bir marta bajariladi.',
      passcodePlaceholder: 'Administrator paroli',
      confirmPlaceholder: 'Parolni tasdiqlang',
      loginBtn: 'Kirish',
      setupBtn: 'Parolni saqlash va kirish',
      logoutBtn: 'Chiqish',
      tabs: {
        overview: 'Statistika',
        database: 'Mashinalar bazasi',
        logs: 'AI va xatolik loglari',
        users: 'Foydalanuvchilar',
        settings: 'Sozlamalar',
      },
      stats: {
        totalAnalyses: 'Jami tahlillar',
        activeUsers: 'Faol foydalanuvchilar',
        successRate: 'Muvaffaqiyat darajasi',
        avgConfidence: 'O‘rtacha ishonch',
        avgLatency: 'O‘rtacha javob vaqti',
        catalogSize: 'Baza yozuvlari',
        topBrands: 'Eng ko‘p aniqlangan markalar',
        topGenerations: 'Eng ko‘p aniqlangan avlodlar',
        apiStatus: 'Gemini Vision API holati',
        testAiBtn: 'API aloqasini tekshirish',
        testingAi: 'Tekshirilmoqda...',
      },
      dbForm: {
        addBtn: 'Yangi avlod qo‘shish',
        brand: 'Marka',
        model: 'Model',
        generation: 'Avlod kodi',
        years: 'Yillar',
        bodyTypes: 'Kuzov turlari (vergul bilan)',
        engines: 'Dvigatellar (vergul bilan)',
        visualCues: 'Vizual belgilar (vergul bilan)',
        overview: 'Qisqacha ma’lumot',
        saveBtn: 'Bazaga saqlash',
        deleteBtn: 'O‘chirish',
      },
      logs: {
        all: 'Barchasi',
        success: 'Muvaffaqiyatli',
        issues: 'Ogohlantirish va xatolar',
        empty: 'Loglar hali mavjud emas.',
      },
      users: {
        addUser: 'Foydalanuvchi qo‘shish',
        name: 'Ism',
        email: 'Email',
        role: 'Rol',
        status: 'Holat',
        analyses: 'Tahlillar',
        toggleStatus: 'Holatni o‘zgartirish',
      },
      settings: {
        maxUploadMb: 'Maksimal rasm hajmi (MB)',
        confidenceThreshold: 'Past ishonch ogohlantirish chegarasi (%)',
        maintenanceMode: 'Texnik xizmat rejimi',
        defaultLanguage: 'Asosiy til',
        saveSettings: 'Sozlamalarni saqlash',
        saved: 'Sozlamalar saqlandi',
      },
    },
  },
  ru: {
    brand: 'CAR AI',
    motto: 'ONE IMAGE. ONE CAR. POWERFUL AI.',
    heroTitle: 'Определите автомобиль и его точное поколение по одному фото',
    heroSubtitle:
      'ИИ анализирует оптику, решётку радиатора, бампер и линии кузова, распознавая не только марку и модель, но и точный индекс кузова.',
    nav: {
      identify: 'Распознать',
      catalog: 'Каталог',
      compare: 'Сравнение',
      history: 'История',
      admin: 'Админ',
      cta: 'Загрузить фото',
    },
    theme: {
      dark: 'Тёмная',
      light: 'Светлая',
    },
    upload: {
      title: 'Загрузите фотографию автомобиля',
      subtitle: 'Перетащите изображение сюда или выберите файл с устройства',
      formatsHint: 'Поддерживаемые форматы: JPG, JPEG, PNG, WEBP',
      browseBtn: 'Выбрать файл',
      galleryHint: 'Выберите из галереи телефона или на компьютере',
      replaceBtn: 'Заменить',
      removeBtn: 'Удалить',
      addMoreBtn: 'Добавить фото',
      identifyBtn: 'IDENTIFY MY CAR',
      identifyAllBtn: 'Анализировать все по очереди',
      analyzing: 'ИИ выполняет глубокий анализ...',
      analyzingSub: 'Распознавание фар, решётки радиатора, пропорций и кода поколения',
      samplesTitle: 'Примеры автомобилей для теста',
      privacyNote: 'Изображения обрабатываются в памяти и не сохраняются на сервере без разрешения.',
      queueTitle: 'Очередь загруженных фото',
      maintenanceTitle: 'Режим обслуживания',
      maintenanceDesc: 'Система распознавания временно обновляется. Попробуйте чуть позже.',
      fileTooLarge: 'Размер файла превышает допустимый лимит',
      invalidFormat: 'Поддерживаются только изображения JPG, JPEG, PNG и WEBP.',
    },
    result: {
      header: 'CAR IDENTIFICATION RESULT',
      unknown: 'Неизвестно',
      disclaimer:
        'Проценты отражают расчётную уверенность модели, а не гарантированную точность.',
      qualityWarningTitle: 'Предупреждение о качестве снимка',
      nonVehicleTitle: 'Автомобиль на снимке не обнаружен',
      fields: {
        manufacturer: 'Производитель',
        brand: 'Марка',
        model: 'Модель',
        generation: 'Поколение (Кузов)',
        productionYear: 'Годы выпуска',
        bodyType: 'Тип кузова',
        trim: 'Комплектация',
        engine: 'Двигатель',
        fuelType: 'Тип топлива',
        transmission: 'Коробка передач',
        drivetrain: 'Привод',
        color: 'Цвет',
        faceliftStatus: 'Рестайлинг',
        confidenceScore: 'Уровень уверенности',
      },
      candidatesTitle: 'Вероятные варианты',
      designElementsTitle: 'Распознанные элементы дизайна',
      overviewTitle: 'Подробная информация об автомобиле',
      catalogVerified: 'Подтверждено по базе каталога',
      faceliftGuide: 'Особенности рестайлинга',
      actions: {
        savePdf: 'Скачать PDF',
        copyResult: 'Копировать',
        copied: 'Скопировано',
        compare: 'Сравнить',
        addedToCompare: 'Добавлено к сравнению',
      },
    },
    catalog: {
      title: 'Каталог популярных автомобилей и поколений',
      subtitle: 'Поиск по марке, модели, индексу кузова и визуальным отличиям',
      searchPlaceholder: 'Марка, модель или индекс кузова (W213, G30, Land Cruiser)...',
      allBrands: 'Все марки',
      empty: 'По вашему запросу ничего не найдено.',
      years: 'Годы',
      visualCues: 'Визуальные признаки',
      faceliftNotes: 'Отличия рестайлинга',
      specs: 'Характеристики',
      compareBtn: 'Сравнить',
      closeBtn: 'Закрыть',
    },
    compare: {
      title: 'Сравнение автомобилей',
      subtitle: 'Сопоставление поколений, характеристик и визуальных особенностей',
      addSlot: 'Добавить из каталога',
      selectVehicle: 'Выберите автомобиль...',
      clearAll: 'Очистить',
      emptyTitle: 'Список сравнения пуст',
      emptyDesc: 'Добавьте минимум 2 автомобиля из результатов анализа или каталога.',
      goToCatalog: 'Перейти в каталог',
      rows: {
        brand: 'Марка',
        model: 'Модель',
        generation: 'Поколение',
        years: 'Годы выпуска',
        bodyType: 'Кузов',
        engines: 'Двигатели',
        transmission: 'Трансмиссия',
        drivetrain: 'Привод',
        fuelType: 'Топливо',
        facelift: 'Рестайлинг',
      },
    },
    history: {
      title: 'История распознаваний',
      subtitle: 'Сохранённые результаты предыдущих анализов',
      clearAll: 'Очистить историю',
      emptyTitle: 'История пока пуста',
      emptyDesc: 'Загрузите первое фото автомобиля, и результат появится здесь.',
      viewResult: 'Открыть результат',
      deleteBtn: 'Удалить',
      privacyBanner: 'Защита данных: в истории хранятся только текстовые результаты без сохранения фото пользователей.',
    },
    admin: {
      title: 'Панель администратора',
      subtitle: 'Статистика, управление базой автомобилей, журналы ИИ и настройки',
      loginTitle: 'Вход для администратора',
      loginDesc: 'Введите пароль администратора для доступа к консоли управления.',
      setupTitle: 'Первичная настройка пароля администратора',
      setupDesc: 'Задайте пароль администратора (минимум 6 символов). Настройка выполняется один раз.',
      passcodePlaceholder: 'Пароль администратора',
      confirmPlaceholder: 'Подтвердите пароль',
      loginBtn: 'Войти',
      setupBtn: 'Сохранить и войти',
      logoutBtn: 'Выйти',
      tabs: {
        overview: 'Статистика',
        database: 'База авто',
        logs: 'Журнал ИИ и ошибок',
        users: 'Пользователи',
        settings: 'Настройки',
      },
      stats: {
        totalAnalyses: 'Всего анализов',
        activeUsers: 'Активные пользователи',
        successRate: 'Успешность',
        avgConfidence: 'Средняя уверенность',
        avgLatency: 'Средняя задержка',
        catalogSize: 'Записей в базе',
        topBrands: 'Популярные марки',
        topGenerations: 'Популярные поколения',
        apiStatus: 'Статус Gemini Vision API',
        testAiBtn: 'Проверить API',
        testingAi: 'Проверка...',
      },
      dbForm: {
        addBtn: 'Добавить поколение',
        brand: 'Марка',
        model: 'Модель',
        generation: 'Код поколения',
        years: 'Годы выпуска',
        bodyTypes: 'Типы кузова (через запятую)',
        engines: 'Двигатели (через запятую)',
        visualCues: 'Визуальные признаки (через запятую)',
        overview: 'Описание',
        saveBtn: 'Сохранить в базу',
        deleteBtn: 'Удалить',
      },
      logs: {
        all: 'Все',
        success: 'Успешные',
        issues: 'Предупреждения и ошибки',
        empty: 'Записи в журнале отсутствуют.',
      },
      users: {
        addUser: 'Добавить пользователя',
        name: 'Имя',
        email: 'Email',
        role: 'Роль',
        status: 'Статус',
        analyses: 'Анализы',
        toggleStatus: 'Изменить статус',
      },
      settings: {
        maxUploadMb: 'Макс. размер файла (МБ)',
        confidenceThreshold: 'Порог предупреждения уверенности (%)',
        maintenanceMode: 'Режим технического обслуживания',
        defaultLanguage: 'Язык по умолчанию',
        saveSettings: 'Сохранить настройки',
        saved: 'Настройки сохранены',
      },
    },
  },
  en: {
    brand: 'CAR AI',
    motto: 'ONE IMAGE. ONE CAR. POWERFUL AI.',
    heroTitle: 'Identify any vehicle down to its exact chassis generation',
    heroSubtitle:
      'Vision intelligence inspects headlights, grille geometry, bumper intakes, and body creases to pinpoint brand, model, generation code, and facelift era.',
    nav: {
      identify: 'Identify',
      catalog: 'Catalog',
      compare: 'Compare',
      history: 'History',
      admin: 'Admin',
      cta: 'Upload Photo',
    },
    theme: {
      dark: 'Dark',
      light: 'Light',
    },
    upload: {
      title: 'Upload Vehicle Photo',
      subtitle: 'Drag and drop an image here, or browse from your computer or phone gallery',
      formatsHint: 'Supported formats: JPG, JPEG, PNG, WEBP',
      browseBtn: 'Choose Image',
      galleryHint: 'Works with desktop files and mobile photo gallery',
      replaceBtn: 'Replace',
      removeBtn: 'Remove',
      addMoreBtn: 'Add More Photos',
      identifyBtn: 'IDENTIFY MY CAR',
      identifyAllBtn: 'Analyze Queue Separately',
      analyzing: 'Analyzing vehicle architecture...',
      analyzingSub: 'Inspecting headlamps, grille slats, body proportions, and chassis cues',
      samplesTitle: 'Try Instant Sample Vehicles',
      privacyNote: 'Uploaded images are analyzed in memory and never stored on our servers.',
      queueTitle: 'Upload Queue',
      maintenanceTitle: 'Platform Maintenance Active',
      maintenanceDesc: 'Vehicle recognition is temporarily paused for maintenance. Please try again soon.',
      fileTooLarge: 'Image exceeds the maximum allowed size',
      invalidFormat: 'Only JPG, JPEG, PNG, and WEBP images are supported.',
    },
    result: {
      header: 'CAR IDENTIFICATION RESULT',
      unknown: 'Unknown',
      disclaimer:
        'Confidence percentages represent estimated model probability, not guaranteed accuracy.',
      qualityWarningTitle: 'Image Quality Advisory',
      nonVehicleTitle: 'No Vehicle Detected',
      fields: {
        manufacturer: 'Manufacturer',
        brand: 'Brand',
        model: 'Model',
        generation: 'Generation',
        productionYear: 'Production Year',
        bodyType: 'Body Type',
        trim: 'Trim / Package',
        engine: 'Engine',
        fuelType: 'Fuel Type',
        transmission: 'Transmission',
        drivetrain: 'Drivetrain',
        color: 'Color',
        faceliftStatus: 'Restyling Status',
        confidenceScore: 'Confidence Score',
      },
      candidatesTitle: 'Probabilistic Candidate Matches',
      designElementsTitle: 'Observed Design Elements',
      overviewTitle: 'Detailed Vehicle Overview',
      catalogVerified: 'Verified Against Generation Database',
      faceliftGuide: 'Restyling & Generation Notes',
      actions: {
        savePdf: 'Save PDF',
        copyResult: 'Copy Result',
        copied: 'Copied',
        compare: 'Add to Compare',
        addedToCompare: 'Added to Compare',
      },
    },
    catalog: {
      title: 'Vehicle & Generation Catalog',
      subtitle: 'Browse chassis codes, production years, and visual identification markers',
      searchPlaceholder: 'Search brand, model, or generation code (e.g. W213, G30, 992)...',
      allBrands: 'All Brands',
      empty: 'No vehicles matched your search criteria.',
      years: 'Production',
      visualCues: 'Visual Identification Cues',
      faceliftNotes: 'Restyling Notes',
      specs: 'Specifications',
      compareBtn: 'Compare',
      closeBtn: 'Close',
    },
    compare: {
      title: 'Side-by-Side Comparison',
      subtitle: 'Compare chassis generations, powertrains, and design signatures across models',
      addSlot: 'Add from Catalog',
      selectVehicle: 'Select a vehicle...',
      clearAll: 'Clear All',
      emptyTitle: 'No Vehicles Selected for Comparison',
      emptyDesc: 'Add at least 2 vehicles from identification results or the catalog.',
      goToCatalog: 'Browse Catalog',
      rows: {
        brand: 'Brand',
        model: 'Model',
        generation: 'Generation',
        years: 'Production Years',
        bodyType: 'Body Type',
        engines: 'Engines',
        transmission: 'Transmission',
        drivetrain: 'Drivetrain',
        fuelType: 'Fuel Type',
        facelift: 'Restyling Notes',
      },
    },
    history: {
      title: 'Identification History',
      subtitle: 'Recent vehicle identification records',
      clearAll: 'Clear History',
      emptyTitle: 'No Identifications Recorded Yet',
      emptyDesc: 'Upload and analyze a vehicle photo to inspect its history here.',
      viewResult: 'Open Report',
      deleteBtn: 'Delete',
      privacyBanner: 'Privacy Notice: Only structured analysis metadata is stored—raw user images are never retained.',
    },
    admin: {
      title: 'Administrator Console',
      subtitle: 'Platform analytics, vehicle generation database, AI logs, and configuration',
      loginTitle: 'Administrator Sign-In',
      loginDesc: 'Enter the administrator passcode to access platform management.',
      setupTitle: 'First-Run Administrator Setup',
      setupDesc: 'Claim your administrator password (minimum 6 characters). This setup locks once completed.',
      passcodePlaceholder: 'Administrator passcode',
      confirmPlaceholder: 'Confirm passcode',
      loginBtn: 'Sign In',
      setupBtn: 'Claim & Sign In',
      logoutBtn: 'Sign Out',
      tabs: {
        overview: 'Analytics',
        database: 'Vehicle DB',
        logs: 'AI & Error Logs',
        users: 'Users',
        settings: 'Settings',
      },
      stats: {
        totalAnalyses: 'Total Analyses',
        activeUsers: 'Active Users',
        successRate: 'Success Rate',
        avgConfidence: 'Avg Confidence',
        avgLatency: 'Avg Latency',
        catalogSize: 'Catalog Entries',
        topBrands: 'Top Identified Brands',
        topGenerations: 'Top Identified Generations',
        apiStatus: 'Gemini Vision API Health',
        testAiBtn: 'Test AI Connection',
        testingAi: 'Testing...',
      },
      dbForm: {
        addBtn: 'Add Vehicle Generation',
        brand: 'Brand',
        model: 'Model',
        generation: 'Generation Code',
        years: 'Production Years',
        bodyTypes: 'Body Types (comma separated)',
        engines: 'Engines (comma separated)',
        visualCues: 'Visual Cues (comma separated)',
        overview: 'Overview',
        saveBtn: 'Save to Database',
        deleteBtn: 'Delete',
      },
      logs: {
        all: 'All',
        success: 'Success',
        issues: 'Warnings & Errors',
        empty: 'No analysis logs recorded yet.',
      },
      users: {
        addUser: 'Add User',
        name: 'Full Name',
        email: 'Email',
        role: 'Role',
        status: 'Status',
        analyses: 'Analyses',
        toggleStatus: 'Toggle Status',
      },
      settings: {
        maxUploadMb: 'Max Upload Size (MB)',
        confidenceThreshold: 'Low Confidence Warning Threshold (%)',
        maintenanceMode: 'Maintenance Mode',
        defaultLanguage: 'Default Language',
        saveSettings: 'Save Settings',
        saved: 'Settings saved',
      },
    },
  },
};

export function localizeUnknown(val: string, lang: Language): string {
  if (!val || val.trim().toLowerCase() === 'unknown') {
    return TRANSLATIONS[lang].result.unknown;
  }
  return val;
}
