/**
 * MotifBridge AI — Multilingual Internationalization Engine (i18n)
 * Initial Languages: English (en), Hausa (ha), Yoruba (yo), Igbo (ig), French (fr)
 * Expansion-ready registry: Swahili (sw), Arabic (ar), Portuguese (pt), Twi/Akan (tw)
 *
 * ETHICAL RULE: Original African cultural terms (Adire, Aso-Oke, Kente, Bògòlanfini,
 * Ndebele, Sona, Ucu, Babban Riga) are NEVER translated blindly—they are preserved
 * and explained respectfully in each language.
 */
window.MotifI18n = (() => {
  'use strict';

  const LANGUAGES = {
    en: { code: 'en', label: 'English', short: 'EN', speechLocale: 'en-US', dir: 'ltr' },
    ha: { code: 'ha', label: 'Hausa', short: 'HA', speechLocale: 'ha-NG', dir: 'ltr' },
    yo: { code: 'yo', label: 'Yorùbá', short: 'YO', speechLocale: 'yo-NG', dir: 'ltr' },
    ig: { code: 'ig', label: 'Igbo', short: 'IG', speechLocale: 'ig-NG', dir: 'ltr' },
    fr: { code: 'fr', label: 'Français', short: 'FR', speechLocale: 'fr-FR', dir: 'ltr' },
  };

  const EXPANSION_ROADMAP = ['Swahili (Kiswahili)', 'Arabic (العربية)', 'Portuguese (Português)', 'Twi / Akan & Ewe'];

  const DICT = {
    en: {
      nav_home: 'Home',
      nav_explore: 'Explore',
      nav_interpreter: 'AI Interpreter',
      nav_create: 'Create',
      nav_learn: 'Learn',
      nav_community: 'Community',
      nav_workspace: 'My Workspace',
      nav_profile: 'Profile',
      nav_sign_in: 'Sign In',
      nav_admin: 'Admin',
      search_placeholder: 'Search artworks, Adire, Kente, artists, stories, lessons…',
      hero_kicker: 'InnovArt 2027 • DevFuel Technologies Ltd.',
      hero_title: 'Bridging African Artistic Heritage with Artificial Intelligence.',
      hero_subtitle: 'Explore, analyze, generate, remix, and make accessible geometric traditions rooted across Africa—respecting original artists, cultural provenance, and inclusive creativity.',
      hero_cta_create: 'Launch Pattern Studio',
      hero_cta_analyze: 'Analyze Artwork with AI',
      hero_cta_demo: '6-Step Judge Demo',
      sec_explore_title: 'Explore African Artistic Heritage & Community',
      sec_interpreter_title: 'AI Art Interpreter & Pattern Intelligence',
      sec_studio_title: 'AI Generative Pattern Studio',
      sec_remix_title: 'Creative Remix Studio',
      sec_design_title: 'AI Pattern-to-Design Concept Lab',
      sec_stories_title: 'Cultural Stories & Verified Heritage Archive',
      sec_coach_title: 'AI Art Education & Creative Coach',
      sec_a11y_title: 'Inclusive Art & Accessibility Studio',
      sec_workspace_title: 'My Creative Workspace & Profile',
      btn_export_center: 'Export & Download Center',
      btn_upload_art: '+ Upload Artwork',
      btn_takedown: 'Copyright / Takedown Request',
      notif_title: 'Notifications',
      notif_mark_all: 'Mark All Read',
      notif_empty: 'You are all caught up — no unread notifications.',
      own_original: "Artist's Original Artwork",
      own_traditional: 'Traditional Cultural Expression (Community Heritage)',
      own_ai_assisted: 'AI-Assisted Interpretation / Remix',
      own_newly_gen: 'Newly Generated Algorithmic Composition',
      own_legal_note: 'MotifBridge AI does not claim ownership over traditional cultural expressions and does not automatically grant legal rights over community heritage.',
      term_preserve_note: 'Cultural terms (Adire, Aso-Oke, Kente, Bògòlanfini, Ndebele, Sona) are preserved in their original languages with respectful explanations.',
    },
    ha: {
      nav_home: 'Gida',
      nav_explore: 'Bincika',
      nav_interpreter: 'Mai Fassara AI',
      nav_create: 'Ƙirƙira',
      nav_learn: 'Koyo',
      nav_community: 'Al’umma',
      nav_workspace: 'Gidan Aiki',
      nav_profile: 'Bayani',
      nav_sign_in: 'Shiga',
      nav_admin: 'Gudanarwa',
      search_placeholder: 'Nemi zane-zane, Adire, Kente, masu fasaha, labarai…',
      hero_kicker: 'InnovArt 2027 • DevFuel Technologies Ltd.',
      hero_title: 'Haɗa Gado da Fasahar Afirka tare da Fasahar Artificial Intelligence.',
      hero_subtitle: 'Bincika, nazarci, ƙirƙira, sake tsara zane-zane da taimakawa kowa fahimtar fasahar gargajiyar Afirka cikin girmamawa ga masu zane da al’adu.',
      hero_cta_create: 'Buɗe Gidan Ƙirƙirar Zane',
      hero_cta_analyze: 'Nazarin Zane da AI',
      hero_cta_demo: 'Nunin Matakai 6',
      sec_explore_title: 'Bincika Fasahar Afirka da Al’umma',
      sec_interpreter_title: 'Mai Nazarin Zane na AI da Tsarin Lissafi',
      sec_studio_title: 'Gidan Ƙirƙirar Tsarin Zane na AI',
      sec_remix_title: 'Gidan Sake Tsara Zane (Remix)',
      sec_design_title: 'Gidan Juya Zane zuwa Samfurin Ƙira',
      sec_stories_title: 'Labaran Al’adu da Tarihin Fasaha',
      sec_coach_title: 'Malamin Fasaha na AI (Creative Coach)',
      sec_a11y_title: 'Gidan Sauƙaƙa Fasaha ga Kowa',
      sec_workspace_title: 'Gidan Aikina da Bayanin Asusu',
      btn_export_center: 'Cibiyar Zazzagewa da Fitarwa',
      btn_upload_art: '+ Ɗora Aikin Fasaha',
      btn_takedown: 'Buƙatar Kare Haƙƙin Mallaka',
      notif_title: 'Sanarwa',
      notif_mark_all: 'Alama Duka an Karanta',
      notif_empty: 'Babu sabon saƙon sanarwa a yanzu.',
      own_original: 'Aikin Asali na Mai Fasaha',
      own_traditional: 'Fasahar Al’adar Gargajiya (Gadon Al’umma)',
      own_ai_assisted: 'Fassara ko Sake Tsari da Taimakon AI',
      own_newly_gen: 'Sabon Zane da Kwamfuta ta Ƙirƙira',
      own_legal_note: 'MotifBridge AI ba ya da’awar mallakar fasahar al’adun gargajiya kuma ba ya ba da haƙƙin doka kai tsaye kan gadon al’umma.',
      term_preserve_note: 'Ana kiyaye sunayen gargajiya kamar Adire, Aso-Oke, Kente, Bògòlanfini da Babban Riga a yarensu na asali tare da bayani a Hausa.',
    },
    yo: {
      nav_home: 'Ilé',
      nav_explore: 'Ṣàwárí',
      nav_interpreter: 'Atúmọ̀ Iṣẹ́-Ọnà AI',
      nav_create: 'Ṣẹ̀dá',
      nav_learn: 'Kọ́ Ẹ̀kọ́',
      nav_community: 'Àwùjọ',
      nav_workspace: 'Ibùdó Iṣẹ́ Mi',
      nav_profile: 'Àkọsílẹ̀',
      nav_sign_in: 'Wọlé',
      nav_admin: 'Ìṣàkóso',
      search_placeholder: 'Ṣàwárí iṣẹ́-ọnà, Adire, Aso-Oke, Kente, àwọn oníṣẹ́-ọnà…',
      hero_kicker: 'InnovArt 2027 • DevFuel Technologies Ltd.',
      hero_title: 'Ṣíṣopọ̀ Ogún Iṣẹ́-Ọnà Áfíríkà pẹ̀lú Ìmọ̀ Ẹ̀rọ AI.',
      hero_subtitle: 'Ṣàwárí, túpalẹ̀, ṣẹ̀dá, tún-ṣètò, kí o sì mú kí iṣẹ́-ọnà ìbílẹ̀ Áfíríkà rọrùn fún gbogbo ènìyàn pẹ̀lú ọ̀wọ̀ fún àwọn oníṣẹ́-ọnà àti àṣà.',
      hero_cta_create: 'Ṣí Ibùdó Ìṣẹ̀dá Àpẹẹrẹ',
      hero_cta_analyze: 'Ṣe Àgbéyẹ̀wò Iṣẹ́-Ọnà pẹ̀lú AI',
      hero_cta_demo: 'Ìfihàn Ìgbésẹ̀ 6',
      sec_explore_title: 'Ṣàwárí Ogún Iṣẹ́-Ọnà Áfíríkà àti Àwùjọ',
      sec_interpreter_title: 'Atúmọ̀ Iṣẹ́-Ọnà AI àti Ìṣirò Àpẹẹrẹ',
      sec_studio_title: 'Ibùdó Ìṣẹ̀dá Àpẹẹrẹ AI',
      sec_remix_title: 'Ibùdó Àtúnṣètò Iṣẹ́-Ọnà (Remix)',
      sec_design_title: 'Ibùdó Ìyípadà Àpẹẹrẹ sí Àwòrán Ọjà',
      sec_stories_title: 'Ìtàn Àṣà àti Àkójọpọ̀ Ogún Ìbílẹ̀',
      sec_coach_title: 'Olùkọ́ Iṣẹ́-Ọnà AI (Creative Coach)',
      sec_a11y_title: 'Ibùdó Ìrànlọ́wọ́ àti Ìfọwọ́kàn Iṣẹ́-Ọnà',
      sec_workspace_title: 'Ibùdó Iṣẹ́ Mi àti Àkọsílẹ̀ Oníṣẹ́',
      btn_export_center: 'Ibùdó Ìgbàsílẹ̀ àti Ìfìtájáde',
      btn_upload_art: '+ Gbé Iṣẹ́-Ọnà Sókè',
      btn_takedown: 'Ìbéèrè Ẹ̀tọ́ Oníṣẹ́ / Yíyọkúrò',
      notif_title: 'Àwọn Ìfitónilétí',
      notif_mark_all: 'Samisi Gbogbo rẹ̀ bíi Kíkà',
      notif_empty: 'Kò sí ìfitónilétí tuntun lọ́wọ́lọ́wọ́.',
      own_original: 'Iṣẹ́-Ọnà Àtìpilẹ̀ṣẹ̀ Oníṣẹ́-Ọnà',
      own_traditional: 'Iṣẹ́-Ọnà Àṣà Ìbílẹ̀ (Ogún Àwùjọ)',
      own_ai_assisted: 'Àtúpalẹ̀ tàbí Àtúnṣètò pẹ̀lú Ìrànlọ́wọ́ AI',
      own_newly_gen: 'Àpẹẹrẹ Tuntun tí Ẹ̀rọ Ṣẹ̀dá',
      own_legal_note: 'MotifBridge AI kò sọ pé òun ni ó ni ogún àṣà ìbílẹ̀, kò sì fún ẹnikẹ́ni ní ẹ̀tọ́ òfin lórí iṣẹ́-ọnà àwùjọ.',
      term_preserve_note: 'A ń pa àwọn ọ̀rọ̀ àṣà mọ́ bíi Adire, Adire Eleko, Aso-Oke, Kente, àti Bògòlanfini láìyí wọn padà, pẹ̀lú àlàyé ní èdè Yorùbá.',
    },
    ig: {
      nav_home: 'Ụlọ',
      nav_explore: 'Chọpụta',
      nav_interpreter: 'Ntụgharị Nkà AI',
      nav_create: 'Mepụta',
      nav_learn: 'Mụta',
      nav_community: 'Obodo',
      nav_workspace: 'Ebe Ọrụ M',
      nav_profile: 'Profaịlụ',
      nav_sign_in: 'Banye',
      nav_admin: 'Nchịkwa',
      search_placeholder: 'Chọọ nkà, Adire, Kente, ndị nka, akụkọ ọdịbendị…',
      hero_kicker: 'InnovArt 2027 • DevFuel Technologies Ltd.',
      hero_title: 'Ijikọ Ihe Nketa Nkà Africa na Teknụzụ Artificial Intelligence.',
      hero_subtitle: 'Chọpụta, nyochaa, mepụta, hazigharịa ma mee ka nkà ọdịbendị Africa dị mfe nweta nye onye ọ bụla—na-asọpụrụ ndị nka mbụ na omenala.',
      hero_cta_create: 'Mepee Ebe Ọmụmụ Ụkpụrụ',
      hero_cta_analyze: 'Nyochaa Nkà na AI',
      hero_cta_demo: 'Ngosipụta Nzọụkwụ 6',
      sec_explore_title: 'Chọpụta Nkà Africa na Obodo Ndị Nka',
      sec_interpreter_title: 'Ntụgharị Nkà AI na Nghọta Ụkpụrụ',
      sec_studio_title: 'Ebe Ọmụmụ Ịmepụta Ụkpụrụ AI',
      sec_remix_title: 'Ebe Nhazigharị Nkà (Remix)',
      sec_design_title: 'Ebe Ntụgharị Ụkpụrụ gaa n’Echiche Imepụta',
      sec_stories_title: 'Akụkọ Omenala na Ebe Nchekwa Nketa',
      sec_coach_title: 'Onye Nkuzi Nkà AI (Creative Coach)',
      sec_a11y_title: 'Ebe Nkà Dị Mfe Nweta Nye Onye Ọ Bụla',
      sec_workspace_title: 'Ebe Ọrụ M na Profaịlụ Onye Nka',
      btn_export_center: 'Ebe Mbupụ na Nbudata',
      btn_upload_art: '+ Bulite Ọrụ Nkà',
      btn_takedown: 'Arịrịọ Ikike Nwebiisinka',
      notif_title: 'Ọkwa',
      notif_mark_all: 'Kaa Niile dị ka A Gụrụ',
      notif_empty: 'Enweghị ọkwa ọhụrụ ugbu a.',
      own_original: 'Ọrụ Nkà Mbụ nke Onye Nka',
      own_traditional: 'Ngọsipụta Omenala Ọdịbendị (Nketa Obodo)',
      own_ai_assisted: 'Ntụgharị ma ọ bụ Nhazigharị AI Nyere Aka',
      own_newly_gen: 'Ụkpụrụ Ọhụrụ Kọmputa Mepụtara',
      own_legal_note: 'MotifBridge AI anaghị ekwu na ọ bụ ya nwe ngọsipụta omenala ọdịbendị ma ọ naghị enye ikike iwu na nketa obodo.',
      term_preserve_note: 'A na-edobe aha omenala dịka Adire, Aso-Oke, Kente, na Bògòlanfini n’asụsụ mbụ ha ma kọwaa ha n’asụsụ Igbo.',
    },
    fr: {
      nav_home: 'Accueil',
      nav_explore: 'Explorer',
      nav_interpreter: 'Interprète IA',
      nav_create: 'Créer',
      nav_learn: 'Apprendre',
      nav_community: 'Communauté',
      nav_workspace: 'Mon Espace',
      nav_profile: 'Profil',
      nav_sign_in: 'Connexion',
      nav_admin: 'Admin',
      search_placeholder: 'Rechercher œuvres, Adire, Kente, artistes, récits, cours…',
      hero_kicker: 'InnovArt 2027 • DevFuel Technologies Ltd.',
      hero_title: 'Relier le Patrimoine Artistique Africain à l’Intelligence Artificielle.',
      hero_subtitle: 'Explorez, analysez, générez, remixez et rendez accessibles les traditions géométriques d’Afrique—dans le respect des artistes originaux et de la provenance culturelle.',
      hero_cta_create: 'Ouvrir le Studio de Motifs',
      hero_cta_analyze: 'Analyser une Œuvre par IA',
      hero_cta_demo: 'Démo Guidée en 6 Étapes',
      sec_explore_title: 'Explorer le Patrimoine Africain & la Communauté',
      sec_interpreter_title: 'Interprète d’Art IA & Intelligence des Motifs',
      sec_studio_title: 'Studio Génératif de Motifs IA',
      sec_remix_title: 'Studio de Remix Créatif',
      sec_design_title: 'Laboratoire Motif-vers-Design Concept',
      sec_stories_title: 'Récits Culturels & Archives Vérifiées',
      sec_coach_title: 'Éducation Artistique & Coach Créatif IA',
      sec_a11y_title: 'Studio d’Accessibilité & Art Tactile',
      sec_workspace_title: 'Mon Espace Créatif & Profil',
      btn_export_center: 'Centre d’Exportation & Téléchargement',
      btn_upload_art: '+ Publier une Œuvre',
      btn_takedown: 'Demande de Retrait / Droits d’Auteur',
      notif_title: 'Notifications',
      notif_mark_all: 'Tout marquer lu',
      notif_empty: 'Aucune notification non lue.',
      own_original: 'Œuvre Originale de l’Artiste',
      own_traditional: 'Expression Culturelle Traditionnelle (Patrimoine Communautaire)',
      own_ai_assisted: 'Interprétation ou Remix Assisté par IA',
      own_newly_gen: 'Composition Algorithmique Nouvellement Générée',
      own_legal_note: 'MotifBridge AI ne revendique aucun droit de propriété sur les expressions culturelles traditionnelles et n’accorde automatiquement aucun droit légal sur le patrimoine communautaire.',
      term_preserve_note: 'Les termes culturels originaux (Adire, Aso-Oke, Kente, Bògòlanfini, Ndebele, Sona) sont préservés intacts et expliqués avec respect en français.',
    },
  };

  // Localized educational notes preserving authentic cultural terminology untranslated
  const TRADITION_NOTES = {
    'adire-indigo-traditions-yoruba': {
      ha: 'Adire (a yaren Yarabawa) fasahar rinin tufafin indigo ce daga Abeokuta da Ibadan inda ake amfani da rogo (Adire Eleko) ko ɗauri (Adire Oniko) don ƙirƙirar zane-zane.',
      yo: 'Adire (tí ó túmọ̀ sí dídì àti ríri sínú aró) jẹ́ iṣẹ́-ọnà aṣọ aró Yorùbá ní Abẹ́òkúta àti Ìbàdàn, pẹ̀lú Adire Eleko àti Adire Oniko.',
      ig: 'Adire bụ omenala ịsacha ákwà indigo nke ndị Yoruba (Abeokuta na Ibadan), na-eji usoro Adire Eleko na Adire Oniko emepụta ụkpụrụ dị mma.',
      fr: 'L’Adire (littéralement « noué et teint » en yoruba) désigne les textiles teints à l’indigo par réserve (Adire Eleko à l’amidon de manioc, Adire Oniko par ligature) d’Abeokuta et d’Ibadan.',
    },
    'kente-weaving-traditions-ghana': {
      ha: 'Kente tufafin saƙa ne na ƙasar Ghana (al’ummar Asante da Ewe) wanda UNESCO ta amince da shi, ana saƙa ƙananan tsiri masu kyau sannan a haɗa su.',
      yo: 'Kente jẹ́ aṣọ híhun ẹlẹ́yà-sí-ẹ̀yà láti ilẹ̀ Ghana (àwọn ará Asante àti Ewe) tí UNESCO fọwọ́ sí bí ogún àṣà àgbáyé.',
      ig: 'Kente bụ ákwà ọdịbendị a kpara n’obere eriri nke ndị Asante na Ewe na Ghana, nke UNESCO nabatara dị ka nketa omenala ụwa.',
      fr: 'Le Kente est un textile tissé en bandes étroites par les maîtres tisserands Asante et Ewe du Ghana, inscrit au patrimoine culturel immatériel de l’UNESCO (2024).',
    },
    'bogolanfini-mud-cloth-mali': {
      ha: 'Bògòlanfini tufafin gargajiya ne na ƙasar Mali (al’ummar Bamana) da ake yi da ganyen n’galama da laka mai ƙarfe don samar da zane-zanen baƙi da fari.',
      yo: 'Bògòlanfini jẹ́ aṣọ amọ̀ ilẹ̀ Mali (àwọn obìnrin Bamana) tí a fi ewé n’galama àti amọ̀ odò ṣe láti dá àwòrán dúdú àti funfun sílẹ̀.',
      ig: 'Bògòlanfini bụ ákwà apịtị nke ndị Bamana na Mali, na-eji akwụkwọ n’galama na apịtị osimiri emepụta ụkpụrụ geometric pụrụ iche.',
      fr: 'Le Bògòlanfini (« tissu de boue » en bamana, Mali) associe des bains de feuilles de n’galama riches en tanins à une peinture à la boue fermentée riche en fer.',
    },
    'asooke-weaving-traditions': {
      ha: 'Aso-Oke tufafin biki ne da al’ummar Yarabawa (Iseyin, Oyo) ke saƙawa da hannu, ciki har da nau’ikan Sanyan, Etu, da Alaari.',
      yo: 'Aso-Oke (Aṣọ Ìlú Òkè) jẹ́ aṣọ òfì Yorùbá láti Ìsẹ́yìn àti Ọ̀yọ́, pẹ̀lú oríṣi Sanyan, Etu, Alaari, àti iṣẹ́-ọnà Eleya.',
      ig: 'Aso-Oke bụ ákwà emume ndị Yoruba kpara n’aka (Sanyan, Etu, Alaari) nke a na-akpa n’obere eriri n’Iseyin na Oyo.',
      fr: 'L’Aso-Oke est un textile de prestige tissé à la main en bandes étroites chez les Yoruba (Iseyin, Oyo), incluant les variétés Sanyan, Etu, Alaari et les ajours Eleya.',
    },
  };

  let currentLang = 'en';

  function init() {
    try {
      const saved = localStorage.getItem('mb_lang');
      const bootLang = window.__MB_BOOTSTRAP__?.user?.preferred_language;
      if (saved && LANGUAGES[saved]) currentLang = saved;
      else if (bootLang && LANGUAGES[bootLang]) currentLang = bootLang;
    } catch { /* ignore */ }
    document.documentElement.lang = currentLang;
    applyDomTranslations();
  }

  function getLang() {
    return currentLang;
  }

  function getSpeechLocale() {
    return LANGUAGES[currentLang]?.speechLocale || 'en-US';
  }

  function t(key, fallback = '') {
    return (DICT[currentLang] && DICT[currentLang][key]) || DICT.en[key] || fallback || key;
  }

  function getLocalizedTraditionNote(slug) {
    if (currentLang === 'en') return '';
    return TRADITION_NOTES[slug]?.[currentLang] || '';
  }

  function applyDomTranslations() {
    const authedUser = window.MotifApp?.STATE?.user || window.__MB_BOOTSTRAP__?.user;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      if (el.id === 'btn-auth-trigger' && authedUser) return;
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val && val !== key) el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key);
      if (val && val !== key) el.setAttribute('placeholder', val);
    });
    const sel = document.getElementById('lang-selector');
    if (sel && sel.value !== currentLang) sel.value = currentLang;
    const noteEl = document.getElementById('stories-i18n-banner');
    if (noteEl) {
      noteEl.style.display = currentLang === 'en' ? 'none' : 'flex';
      const txt = noteEl.querySelector('span');
      if (txt) txt.textContent = t('term_preserve_note');
    }
  }

  async function setLang(code, persistRemote = true) {
    if (!LANGUAGES[code]) return;
    currentLang = code;
    document.documentElement.lang = code;
    try { localStorage.setItem('mb_lang', code); } catch { /* ignore */ }
    applyDomTranslations();

    if (persistRemote && window.MotifApp?.STATE?.user && window.MotifAPI) {
      try {
        await window.MotifAPI.request('api/profile.php', {
          method: 'POST',
          body: { action: 'set_language', preferred_language: code },
        });
      } catch { /* non-blocking */ }
    }
    window.dispatchEvent(new CustomEvent('mb:langchange', { detail: { lang: code } }));
  }

  return {
    LANGUAGES,
    EXPANSION_ROADMAP,
    init,
    getLang,
    getSpeechLocale,
    setLang,
    t,
    applyDomTranslations,
    getLocalizedTraditionNote,
  };
})();
