export type Language = 'en' | 'ka'

export const translations = {
  en: {
    // Navbar
    settings: 'Settings',
    appTitle: 'Mingrelian Translator',
    switchToGeorgian: 'Switch to Georgian',
    switchToEnglish: 'Switch to English',
    
    // Main page - Input section
    mingrelianText: 'Mingrelian Text',
    mingrelianPlaceholder: 'Enter Mingrelian text (latinized or mkhedruli)...',
    sourceText: 'Source Text',
    sourceTextPlaceholder: 'Enter text to translate...',
    translate: 'Translate',
    translating: 'Translating...',
    translationWillAppear: 'Translation will appear here',
    sourceLanguage: 'Source Language',
    targetLanguage: 'Target Language',
    
    // Main page - Output section
    mingrelian: 'Mingrelian',
    english: 'English',
    georgian: 'Georgian',
    
    // Main page - Warning
    apiKeyRequired: 'API Key Required',
    apiKeyRequiredMessage: 'Click the Settings button in the top right to add your OpenAI or Anthropic API key.',
    
    // Settings Modal - Header
    settingsTitle: 'Settings',
    
    // Settings Modal - API Keys
    apiKeysSection: 'API Keys',
    openaiApiKey: 'OpenAI API Key',
    openaiPlaceholder: 'sk-...',
    anthropicApiKey: 'Anthropic API Key',
    anthropicPlaceholder: 'sk-ant-...',
    rememberKey: 'Remember this key in browser',
    keySessionOnly: 'For your security, this key is kept only until you refresh or close this tab.',
    getKeyAt: 'Get your key at',
    
    // Settings Modal - Model
    aiModelSection: 'AI Model',
    selectModel: 'Select Model',
    modelDescription: 'Different models may produce different translation quality and speed',
    
    // Settings Modal - Danger Zone
    dangerZone: 'Danger Zone',
    clearAllSettings: 'Clear all saved settings',
    clearConfirm: 'Clear all saved settings? This will remove all stored API keys and preferences.',
    clearDescription: 'This will remove all API keys and preferences from your browser',
    
    // Settings Modal - Footer
    done: 'Done',
    
    // Errors
    noApiKey: 'Please enter your',
    apiKey: 'API key',
    enterSourceText: 'Please enter text to translate',
    sourceAndTargetMustDiffer: 'Source and target languages must be different',
    timeout: 'Request timed out after 4 minutes. The AI model may be taking too long. Try a shorter text or different model.',
    networkError: 'Network error',
    apiError: 'API error',
    noResult: 'No result received from server',
    
    // Contact
    contactTitle: 'Questions or Feedback',
    contactMessage: 'For questions or feedback about the Mingrelian Translator, please contact:',

    // Home page
    introTitle: 'Mingrelian Translator',
    introDescription: 'Translate Mingrelian (Megrelian / Megruli), Georgian, and English.',
    swapLanguages: 'Swap languages',
    characters: 'characters',

    // Footer and updates
    footerAbout: 'About',
    footerUpdates: 'Updates',
    footerFeedback: 'Feedback',
    footerLastUpdated: 'Last updated December 2026',
    updatesTitle: 'Updates',
    updatesDescription: 'Meaningful improvements to Mkhedruli design, translation quality, coverage, and reliability.',
    updatesBack: 'Back to translator',
    updatesDecember2026: 'December 2026',
    updatesLanguages: 'You can now translate to and from Svan and Tsova-Tush. Translations between Mingrelian, Svan and Tsova-Tush go through English.',
    updatesNovember2026: 'November 2026',
    updatesGeorgianPage: 'The Georgian translator now has its own page.',
    updatesAugust2026: 'August 2026',
    updatesVisualDesign: 'Refreshed the translator with a cleaner, more modern design while preserving its familiar layout.',
    updatesLanguagePanels: 'Refined language controls and translation panels with clearer spacing and typography.',
    updatesNavigationAndSettings: 'Updated navigation, settings, the updates page, and the footer with a consistent visual style.',
    updatesMobileLayout: 'Improved layouts and settings usability on smaller screens.',
    updatesJuly2026: 'July 2026',
    updatesCoverage: 'Expanded Mingrelian vocabulary and phrase coverage.',
    updatesShortTranslations: 'Improved accuracy for short and ambiguous translations.',
    updatesMkhedruli: 'Improved consistency of Mkhedruli output.',
    updatesReliability: 'Improved translation reliability across Mingrelian, Georgian, and English.',
    updatesPerformance: 'Improved overall performance and stability.',
  },
  ka: {
    // Navbar
    settings: 'პარამეტრები',
    appTitle: 'მეგრული მთარგმნელი',
    switchToGeorgian: 'გადართვა ქართულზე',
    switchToEnglish: 'გადართვა ინგლისურზე',
    
    // Main page - Input section
    mingrelianText: 'მეგრული ტექსტი',
    mingrelianPlaceholder: 'შეიყვანეთ მეგრული ტექსტი (ლათინური ან მხედრული)...',
    sourceText: 'საწყისი ტექსტი',
    sourceTextPlaceholder: 'შეიყვანეთ ტექსტი თარგმნისთვის...',
    translate: 'თარგმნა',
    translating: 'თარგმნა მიმდინარეობს...',
    translationWillAppear: 'თარგმანი გამოჩნდება აქ',
    sourceLanguage: 'საწყისი ენა',
    targetLanguage: 'სამიზნე ენა',
    
    // Main page - Output section
    mingrelian: 'მეგრული',
    english: 'ინგლისური',
    georgian: 'ქართული',
    
    // Main page - Warning
    apiKeyRequired: 'საჭიროა API გასაღები',
    apiKeyRequiredMessage: 'დააჭირეთ პარამეტრები ღილაკს ზემოთ მარჯვნივ, რომ დაამატოთ თქვენი OpenAI ან Anthropic API გასაღები.',
    
    // Settings Modal - Header
    settingsTitle: 'პარამეტრები',
    
    // Settings Modal - API Keys
    apiKeysSection: 'API გასაღებები',
    openaiApiKey: 'OpenAI API გასაღები',
    openaiPlaceholder: 'sk-...',
    anthropicApiKey: 'Anthropic API გასაღები',
    anthropicPlaceholder: 'sk-ant-...',
    rememberKey: 'დამახსოვრება ბრაუზერში',
    keySessionOnly: 'უსაფრთხოებისთვის, ეს გასაღები ინახება მხოლოდ ჩანართის დახურვამდე ან განახლებამდე.',
    getKeyAt: 'მიიღეთ გასაღები',
    
    // Settings Modal - Model
    aiModelSection: 'AI მოდელი',
    selectModel: 'აირჩიეთ მოდელი',
    modelDescription: 'სხვადასხვა მოდელმა შეიძლება განსხვავებული თარგმანის ხარისხი და სიჩქარე გამოიღოს',
    
    // Settings Modal - Danger Zone
    dangerZone: 'საშიში ზონა',
    clearAllSettings: 'ყველა შენახული პარამეტრის წაშლა',
    clearConfirm: 'წაიშალოს ყველა შენახული პარამეტრი? ეს წაშლის ყველა დამახსოვრებულ API გასაღებს და პარამეტრებს.',
    clearDescription: 'ეს წაშლის ყველა API გასაღებს და პარამეტრებს თქვენი ბრაუზერიდან',
    
    // Settings Modal - Footer
    done: 'დასრულება',
    
    // Errors
    noApiKey: 'გთხოვთ შეიყვანოთ თქვენი',
    apiKey: 'API გასაღები',
    enterSourceText: 'გთხოვთ შეიყვანოთ ტექსტი თარგმნისთვის',
    sourceAndTargetMustDiffer: 'საწყისი და სამიზნე ენები განსხვავებული უნდა იყოს',
    timeout: 'მოთხოვნის დრო ამოიწურა 4 წუთის შემდეგ. AI მოდელს შეიძლება დიდი დრო სჭირდება. სცადეთ უფრო მოკლე ტექსტი ან სხვა მოდელი.',
    networkError: 'ქსელის შეცდომა',
    apiError: 'API შეცდომა',
    noResult: 'სერვერიდან პასუხი არ მიღებულა',
    
    // Contact
    contactTitle: 'კითხვები ან გამოხმაურება',
    contactMessage: 'კითხვების ან გამოხმაურების შემთხვევაში მეგრული მთარგმნელის შესახებ, გთხოვთ დაუკავშირდეთ:',

    // Home page
    introTitle: 'მეგრული მთარგმნელი',
    introDescription: 'თარგმნეთ სიტყვები და მოკლე ფრაზები ქართულიდან მეგრულად და მეგრულიდან ქართულად. შეგიძლიათ ინგლისური ენაც აირჩიოთ.',
    swapLanguages: 'ენების გაცვლა',
    characters: 'სიმბოლო',

    // Footer and updates
    footerAbout: 'შესახებ',
    footerUpdates: 'განახლებები',
    footerFeedback: 'გამოხმაურება',
    footerLastUpdated: 'ბოლოს განახლდა: 2026 წლის დეკემბერი',
    updatesTitle: 'განახლებები',
    updatesDescription: 'Mkhedruli-ის დიზაინის, თარგმანის ხარისხის, დაფარვისა და საიმედოობის მნიშვნელოვანი გაუმჯობესებები.',
    updatesBack: 'მთარგმნელზე დაბრუნება',
    updatesDecember2026: '2026 წლის დეკემბერი',
    updatesLanguages: 'ახლა შეგიძლიათ თარგმნოთ სვანურ და წოვა-თუშურ ენებზეც. მეგრულს, სვანურსა და წოვა-თუშურს შორის თარგმნისას შუალედური ენა ინგლისურია.',
    updatesNovember2026: '2026 წლის ნოემბერი',
    updatesGeorgianPage: 'ქართულ ინტერფეისს ახლა საკუთარი გვერდი აქვს.',
    updatesAugust2026: '2026 წლის აგვისტო',
    updatesVisualDesign: 'მთარგმნელის დიზაინი უფრო სუფთა და თანამედროვე გახდა, ნაცნობი განლაგების შენარჩუნებით.',
    updatesLanguagePanels: 'ენის არჩევისა და თარგმანის პანელები გაუმჯობესდა: დაიხვეწა განლაგება და ტექსტის გაფორმება.',
    updatesNavigationAndSettings: 'ნავიგაცია, პარამეტრები, განახლებების გვერდი და ქვედა ნაწილი ერთიან ვიზუალურ სტილში განახლდა.',
    updatesMobileLayout: 'გაუმჯობესდა მობილური განლაგება და პარამეტრების გამოყენება მცირე ეკრანებზე.',
    updatesJuly2026: '2026 წლის ივლისი',
    updatesCoverage: 'გაფართოვდა მეგრული ლექსიკისა და ფრაზების დაფარვა.',
    updatesShortTranslations: 'გაუმჯობესდა მოკლე და ორაზროვანი თარგმანების სიზუსტე.',
    updatesMkhedruli: 'გაუმჯობესდა მხედრული დამწერლობით მიღებული შედეგების თანმიმდევრულობა.',
    updatesReliability: 'გაუმჯობესდა თარგმანის საიმედოობა მეგრულ, ქართულ და ინგლისურ ენებს შორის.',
    updatesPerformance: 'გაუმჯობესდა საერთო წარმადობა და სტაბილურობა.',
  },
}

export type TranslationKey = keyof typeof translations.en
