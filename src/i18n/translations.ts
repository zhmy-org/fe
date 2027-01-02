import { Currency, Language } from '../types/map';

const RSD_PER_EUR = 117.2;

export function formatPrice(priceRsd: number, currency: Currency): string {
  if (currency === 'EUR') {
    const eur = Math.round(priceRsd / RSD_PER_EUR);
    return `€${eur}`;
  }
  return `${Math.round(priceRsd).toLocaleString('sr-RS')} RSD`;
}

export interface Dictionary {
  brandTagline: string;
  navStudio: string;
  navCollection: string;
  navProcess: string;
  navOrder: string;
  authSignIn: string;
  authRegister: string;
  authSignOut: string;
  authAccount: string;
  authModalTitleLogin: string;
  authModalTitleRegister: string;
  authTabLogin: string;
  authTabRegister: string;
  authNameLabel: string;
  authNamePlaceholder: string;
  authEmailLabel: string;
  authEmailPlaceholder: string;
  authPasswordLabel: string;
  authPasswordHint: string;
  authSubmitLogin: string;
  authSubmitRegister: string;
  authSubmitting: string;
  authSwitchToRegister: string;
  authSwitchToLogin: string;
  authErrInvalid: string;
  authErrExists: string;
  authErrRateLimit: string;
  authErrGeneric: string;
  authErrNetwork: string;
  guestGateBadge: string;
  guestGateTitle: string;
  guestGateDesc: string;
  guestGateCtaRegister: string;
  guestGateCtaLogin: string;
  guestShowcaseTitle: string;
  guestPerks: string[];
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  heroStats: {
    wood: string;
    export: string;
    madeIn: string;
  };
  studioEyebrow: string;
  studioTitle: string;
  studioDesc: string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  searchPlaceholder: string;
  searchButton: string;
  searching: string;
  presetsLabel: string;
  areaLabel: string;
  generateBtn: string;
  generatingTerrain: string;
  generatingCity: string;
  modeLabel: string;
  modeTerrain: string;
  modeTerrainDesc: string;
  modeCity: string;
  modeCityDesc: string;
  frameSizeLabel: string;
  woodFinishLabel: string;
  reliefMaterialLabel: string;
  engravingLabel: string;
  plaqueTitlePlaceholder: string;
  plaqueSubtitlePlaceholder: string;
  makerSettingsToggle: string;
  baseThickness: string;
  maxReliefHeight: string;
  exaggeration: string;
  smoothing: string;
  buildingHeight: string;
  showFrame: string;
  wireframe: string;
  previewHint: string;
  zoomGestureHint: string;
  previewEmptyTitle: string;
  previewEmptyDesc: string;
  previewLoading: string;
  previewErrRateLimit: string;
  previewErrSession: string;
  previewErrGeneric: string;
  sourceLiveDem: string;
  sourceLiveOsm: string;
  sourceFallback: string;
  fallbackNotice: string;
  orderBarTitle: string;
  orderBarDesc: string;
  addToOrder: string;
  addedToOrder: string;
  totalPrice: string;
  statsTriangles: string;
  statsPrintSize: string;
  statsElevation: string;
  statsCityObjects: string;
  collectionEyebrow: string;
  collectionTitle: string;
  collectionSubtitle: string;
  comingSoon: string;
  activeNow: string;
  processEyebrow: string;
  processTitle: string;
  processSteps: Array<{ title: string; desc: string }>;
  drawerTitle: string;
  drawerEmpty: string;
  drawerRemove: string;
  drawerTotal: string;
  drawerCopyOrder: string;
  drawerCopied: string;
  footerRights: string;
  footerNote: string;
  cityTooLargeHint: string;
  layersLabel: string;
  layerElevation: string;
  layerWater: string;
  layerGreenery: string;
  layerRoads: string;
  layerBuildings: string;
  waterCutoutLabel: string;
  waterCutoutHint: string;
  colorStyleLabel: string;
  colorStyleNatural: string;
  colorStyleCustom: string;
  colorStyleMaterial: string;
  naturalColorsToggle: string;
  generatingUnified: string;
  markersLabel: string;
  markerPlaceBtn: string;
  markerClickMapHint: string;
  markerCenterBtn: string;
  checkoutTitle: string;
  checkoutNamePlaceholder: string;
  checkoutPhonePlaceholder: string;
  checkoutAddressPlaceholder: string;
  checkoutNotePlaceholder: string;
  checkoutSubmitBtn: string;
  orderSuccessTitle: string;
  orderSuccessDesc: string;
  orderCloseBtn: string;
  adminNavBtn: string;
  adminTitle: string;
  adminRefreshBtn: string;
  adminBackBtn: string;
  adminSignInRequired: string;
  adminForbiddenTitle: string;
  adminForbiddenDesc: string;
  adminBackendStatus: string;
  adminOrdersTotal: string;
  adminInProduction: string;
  adminShipped: string;
  adminSearchPlaceholder: string;
  adminOrdersListTitle: string;
  adminNoOrders: string;
  adminSelectOrderHint: string;
  adminItemsTitle: string;
  adminTransitionTitle: string;
  adminNotePlaceholder: string;
  adminTrackingPlaceholder: string;
  adminHistoryTitle: string;
  adminDownloaded: string;
  adminQuickExportLabel: string;
  printCheckBtn: string;
  printCheckSupportFree: string;
  printCheckBridgesOnly: string;
  printCheckOverhangsFound: string;
  printCheckNonBridgeCount: string;
  printCheckBridgeCount: string;
  markerMountSocket: string;
  markerMountRaised: string;
  markerMountHint: string;
  pinsStlBtn: string;
  customPlatesCols: string;
  customPlatesRows: string;
  customPlatesInsert: string;
  customPlatesOuter: string;
  baseColorLabel: string;
  waterColorLabelCutout: string;
  waterColorLabelSolid: string;
  roadColorLabel: string;
  buildingColorLabel: string;
  greeneryColorLabel: string;
  detailsColorLabel: string;
  exportP3cBtn: string;
  exportX2dBtn: string;
  tabArea: string;
  tabMap: string;
  tabFrame: string;
  areaModeArea: string;
  areaModeAddress: string;
  areaModePins: string;
  areaModeRoute: string;
  addressSearchPlaceholder: string;
  addressHint: string;
  addressPinAutoBtn: string;
  routeFromPlaceholder: string;
  routeToPlaceholder: string;
  routeWalk: string;
  routeBike: string;
  routeDrive: string;
  routeFindBtn: string;
  routeFinding: string;
  routeUploadGpxBtn: string;
  routeTrimStartLabel: string;
  routeTrimEndLabel: string;
  routeFitFrameBtn: string;
  routeColorLabel: string;
  routeShow3dLabel: string;
  routeClearBtn: string;
  routeWidthLabel: string;
  routeHeightLabel: string;
  routeErrorGeneric: string;
  routeHint: string;
  grayFrameBadge: string;
  frameStyleLabel: string;
  engravingStyleLabel: string;
  engravingBezelBottom: string;
  engravingPlaqueBrass: string;
  engravingPlaqueWood: string;
  engravingNone: string;
  engravingFontLabel: string;
  fontModern: string;
  fontSerif: string;
  fontMono: string;
  stepGenerateAndView: string;
  quickGenerateBtn: string;
  stepNextToArea: string;
  stepBackToFrame: string;
  stepBackToArea: string;
  stepNextToFrame: string;
  stepBackToMap: string;
  fullscreenEnter: string;
  fullscreenExit: string;
}

export const translations: Record<Language, Dictionary> = {
  sr: {
    brandTagline: 'Drvo · 3D Štampa · Srbija',
    navStudio: '3D Map Studio',
    navCollection: 'Kolekcija',
    navProcess: 'Kako nastaje',
    navOrder: 'Porudžbina',
    authSignIn: 'Prijavi se',
    authRegister: 'Registruj se',
    authSignOut: 'Odjavi se',
    authAccount: 'Nalog',
    authModalTitleLogin: 'Prijavi se u 3D Map Studio',
    authModalTitleRegister: 'Napravi besplatan nalog',
    authTabLogin: 'Prijava',
    authTabRegister: 'Registracija',
    authNameLabel: 'Ime i prezime',
    authNamePlaceholder: 'npr. Marko Petrović',
    authEmailLabel: 'Email adresa',
    authEmailPlaceholder: 'ti@primer.rs',
    authPasswordLabel: 'Lozinka',
    authPasswordHint: 'Najmanje 8 karaktera.',
    authSubmitLogin: 'Prijavi se',
    authSubmitRegister: 'Kreiraj nalog i otključaj studio',
    authSubmitting: 'Sačekaj...',
    authSwitchToRegister: 'Nemaš nalog? Registruj se besplatno',
    authSwitchToLogin: 'Već imaš nalog? Prijavi se',
    authErrInvalid: 'Pogrešan email ili lozinka.',
    authErrExists: 'Nalog sa ovom email adresom već postoji.',
    authErrRateLimit: 'Previše pokušaja. Pokušaj ponovo za minut.',
    authErrGeneric: 'Došlo je do greške. Pokušaj ponovo.',
    authErrNetwork: 'Nije moguće povezivanje sa serverom. Proveri da li je API pokrenut.',
    guestGateBadge: 'Samo za registrovane korisnike · Besplatan nalog',
    guestGateTitle: 'Otključaj interaktivni 3D Map Studio',
    guestGateDesc:
      'Gosti mogu da pogledaju naše izdvojene radove. Za biranje sopstvene lokacije, rotiranje 3D pregleda i prilagođavanje slojeva potreban je besplatan nalog.',
    guestGateCtaRegister: 'Registruj se besplatno',
    guestGateCtaLogin: 'Već imam nalog — Prijavi se',
    guestShowcaseTitle: 'Izdvojeni radovi iz radionice',
    guestPerks: [
      'Interaktivni 3D pregled bilo koje lokacije na svetu',
      'Kombinovanje reljefa, reka, zelenila, ulica i zgrada',
      'Prilagođavanje rama, drveta, posvete i izreza za vodu',
    ],
    heroBadge: 'Ručna izrada u Srbiji · 3D štampa + masivno drvo',
    heroTitle: 'Tvoje omiljeno mesto na mapi, pretvoreno u 3D reljef u drvenom ramu.',
    heroSubtitle:
      'Izaberi bilo koju planinu, reku, grad ili kraj na mapi. Pogledaj 3D pregled u drvenom ramu, a naša radionica ručno izrađuje finalni reljef od PLA materijala ili masivnog drveta.',
    heroCtaPrimary: 'Otvori 3D Map Studio',
    heroCtaSecondary: 'Pogledaj celu radionicu',
    heroStats: {
      wood: 'Masivni hrast, orah i jasen',
      export: 'Zaštićena izrada u radionici',
      madeIn: 'žmi_radionica · Srbija',
    },
    studioEyebrow: 'Interaktivni konfigurator u drvenom ramu',
    studioTitle: 'Napravi svoju 3D mapu',
    studioDesc:
      'Pomeri i zumiraj mapu da izabereš kadar, podesi drveni ram, materijal i posvetu, pa dodaj gotov rad u porudžbinu.',
    step1Title: '1. Izaberi oblast na mapi',
    step2Title: '2. 3D pregled u drvenom ramu',
    step3Title: '3. Podesi boje, slojeve i ram',
    searchPlaceholder: 'Pretraži mesto (npr. Beograd, Tara, Zlatibor, Novi Sad...)',
    searchButton: 'Nađi',
    searching: 'Tražim...',
    presetsLabel: 'Brzi izbor:',
    areaLabel: 'Izabrana oblast',
    generateBtn: 'Generiši 3D pregled ove oblasti',
    generatingTerrain: 'Učitavam reljefne podatke...',
    generatingCity: 'Učitavam ulice i zgrade...',
    modeLabel: 'Tip mape',
    modeTerrain: 'Reljef / Topografija',
    modeTerrainDesc: 'Planine, doline, reke i obale',
    modeCity: 'Gradska mapa',
    modeCityDesc: 'Ulice, reke, parkovi i 3D zgrade',
    frameSizeLabel: 'Dimenzija drvenog rama',
    woodFinishLabel: 'Vrsta drveta',
    reliefMaterialLabel: 'Materijal mape (3D štampa / CNC)',
    engravingLabel: 'Gravura na ramu / pločici',
    plaqueTitlePlaceholder: 'Naziv (npr. PLANINA TARA)',
    plaqueSubtitlePlaceholder: 'Podnaslov ili koordinate',
    makerSettingsToggle: 'Dodatno podešavanje reljefa',
    baseThickness: 'Debljina osnove (mm)',
    maxReliefHeight: 'Maks. visina reljefa (mm)',
    exaggeration: 'Vertikalno naglašavanje',
    smoothing: 'Glađenje reljefa',
    buildingHeight: 'Skala visine zgrada',
    showFrame: 'Prikaži drveni ram',
    wireframe: 'Mreža (Wireframe)',
    previewHint: 'Prevuci za rotaciju · Ctrl + skrol / pinch za zum · Desni klik za pomeranje',
    zoomGestureHint: 'Koristi Ctrl + skrol ili štipanje (pinch) na tačpedu za zumiranje',
    previewEmptyTitle: 'Spreman za tvoj 3D pregled',
    previewEmptyDesc: 'Izaberi oblast i klikni „Generiši” da učitaš zaštićeni 3D pregled.',
    previewLoading: 'Generišem zaštićeni 3D pregled na serveru...',
    previewErrRateLimit: 'Dostignut je limit pregleda po minutu. Sačekaj trenutak pa pokušaj ponovo.',
    previewErrSession: 'Sesija je istekla. Prijavi se ponovo da nastaviš prilagođavanje.',
    previewErrGeneric: 'Nije uspelo učitavanje 3D pregleda. Pokušaj ponovo.',
    sourceLiveDem: 'Realni reljef (server)',
    sourceLiveOsm: 'Realni podaci grada (server)',
    sourceFallback: 'Demo pregled',
    fallbackNotice:
      'Spoljni servis trenutno nije odgovorio — prikazan je proceduralni pregled. Klikni ponovo „Generiši” za ponovni pokušaj.',
    orderBarTitle: 'Tvoja konfiguracija je spremna',
    orderBarDesc:
      'Produkcionu 3D štampu (X2D / P3C) i drveni ram radimo u našoj radionici nakon potvrde porudžbine.',
    addToOrder: 'Dodaj u porudžbinu',
    addedToOrder: 'Dodato u porudžbinu!',
    totalPrice: 'Okvirna cena gotovog rada',
    statsTriangles: 'Trouglovi (pregled)',
    statsPrintSize: 'Dimenzija umetka',
    statsElevation: 'Nadmorska visina',
    statsCityObjects: 'Zgrade / Ulice',
    collectionEyebrow: 'Šta sve pravimo u žmi_radionica',
    collectionTitle: 'Jedna radionica, četiri priče od drveta i 3D štampe',
    collectionSubtitle:
      'Krenuli smo od 3D mapa u drvenim ramovima, a uskoro dodajemo i konfiguratore za igračke, 3D štampu po meri i dečiji nameštaj.',
    comingSoon: 'Uskoro u prodavnici',
    activeNow: 'Aktivno sada',
    processEyebrow: 'Od koordinate do zida',
    processTitle: 'Kako nastaje jedna žmi_radionica 3D mapa',
    processSteps: [
      {
        title: '1. Izbor vaše priče',
        desc: 'Kupac na mapi odabere grad u kom je rođen, planinu na koju voli da ide ili omiljenu obalu, zajedno sa posvetom.',
      },
      {
        title: '2. Zaštićena priprema u radionici',
        desc: 'Naš server priprema tačne produkcione fajlove samo za potvrđene porudžbine i našu radionicu.',
      },
      {
        title: '3. Precizna 3D štampa u bojama',
        desc: 'Mapa se štampa u mat filamentu visoke rezolucije — višeslojno ili u do 7 boja.',
      },
      {
        title: '4. Ručno urađen drveni ram',
        desc: 'Svaku mapu ugrađujemo u ram od sušenog masivnog drveta, zaštićen prirodnim uljem i spreman za kačenje.',
      },
    ],
    drawerTitle: 'Tvoja porudžbina — žmi_radionica',
    drawerEmpty: 'Još nisi dodao nijednu 3D mapu. Konfiguriši oblast u studiju i klikni „Dodaj u porudžbinu”.',
    drawerRemove: 'Ukloni',
    drawerTotal: 'Ukupno',
    drawerCopyOrder: 'Kopiraj rezime porudžbine',
    drawerCopied: 'Kopirano! Spreman za slanje',
    footerRights: '© 2026 žmi_radionica · Sva prava zadržana',
    footerNote: 'Napravljeno za 3D štampu i ručnu obradu drveta u Srbiji.',
    cityTooLargeHint:
      'Savet: Za jasne 3D zgrade na ovoj veličini rama, približi mapu (širina izbora do ~{km} km).',
    layersLabel: 'Slojevi mape (kombinuj reljef + grad)',
    layerElevation: 'Reljef / Visine',
    layerWater: 'Voda i reke',
    layerGreenery: 'Zelenilo',
    layerRoads: 'Ulice i putevi',
    layerBuildings: '3D Zgrade',
    waterCutoutLabel: 'Izrez za vodu (otvor do dna za sjajni sloj)',
    waterCutoutHint:
      'Proseca reke i jezera potpuno kroz reljef kako bi se ispod ubacio sjajni akril, folija ili epoksi sloj.',
    colorStyleLabel: 'Boje mape (3D štampa)',
    colorStyleNatural: 'Prirodne boje',
    colorStyleCustom: 'Prilagođene boje',
    colorStyleMaterial: 'Prilagođene boje',
    naturalColorsToggle: 'Prirodne boje',
    generatingUnified: 'Generišem reljef i gradske slojeve...',
    markersLabel: 'Ikone / Markeri',
    markerPlaceBtn: 'Postavi na mapu',
    markerClickMapHint: 'Klikni na mapu...',
    markerCenterBtn: 'U centar',
    checkoutTitle: 'Podaci za dostavu',
    checkoutNamePlaceholder: 'Ime i prezime',
    checkoutPhonePlaceholder: 'Telefon (+381...)',
    checkoutAddressPlaceholder: 'Ulica, broj i grad',
    checkoutNotePlaceholder: 'Napomena za radionicu (opciono)',
    checkoutSubmitBtn: 'Pošalji porudžbinu',
    orderSuccessTitle: 'Porudžbina je zabeležena!',
    orderSuccessDesc: 'Sačuvaj broj porudžbine — radionica će potvrditi detalje i rok izrade.',
    orderCloseBtn: 'Zatvori',
    adminNavBtn: 'Admin',
    adminTitle: 'Admin Portal — Radionica & Porudžbine',
    adminRefreshBtn: 'Osveži',
    adminBackBtn: 'Nazad u Studio',
    adminSignInRequired: 'Prijavi se kao ADMIN ili OPERATOR da pristupiš portalu radionice.',
    adminForbiddenTitle: 'Pristup odbijen',
    adminForbiddenDesc: 'Ova stranica je dostupna isključivo osoblju radionice (ADMIN / OPERATOR).',
    adminBackendStatus: 'Backend & Obrada',
    adminOrdersTotal: 'Ukupno porudžbina',
    adminInProduction: 'U izradi',
    adminShipped: 'Poslato / Isporučeno',
    adminSearchPlaceholder: 'Pretraži broj, kupca, email...',
    adminOrdersListTitle: 'Porudžbine',
    adminNoOrders: 'Nema porudžbina za izabrani filter.',
    adminSelectOrderHint: 'Izaberi porudžbinu sa leve strane za detalje i preuzimanje fajlova.',
    adminItemsTitle: 'Stavke & Produkcijski fajlovi',
    adminTransitionTitle: 'Promeni status porudžbine',
    adminNotePlaceholder: 'Interna napomena (opciono)',
    adminTrackingPlaceholder: 'Tracking kod (opciono)',
    adminHistoryTitle: 'Istorija promena',
    adminDownloaded: 'Preuzeto',
    adminQuickExportLabel: 'Admin izvoz:',
    printCheckBtn: 'Provera štampe',
    printCheckSupportFree: '0 non-bridge prepusta · Bez potpore',
    printCheckBridgesOnly: 'Potpora potrebna samo ispod mostova',
    printCheckOverhangsFound: 'Nađeno {count} non-bridge prepusta',
    printCheckNonBridgeCount: 'non-bridge',
    printCheckBridgeCount: 'mostovi',
    markerMountSocket: 'Rupa za pin',
    markerMountRaised: 'Ugrađen pin',
    markerMountHint: 'Prebaci između rupe za lepljenje pina (bez potpore) i pina ugrađenog u mapu',
    pinsStlBtn: 'Pins STL',
    customPlatesCols: 'Kolone',
    customPlatesRows: 'Redovi',
    customPlatesInsert: 'Umetak',
    customPlatesOuter: 'Ram',
    baseColorLabel: 'Boja osnove (teren)',
    waterColorLabelCutout: 'Boja vode (podloga isečka)',
    waterColorLabelSolid: 'Boja vode (štampana)',
    roadColorLabel: 'Boja ulica',
    buildingColorLabel: 'Boja zgrada',
    greeneryColorLabel: 'Boja zelenila / parkova',
    detailsColorLabel: 'Boja detalja (P3C)',
    exportP3cBtn: 'P3C 3MF (7 boja)',
    exportX2dBtn: 'X2D Slojevi ZIP',
    tabFrame: '1. Izaberi ram',
    tabArea: '2. Izaberi oblast',
    tabMap: '3. Pogledaj mapu',
    areaModeArea: 'Oblast',
    areaModeAddress: 'Tačna adresa',
    areaModePins: 'Pinovi',
    areaModeRoute: 'Ruta / Deo rute',
    addressSearchPlaceholder: 'Ulica, broj i grad (npr. Knez Mihailova 10, Beograd)...',
    addressHint: 'Pretraži tačnu adresu da automatski zumiraš i postaviš pin.',
    addressPinAutoBtn: 'Automatski postavi pin na adresu',
    routeFromPlaceholder: 'Početak (adresa ili mesto)...',
    routeToPlaceholder: 'Kraj (adresa ili mesto)...',
    routeWalk: 'Peške',
    routeBike: 'Bajs',
    routeDrive: 'Auto',
    routeFindBtn: 'Prikaži rutu',
    routeFinding: 'Tražim rutu...',
    routeUploadGpxBtn: 'Učitaj GPX fajl',
    routeTrimStartLabel: 'Početak dela rute',
    routeTrimEndLabel: 'Kraj dela rute',
    routeFitFrameBtn: 'Uklopi okvir na rutu',
    routeColorLabel: 'Boja 3D rute',
    routeShow3dLabel: 'Prikaži rutu kao izdignutu 3D traku',
    routeClearBtn: 'Ukloni rutu',
    routeWidthLabel: 'Širina 3D rute',
    routeHeightLabel: 'Visina 3D rute',
    routeErrorGeneric: 'Ruta nije pronađena. Proveri početnu i krajnju tačku.',
    routeHint: 'Pronađi rutu između dve adrese ili učitaj GPX fajl, pa isečkom odaberi deo rute.',
    grayFrameBadge: 'Neutralni sivi ram (izgled mape)',
    frameStyleLabel: 'Tip / profil rama',
    engravingStyleLabel: 'Stil gravure',
    engravingBezelBottom: 'Na donjem ramu',
    engravingPlaqueBrass: 'Mesingana pločica',
    engravingPlaqueWood: 'Drvena pločica',
    engravingNone: 'Bez gravure',
    engravingFontLabel: 'Font gravure',
    fontModern: 'Moderni',
    fontSerif: 'Klasični Serif',
    fontMono: 'Mono koordinate',
    stepGenerateAndView: 'Generiši i pogledaj 3D mapu',
    quickGenerateBtn: 'Generiši 3D',
    stepNextToArea: 'Nastavi na izbor oblasti',
    stepBackToFrame: 'Nazad na izbor rama',
    stepBackToArea: 'Nazad na izbor oblasti',
    stepNextToFrame: 'Nastavi na izbor rama',
    stepBackToMap: 'Nazad na podešavanje mape',
    fullscreenEnter: 'Ceo ekran',
    fullscreenExit: 'Zatvori',
  },
  en: {
    brandTagline: 'Wood · 3D Print · Serbia',
    navStudio: '3D Map Studio',
    navCollection: 'Workshop',
    navProcess: 'How It’s Made',
    navOrder: 'Order',
    authSignIn: 'Sign In',
    authRegister: 'Register',
    authSignOut: 'Sign Out',
    authAccount: 'Account',
    authModalTitleLogin: 'Sign in to 3D Map Studio',
    authModalTitleRegister: 'Create your free account',
    authTabLogin: 'Sign In',
    authTabRegister: 'Register',
    authNameLabel: 'Full name',
    authNamePlaceholder: 'e.g. Marko Petrović',
    authEmailLabel: 'Email address',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'Password',
    authPasswordHint: 'At least 8 characters.',
    authSubmitLogin: 'Sign In',
    authSubmitRegister: 'Create Account & Unlock Studio',
    authSubmitting: 'Please wait...',
    authSwitchToRegister: 'New here? Create a free account',
    authSwitchToLogin: 'Already have an account? Sign in',
    authErrInvalid: 'Incorrect email or password.',
    authErrExists: 'An account with this email already exists.',
    authErrRateLimit: 'Too many attempts. Please try again in a minute.',
    authErrGeneric: 'Something went wrong. Please try again.',
    authErrNetwork: 'Could not reach the backend server. Make sure the API is running.',
    guestGateBadge: 'Registered Members Only · Free Account',
    guestGateTitle: 'Unlock the Interactive 3D Map Studio',
    guestGateDesc:
      'Guests can browse our curated workshop showcases. Create a free account to pick any location on Earth, orbit live 3D previews, and customize layers and frames.',
    guestGateCtaRegister: 'Create Free Account',
    guestGateCtaLogin: 'I Have an Account — Sign In',
    guestShowcaseTitle: 'Curated Workshop Showcases',
    guestPerks: [
      'Interactive 3D previews of any location on Earth',
      'Combine terrain elevation, rivers, parks, roads & buildings',
      'Customize solid wood frames, finishes, engraving & glossy water cutouts',
    ],
    heroBadge: 'Handcrafted in Serbia · 3D Printing + Solid Wood',
    heroTitle: 'Turn any place on Earth into a framed 3D relief map.',
    heroSubtitle:
      'Pick any mountain, river, coastline, or city block. Preview your piece inside a solid wood frame while our workshop handles precision multi-color 3D printing.',
    heroCtaPrimary: 'Launch 3D Map Studio',
    heroCtaSecondary: 'Explore the Workshop',
    heroStats: {
      wood: 'Solid Oak, Walnut & Ash',
      export: 'Protected Workshop Fabrication',
      madeIn: 'žmi_radionica · Serbia',
    },
    studioEyebrow: 'Interactive Configurator in Solid Wood Frame',
    studioTitle: 'Design Your Custom 3D Map',
    studioDesc:
      'Pan and zoom to frame your exact location, choose your wooden frame and material, and add your finished piece to your order.',
    step1Title: '1. Select Area on Map',
    step2Title: '2. Live 3D Framed Preview',
    step3Title: '3. Colors, Layers & Frame',
    searchPlaceholder: 'Search any place (e.g. Belgrade, Tara, Alps, Paris...)',
    searchButton: 'Find',
    searching: 'Searching...',
    presetsLabel: 'Quick picks:',
    areaLabel: 'Selected footprint',
    generateBtn: 'Generate 3D Preview from Selection',
    generatingTerrain: 'Loading elevation preview...',
    generatingCity: 'Loading streets & buildings...',
    modeLabel: 'Map Mode',
    modeTerrain: 'Terrain / Topographic',
    modeTerrainDesc: 'Mountains, valleys, rivers & coasts',
    modeCity: 'City Map',
    modeCityDesc: 'Streets, water, parks & 3D buildings',
    frameSizeLabel: 'Wooden Frame Size',
    woodFinishLabel: 'Wood Species',
    reliefMaterialLabel: 'Map Material (3D Print / CNC)',
    engravingLabel: 'Frame Plaque Engraving',
    plaqueTitlePlaceholder: 'Title (e.g. TARA MOUNTAIN)',
    plaqueSubtitlePlaceholder: 'Subtitle or coordinates',
    makerSettingsToggle: 'Advanced Relief Options',
    baseThickness: 'Base Plate Thickness (mm)',
    maxReliefHeight: 'Max Relief Height (mm)',
    exaggeration: 'Vertical Exaggeration',
    smoothing: 'Terrain Smoothing',
    buildingHeight: 'Building Height Scale',
    showFrame: 'Show Wood Frame',
    wireframe: 'Wireframe',
    previewHint: 'Drag to orbit · Ctrl + scroll / pinch to zoom · Right-drag to pan',
    zoomGestureHint: 'Use Ctrl + scroll or trackpad pinch to zoom',
    previewEmptyTitle: 'Ready for your 3D preview',
    previewEmptyDesc: 'Frame an area and click Generate to load your protected 3D preview.',
    previewLoading: 'Generating protected 3D preview on server...',
    previewErrRateLimit: 'Preview rate limit reached for this minute. Please wait a moment and try again.',
    previewErrSession: 'Your session expired. Please sign in again to continue customizing.',
    previewErrGeneric: 'Could not load 3D preview. Please try again.',
    sourceLiveDem: 'Live Elevation (server)',
    sourceLiveOsm: 'Live City Data (server)',
    sourceFallback: 'Demo Preview',
    fallbackNotice:
      'External map data service did not respond — showing procedural preview. Click Generate again to retry live fetch.',
    orderBarTitle: 'Your configuration is ready',
    orderBarDesc:
      'High-detail 3D printing (X2D / P3C) and solid wood framing are handled in our workshop after order confirmation.',
    addToOrder: 'Add to Order',
    addedToOrder: 'Added to Order!',
    totalPrice: 'Estimated Finished Piece',
    statsTriangles: 'Triangles (preview)',
    statsPrintSize: 'Insert Footprint',
    statsElevation: 'Elevation Range',
    statsCityObjects: 'Buildings / Roads',
    collectionEyebrow: 'Inside žmi_radionica',
    collectionTitle: 'One Workshop, Four Craft Lines',
    collectionSubtitle:
      'We’re launching with custom framed 3D maps first, expanding next into wooden toys, bespoke 3D prints, and Montessori-inspired kids furniture.',
    comingSoon: 'Coming Soon',
    activeNow: 'Live Now',
    processEyebrow: 'From Coordinate to Wall',
    processTitle: 'How Every žmi_radionica Map Is Crafted',
    processSteps: [
      {
        title: '1. Pick Your Meaning',
        desc: 'Choose a hometown, favorite hike, mountain range, or coastline and personalize the wooden frame plaque.',
      },
      {
        title: '2. Protected Workshop Prep',
        desc: 'Our private backend prepares high-resolution fabrication files strictly for confirmed orders inside our workshop.',
      },
      {
        title: '3. Precision Multi-Color 3D Print',
        desc: 'We print high-resolution matte topographic and city reliefs — grouped layers or up to 7 colors.',
      },
      {
        title: '4. Hand-Finished Wood Frame',
        desc: 'Each piece is fitted into a mitered solid-wood frame hand-rubbed with natural hardwax oil.',
      },
    ],
    drawerTitle: 'Your Order — žmi_radionica',
    drawerEmpty: 'Your order list is empty. Configure a custom 3D map in the studio and click “Add to Order”.',
    drawerRemove: 'Remove',
    drawerTotal: 'Total',
    drawerCopyOrder: 'Copy Order Summary',
    drawerCopied: 'Copied! Ready to send',
    footerRights: '© 2026 žmi_radionica · All rights reserved',
    footerNote: 'Crafted for 3D printing and solid woodworking in Serbia.',
    cityTooLargeHint:
      'Tip: For crisp 3D buildings on this frame size, zoom in closer (selection span up to ~{km} km).',
    layersLabel: 'Map Layers (combine terrain + city)',
    layerElevation: 'Elevation Relief',
    layerWater: 'Water & Rivers',
    layerGreenery: 'Greenery',
    layerRoads: 'Roads',
    layerBuildings: '3D Buildings',
    waterCutoutLabel: 'Water Cutout (through-hole for glossy layer)',
    waterCutoutHint:
      'Cuts rivers and lakes completely through so you can place a glossy acrylic, foil, or resin layer beneath.',
    colorStyleLabel: 'Map Colors (3D Print)',
    colorStyleNatural: 'Natural Colors',
    colorStyleCustom: 'Custom Colors',
    colorStyleMaterial: 'Custom Colors',
    naturalColorsToggle: 'Natural Colors',
    generatingUnified: 'Generating terrain & city layers...',
    markersLabel: 'Icon Markers',
    markerPlaceBtn: 'Place on map',
    markerClickMapHint: 'Click map...',
    markerCenterBtn: 'At center',
    checkoutTitle: 'Shipping Details',
    checkoutNamePlaceholder: 'Full name',
    checkoutPhonePlaceholder: 'Phone (+381...)',
    checkoutAddressPlaceholder: 'Street, number & city',
    checkoutNotePlaceholder: 'Note for workshop (optional)',
    checkoutSubmitBtn: 'Submit Order',
    orderSuccessTitle: 'Order submitted!',
    orderSuccessDesc: 'Save your order number — the workshop will confirm fabrication and delivery.',
    orderCloseBtn: 'Close',
    adminNavBtn: 'Admin',
    adminTitle: 'Admin Portal — Workshop & Orders',
    adminRefreshBtn: 'Refresh',
    adminBackBtn: 'Back to Studio',
    adminSignInRequired: 'Sign in as ADMIN or OPERATOR to access the workshop portal.',
    adminForbiddenTitle: 'Access Denied',
    adminForbiddenDesc: 'This area is restricted to workshop staff (ADMIN / OPERATOR).',
    adminBackendStatus: 'Backend & Worker',
    adminOrdersTotal: 'Total Orders',
    adminInProduction: 'In Fabrication',
    adminShipped: 'Shipped / Delivered',
    adminSearchPlaceholder: 'Search order #, buyer, email...',
    adminOrdersListTitle: 'Orders',
    adminNoOrders: 'No orders match the current filter.',
    adminSelectOrderHint: 'Select an order on the left to inspect details and download files.',
    adminItemsTitle: 'Items & Fabrication Files',
    adminTransitionTitle: 'Transition Status',
    adminNotePlaceholder: 'Internal note (optional)',
    adminTrackingPlaceholder: 'Tracking code (optional)',
    adminHistoryTitle: 'Audit History',
    adminDownloaded: 'Downloaded',
    adminQuickExportLabel: 'Admin Export:',
    printCheckBtn: 'Print Check',
    printCheckSupportFree: '0 non-bridge overhangs · Support-free',
    printCheckBridgesOnly: 'Supports needed under bridges only',
    printCheckOverhangsFound: '{count} non-bridge overhang(s) detected',
    printCheckNonBridgeCount: 'non-bridge',
    printCheckBridgeCount: 'bridges',
    markerMountSocket: 'Socket',
    markerMountRaised: 'Raised',
    markerMountHint: 'Toggle between glue-in pin socket hole (no purge tower) and raised marker',
    pinsStlBtn: 'Pins STL',
    customPlatesCols: 'Cols',
    customPlatesRows: 'Rows',
    customPlatesInsert: 'Insert',
    customPlatesOuter: 'Outer',
    baseColorLabel: 'Base Color (Terrain)',
    waterColorLabelCutout: 'Water Color (Cutout Backing)',
    waterColorLabelSolid: 'Water Color (Printed)',
    roadColorLabel: 'Roads Color',
    buildingColorLabel: 'Buildings Color',
    greeneryColorLabel: 'Greenery / Parks Color',
    detailsColorLabel: 'Details Color (P3C)',
    exportP3cBtn: 'P3C 3MF (7 colors)',
    exportX2dBtn: 'X2D Layers ZIP',
    tabFrame: '1. Select Frame',
    tabArea: '2. Select Area',
    tabMap: '3. View Map',
    areaModeArea: 'Area',
    areaModeAddress: 'Exact Address',
    areaModePins: 'Pins',
    areaModeRoute: 'Route / Segment',
    addressSearchPlaceholder: 'Street, number & city (e.g. 10 Rue de Rivoli, Paris)...',
    addressHint: 'Search an exact street address to zoom in and drop a pin.',
    addressPinAutoBtn: 'Auto-drop pin on address',
    routeFromPlaceholder: 'Start address or place...',
    routeToPlaceholder: 'End address or place...',
    routeWalk: 'Walk',
    routeBike: 'Bike',
    routeDrive: 'Drive',
    routeFindBtn: 'Find Route',
    routeFinding: 'Routing...',
    routeUploadGpxBtn: 'Upload GPX',
    routeTrimStartLabel: 'Segment Start',
    routeTrimEndLabel: 'Segment End',
    routeFitFrameBtn: 'Fit frame to route',
    routeColorLabel: '3D Route Color',
    routeShow3dLabel: 'Render route as raised 3D ribbon',
    routeClearBtn: 'Clear Route',
    routeWidthLabel: '3D Route Width',
    routeHeightLabel: '3D Route Height',
    routeErrorGeneric: 'Could not compute route. Please check start and end points.',
    routeHint: 'Route between two addresses or upload a GPX track, then trim to any segment.',
    grayFrameBadge: 'Neutral gray preview frame',
    frameStyleLabel: 'Frame Type / Profile',
    engravingStyleLabel: 'Engraving Style',
    engravingBezelBottom: 'Bottom Bezel',
    engravingPlaqueBrass: 'Brass Plaque',
    engravingPlaqueWood: 'Wood Plaque',
    engravingNone: 'No Engraving',
    engravingFontLabel: 'Engraving Font',
    fontModern: 'Modern Sans',
    fontSerif: 'Classic Serif',
    fontMono: 'Mono Coords',
    stepGenerateAndView: 'Generate & View 3D Map',
    quickGenerateBtn: 'Generate 3D',
    stepNextToArea: 'Continue to Select Area',
    stepBackToFrame: 'Back to Select Frame',
    stepBackToArea: 'Back to Select Area',
    stepNextToFrame: 'Continue to Select Frame',
    stepBackToMap: 'Back to Map Settings',
    fullscreenEnter: 'Full Screen',
    fullscreenExit: 'Exit',
  },
};
