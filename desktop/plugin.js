// desktop/src/index.js
import { PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA, host as host4 } from "@hermes/plugin-sdk";
import { jsx as jsx9 } from "react/jsx-runtime";

// desktop/src/api.js
var restRef = null;
var apiRef = null;
function setRest(fn) {
  restRef = fn;
  apiRef = null;
}
function getApi() {
  if (!apiRef) {
    apiRef = createApi((path, opts) => {
      if (!restRef) return Promise.reject(new Error("plugin is not ready"));
      return restRef(path, opts);
    });
  }
  return apiRef;
}
function createApi(rest) {
  const call = (path, opts) => rest(path, opts);
  const get = (path) => call(path);
  const post = (path, body = {}) => call(path, { method: "POST", body });
  return {
    health: () => get("/health"),
    profiles: () => get("/profiles"),
    exportProfiles: (payload) => post("/export", payload),
    listExports: () => get("/exports"),
    deleteExport: (name) => call(`/exports/${encodeURIComponent(name)}`, { method: "DELETE" }),
    inspectPath: (path) => post("/import/inspect", { path }),
    inspectUpload: ({ fileName, contentType, bytes }) => call("/import/inspect-upload", {
      method: "POST",
      upload: {
        filename: fileName,
        contentType: contentType || "application/octet-stream",
        bytes
      }
    }),
    applyImport: (payload) => post("/import/apply", payload),
    history: () => get("/history"),
    diagnostics: () => get("/diagnostics")
  };
}

// desktop/src/const.js
var ID = "hermes-profile-transfer";
var PAGE_PATH = "/profile-transfer";
var CATEGORIES = [
  "config",
  "memories",
  "skills",
  "plugins",
  "history",
  "cron",
  "workspace",
  "customization",
  "secrets"
];
var DEFAULT_CATEGORIES = ["config", "memories", "skills", "plugins"];
var FULL_CATEGORIES = [
  "config",
  "memories",
  "skills",
  "plugins",
  "history",
  "cron",
  "workspace",
  "customization"
];
var SECRET_CATEGORY = "secrets";
var FORMATS = [
  { id: "tar.gz", labelKey: "formatTarGz" },
  { id: "zip", labelKey: "formatZip" }
];
var FORMAT_IDS = FORMATS.map((format2) => format2.id);
var TABS = [
  { id: "export", labelKey: "tabExport" },
  { id: "import", labelKey: "tabImport" },
  { id: "history", labelKey: "tabHistory" }
];
var TAB_IDS = TABS.map((tab) => tab.id);
var FILE_ACCEPT = ".tar.gz,.tgz,.zip,application/gzip,application/zip";
var PROFILE_NAME_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
var RESERVED_PROFILE_NAMES = ["hermes", "default", "test", "tmp", "root", "sudo"];

// locales/ar.json
var ar_default = {
  "meta.name": "نقل الملفات الشخصية",
  "meta.subtitle": "تصدير واستيراد ملفات تعريف Hermes بأمان",
  "nav.profileTransfer": "نقل الملفات الشخصية",
  "palette.open": "نقل الملفات الشخصية: فتح الصفحة",
  tabExport: "تصدير",
  tabImport: "استيراد",
  tabHistory: "التصديرات والسجل",
  errorTitle: "حدث خطأ ما",
  retry: "إعادة المحاولة",
  cancel: "إلغاء",
  loading: "جارٍ التحميل…",
  copy: "نسخ المسار",
  copied: "تم نسخ المسار",
  reveal: "إظهار في المجلد",
  exportTitle: "تصدير الملفات الشخصية",
  exportHint: "اختر الملفات الشخصية والمحتوى. تُكتب الأرشيفات على القرص المحلي.",
  profiles: "الملفات الشخصية",
  profilesHint: "اختر ملفًا شخصيًا أو أكثر للتصدير",
  sectionUnassigned: "غير مصنف",
  selectAll: "تحديد الكل",
  selectNone: "مسح التحديد",
  profileDefault: "افتراضي",
  profileSize: "{files} ملفات · {size}",
  profileSecrets: "يحتوي على بيانات اعتماد",
  profileNoFiles: "لا توجد ملفات في الفئات المختارة",
  categories: "ما الذي يُضمَّن",
  categoriesHint: "تُطبَّق الفئات على كل الملفات الشخصية المختارة",
  presetEssentials: "أساسي",
  presetFull: "كامل",
  presetCustom: "مخصص",
  presetHint: "يتضمن الأساسي الإعدادات والذكريات والمهارات والإضافات. يضيف الكامل السجل وcron ومساحة العمل والتخصيص دون الأسرار.",
  "category.config": "الإعدادات والشخصية",
  "categoryHint.config": "config.yaml وSOUL.md وprofile.yaml وملفات الإعداد الجذرية الأخرى",
  "category.memories": "الذكريات",
  "categoryHint.memories": "الذاكرة المنسقة والمعرفة والتفضيلات",
  "category.skills": "المهارات",
  "categoryHint.skills": "المهارات المثبتة والمدمجة",
  "category.plugins": "الإضافات",
  "categoryHint.plugins": "مجلدات إضافات الملف الشخصي وإعداداتها",
  "category.history": "الجلسات والسجل",
  "categoryHint.history": "سجل المحادثات وقاعدة الحالة والمشاريع",
  "category.cron": "مهام cron",
  "categoryHint.cron": "المهام المجدولة المحفوظة في الملف الشخصي",
  "category.workspace": "مساحة العمل والخطط",
  "categoryHint.workspace": "ملفات مساحة العمل والخطط",
  "category.customization": "التخصيص وأخرى",
  "categoryHint.customization": "السمات والسكربتات والخطافات وملفات الملف الشخصي الأخرى",
  "category.secrets": "بيانات الاعتماد والأسرار",
  "categoryHint.secrets": "مفاتيح API والرموز ومخازن المصادقة وHOME للعمليات الفرعية",
  secretsWarning: "سيحتوي هذا الأرشيف على بيانات اعتماد وقيم سرية. احفظه بأمان ولا تشاركه أبدًا.",
  secretsConfirm: "أفهم أن هذا الأرشيف سيحتوي على أسرار",
  format: "تنسيق الأرشيف",
  formatHint: "يعمل ‎.tar.gz مع استيراد Hermes الأصلي للملفات الشخصية؛ و‎.zip مناسب على أي نظام.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "اسم الملف",
  fileNamePlaceholder: "اتركه فارغًا لاسم تلقائي",
  fileNameHint: "تُضاف الامتدادات تلقائيًا",
  destination: "مجلد الوجهة",
  destinationPlaceholder: "مجلد التصديرات المُدارة",
  destinationHint: "مجلد مطلق اختياري خارج ملفات Hermes الشخصية. اتركه فارغًا لاستخدام المجلد المُدار.",
  exportButton: "تصدير الأرشيف",
  exporting: "جارٍ التصدير…",
  exportSummary: "{profiles} ملفات شخصية · {files} ملفات · {size}",
  exportEstimate: "المحدد: {profiles} ملفات شخصية · {size}",
  exportDone: "تم إنشاء الأرشيف",
  exportResultTitle: "اكتمل التصدير",
  savedTo: "حُفظ في",
  exportNoProfiles: "اختر ملفًا شخصيًا واحدًا على الأقل.",
  exportNoCategories: "اختر فئة واحدة على الأقل.",
  exportSecretsUnconfirmed: "أكّد تضمين الأسرار قبل التصدير.",
  importTitle: "استيراد أرشيف",
  importHint: "افحص الأرشيف قبل الاستيراد. يُستورد كل ملف شخصي كملف جديد؛ ولا يُستبدل أي شيء موجود.",
  importChoose: "اختيار أرشيف",
  importChooseHint: "ارفع ملف ‎.tar.gz أو ‎.tgz أو ‎.zip من هذا الجهاز",
  importOrPath: "أو افحص أرشيفًا موجودًا على هذا القرص",
  importPathPlaceholder: "مسار مطلق إلى أرشيف",
  importInspectPath: "فحص المسار",
  importInspecting: "جارٍ الفحص…",
  importPickFile: "اختيار ملف",
  importNoFile: "اختر ملف أرشيف أولًا.",
  importArchiveSummary: "{format} · {size} · {profiles} ملفات شخصية · {files} ملفات",
  importHasSecrets: "الأرشيف يحتوي على بيانات اعتماد",
  importProfiles: "الملفات الشخصية في هذا الأرشيف",
  importProfilesHint: "اختر الملفات الشخصية واسمًا جديدًا لكل منها",
  importSource: "ملف الأرشيف الشخصي",
  importTarget: "الاستيراد باسم",
  importTargetPlaceholder: "اسم الملف الشخصي الجديد",
  importTargetInvalid: "استخدم أحرفًا لاتينية صغيرة وأرقامًا وشرطات أو شرطات سفلية",
  importTargetReserved: "هذا الاسم محجوز",
  importTargetExists: "يوجد ملف شخصي بهذا الاسم بالفعل",
  importTargetDuplicate: "يجب أن تكون أسماء الوجهة فريدة",
  importCategories: "ما الذي يُستورد",
  importCategoriesHint: "تُستخرج الفئات المختارة فقط من الأرشيف",
  importSecretsWarning: "يحتوي الأرشيف على ملفات اعتماد. يتم تخطيها ما لم تختر بيانات الاعتماد والأسرار.",
  importSecretsConfirm: "أفهم أن ملفات الاعتماد ستُستورد",
  importApply: "استيراد الملفات الشخصية المختارة",
  importApplying: "جارٍ الاستيراد…",
  importDone: "اكتمل الاستيراد",
  importResultHint: "الملفات الشخصية المُنشأة",
  importWarnings: "ملاحظات",
  importNoSelection: "اختر ملفًا شخصيًا واحدًا على الأقل.",
  importNoCategories: "اختر فئة واحدة على الأقل للاستيراد.",
  importNoCategoryFiles: "لا تحتوي الملفات الشخصية المختارة على ملفات في هذه الفئات.",
  "warnings.profile_empty": "لم يكن لدى «{profile}» ملفات في الفئات المختارة فتم تخطيه.",
  "warnings.identity_seeded": "أُضيف profile.yaml بسيط ليتعرف Hermes على الملف الشخصي الجديد.",
  "warnings.hermes_notify_failed": "تم استيراد الملف الشخصي، لكن Hermes لم يتمكن من تحديث الأسماء المستعارة أو البوابات تلقائيًا.",
  historyTitle: "التصديرات والسجل",
  historyHint: "الأرشيفات التي حفظتها هذه الإضافة وعمليات النقل الأخيرة",
  managedExports: "التصديرات المُدارة",
  managedExportsHint: "الملفات في {dir}",
  noExports: "لا توجد تصديرات بعد.",
  recentHistory: "النشاط الأخير",
  noHistory: "لا توجد عمليات نقل بعد.",
  historyExport: "تصدير",
  historyImport: "استيراد",
  historyProfiles: "الملفات الشخصية: {profiles}",
  historyCategories: "الفئات: {categories}",
  historySecrets: "يتضمن أسرارًا",
  deleteHint: "حذف {name}؟",
  deleteConfirm: "حذف",
  deleteCancel: "إبقاء",
  deleteDone: "تم حذف التصدير",
  storagePaths: "مواقع التخزين",
  exportsDir: "مجلد التصديرات",
  dataDir: "بيانات الإضافة",
  profilesRoot: "مجلد الملفات الشخصية",
  hermesHome: "دليل Hermes",
  "errors.bad_request": "الطلب غير صالح.",
  "errors.not_found": "غير موجود.",
  "errors.storage_error": "تعذرت قراءة بيانات الإضافة أو كتابتها.",
  "errors.profile_not_found": "لم يتم العثور على الملف الشخصي «{profile}».",
  "errors.profile_exists": "يوجد ملف شخصي باسم «{profile}» بالفعل.",
  "errors.profile_invalid_name": "اسم الملف الشخصي غير صالح. {reason}",
  "errors.profile_reserved": "اسم الملف الشخصي «{reason}» محجوز.",
  "errors.export_no_profiles": "اختر ملفًا شخصيًا واحدًا على الأقل للتصدير.",
  "errors.export_no_categories": "اختر فئة محتوى واحدة على الأقل.",
  "errors.export_empty": "لا توجد ملفات تطابق الملفات الشخصية والفئات المختارة.",
  "errors.secrets_confirmation_required": "أكّد أن الأرشيف قد يحتوي على بيانات اعتماد وأسرار.",
  "errors.format_unsupported": "تنسيق أرشيف غير مدعوم.",
  "errors.destination_invalid": "اختر مجلد وجهة صالحًا خارج الملفات الشخصية.",
  "errors.export_failed": "تعذر إنشاء أرشيف الملف الشخصي.",
  "errors.import_missing_file": "اختر ملف أرشيف للاستيراد.",
  "errors.upload_missing": "لم يتم رفع أي أرشيف.",
  "errors.upload_too_large": "الأرشيف المرفوع كبير جدًا.",
  "errors.archive_not_found": "تعذر العثور على الأرشيف.",
  "errors.archive_invalid": "الملف ليس أرشيف ملف شخصي صالحًا.",
  "errors.archive_unsafe": "يحتوي الأرشيف على مسار أو رابط غير آمن.",
  "errors.archive_too_large": "الأرشيف كبير جدًا للاستيراد.",
  "errors.archive_too_many_files": "يحتوي الأرشيف على ملفات كثيرة جدًا.",
  "errors.import_token_invalid": "انتهت صلاحية الأرشيف المفحوص أو أنه غير معروف. افحصه مجددًا.",
  "errors.import_no_profiles": "اختر ملفًا شخصيًا واحدًا على الأقل للاستيراد.",
  "errors.import_profile_missing": "الملف الشخصي المختار غير موجود في الأرشيف.",
  "errors.import_empty": "لا يحتوي التحديد على ملفات للاستيراد.",
  "errors.import_failed": "تعذر استيراد أرشيف الملف الشخصي.",
  "errors.import_no_categories": "اختر فئة واحدة على الأقل للاستيراد.",
  "errors.export_not_found": "تعذر العثور على ملف التصدير.",
  "errors.unknown": "حدث خطأ ما.",
  "fields.profile": "الملف الشخصي",
  "fields.path": "المسار",
  "fields.fileName": "اسم الملف",
  "fields.destination": "الوجهة",
  "fields.categories": "الفئات",
  "fields.selections": "الملفات الشخصية"
};

// locales/de.json
var de_default = {
  "meta.name": "Profiltransfer",
  "meta.subtitle": "Hermes-Profile sicher exportieren und importieren",
  "nav.profileTransfer": "Profiltransfer",
  "palette.open": "Profiltransfer: Seite öffnen",
  tabExport: "Exportieren",
  tabImport: "Importieren",
  tabHistory: "Exporte & Verlauf",
  errorTitle: "Etwas ist schiefgelaufen",
  retry: "Erneut versuchen",
  cancel: "Abbrechen",
  loading: "Wird geladen…",
  copy: "Pfad kopieren",
  copied: "Pfad kopiert",
  reveal: "Im Ordner zeigen",
  exportTitle: "Profile exportieren",
  exportHint: "Wähle Profile und Inhalte. Archive werden auf deinem Datenträger gespeichert.",
  profiles: "Profile",
  profilesHint: "Wähle ein oder mehrere Profile zum Exportieren",
  sectionUnassigned: "Nicht zugeordnet",
  selectAll: "Alle auswählen",
  selectNone: "Auswahl aufheben",
  profileDefault: "Standard",
  profileSize: "{files} Dateien · {size}",
  profileSecrets: "Enthält Zugangsdaten",
  profileNoFiles: "Keine Dateien in den gewählten Kategorien",
  categories: "Was einbeziehen",
  categoriesHint: "Kategorien gelten für alle ausgewählten Profile",
  presetEssentials: "Basis",
  presetFull: "Vollständig",
  presetCustom: "Benutzerdefiniert",
  presetHint: "Basis umfasst Konfiguration, Erinnerungen, Skills und Plugins. Vollständig ergänzt Verlauf, Cron, Arbeitsbereich und Anpassungen ohne Geheimnisse.",
  "category.config": "Konfiguration & Persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml und weitere Konfigurationsdateien",
  "category.memories": "Erinnerungen",
  "categoryHint.memories": "Kuratiertes Gedächtnis, Wissen und Präferenzen",
  "category.skills": "Skills",
  "categoryHint.skills": "Installierte und mitgelieferte Skills",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Plugin-Ordner und Einstellungen des Profils",
  "category.history": "Sitzungen & Verlauf",
  "categoryHint.history": "Chat-Verlauf, Zustandsdatenbank und Projekte",
  "category.cron": "Cron-Aufgaben",
  "categoryHint.cron": "Geplante Aufgaben des Profils",
  "category.workspace": "Arbeitsbereich & Pläne",
  "categoryHint.workspace": "Arbeitsbereichsdateien und Pläne",
  "category.customization": "Anpassung & Sonstiges",
  "categoryHint.customization": "Themes, Scripts, Hooks und weitere Profildateien",
  "category.secrets": "Zugangsdaten & Geheimnisse",
  "categoryHint.secrets": "API-Schlüssel, Tokens, Auth-Speicher und Subprozess-HOME",
  secretsWarning: "Dieses Archiv enthält Zugangsdaten und geheime Werte. Bewahre es sicher auf und teile es nie.",
  secretsConfirm: "Mir ist klar, dass dieses Archiv Geheimnisse enthält",
  format: "Archivformat",
  formatHint: ".tar.gz funktioniert mit dem nativen Hermes-Profilimport; .zip ist auf jedem Betriebssystem praktisch.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Dateiname",
  fileNamePlaceholder: "Leer lassen für einen automatischen Namen",
  fileNameHint: "Die Endung wird automatisch ergänzt",
  destination: "Zielordner",
  destinationPlaceholder: "Verwalteter Exportordner",
  destinationHint: "Optionaler absoluter Ordner außerhalb der Hermes-Profile. Leer lassen für den verwalteten Exportordner.",
  exportButton: "Archiv exportieren",
  exporting: "Wird exportiert…",
  exportSummary: "{profiles} Profile · {files} Dateien · {size}",
  exportEstimate: "Ausgewählt: {profiles} Profile · {size}",
  exportDone: "Archiv erstellt",
  exportResultTitle: "Export abgeschlossen",
  savedTo: "Gespeichert unter",
  exportNoProfiles: "Wähle mindestens ein Profil aus.",
  exportNoCategories: "Wähle mindestens eine Kategorie aus.",
  exportSecretsUnconfirmed: "Bestätige die Einbeziehung von Geheimnissen vor dem Export.",
  importTitle: "Archiv importieren",
  importHint: "Prüfe ein Archiv vor dem Import. Jedes Profil wird als neues Profil importiert; Bestehendes wird nicht überschrieben.",
  importChoose: "Archiv wählen",
  importChooseHint: "Lade eine .tar.gz-, .tgz- oder .zip-Datei von diesem Gerät hoch",
  importOrPath: "Oder prüfe ein bereits vorhandenes Archiv auf diesem Datenträger",
  importPathPlaceholder: "Absoluter Pfad zu einem Archiv",
  importInspectPath: "Pfad prüfen",
  importInspecting: "Wird geprüft…",
  importPickFile: "Datei wählen",
  importNoFile: "Wähle zuerst eine Archivdatei.",
  importArchiveSummary: "{format} · {size} · {profiles} Profile · {files} Dateien",
  importHasSecrets: "Archiv enthält Zugangsdaten",
  importProfiles: "Profile in diesem Archiv",
  importProfilesHint: "Wähle Profile und einen neuen Namen für jedes",
  importSource: "Archivprofil",
  importTarget: "Importieren als",
  importTargetPlaceholder: "Neuer Profilname",
  importTargetInvalid: "Kleinbuchstaben, Ziffern, Bindestriche oder Unterstriche verwenden",
  importTargetReserved: "Dieser Name ist reserviert",
  importTargetExists: "Ein Profil mit diesem Namen existiert bereits",
  importTargetDuplicate: "Zielnamen müssen eindeutig sein",
  importCategories: "Was importieren",
  importCategoriesHint: "Nur ausgewählte Kategorien werden aus dem Archiv extrahiert",
  importSecretsWarning: "Das Archiv enthält Zugangsdateien. Sie werden übersprungen, solange nicht Zugangsdaten & Geheimnisse gewählt sind.",
  importSecretsConfirm: "Mir ist klar, dass Zugangsdateien importiert werden",
  importApply: "Ausgewählte Profile importieren",
  importApplying: "Wird importiert…",
  importDone: "Import abgeschlossen",
  importResultHint: "Erstellte Profile",
  importWarnings: "Hinweise",
  importNoSelection: "Wähle mindestens ein Profil aus.",
  importNoCategories: "Wähle mindestens eine Kategorie zum Importieren.",
  importNoCategoryFiles: "Die ausgewählten Profile enthalten keine Dateien in diesen Kategorien.",
  "warnings.profile_empty": "„{profile}“ hatte keine Dateien in den gewählten Kategorien und wurde übersprungen.",
  "warnings.identity_seeded": "Eine minimale profile.yaml wurde ergänzt, damit Hermes das neue Profil erkennt.",
  "warnings.hermes_notify_failed": "Das Profil wurde importiert, aber Hermes konnte Aliase oder Gateways nicht automatisch aktualisieren.",
  historyTitle: "Exporte & Verlauf",
  historyHint: "Von diesem Plugin gespeicherte Archive und letzte Übertragungen",
  managedExports: "Verwaltete Exporte",
  managedExportsHint: "Dateien in {dir}",
  noExports: "Noch keine Exporte.",
  recentHistory: "Letzte Aktivitäten",
  noHistory: "Noch keine Übertragungen.",
  historyExport: "Export",
  historyImport: "Import",
  historyProfiles: "Profile: {profiles}",
  historyCategories: "Kategorien: {categories}",
  historySecrets: "Enthält Geheimnisse",
  deleteHint: "{name} löschen?",
  deleteConfirm: "Löschen",
  deleteCancel: "Behalten",
  deleteDone: "Export gelöscht",
  storagePaths: "Speicherorte",
  exportsDir: "Exportordner",
  dataDir: "Plugin-Daten",
  profilesRoot: "Profilordner",
  hermesHome: "Hermes-Home",
  "errors.bad_request": "Die Anfrage war ungültig.",
  "errors.not_found": "Nicht gefunden.",
  "errors.storage_error": "Plugin-Daten konnten nicht gelesen oder geschrieben werden.",
  "errors.profile_not_found": "Profil „{profile}“ wurde nicht gefunden.",
  "errors.profile_exists": "Ein Profil namens „{profile}“ existiert bereits.",
  "errors.profile_invalid_name": "Ungültiger Profilname. {reason}",
  "errors.profile_reserved": "Der Profilname „{reason}“ ist reserviert.",
  "errors.export_no_profiles": "Wähle mindestens ein Profil zum Exportieren.",
  "errors.export_no_categories": "Wähle mindestens eine Inhaltskategorie.",
  "errors.export_empty": "Keine Dateien passen zu den ausgewählten Profilen und Kategorien.",
  "errors.secrets_confirmation_required": "Bestätige, dass das Archiv Zugangsdaten und Geheimnisse enthalten kann.",
  "errors.format_unsupported": "Nicht unterstütztes Archivformat.",
  "errors.destination_invalid": "Wähle einen gültigen Zielordner außerhalb der Profile.",
  "errors.export_failed": "Das Profilarchiv konnte nicht erstellt werden.",
  "errors.import_missing_file": "Wähle eine Archivdatei zum Importieren.",
  "errors.upload_missing": "Es wurde kein Archiv hochgeladen.",
  "errors.upload_too_large": "Das hochgeladene Archiv ist zu groß.",
  "errors.archive_not_found": "Das Archiv wurde nicht gefunden.",
  "errors.archive_invalid": "Die Datei ist kein gültiges Profilarchiv.",
  "errors.archive_unsafe": "Das Archiv enthält einen unsicheren Pfad oder Link.",
  "errors.archive_too_large": "Das Archiv ist zu groß für den Import.",
  "errors.archive_too_many_files": "Das Archiv enthält zu viele Dateien.",
  "errors.import_token_invalid": "Das geprüfte Archiv ist abgelaufen oder unbekannt. Prüfe es erneut.",
  "errors.import_no_profiles": "Wähle mindestens ein Profil zum Importieren.",
  "errors.import_profile_missing": "Das ausgewählte Profil ist nicht im Archiv.",
  "errors.import_empty": "Die Auswahl enthält keine Dateien zum Importieren.",
  "errors.import_failed": "Das Profilarchiv konnte nicht importiert werden.",
  "errors.import_no_categories": "Wähle mindestens eine Kategorie zum Importieren.",
  "errors.export_not_found": "Die Exportdatei wurde nicht gefunden.",
  "errors.unknown": "Etwas ist schiefgelaufen.",
  "fields.profile": "Profil",
  "fields.path": "Pfad",
  "fields.fileName": "Dateiname",
  "fields.destination": "Ziel",
  "fields.categories": "Kategorien",
  "fields.selections": "Profile"
};

// locales/en.json
var en_default = {
  "meta.name": "Profile Transfer",
  "meta.subtitle": "Export and import Hermes profiles safely",
  "nav.profileTransfer": "Profile Transfer",
  "palette.open": "Profile Transfer: open page",
  tabExport: "Export",
  tabImport: "Import",
  tabHistory: "Exports & history",
  errorTitle: "Something went wrong",
  retry: "Retry",
  cancel: "Cancel",
  loading: "Loading…",
  copy: "Copy path",
  copied: "Path copied",
  reveal: "Show in folder",
  exportTitle: "Export profiles",
  exportHint: "Pick profiles and what to include. Archives are written to your local disk.",
  profiles: "Profiles",
  profilesHint: "Select one or more profiles to export",
  sectionUnassigned: "Unassigned",
  selectAll: "Select all",
  selectNone: "Clear selection",
  profileDefault: "Default",
  profileSize: "{files} files · {size}",
  profileSecrets: "Contains credentials",
  profileNoFiles: "No files in the selected categories",
  categories: "What to include",
  categoriesHint: "Categories apply to every selected profile",
  presetEssentials: "Essentials",
  presetFull: "Full",
  presetCustom: "Custom",
  presetHint: "Essentials include config, memories, skills and plugins. Full adds history, cron, workspace and customization without secrets.",
  "category.config": "Config & persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml and other root config files",
  "category.memories": "Memories",
  "categoryHint.memories": "Curated memory, knowledge and preferences",
  "category.skills": "Skills",
  "categoryHint.skills": "Installed and bundled skills",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Profile plugin folders and settings",
  "category.history": "Sessions & history",
  "categoryHint.history": "Chat history, state database and projects",
  "category.cron": "Cron jobs",
  "categoryHint.cron": "Scheduled jobs stored in the profile",
  "category.workspace": "Workspace & plans",
  "categoryHint.workspace": "Workspace files and plans",
  "category.customization": "Customization & other",
  "categoryHint.customization": "Skins, scripts, hooks and other profile files",
  "category.secrets": "Credentials & secrets",
  "categoryHint.secrets": "API keys, tokens, auth stores and subprocess HOME",
  secretsWarning: "This archive will contain credentials and secret values. Store it securely and never share it.",
  secretsConfirm: "I understand this archive will contain secrets",
  format: "Archive format",
  formatHint: ".tar.gz works with the native Hermes profile import; .zip is convenient on any operating system.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "File name",
  fileNamePlaceholder: "Leave empty for an automatic name",
  fileNameHint: "The extension is added automatically",
  destination: "Destination folder",
  destinationPlaceholder: "Managed exports folder",
  destinationHint: "Optional absolute folder outside Hermes profiles. Leave empty to use the managed exports folder.",
  exportButton: "Export archive",
  exporting: "Exporting…",
  exportSummary: "{profiles} profiles · {files} files · {size}",
  exportEstimate: "Selected: {profiles} profiles · {size}",
  exportDone: "Archive created",
  exportResultTitle: "Export complete",
  savedTo: "Saved to",
  exportNoProfiles: "Select at least one profile.",
  exportNoCategories: "Select at least one category.",
  exportSecretsUnconfirmed: "Confirm that secrets are included before exporting.",
  importTitle: "Import archive",
  importHint: "Inspect an archive before importing. Every profile is imported as a new profile; nothing existing is overwritten.",
  importChoose: "Choose archive",
  importChooseHint: "Upload a .tar.gz, .tgz or .zip file from this device",
  importOrPath: "Or inspect an archive already on this disk",
  importPathPlaceholder: "Absolute path to an archive",
  importInspectPath: "Inspect path",
  importInspecting: "Inspecting…",
  importPickFile: "Choose file",
  importNoFile: "Choose an archive file first.",
  importArchiveSummary: "{format} · {size} · {profiles} profiles · {files} files",
  importHasSecrets: "Archive contains credentials",
  importProfiles: "Profiles in this archive",
  importProfilesHint: "Choose profiles and a new name for each one",
  importSource: "Archive profile",
  importTarget: "Import as",
  importTargetPlaceholder: "New profile name",
  importTargetInvalid: "Use lowercase letters, numbers, dashes or underscores",
  importTargetReserved: "That name is reserved",
  importTargetExists: "A profile with this name already exists",
  importTargetDuplicate: "Target names must be unique",
  importCategories: "What to import",
  importCategoriesHint: "Only selected categories are extracted from the archive",
  importSecretsWarning: "The archive contains credential files. They are skipped unless you select Credentials & secrets.",
  importSecretsConfirm: "I understand credential files will be imported",
  importApply: "Import selected profiles",
  importApplying: "Importing…",
  importDone: "Import complete",
  importResultHint: "Created profiles",
  importWarnings: "Notes",
  importNoSelection: "Select at least one profile.",
  importNoCategories: "Select at least one category to import.",
  importNoCategoryFiles: "The selected profiles have no files in these categories.",
  "warnings.profile_empty": "“{profile}” had no files in the selected categories and was skipped.",
  "warnings.identity_seeded": "A minimal profile.yaml was added so Hermes recognizes the new profile.",
  "warnings.hermes_notify_failed": "The profile was imported, but Hermes could not refresh aliases or gateways automatically.",
  historyTitle: "Exports & history",
  historyHint: "Archives saved by this plugin and recent transfers",
  managedExports: "Managed exports",
  managedExportsHint: "Files in {dir}",
  noExports: "No exports yet.",
  recentHistory: "Recent activity",
  noHistory: "No transfers yet.",
  historyExport: "Export",
  historyImport: "Import",
  historyProfiles: "Profiles: {profiles}",
  historyCategories: "Categories: {categories}",
  historySecrets: "Secrets included",
  deleteHint: "Delete {name}?",
  deleteConfirm: "Delete",
  deleteCancel: "Keep",
  deleteDone: "Export deleted",
  storagePaths: "Storage locations",
  exportsDir: "Exports folder",
  dataDir: "Plugin data",
  profilesRoot: "Profiles folder",
  hermesHome: "Hermes home",
  "errors.bad_request": "The request was invalid.",
  "errors.not_found": "Not found.",
  "errors.storage_error": "Could not read or write plugin data.",
  "errors.profile_not_found": "Profile “{profile}” was not found.",
  "errors.profile_exists": "A profile named “{profile}” already exists.",
  "errors.profile_invalid_name": "Invalid profile name. {reason}",
  "errors.profile_reserved": "The profile name “{reason}” is reserved.",
  "errors.export_no_profiles": "Select at least one profile to export.",
  "errors.export_no_categories": "Select at least one content category.",
  "errors.export_empty": "No files matched the selected profiles and categories.",
  "errors.secrets_confirmation_required": "Confirm that the archive may contain credentials and secrets.",
  "errors.format_unsupported": "Unsupported archive format.",
  "errors.destination_invalid": "Choose a valid destination folder outside profiles.",
  "errors.export_failed": "Could not create the profile archive.",
  "errors.import_missing_file": "Choose an archive file to import.",
  "errors.upload_missing": "No archive was uploaded.",
  "errors.upload_too_large": "The uploaded archive is too large.",
  "errors.archive_not_found": "The archive could not be found.",
  "errors.archive_invalid": "The file is not a valid profile archive.",
  "errors.archive_unsafe": "The archive contains an unsafe path or link.",
  "errors.archive_too_large": "The archive is too large to import.",
  "errors.archive_too_many_files": "The archive contains too many files.",
  "errors.import_token_invalid": "The inspected archive expired or is unknown. Inspect it again.",
  "errors.import_no_profiles": "Select at least one profile to import.",
  "errors.import_profile_missing": "The selected profile is not in the archive.",
  "errors.import_empty": "The selection contains no files to import.",
  "errors.import_failed": "Could not import the profile archive.",
  "errors.import_no_categories": "Select at least one category to import.",
  "errors.export_not_found": "The export file was not found.",
  "errors.unknown": "Something went wrong.",
  "fields.profile": "Profile",
  "fields.path": "Path",
  "fields.fileName": "File name",
  "fields.destination": "Destination",
  "fields.categories": "Categories",
  "fields.selections": "Profiles"
};

// locales/es.json
var es_default = {
  "meta.name": "Transferencia de perfiles",
  "meta.subtitle": "Exporta e importa perfiles de Hermes de forma segura",
  "nav.profileTransfer": "Transferencia de perfiles",
  "palette.open": "Transferencia de perfiles: abrir página",
  tabExport: "Exportar",
  tabImport: "Importar",
  tabHistory: "Exportaciones e historial",
  errorTitle: "Algo salió mal",
  retry: "Reintentar",
  cancel: "Cancelar",
  loading: "Cargando…",
  copy: "Copiar ruta",
  copied: "Ruta copiada",
  reveal: "Mostrar en la carpeta",
  exportTitle: "Exportar perfiles",
  exportHint: "Elige perfiles y contenido. Los archivos se guardan en tu disco.",
  profiles: "Perfiles",
  profilesHint: "Selecciona uno o varios perfiles para exportar",
  sectionUnassigned: "Sin asignar",
  selectAll: "Seleccionar todo",
  selectNone: "Quitar selección",
  profileDefault: "Predeterminado",
  profileSize: "{files} archivos · {size}",
  profileSecrets: "Contiene credenciales",
  profileNoFiles: "No hay archivos en las categorías seleccionadas",
  categories: "Qué incluir",
  categoriesHint: "Las categorías se aplican a todos los perfiles seleccionados",
  presetEssentials: "Esenciales",
  presetFull: "Completo",
  presetCustom: "Personalizado",
  presetHint: "Esenciales incluye configuración, memorias, skills y plugins. Completo añade historial, cron, espacio de trabajo y personalización sin secretos.",
  "category.config": "Configuración y persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml y otros archivos de configuración",
  "category.memories": "Memorias",
  "categoryHint.memories": "Memoria curada, conocimiento y preferencias",
  "category.skills": "Skills",
  "categoryHint.skills": "Skills instaladas e incluidas",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Carpetas de plugins del perfil y ajustes",
  "category.history": "Sesiones e historial",
  "categoryHint.history": "Historial de chats, base de estado y proyectos",
  "category.cron": "Tareas cron",
  "categoryHint.cron": "Tareas programadas del perfil",
  "category.workspace": "Espacio de trabajo y planes",
  "categoryHint.workspace": "Archivos del espacio de trabajo y planes",
  "category.customization": "Personalización y otros",
  "categoryHint.customization": "Temas, scripts, hooks y otros archivos del perfil",
  "category.secrets": "Credenciales y secretos",
  "categoryHint.secrets": "Claves API, tokens, almacenes de autenticación y HOME de subprocesos",
  secretsWarning: "Este archivo contendrá credenciales y valores secretos. Guárdalo de forma segura y no lo compartas.",
  secretsConfirm: "Entiendo que este archivo contendrá secretos",
  format: "Formato del archivo",
  formatHint: ".tar.gz funciona con la importación nativa de Hermes; .zip es cómodo en cualquier sistema.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Nombre del archivo",
  fileNamePlaceholder: "Déjalo vacío para un nombre automático",
  fileNameHint: "La extensión se añade automáticamente",
  destination: "Carpeta de destino",
  destinationPlaceholder: "Carpeta de exportaciones gestionadas",
  destinationHint: "Carpeta absoluta opcional fuera de los perfiles de Hermes. Déjala vacía para usar la carpeta gestionada.",
  exportButton: "Exportar archivo",
  exporting: "Exportando…",
  exportSummary: "{profiles} perfiles · {files} archivos · {size}",
  exportEstimate: "Seleccionado: {profiles} perfiles · {size}",
  exportDone: "Archivo creado",
  exportResultTitle: "Exportación completada",
  savedTo: "Guardado en",
  exportNoProfiles: "Selecciona al menos un perfil.",
  exportNoCategories: "Selecciona al menos una categoría.",
  exportSecretsUnconfirmed: "Confirma que los secretos están incluidos antes de exportar.",
  importTitle: "Importar archivo",
  importHint: "Inspecciona un archivo antes de importarlo. Cada perfil se importa como uno nuevo; no se sobrescribe nada existente.",
  importChoose: "Elegir archivo",
  importChooseHint: "Sube un archivo .tar.gz, .tgz o .zip desde este dispositivo",
  importOrPath: "O inspecciona un archivo que ya esté en este disco",
  importPathPlaceholder: "Ruta absoluta a un archivo",
  importInspectPath: "Inspeccionar ruta",
  importInspecting: "Inspeccionando…",
  importPickFile: "Elegir archivo",
  importNoFile: "Elige primero un archivo.",
  importArchiveSummary: "{format} · {size} · {profiles} perfiles · {files} archivos",
  importHasSecrets: "El archivo contiene credenciales",
  importProfiles: "Perfiles en este archivo",
  importProfilesHint: "Elige perfiles y un nuevo nombre para cada uno",
  importSource: "Perfil del archivo",
  importTarget: "Importar como",
  importTargetPlaceholder: "Nombre del nuevo perfil",
  importTargetInvalid: "Usa minúsculas, números, guiones o guiones bajos",
  importTargetReserved: "Ese nombre está reservado",
  importTargetExists: "Ya existe un perfil con este nombre",
  importTargetDuplicate: "Los nombres de destino deben ser únicos",
  importCategories: "Qué importar",
  importCategoriesHint: "Solo se extraen las categorías seleccionadas del archivo",
  importSecretsWarning: "El archivo contiene credenciales. Se omiten a menos que selecciones Credenciales y secretos.",
  importSecretsConfirm: "Entiendo que se importarán archivos de credenciales",
  importApply: "Importar perfiles seleccionados",
  importApplying: "Importando…",
  importDone: "Importación completada",
  importResultHint: "Perfiles creados",
  importWarnings: "Notas",
  importNoSelection: "Selecciona al menos un perfil.",
  importNoCategories: "Selecciona al menos una categoría para importar.",
  importNoCategoryFiles: "Los perfiles seleccionados no tienen archivos en estas categorías.",
  "warnings.profile_empty": "«{profile}» no tenía archivos en las categorías seleccionadas y se omitió.",
  "warnings.identity_seeded": "Se añadió un profile.yaml mínimo para que Hermes reconozca el nuevo perfil.",
  "warnings.hermes_notify_failed": "El perfil se importó, pero Hermes no pudo actualizar automáticamente los alias o gateways.",
  historyTitle: "Exportaciones e historial",
  historyHint: "Archivos guardados por este plugin y transferencias recientes",
  managedExports: "Exportaciones gestionadas",
  managedExportsHint: "Archivos en {dir}",
  noExports: "Aún no hay exportaciones.",
  recentHistory: "Actividad reciente",
  noHistory: "Aún no hay transferencias.",
  historyExport: "Exportación",
  historyImport: "Importación",
  historyProfiles: "Perfiles: {profiles}",
  historyCategories: "Categorías: {categories}",
  historySecrets: "Incluye secretos",
  deleteHint: "¿Eliminar {name}?",
  deleteConfirm: "Eliminar",
  deleteCancel: "Conservar",
  deleteDone: "Exportación eliminada",
  storagePaths: "Ubicaciones de almacenamiento",
  exportsDir: "Carpeta de exportaciones",
  dataDir: "Datos del plugin",
  profilesRoot: "Carpeta de perfiles",
  hermesHome: "Inicio de Hermes",
  "errors.bad_request": "La solicitud no es válida.",
  "errors.not_found": "No encontrado.",
  "errors.storage_error": "No se pudieron leer o escribir los datos del plugin.",
  "errors.profile_not_found": "No se encontró el perfil «{profile}».",
  "errors.profile_exists": "Ya existe un perfil llamado «{profile}».",
  "errors.profile_invalid_name": "Nombre de perfil no válido. {reason}",
  "errors.profile_reserved": "El nombre de perfil «{reason}» está reservado.",
  "errors.export_no_profiles": "Selecciona al menos un perfil para exportar.",
  "errors.export_no_categories": "Selecciona al menos una categoría de contenido.",
  "errors.export_empty": "Ningún archivo coincide con los perfiles y categorías seleccionados.",
  "errors.secrets_confirmation_required": "Confirma que el archivo puede contener credenciales y secretos.",
  "errors.format_unsupported": "Formato de archivo no compatible.",
  "errors.destination_invalid": "Elige una carpeta de destino válida fuera de los perfiles.",
  "errors.export_failed": "No se pudo crear el archivo del perfil.",
  "errors.import_missing_file": "Elige un archivo para importar.",
  "errors.upload_missing": "No se subió ningún archivo.",
  "errors.upload_too_large": "El archivo subido es demasiado grande.",
  "errors.archive_not_found": "No se encontró el archivo.",
  "errors.archive_invalid": "El archivo no es un archivo de perfil válido.",
  "errors.archive_unsafe": "El archivo contiene una ruta o enlace no seguro.",
  "errors.archive_too_large": "El archivo es demasiado grande para importarlo.",
  "errors.archive_too_many_files": "El archivo contiene demasiados archivos.",
  "errors.import_token_invalid": "El archivo inspeccionado caducó o es desconocido. Inspecciónalo de nuevo.",
  "errors.import_no_profiles": "Selecciona al menos un perfil para importar.",
  "errors.import_profile_missing": "El perfil seleccionado no está en el archivo.",
  "errors.import_empty": "La selección no contiene archivos para importar.",
  "errors.import_failed": "No se pudo importar el archivo del perfil.",
  "errors.import_no_categories": "Selecciona al menos una categoría para importar.",
  "errors.export_not_found": "No se encontró el archivo de exportación.",
  "errors.unknown": "Algo salió mal.",
  "fields.profile": "Perfil",
  "fields.path": "Ruta",
  "fields.fileName": "Nombre del archivo",
  "fields.destination": "Destino",
  "fields.categories": "Categorías",
  "fields.selections": "Perfiles"
};

// locales/fr.json
var fr_default = {
  "meta.name": "Transfert de profils",
  "meta.subtitle": "Exporter et importer des profils Hermes en sécurité",
  "nav.profileTransfer": "Transfert de profils",
  "palette.open": "Transfert de profils : ouvrir la page",
  tabExport: "Exporter",
  tabImport: "Importer",
  tabHistory: "Exports et historique",
  errorTitle: "Une erreur est survenue",
  retry: "Réessayer",
  cancel: "Annuler",
  loading: "Chargement…",
  copy: "Copier le chemin",
  copied: "Chemin copié",
  reveal: "Afficher dans le dossier",
  exportTitle: "Exporter des profils",
  exportHint: "Choisissez les profils et le contenu. Les archives sont écrites sur votre disque.",
  profiles: "Profils",
  profilesHint: "Sélectionnez un ou plusieurs profils à exporter",
  sectionUnassigned: "Non assigné",
  selectAll: "Tout sélectionner",
  selectNone: "Effacer la sélection",
  profileDefault: "Par défaut",
  profileSize: "{files} fichiers · {size}",
  profileSecrets: "Contient des identifiants",
  profileNoFiles: "Aucun fichier dans les catégories sélectionnées",
  categories: "Contenu à inclure",
  categoriesHint: "Les catégories s’appliquent à tous les profils sélectionnés",
  presetEssentials: "Essentiel",
  presetFull: "Complet",
  presetCustom: "Personnalisé",
  presetHint: "Essentiel inclut la config, les mémoires, les skills et les plugins. Complet ajoute l’historique, cron, l’espace de travail et la personnalisation sans les secrets.",
  "category.config": "Config et persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml et autres fichiers de configuration",
  "category.memories": "Mémoires",
  "categoryHint.memories": "Mémoire organisée, connaissances et préférences",
  "category.skills": "Skills",
  "categoryHint.skills": "Skills installées et fournies",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Dossiers de plugins du profil et réglages",
  "category.history": "Sessions et historique",
  "categoryHint.history": "Historique des discussions, base d’état et projets",
  "category.cron": "Tâches cron",
  "categoryHint.cron": "Tâches planifiées du profil",
  "category.workspace": "Espace de travail et plans",
  "categoryHint.workspace": "Fichiers de l’espace de travail et plans",
  "category.customization": "Personnalisation et autres",
  "categoryHint.customization": "Thèmes, scripts, hooks et autres fichiers du profil",
  "category.secrets": "Identifiants et secrets",
  "categoryHint.secrets": "Clés API, jetons, stockages d’authentification et HOME des sous-processus",
  secretsWarning: "Cette archive contiendra des identifiants et des valeurs secrètes. Conservez-la en sécurité et ne la partagez jamais.",
  secretsConfirm: "Je comprends que cette archive contiendra des secrets",
  format: "Format de l’archive",
  formatHint: ".tar.gz fonctionne avec l’import natif des profils Hermes ; .zip est pratique sur tout système.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Nom du fichier",
  fileNamePlaceholder: "Laissez vide pour un nom automatique",
  fileNameHint: "L’extension est ajoutée automatiquement",
  destination: "Dossier de destination",
  destinationPlaceholder: "Dossier d’exports géré",
  destinationHint: "Dossier absolu facultatif hors des profils Hermes. Laissez vide pour utiliser le dossier géré.",
  exportButton: "Exporter l’archive",
  exporting: "Exportation…",
  exportSummary: "{profiles} profils · {files} fichiers · {size}",
  exportEstimate: "Sélection : {profiles} profils · {size}",
  exportDone: "Archive créée",
  exportResultTitle: "Export terminé",
  savedTo: "Enregistré dans",
  exportNoProfiles: "Sélectionnez au moins un profil.",
  exportNoCategories: "Sélectionnez au moins une catégorie.",
  exportSecretsUnconfirmed: "Confirmez l’inclusion des secrets avant l’export.",
  importTitle: "Importer une archive",
  importHint: "Inspectez une archive avant de l’importer. Chaque profil est importé comme nouveau ; rien d’existant n’est écrasé.",
  importChoose: "Choisir une archive",
  importChooseHint: "Téléversez un fichier .tar.gz, .tgz ou .zip depuis cet appareil",
  importOrPath: "Ou inspectez une archive déjà présente sur ce disque",
  importPathPlaceholder: "Chemin absolu d’une archive",
  importInspectPath: "Inspecter le chemin",
  importInspecting: "Inspection…",
  importPickFile: "Choisir un fichier",
  importNoFile: "Choisissez d’abord un fichier d’archive.",
  importArchiveSummary: "{format} · {size} · {profiles} profils · {files} fichiers",
  importHasSecrets: "L’archive contient des identifiants",
  importProfiles: "Profils dans cette archive",
  importProfilesHint: "Choisissez les profils et un nouveau nom pour chacun",
  importSource: "Profil de l’archive",
  importTarget: "Importer sous",
  importTargetPlaceholder: "Nom du nouveau profil",
  importTargetInvalid: "Utilisez des minuscules, chiffres, tirets ou soulignés",
  importTargetReserved: "Ce nom est réservé",
  importTargetExists: "Un profil avec ce nom existe déjà",
  importTargetDuplicate: "Les noms cibles doivent être uniques",
  importCategories: "Contenu à importer",
  importCategoriesHint: "Seules les catégories sélectionnées sont extraites de l’archive",
  importSecretsWarning: "L’archive contient des fichiers d’identifiants. Ils sont ignorés sauf si vous sélectionnez Identifiants et secrets.",
  importSecretsConfirm: "Je comprends que les fichiers d’identifiants seront importés",
  importApply: "Importer les profils sélectionnés",
  importApplying: "Importation…",
  importDone: "Import terminé",
  importResultHint: "Profils créés",
  importWarnings: "Remarques",
  importNoSelection: "Sélectionnez au moins un profil.",
  importNoCategories: "Sélectionnez au moins une catégorie à importer.",
  importNoCategoryFiles: "Les profils sélectionnés n’ont aucun fichier dans ces catégories.",
  "warnings.profile_empty": "« {profile} » n’avait aucun fichier dans les catégories sélectionnées et a été ignoré.",
  "warnings.identity_seeded": "Un profile.yaml minimal a été ajouté pour que Hermes reconnaisse le nouveau profil.",
  "warnings.hermes_notify_failed": "Le profil a été importé, mais Hermes n’a pas pu actualiser automatiquement les alias ou les passerelles.",
  historyTitle: "Exports et historique",
  historyHint: "Archives enregistrées par ce plugin et transferts récents",
  managedExports: "Exports gérés",
  managedExportsHint: "Fichiers dans {dir}",
  noExports: "Aucun export pour l’instant.",
  recentHistory: "Activité récente",
  noHistory: "Aucun transfert pour l’instant.",
  historyExport: "Export",
  historyImport: "Import",
  historyProfiles: "Profils : {profiles}",
  historyCategories: "Catégories : {categories}",
  historySecrets: "Contient des secrets",
  deleteHint: "Supprimer {name} ?",
  deleteConfirm: "Supprimer",
  deleteCancel: "Conserver",
  deleteDone: "Export supprimé",
  storagePaths: "Emplacements de stockage",
  exportsDir: "Dossier des exports",
  dataDir: "Données du plugin",
  profilesRoot: "Dossier des profils",
  hermesHome: "Dossier Hermes",
  "errors.bad_request": "La requête est invalide.",
  "errors.not_found": "Introuvable.",
  "errors.storage_error": "Impossible de lire ou d’écrire les données du plugin.",
  "errors.profile_not_found": "Le profil « {profile} » est introuvable.",
  "errors.profile_exists": "Un profil nommé « {profile} » existe déjà.",
  "errors.profile_invalid_name": "Nom de profil invalide. {reason}",
  "errors.profile_reserved": "Le nom de profil « {reason} » est réservé.",
  "errors.export_no_profiles": "Sélectionnez au moins un profil à exporter.",
  "errors.export_no_categories": "Sélectionnez au moins une catégorie de contenu.",
  "errors.export_empty": "Aucun fichier ne correspond aux profils et catégories sélectionnés.",
  "errors.secrets_confirmation_required": "Confirmez que l’archive peut contenir des identifiants et des secrets.",
  "errors.format_unsupported": "Format d’archive non pris en charge.",
  "errors.destination_invalid": "Choisissez un dossier de destination valide hors des profils.",
  "errors.export_failed": "Impossible de créer l’archive du profil.",
  "errors.import_missing_file": "Choisissez une archive à importer.",
  "errors.upload_missing": "Aucune archive n’a été téléversée.",
  "errors.upload_too_large": "L’archive téléversée est trop volumineuse.",
  "errors.archive_not_found": "L’archive est introuvable.",
  "errors.archive_invalid": "Le fichier n’est pas une archive de profil valide.",
  "errors.archive_unsafe": "L’archive contient un chemin ou un lien dangereux.",
  "errors.archive_too_large": "L’archive est trop volumineuse à importer.",
  "errors.archive_too_many_files": "L’archive contient trop de fichiers.",
  "errors.import_token_invalid": "L’archive inspectée a expiré ou est inconnue. Inspectez-la à nouveau.",
  "errors.import_no_profiles": "Sélectionnez au moins un profil à importer.",
  "errors.import_profile_missing": "Le profil sélectionné n’est pas dans l’archive.",
  "errors.import_empty": "La sélection ne contient aucun fichier à importer.",
  "errors.import_failed": "Impossible d’importer l’archive du profil.",
  "errors.import_no_categories": "Sélectionnez au moins une catégorie à importer.",
  "errors.export_not_found": "Le fichier d’export est introuvable.",
  "errors.unknown": "Une erreur est survenue.",
  "fields.profile": "Profil",
  "fields.path": "Chemin",
  "fields.fileName": "Nom du fichier",
  "fields.destination": "Destination",
  "fields.categories": "Catégories",
  "fields.selections": "Profils"
};

// locales/it.json
var it_default = {
  "meta.name": "Trasferimento profili",
  "meta.subtitle": "Esporta e importa profili Hermes in sicurezza",
  "nav.profileTransfer": "Trasferimento profili",
  "palette.open": "Trasferimento profili: apri pagina",
  tabExport: "Esporta",
  tabImport: "Importa",
  tabHistory: "Esportazioni e cronologia",
  errorTitle: "Qualcosa è andato storto",
  retry: "Riprova",
  cancel: "Annulla",
  loading: "Caricamento…",
  copy: "Copia percorso",
  copied: "Percorso copiato",
  reveal: "Mostra nella cartella",
  exportTitle: "Esporta profili",
  exportHint: "Scegli profili e contenuti. Gli archivi vengono scritti sul tuo disco.",
  profiles: "Profili",
  profilesHint: "Seleziona uno o più profili da esportare",
  sectionUnassigned: "Non assegnato",
  selectAll: "Seleziona tutto",
  selectNone: "Cancella selezione",
  profileDefault: "Predefinito",
  profileSize: "{files} file · {size}",
  profileSecrets: "Contiene credenziali",
  profileNoFiles: "Nessun file nelle categorie selezionate",
  categories: "Cosa includere",
  categoriesHint: "Le categorie si applicano a tutti i profili selezionati",
  presetEssentials: "Essenziale",
  presetFull: "Completo",
  presetCustom: "Personalizzato",
  presetHint: "Essenziale include configurazione, memorie, skill e plugin. Completo aggiunge cronologia, cron, area di lavoro e personalizzazione senza segreti.",
  "category.config": "Configurazione e persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml e altri file di configurazione",
  "category.memories": "Memorie",
  "categoryHint.memories": "Memoria curata, conoscenze e preferenze",
  "category.skills": "Skill",
  "categoryHint.skills": "Skill installate e incluse",
  "category.plugins": "Plugin",
  "categoryHint.plugins": "Cartelle plugin del profilo e impostazioni",
  "category.history": "Sessioni e cronologia",
  "categoryHint.history": "Cronologia chat, database di stato e progetti",
  "category.cron": "Attività cron",
  "categoryHint.cron": "Attività pianificate del profilo",
  "category.workspace": "Area di lavoro e piani",
  "categoryHint.workspace": "File dell’area di lavoro e piani",
  "category.customization": "Personalizzazione e altro",
  "categoryHint.customization": "Temi, script, hook e altri file del profilo",
  "category.secrets": "Credenziali e segreti",
  "categoryHint.secrets": "Chiavi API, token, archivi di autenticazione e HOME dei sottoprocessi",
  secretsWarning: "Questo archivio conterrà credenziali e valori segreti. Conservalo in sicurezza e non condividerlo mai.",
  secretsConfirm: "Capisco che questo archivio conterrà segreti",
  format: "Formato archivio",
  formatHint: ".tar.gz funziona con l’importazione nativa dei profili Hermes; .zip è comodo su qualsiasi sistema.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Nome file",
  fileNamePlaceholder: "Lascia vuoto per un nome automatico",
  fileNameHint: "L’estensione viene aggiunta automaticamente",
  destination: "Cartella di destinazione",
  destinationPlaceholder: "Cartella esportazioni gestite",
  destinationHint: "Cartella assoluta facoltativa fuori dai profili Hermes. Lascia vuoto per usare la cartella gestita.",
  exportButton: "Esporta archivio",
  exporting: "Esportazione…",
  exportSummary: "{profiles} profili · {files} file · {size}",
  exportEstimate: "Selezionato: {profiles} profili · {size}",
  exportDone: "Archivio creato",
  exportResultTitle: "Esportazione completata",
  savedTo: "Salvato in",
  exportNoProfiles: "Seleziona almeno un profilo.",
  exportNoCategories: "Seleziona almeno una categoria.",
  exportSecretsUnconfirmed: "Conferma che i segreti sono inclusi prima di esportare.",
  importTitle: "Importa archivio",
  importHint: "Ispeziona un archivio prima di importarlo. Ogni profilo viene importato come nuovo; nulla di esistente viene sovrascritto.",
  importChoose: "Scegli archivio",
  importChooseHint: "Carica un file .tar.gz, .tgz o .zip da questo dispositivo",
  importOrPath: "Oppure ispeziona un archivio già presente su questo disco",
  importPathPlaceholder: "Percorso assoluto di un archivio",
  importInspectPath: "Ispeziona percorso",
  importInspecting: "Ispezione…",
  importPickFile: "Scegli file",
  importNoFile: "Scegli prima un file di archivio.",
  importArchiveSummary: "{format} · {size} · {profiles} profili · {files} file",
  importHasSecrets: "L’archivio contiene credenziali",
  importProfiles: "Profili in questo archivio",
  importProfilesHint: "Scegli i profili e un nuovo nome per ciascuno",
  importSource: "Profilo nell’archivio",
  importTarget: "Importa come",
  importTargetPlaceholder: "Nome del nuovo profilo",
  importTargetInvalid: "Usa minuscole, numeri, trattini o trattini bassi",
  importTargetReserved: "Quel nome è riservato",
  importTargetExists: "Esiste già un profilo con questo nome",
  importTargetDuplicate: "I nomi di destinazione devono essere univoci",
  importCategories: "Cosa importare",
  importCategoriesHint: "Solo le categorie selezionate vengono estratte dall’archivio",
  importSecretsWarning: "L’archivio contiene file di credenziali. Vengono saltati a meno che tu non selezioni Credenziali e segreti.",
  importSecretsConfirm: "Capisco che i file di credenziali verranno importati",
  importApply: "Importa profili selezionati",
  importApplying: "Importazione…",
  importDone: "Importazione completata",
  importResultHint: "Profili creati",
  importWarnings: "Note",
  importNoSelection: "Seleziona almeno un profilo.",
  importNoCategories: "Seleziona almeno una categoria da importare.",
  importNoCategoryFiles: "I profili selezionati non hanno file in queste categorie.",
  "warnings.profile_empty": "«{profile}» non aveva file nelle categorie selezionate ed è stato saltato.",
  "warnings.identity_seeded": "È stato aggiunto un profile.yaml minimo affinché Hermes riconosca il nuovo profilo.",
  "warnings.hermes_notify_failed": "Il profilo è stato importato, ma Hermes non ha potuto aggiornare automaticamente alias o gateway.",
  historyTitle: "Esportazioni e cronologia",
  historyHint: "Archivi salvati da questo plugin e trasferimenti recenti",
  managedExports: "Esportazioni gestite",
  managedExportsHint: "File in {dir}",
  noExports: "Ancora nessuna esportazione.",
  recentHistory: "Attività recente",
  noHistory: "Ancora nessun trasferimento.",
  historyExport: "Esportazione",
  historyImport: "Importazione",
  historyProfiles: "Profili: {profiles}",
  historyCategories: "Categorie: {categories}",
  historySecrets: "Include segreti",
  deleteHint: "Eliminare {name}?",
  deleteConfirm: "Elimina",
  deleteCancel: "Mantieni",
  deleteDone: "Esportazione eliminata",
  storagePaths: "Percorsi di archiviazione",
  exportsDir: "Cartella esportazioni",
  dataDir: "Dati del plugin",
  profilesRoot: "Cartella profili",
  hermesHome: "Home di Hermes",
  "errors.bad_request": "La richiesta non è valida.",
  "errors.not_found": "Non trovato.",
  "errors.storage_error": "Impossibile leggere o scrivere i dati del plugin.",
  "errors.profile_not_found": "Profilo «{profile}» non trovato.",
  "errors.profile_exists": "Esiste già un profilo chiamato «{profile}».",
  "errors.profile_invalid_name": "Nome profilo non valido. {reason}",
  "errors.profile_reserved": "Il nome di profilo «{reason}» è riservato.",
  "errors.export_no_profiles": "Seleziona almeno un profilo da esportare.",
  "errors.export_no_categories": "Seleziona almeno una categoria di contenuto.",
  "errors.export_empty": "Nessun file corrisponde ai profili e alle categorie selezionati.",
  "errors.secrets_confirmation_required": "Conferma che l’archivio può contenere credenziali e segreti.",
  "errors.format_unsupported": "Formato archivio non supportato.",
  "errors.destination_invalid": "Scegli una cartella di destinazione valida fuori dai profili.",
  "errors.export_failed": "Impossibile creare l’archivio del profilo.",
  "errors.import_missing_file": "Scegli un archivio da importare.",
  "errors.upload_missing": "Nessun archivio caricato.",
  "errors.upload_too_large": "L’archivio caricato è troppo grande.",
  "errors.archive_not_found": "Archivio non trovato.",
  "errors.archive_invalid": "Il file non è un archivio di profilo valido.",
  "errors.archive_unsafe": "L’archivio contiene un percorso o un link non sicuro.",
  "errors.archive_too_large": "L’archivio è troppo grande per l’importazione.",
  "errors.archive_too_many_files": "L’archivio contiene troppi file.",
  "errors.import_token_invalid": "L’archivio ispezionato è scaduto o sconosciuto. Ispezionalo di nuovo.",
  "errors.import_no_profiles": "Seleziona almeno un profilo da importare.",
  "errors.import_profile_missing": "Il profilo selezionato non è nell’archivio.",
  "errors.import_empty": "La selezione non contiene file da importare.",
  "errors.import_failed": "Impossibile importare l’archivio del profilo.",
  "errors.import_no_categories": "Seleziona almeno una categoria da importare.",
  "errors.export_not_found": "File di esportazione non trovato.",
  "errors.unknown": "Qualcosa è andato storto.",
  "fields.profile": "Profilo",
  "fields.path": "Percorso",
  "fields.fileName": "Nome file",
  "fields.destination": "Destinazione",
  "fields.categories": "Categorie",
  "fields.selections": "Profili"
};

// locales/ja.json
var ja_default = {
  "meta.name": "プロファイル転送",
  "meta.subtitle": "Hermes プロファイルを安全にエクスポート・インポート",
  "nav.profileTransfer": "プロファイル転送",
  "palette.open": "プロファイル転送: ページを開く",
  tabExport: "エクスポート",
  tabImport: "インポート",
  tabHistory: "エクスポートと履歴",
  errorTitle: "問題が発生しました",
  retry: "再試行",
  cancel: "キャンセル",
  loading: "読み込み中…",
  copy: "パスをコピー",
  copied: "パスをコピーしました",
  reveal: "フォルダーで表示",
  exportTitle: "プロファイルをエクスポート",
  exportHint: "プロファイルと内容を選択します。アーカイブはローカルディスクに保存されます。",
  profiles: "プロファイル",
  profilesHint: "エクスポートするプロファイルを1つ以上選択",
  sectionUnassigned: "未分類",
  selectAll: "すべて選択",
  selectNone: "選択解除",
  profileDefault: "デフォルト",
  profileSize: "{files} ファイル · {size}",
  profileSecrets: "認証情報を含む",
  profileNoFiles: "選択したカテゴリにファイルがありません",
  categories: "含める内容",
  categoriesHint: "カテゴリは選択したすべてのプロファイルに適用されます",
  presetEssentials: "基本",
  presetFull: "すべて",
  presetCustom: "カスタム",
  presetHint: "基本には設定、メモリ、スキル、プラグインが含まれます。すべてには履歴、cron、ワークスペース、カスタマイズが追加されます（秘密情報は除く）。",
  "category.config": "設定とペルソナ",
  "categoryHint.config": "config.yaml、SOUL.md、profile.yaml などのルート設定ファイル",
  "category.memories": "メモリ",
  "categoryHint.memories": "整理されたメモリ、知識、設定",
  "category.skills": "スキル",
  "categoryHint.skills": "インストール済みおよび組み込みスキル",
  "category.plugins": "プラグイン",
  "categoryHint.plugins": "プロファイルのプラグインフォルダーと設定",
  "category.history": "セッションと履歴",
  "categoryHint.history": "チャット履歴、状態データベース、プロジェクト",
  "category.cron": "Cron ジョブ",
  "categoryHint.cron": "プロファイルに保存された予定ジョブ",
  "category.workspace": "ワークスペースとプラン",
  "categoryHint.workspace": "ワークスペースのファイルとプラン",
  "category.customization": "カスタマイズとその他",
  "categoryHint.customization": "テーマ、スクリプト、フック、その他のプロファイルファイル",
  "category.secrets": "認証情報と秘密情報",
  "categoryHint.secrets": "API キー、トークン、認証ストア、サブプロセスの HOME",
  secretsWarning: "このアーカイブには認証情報と秘密の値が含まれます。安全に保管し、共有しないでください。",
  secretsConfirm: "このアーカイブに秘密情報が含まれることを理解しました",
  format: "アーカイブ形式",
  formatHint: ".tar.gz は Hermes 標準のプロファイルインポートに対応しています。.zip はどの OS でも扱いやすいです。",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "ファイル名",
  fileNamePlaceholder: "空欄で自動名",
  fileNameHint: "拡張子は自動で追加されます",
  destination: "保存先フォルダー",
  destinationPlaceholder: "管理されたエクスポートフォルダー",
  destinationHint: "任意: Hermes プロファイル外の絶対パスのフォルダー。空欄で管理フォルダーを使用します。",
  exportButton: "アーカイブをエクスポート",
  exporting: "エクスポート中…",
  exportSummary: "{profiles} プロファイル · {files} ファイル · {size}",
  exportEstimate: "選択: {profiles} プロファイル · {size}",
  exportDone: "アーカイブを作成しました",
  exportResultTitle: "エクスポート完了",
  savedTo: "保存先",
  exportNoProfiles: "プロファイルを1つ以上選択してください。",
  exportNoCategories: "カテゴリを1つ以上選択してください。",
  exportSecretsUnconfirmed: "エクスポート前に秘密情報を含むことを確認してください。",
  importTitle: "アーカイブをインポート",
  importHint: "インポート前にアーカイブを確認してください。各プロファイルは新規としてインポートされ、既存のものは上書きされません。",
  importChoose: "アーカイブを選択",
  importChooseHint: "このデバイスから .tar.gz、.tgz、.zip ファイルをアップロード",
  importOrPath: "またはこのディスク上にあるアーカイブを確認",
  importPathPlaceholder: "アーカイブの絶対パス",
  importInspectPath: "パスを確認",
  importInspecting: "確認中…",
  importPickFile: "ファイルを選択",
  importNoFile: "先にアーカイブファイルを選択してください。",
  importArchiveSummary: "{format} · {size} · {profiles} プロファイル · {files} ファイル",
  importHasSecrets: "アーカイブに認証情報が含まれています",
  importProfiles: "このアーカイブのプロファイル",
  importProfilesHint: "プロファイルを選び、それぞれの新しい名前を入力してください",
  importSource: "アーカイブのプロファイル",
  importTarget: "インポート名",
  importTargetPlaceholder: "新しいプロファイル名",
  importTargetInvalid: "小文字、数字、ハイフン、アンダースコアを使用してください",
  importTargetReserved: "その名前は予約されています",
  importTargetExists: "同じ名前のプロファイルが既に存在します",
  importTargetDuplicate: "インポート名は一意である必要があります",
  importCategories: "インポートする内容",
  importCategoriesHint: "選択したカテゴリのみアーカイブから展開されます",
  importSecretsWarning: "アーカイブに認証情報ファイルが含まれています。「認証情報と秘密情報」を選択しない限りスキップされます。",
  importSecretsConfirm: "認証情報ファイルがインポートされることを理解しました",
  importApply: "選択したプロファイルをインポート",
  importApplying: "インポート中…",
  importDone: "インポート完了",
  importResultHint: "作成されたプロファイル",
  importWarnings: "注記",
  importNoSelection: "プロファイルを1つ以上選択してください。",
  importNoCategories: "インポートするカテゴリを1つ以上選択してください。",
  importNoCategoryFiles: "選択したプロファイルにはこれらのカテゴリのファイルがありません。",
  "warnings.profile_empty": "「{profile}」には選択したカテゴリのファイルがないためスキップしました。",
  "warnings.identity_seeded": "Hermes が新しいプロファイルを認識できるよう最小限の profile.yaml を追加しました。",
  "warnings.hermes_notify_failed": "プロファイルはインポートされましたが、Hermes がエイリアスやゲートウェイを自動更新できませんでした。",
  historyTitle: "エクスポートと履歴",
  historyHint: "このプラグインが保存したアーカイブと最近の転送",
  managedExports: "管理されたエクスポート",
  managedExportsHint: "{dir} のファイル",
  noExports: "エクスポートはまだありません。",
  recentHistory: "最近のアクティビティ",
  noHistory: "転送はまだありません。",
  historyExport: "エクスポート",
  historyImport: "インポート",
  historyProfiles: "プロファイル: {profiles}",
  historyCategories: "カテゴリ: {categories}",
  historySecrets: "秘密情報を含む",
  deleteHint: "{name} を削除しますか？",
  deleteConfirm: "削除",
  deleteCancel: "保持",
  deleteDone: "エクスポートを削除しました",
  storagePaths: "保存場所",
  exportsDir: "エクスポートフォルダー",
  dataDir: "プラグインデータ",
  profilesRoot: "プロファイルフォルダー",
  hermesHome: "Hermes ホーム",
  "errors.bad_request": "リクエストが無効です。",
  "errors.not_found": "見つかりません。",
  "errors.storage_error": "プラグインデータを読み書きできませんでした。",
  "errors.profile_not_found": "プロファイル「{profile}」が見つかりません。",
  "errors.profile_exists": "「{profile}」という名前のプロファイルは既に存在します。",
  "errors.profile_invalid_name": "プロファイル名が無効です。{reason}",
  "errors.profile_reserved": "プロファイル名「{reason}」は予約されています。",
  "errors.export_no_profiles": "エクスポートするプロファイルを1つ以上選択してください。",
  "errors.export_no_categories": "内容カテゴリを1つ以上選択してください。",
  "errors.export_empty": "選択したプロファイルとカテゴリに一致するファイルがありません。",
  "errors.secrets_confirmation_required": "アーカイブに認証情報と秘密情報が含まれる可能性を確認してください。",
  "errors.format_unsupported": "サポートされていないアーカイブ形式です。",
  "errors.destination_invalid": "プロファイル外の有効な保存先フォルダーを選択してください。",
  "errors.export_failed": "プロファイルアーカイブを作成できませんでした。",
  "errors.import_missing_file": "インポートするアーカイブファイルを選択してください。",
  "errors.upload_missing": "アーカイブがアップロードされていません。",
  "errors.upload_too_large": "アップロードされたアーカイブが大きすぎます。",
  "errors.archive_not_found": "アーカイブが見つかりません。",
  "errors.archive_invalid": "有効なプロファイルアーカイブではありません。",
  "errors.archive_unsafe": "アーカイブに安全でないパスまたはリンクが含まれています。",
  "errors.archive_too_large": "アーカイブが大きすぎてインポートできません。",
  "errors.archive_too_many_files": "アーカイブにファイルが多すぎます。",
  "errors.import_token_invalid": "確認済みアーカイブの期限切れまたは不明です。再度確認してください。",
  "errors.import_no_profiles": "インポートするプロファイルを1つ以上選択してください。",
  "errors.import_profile_missing": "選択したプロファイルがアーカイブにありません。",
  "errors.import_empty": "選択内容にインポートするファイルがありません。",
  "errors.import_failed": "プロファイルアーカイブをインポートできませんでした。",
  "errors.import_no_categories": "インポートするカテゴリを1つ以上選択してください。",
  "errors.export_not_found": "エクスポートファイルが見つかりません。",
  "errors.unknown": "問題が発生しました。",
  "fields.profile": "プロファイル",
  "fields.path": "パス",
  "fields.fileName": "ファイル名",
  "fields.destination": "保存先",
  "fields.categories": "カテゴリ",
  "fields.selections": "プロファイル"
};

// locales/ko.json
var ko_default = {
  "meta.name": "프로필 전송",
  "meta.subtitle": "Hermes 프로필을 안전하게 내보내고 가져오기",
  "nav.profileTransfer": "프로필 전송",
  "palette.open": "프로필 전송: 페이지 열기",
  tabExport: "내보내기",
  tabImport: "가져오기",
  tabHistory: "내보내기 및 기록",
  errorTitle: "문제가 발생했습니다",
  retry: "다시 시도",
  cancel: "취소",
  loading: "불러오는 중…",
  copy: "경로 복사",
  copied: "경로 복사됨",
  reveal: "폴더에서 보기",
  exportTitle: "프로필 내보내기",
  exportHint: "프로필과 포함할 내용을 선택하세요. 아카이브는 로컬 디스크에 저장됩니다.",
  profiles: "프로필",
  profilesHint: "내보낼 프로필을 하나 이상 선택하세요",
  sectionUnassigned: "미지정",
  selectAll: "모두 선택",
  selectNone: "선택 해제",
  profileDefault: "기본",
  profileSize: "{files}개 파일 · {size}",
  profileSecrets: "자격 증명 포함",
  profileNoFiles: "선택한 범주에 파일이 없습니다",
  categories: "포함할 내용",
  categoriesHint: "범주는 선택한 모든 프로필에 적용됩니다",
  presetEssentials: "기본",
  presetFull: "전체",
  presetCustom: "사용자 지정",
  presetHint: "기본에는 구성, 메모, 스킬, 플러그인이 포함됩니다. 전체에는 기록, cron, 작업 공간, 사용자 지정이 추가되며 비밀은 제외됩니다.",
  "category.config": "구성 및 페르소나",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml 및 기타 루트 구성 파일",
  "category.memories": "메모리",
  "categoryHint.memories": "정리된 메모리, 지식 및 선호도",
  "category.skills": "스킬",
  "categoryHint.skills": "설치 및 번들 스킬",
  "category.plugins": "플러그인",
  "categoryHint.plugins": "프로필 플러그인 폴더 및 설정",
  "category.history": "세션 및 기록",
  "categoryHint.history": "채팅 기록, 상태 데이터베이스 및 프로젝트",
  "category.cron": "Cron 작업",
  "categoryHint.cron": "프로필에 저장된 예약 작업",
  "category.workspace": "작업 공간 및 계획",
  "categoryHint.workspace": "작업 공간 파일 및 계획",
  "category.customization": "사용자 지정 및 기타",
  "categoryHint.customization": "테마, 스크립트, 후크 및 기타 프로필 파일",
  "category.secrets": "자격 증명 및 비밀",
  "categoryHint.secrets": "API 키, 토큰, 인증 저장소 및 하위 프로세스 HOME",
  secretsWarning: "이 아카이브에는 자격 증명과 비밀 값이 포함됩니다. 안전하게 보관하고 공유하지 마세요.",
  secretsConfirm: "이 아카이브에 비밀이 포함됨을 이해합니다",
  format: "아카이브 형식",
  formatHint: ".tar.gz는 Hermes 기본 프로필 가져오기와 호환됩니다. .zip은 모든 운영 체제에서 편리합니다.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "파일 이름",
  fileNamePlaceholder: "자동 이름을 사용하려면 비워 두세요",
  fileNameHint: "확장자가 자동으로 추가됩니다",
  destination: "대상 폴더",
  destinationPlaceholder: "관리되는 내보내기 폴더",
  destinationHint: "선택 사항: Hermes 프로필 외부의 절대 경로 폴더. 비워 두면 관리 폴더를 사용합니다.",
  exportButton: "아카이브 내보내기",
  exporting: "내보내는 중…",
  exportSummary: "프로필 {profiles}개 · 파일 {files}개 · {size}",
  exportEstimate: "선택: 프로필 {profiles}개 · {size}",
  exportDone: "아카이브 생성됨",
  exportResultTitle: "내보내기 완료",
  savedTo: "저장 위치",
  exportNoProfiles: "프로필을 하나 이상 선택하세요.",
  exportNoCategories: "범주를 하나 이상 선택하세요.",
  exportSecretsUnconfirmed: "내보내기 전에 비밀 포함을 확인하세요.",
  importTitle: "아카이브 가져오기",
  importHint: "가져오기 전에 아카이브를 검사하세요. 모든 프로필은 새 프로필로 가져오며 기존 항목은 덮어쓰지 않습니다.",
  importChoose: "아카이브 선택",
  importChooseHint: "이 기기에서 .tar.gz, .tgz 또는 .zip 파일 업로드",
  importOrPath: "또는 이 디스크에 이미 있는 아카이브 검사",
  importPathPlaceholder: "아카이브의 절대 경로",
  importInspectPath: "경로 검사",
  importInspecting: "검사 중…",
  importPickFile: "파일 선택",
  importNoFile: "먼저 아카이브 파일을 선택하세요.",
  importArchiveSummary: "{format} · {size} · 프로필 {profiles}개 · 파일 {files}개",
  importHasSecrets: "아카이브에 자격 증명 포함",
  importProfiles: "이 아카이브의 프로필",
  importProfilesHint: "프로필을 선택하고 각각 새 이름을 입력하세요",
  importSource: "아카이브 프로필",
  importTarget: "가져올 이름",
  importTargetPlaceholder: "새 프로필 이름",
  importTargetInvalid: "소문자, 숫자, 하이픈 또는 밑줄을 사용하세요",
  importTargetReserved: "예약된 이름입니다",
  importTargetExists: "같은 이름의 프로필이 이미 있습니다",
  importTargetDuplicate: "대상 이름은 고유해야 합니다",
  importCategories: "가져올 내용",
  importCategoriesHint: "선택한 범주만 아카이브에서 추출됩니다",
  importSecretsWarning: "아카이브에 자격 증명 파일이 있습니다. 자격 증명 및 비밀을 선택하지 않으면 건너뜁니다.",
  importSecretsConfirm: "자격 증명 파일을 가져옴을 이해합니다",
  importApply: "선택한 프로필 가져오기",
  importApplying: "가져오는 중…",
  importDone: "가져오기 완료",
  importResultHint: "생성된 프로필",
  importWarnings: "참고",
  importNoSelection: "프로필을 하나 이상 선택하세요.",
  importNoCategories: "가져올 범주를 하나 이상 선택하세요.",
  importNoCategoryFiles: "선택한 프로필에 이 범주의 파일이 없습니다.",
  "warnings.profile_empty": "“{profile}”에 선택한 범주의 파일이 없어 건너뛰었습니다.",
  "warnings.identity_seeded": "Hermes가 새 프로필을 인식하도록 최소 profile.yaml을 추가했습니다.",
  "warnings.hermes_notify_failed": "프로필은 가져왔지만 Hermes가 별칭이나 게이트웨이를 자동으로 갱신하지 못했습니다.",
  historyTitle: "내보내기 및 기록",
  historyHint: "이 플러그인이 저장한 아카이브와 최근 전송",
  managedExports: "관리되는 내보내기",
  managedExportsHint: "{dir}의 파일",
  noExports: "아직 내보내기가 없습니다.",
  recentHistory: "최근 활동",
  noHistory: "아직 전송이 없습니다.",
  historyExport: "내보내기",
  historyImport: "가져오기",
  historyProfiles: "프로필: {profiles}",
  historyCategories: "범주: {categories}",
  historySecrets: "비밀 포함",
  deleteHint: "{name}을(를) 삭제할까요?",
  deleteConfirm: "삭제",
  deleteCancel: "유지",
  deleteDone: "내보내기 삭제됨",
  storagePaths: "저장 위치",
  exportsDir: "내보내기 폴더",
  dataDir: "플러그인 데이터",
  profilesRoot: "프로필 폴더",
  hermesHome: "Hermes 홈",
  "errors.bad_request": "요청이 잘못되었습니다.",
  "errors.not_found": "찾을 수 없습니다.",
  "errors.storage_error": "플러그인 데이터를 읽거나 쓰지 못했습니다.",
  "errors.profile_not_found": "프로필 “{profile}”을(를) 찾을 수 없습니다.",
  "errors.profile_exists": "“{profile}”라는 프로필이 이미 있습니다.",
  "errors.profile_invalid_name": "잘못된 프로필 이름입니다. {reason}",
  "errors.profile_reserved": "프로필 이름 “{reason}”은(는) 예약되어 있습니다.",
  "errors.export_no_profiles": "내보낼 프로필을 하나 이상 선택하세요.",
  "errors.export_no_categories": "콘텐츠 범주를 하나 이상 선택하세요.",
  "errors.export_empty": "선택한 프로필과 범주에 맞는 파일이 없습니다.",
  "errors.secrets_confirmation_required": "아카이브에 자격 증명과 비밀이 포함될 수 있음을 확인하세요.",
  "errors.format_unsupported": "지원되지 않는 아카이브 형식입니다.",
  "errors.destination_invalid": "프로필 외부의 유효한 대상 폴더를 선택하세요.",
  "errors.export_failed": "프로필 아카이브를 만들지 못했습니다.",
  "errors.import_missing_file": "가져올 아카이브 파일을 선택하세요.",
  "errors.upload_missing": "아카이브가 업로드되지 않았습니다.",
  "errors.upload_too_large": "업로드한 아카이브가 너무 큽니다.",
  "errors.archive_not_found": "아카이브를 찾을 수 없습니다.",
  "errors.archive_invalid": "유효한 프로필 아카이브가 아닙니다.",
  "errors.archive_unsafe": "아카이브에 안전하지 않은 경로나 링크가 있습니다.",
  "errors.archive_too_large": "아카이브가 너무 커서 가져올 수 없습니다.",
  "errors.archive_too_many_files": "아카이브에 파일이 너무 많습니다.",
  "errors.import_token_invalid": "검사한 아카이브가 만료되었거나 알 수 없습니다. 다시 검사하세요.",
  "errors.import_no_profiles": "가져올 프로필을 하나 이상 선택하세요.",
  "errors.import_profile_missing": "선택한 프로필이 아카이브에 없습니다.",
  "errors.import_empty": "선택 항목에 가져올 파일이 없습니다.",
  "errors.import_failed": "프로필 아카이브를 가져오지 못했습니다.",
  "errors.import_no_categories": "가져올 범주를 하나 이상 선택하세요.",
  "errors.export_not_found": "내보내기 파일을 찾을 수 없습니다.",
  "errors.unknown": "문제가 발생했습니다.",
  "fields.profile": "프로필",
  "fields.path": "경로",
  "fields.fileName": "파일 이름",
  "fields.destination": "대상",
  "fields.categories": "범주",
  "fields.selections": "프로필"
};

// locales/pt.json
var pt_default = {
  "meta.name": "Transferência de perfis",
  "meta.subtitle": "Exporte e importe perfis do Hermes com segurança",
  "nav.profileTransfer": "Transferência de perfis",
  "palette.open": "Transferência de perfis: abrir página",
  tabExport: "Exportar",
  tabImport: "Importar",
  tabHistory: "Exportações e histórico",
  errorTitle: "Algo deu errado",
  retry: "Tentar novamente",
  cancel: "Cancelar",
  loading: "Carregando…",
  copy: "Copiar caminho",
  copied: "Caminho copiado",
  reveal: "Mostrar na pasta",
  exportTitle: "Exportar perfis",
  exportHint: "Escolha perfis e conteúdo. Os arquivos são salvos no seu disco.",
  profiles: "Perfis",
  profilesHint: "Selecione um ou mais perfis para exportar",
  sectionUnassigned: "Sem seção",
  selectAll: "Selecionar tudo",
  selectNone: "Limpar seleção",
  profileDefault: "Padrão",
  profileSize: "{files} arquivos · {size}",
  profileSecrets: "Contém credenciais",
  profileNoFiles: "Nenhum arquivo nas categorias selecionadas",
  categories: "O que incluir",
  categoriesHint: "As categorias se aplicam a todos os perfis selecionados",
  presetEssentials: "Essenciais",
  presetFull: "Completo",
  presetCustom: "Personalizado",
  presetHint: "Essenciais inclui config, memórias, skills e plugins. Completo adiciona histórico, cron, workspace e personalização sem segredos.",
  "category.config": "Configuração e persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml e outros arquivos de configuração",
  "category.memories": "Memórias",
  "categoryHint.memories": "Memória curada, conhecimento e preferências",
  "category.skills": "Skills",
  "categoryHint.skills": "Skills instaladas e incluídas",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Pastas de plugins do perfil e configurações",
  "category.history": "Sessões e histórico",
  "categoryHint.history": "Histórico de chats, banco de estado e projetos",
  "category.cron": "Tarefas cron",
  "categoryHint.cron": "Tarefas agendadas do perfil",
  "category.workspace": "Workspace e planos",
  "categoryHint.workspace": "Arquivos do workspace e planos",
  "category.customization": "Personalização e outros",
  "categoryHint.customization": "Temas, scripts, hooks e outros arquivos do perfil",
  "category.secrets": "Credenciais e segredos",
  "categoryHint.secrets": "Chaves de API, tokens, armazenamentos de autenticação e HOME de subprocessos",
  secretsWarning: "Este arquivo conterá credenciais e valores secretos. Guarde-o com segurança e nunca o compartilhe.",
  secretsConfirm: "Entendo que este arquivo conterá segredos",
  format: "Formato do arquivo",
  formatHint: ".tar.gz funciona com a importação nativa do Hermes; .zip é prático em qualquer sistema.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Nome do arquivo",
  fileNamePlaceholder: "Deixe vazio para um nome automático",
  fileNameHint: "A extensão é adicionada automaticamente",
  destination: "Pasta de destino",
  destinationPlaceholder: "Pasta de exportações gerenciadas",
  destinationHint: "Pasta absoluta opcional fora dos perfis do Hermes. Deixe vazia para usar a pasta gerenciada.",
  exportButton: "Exportar arquivo",
  exporting: "Exportando…",
  exportSummary: "{profiles} perfis · {files} arquivos · {size}",
  exportEstimate: "Selecionado: {profiles} perfis · {size}",
  exportDone: "Arquivo criado",
  exportResultTitle: "Exportação concluída",
  savedTo: "Salvo em",
  exportNoProfiles: "Selecione pelo menos um perfil.",
  exportNoCategories: "Selecione pelo menos uma categoria.",
  exportSecretsUnconfirmed: "Confirme que os segredos estão incluídos antes de exportar.",
  importTitle: "Importar arquivo",
  importHint: "Inspecione um arquivo antes de importar. Cada perfil é importado como novo; nada existente é sobrescrito.",
  importChoose: "Escolher arquivo",
  importChooseHint: "Envie um arquivo .tar.gz, .tgz ou .zip deste dispositivo",
  importOrPath: "Ou inspecione um arquivo já presente neste disco",
  importPathPlaceholder: "Caminho absoluto para um arquivo",
  importInspectPath: "Inspecionar caminho",
  importInspecting: "Inspecionando…",
  importPickFile: "Escolher arquivo",
  importNoFile: "Escolha primeiro um arquivo.",
  importArchiveSummary: "{format} · {size} · {profiles} perfis · {files} arquivos",
  importHasSecrets: "O arquivo contém credenciais",
  importProfiles: "Perfis neste arquivo",
  importProfilesHint: "Escolha perfis e um novo nome para cada um",
  importSource: "Perfil do arquivo",
  importTarget: "Importar como",
  importTargetPlaceholder: "Nome do novo perfil",
  importTargetInvalid: "Use letras minúsculas, números, hífens ou sublinhados",
  importTargetReserved: "Esse nome é reservado",
  importTargetExists: "Já existe um perfil com esse nome",
  importTargetDuplicate: "Os nomes de destino devem ser únicos",
  importCategories: "O que importar",
  importCategoriesHint: "Apenas as categorias selecionadas são extraídas do arquivo",
  importSecretsWarning: "O arquivo contém credenciais. Elas são ignoradas a menos que você selecione Credenciais e segredos.",
  importSecretsConfirm: "Entendo que arquivos de credenciais serão importados",
  importApply: "Importar perfis selecionados",
  importApplying: "Importando…",
  importDone: "Importação concluída",
  importResultHint: "Perfis criados",
  importWarnings: "Observações",
  importNoSelection: "Selecione pelo menos um perfil.",
  importNoCategories: "Selecione pelo menos uma categoria para importar.",
  importNoCategoryFiles: "Os perfis selecionados não têm arquivos nessas categorias.",
  "warnings.profile_empty": "“{profile}” não tinha arquivos nas categorias selecionadas e foi ignorado.",
  "warnings.identity_seeded": "Um profile.yaml mínimo foi adicionado para o Hermes reconhecer o novo perfil.",
  "warnings.hermes_notify_failed": "O perfil foi importado, mas o Hermes não conseguiu atualizar automaticamente aliases ou gateways.",
  historyTitle: "Exportações e histórico",
  historyHint: "Arquivos salvos por este plugin e transferências recentes",
  managedExports: "Exportações gerenciadas",
  managedExportsHint: "Arquivos em {dir}",
  noExports: "Nenhuma exportação ainda.",
  recentHistory: "Atividade recente",
  noHistory: "Nenhuma transferência ainda.",
  historyExport: "Exportação",
  historyImport: "Importação",
  historyProfiles: "Perfis: {profiles}",
  historyCategories: "Categorias: {categories}",
  historySecrets: "Inclui segredos",
  deleteHint: "Excluir {name}?",
  deleteConfirm: "Excluir",
  deleteCancel: "Manter",
  deleteDone: "Exportação excluída",
  storagePaths: "Locais de armazenamento",
  exportsDir: "Pasta de exportações",
  dataDir: "Dados do plugin",
  profilesRoot: "Pasta de perfis",
  hermesHome: "Casa do Hermes",
  "errors.bad_request": "A solicitação é inválida.",
  "errors.not_found": "Não encontrado.",
  "errors.storage_error": "Não foi possível ler ou gravar os dados do plugin.",
  "errors.profile_not_found": "O perfil “{profile}” não foi encontrado.",
  "errors.profile_exists": "Já existe um perfil chamado “{profile}”.",
  "errors.profile_invalid_name": "Nome de perfil inválido. {reason}",
  "errors.profile_reserved": "O nome de perfil “{reason}” é reservado.",
  "errors.export_no_profiles": "Selecione pelo menos um perfil para exportar.",
  "errors.export_no_categories": "Selecione pelo menos uma categoria de conteúdo.",
  "errors.export_empty": "Nenhum arquivo corresponde aos perfis e categorias selecionados.",
  "errors.secrets_confirmation_required": "Confirme que o arquivo pode conter credenciais e segredos.",
  "errors.format_unsupported": "Formato de arquivo não suportado.",
  "errors.destination_invalid": "Escolha uma pasta de destino válida fora dos perfis.",
  "errors.export_failed": "Não foi possível criar o arquivo do perfil.",
  "errors.import_missing_file": "Escolha um arquivo para importar.",
  "errors.upload_missing": "Nenhum arquivo foi enviado.",
  "errors.upload_too_large": "O arquivo enviado é muito grande.",
  "errors.archive_not_found": "O arquivo não foi encontrado.",
  "errors.archive_invalid": "O arquivo não é um arquivo de perfil válido.",
  "errors.archive_unsafe": "O arquivo contém um caminho ou link inseguro.",
  "errors.archive_too_large": "O arquivo é muito grande para importar.",
  "errors.archive_too_many_files": "O arquivo contém arquivos demais.",
  "errors.import_token_invalid": "O arquivo inspecionado expirou ou é desconhecido. Inspecione novamente.",
  "errors.import_no_profiles": "Selecione pelo menos um perfil para importar.",
  "errors.import_profile_missing": "O perfil selecionado não está no arquivo.",
  "errors.import_empty": "A seleção não contém arquivos para importar.",
  "errors.import_failed": "Não foi possível importar o arquivo do perfil.",
  "errors.import_no_categories": "Selecione pelo menos uma categoria para importar.",
  "errors.export_not_found": "O arquivo de exportação não foi encontrado.",
  "errors.unknown": "Algo deu errado.",
  "fields.profile": "Perfil",
  "fields.path": "Caminho",
  "fields.fileName": "Nome do arquivo",
  "fields.destination": "Destino",
  "fields.categories": "Categorias",
  "fields.selections": "Perfis"
};

// locales/ru.json
var ru_default = {
  "meta.name": "Перенос профилей",
  "meta.subtitle": "Безопасный экспорт и импорт профилей Hermes",
  "nav.profileTransfer": "Перенос профилей",
  "palette.open": "Перенос профилей: открыть страницу",
  tabExport: "Экспорт",
  tabImport: "Импорт",
  tabHistory: "Экспорт и история",
  errorTitle: "Что-то пошло не так",
  retry: "Повторить",
  cancel: "Отмена",
  loading: "Загрузка…",
  copy: "Копировать путь",
  copied: "Путь скопирован",
  reveal: "Показать в папке",
  exportTitle: "Экспорт профилей",
  exportHint: "Выберите профили и содержимое. Архивы сохраняются на ваш диск.",
  profiles: "Профили",
  profilesHint: "Выберите один или несколько профилей для экспорта",
  sectionUnassigned: "Без раздела",
  selectAll: "Выбрать все",
  selectNone: "Снять выбор",
  profileDefault: "По умолчанию",
  profileSize: "{files} файлов · {size}",
  profileSecrets: "Содержит учётные данные",
  profileNoFiles: "Нет файлов в выбранных категориях",
  categories: "Что включить",
  categoriesHint: "Категории применяются ко всем выбранным профилям",
  presetEssentials: "Базовый",
  presetFull: "Полный",
  presetCustom: "Свой",
  presetHint: "Базовый: конфиг, память, навыки и плагины. Полный добавляет историю, cron, рабочую область и оформление без секретов.",
  "category.config": "Конфиг и персона",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml и другие файлы конфигурации",
  "category.memories": "Память",
  "categoryHint.memories": "Память, знания и предпочтения",
  "category.skills": "Навыки",
  "categoryHint.skills": "Установленные и встроенные навыки",
  "category.plugins": "Плагины",
  "categoryHint.plugins": "Папки плагинов профиля и настройки",
  "category.history": "Сессии и история",
  "categoryHint.history": "История чатов, база состояния и проекты",
  "category.cron": "Задачи cron",
  "categoryHint.cron": "Запланированные задачи профиля",
  "category.workspace": "Рабочая область и планы",
  "categoryHint.workspace": "Файлы рабочей области и планы",
  "category.customization": "Оформление и прочее",
  "categoryHint.customization": "Темы, скрипты, хуки и другие файлы профиля",
  "category.secrets": "Учётные данные и секреты",
  "categoryHint.secrets": "API-ключи, токены, хранилища авторизации и HOME подпроцессов",
  secretsWarning: "Архив будет содержать учётные данные и секретные значения. Храните его надёжно и никому не передавайте.",
  secretsConfirm: "Я понимаю, что архив будет содержать секреты",
  format: "Формат архива",
  formatHint: ".tar.gz подходит для штатного импорта профиля Hermes; .zip удобен в любой ОС.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Имя файла",
  fileNamePlaceholder: "Оставьте пустым для автоматического имени",
  fileNameHint: "Расширение добавится автоматически",
  destination: "Папка назначения",
  destinationPlaceholder: "Папка экспортов плагина",
  destinationHint: "Необязательная абсолютная папка вне профилей Hermes. Оставьте пустой, чтобы использовать папку экспортов плагина.",
  exportButton: "Экспортировать архив",
  exporting: "Экспорт…",
  exportSummary: "{profiles} профилей · {files} файлов · {size}",
  exportEstimate: "Выбрано: {profiles} профилей · {size}",
  exportDone: "Архив создан",
  exportResultTitle: "Экспорт завершён",
  savedTo: "Сохранено в",
  exportNoProfiles: "Выберите хотя бы один профиль.",
  exportNoCategories: "Выберите хотя бы одну категорию.",
  exportSecretsUnconfirmed: "Подтвердите включение секретов перед экспортом.",
  importTitle: "Импорт архива",
  importHint: "Проверьте архив перед импортом. Каждый профиль импортируется как новый; существующие профили не перезаписываются.",
  importChoose: "Выбрать архив",
  importChooseHint: "Загрузите файл .tar.gz, .tgz или .zip с этого устройства",
  importOrPath: "Или проверьте архив, уже лежащий на диске",
  importPathPlaceholder: "Абсолютный путь к архиву",
  importInspectPath: "Проверить путь",
  importInspecting: "Проверка…",
  importPickFile: "Выбрать файл",
  importNoFile: "Сначала выберите файл архива.",
  importArchiveSummary: "{format} · {size} · профилей: {profiles} · файлов: {files}",
  importHasSecrets: "Архив содержит учётные данные",
  importProfiles: "Профили в архиве",
  importProfilesHint: "Выберите профили и новое имя для каждого",
  importSource: "Профиль в архиве",
  importTarget: "Импортировать как",
  importTargetPlaceholder: "Имя нового профиля",
  importTargetInvalid: "Используйте строчные буквы, цифры, дефисы или подчёркивания",
  importTargetReserved: "Это имя зарезервировано",
  importTargetExists: "Профиль с таким именем уже существует",
  importTargetDuplicate: "Имена профилей должны быть уникальными",
  importCategories: "Что импортировать",
  importCategoriesHint: "Из архива извлекаются только выбранные категории",
  importSecretsWarning: "Архив содержит файлы с учётными данными. Они пропускаются, если не выбрать «Учётные данные и секреты».",
  importSecretsConfirm: "Я понимаю, что файлы с учётными данными будут импортированы",
  importApply: "Импортировать выбранные профили",
  importApplying: "Импорт…",
  importDone: "Импорт завершён",
  importResultHint: "Созданные профили",
  importWarnings: "Примечания",
  importNoSelection: "Выберите хотя бы один профиль.",
  importNoCategories: "Выберите хотя бы одну категорию для импорта.",
  importNoCategoryFiles: "В выбранных профилях нет файлов выбранных категорий.",
  "warnings.profile_empty": "«{profile}» не содержит файлов в выбранных категориях и был пропущен.",
  "warnings.identity_seeded": "Добавлен минимальный profile.yaml, чтобы Hermes распознал новый профиль.",
  "warnings.hermes_notify_failed": "Профиль импортирован, но Hermes не смог автоматически обновить алиасы или шлюзы.",
  historyTitle: "Экспорт и история",
  historyHint: "Архивы, сохранённые плагином, и последние операции",
  managedExports: "Экспорты плагина",
  managedExportsHint: "Файлы в {dir}",
  noExports: "Экспортов пока нет.",
  recentHistory: "Последние действия",
  noHistory: "Операций пока нет.",
  historyExport: "Экспорт",
  historyImport: "Импорт",
  historyProfiles: "Профили: {profiles}",
  historyCategories: "Категории: {categories}",
  historySecrets: "С секретами",
  deleteHint: "Удалить {name}?",
  deleteConfirm: "Удалить",
  deleteCancel: "Оставить",
  deleteDone: "Экспорт удалён",
  storagePaths: "Расположения",
  exportsDir: "Папка экспортов",
  dataDir: "Данные плагина",
  profilesRoot: "Папка профилей",
  hermesHome: "Домашняя папка Hermes",
  "errors.bad_request": "Некорректный запрос.",
  "errors.not_found": "Не найдено.",
  "errors.storage_error": "Не удалось прочитать или записать данные плагина.",
  "errors.profile_not_found": "Профиль «{profile}» не найден.",
  "errors.profile_exists": "Профиль с именем «{profile}» уже существует.",
  "errors.profile_invalid_name": "Недопустимое имя профиля. {reason}",
  "errors.profile_reserved": "Имя профиля «{reason}» зарезервировано.",
  "errors.export_no_profiles": "Выберите хотя бы один профиль для экспорта.",
  "errors.export_no_categories": "Выберите хотя бы одну категорию содержимого.",
  "errors.export_empty": "Нет файлов, подходящих под выбранные профили и категории.",
  "errors.secrets_confirmation_required": "Подтвердите, что архив может содержать учётные данные и секреты.",
  "errors.format_unsupported": "Неподдерживаемый формат архива.",
  "errors.destination_invalid": "Выберите корректную папку назначения вне профилей.",
  "errors.export_failed": "Не удалось создать архив профиля.",
  "errors.import_missing_file": "Выберите файл архива для импорта.",
  "errors.upload_missing": "Архив не был загружен.",
  "errors.upload_too_large": "Загруженный архив слишком большой.",
  "errors.archive_not_found": "Архив не найден.",
  "errors.archive_invalid": "Файл не является корректным архивом профиля.",
  "errors.archive_unsafe": "Архив содержит небезопасный путь или ссылку.",
  "errors.archive_too_large": "Архив слишком большой для импорта.",
  "errors.archive_too_many_files": "Архив содержит слишком много файлов.",
  "errors.import_token_invalid": "Проверенный архив устарел или неизвестен. Проверьте его снова.",
  "errors.import_no_profiles": "Выберите хотя бы один профиль для импорта.",
  "errors.import_profile_missing": "Выбранного профиля нет в архиве.",
  "errors.import_empty": "В выбранных данных нет файлов для импорта.",
  "errors.import_failed": "Не удалось импортировать архив профиля.",
  "errors.import_no_categories": "Выберите хотя бы одну категорию для импорта.",
  "errors.export_not_found": "Файл экспорта не найден.",
  "errors.unknown": "Что-то пошло не так.",
  "fields.profile": "Профиль",
  "fields.path": "Путь",
  "fields.fileName": "Имя файла",
  "fields.destination": "Папка назначения",
  "fields.categories": "Категории",
  "fields.selections": "Профили"
};

// locales/tr.json
var tr_default = {
  "meta.name": "Profil aktarımı",
  "meta.subtitle": "Hermes profillerini güvenle dışa ve içe aktarın",
  "nav.profileTransfer": "Profil aktarımı",
  "palette.open": "Profil aktarımı: sayfayı aç",
  tabExport: "Dışa aktar",
  tabImport: "İçe aktar",
  tabHistory: "Dışa aktarımlar ve geçmiş",
  errorTitle: "Bir şeyler ters gitti",
  retry: "Yeniden dene",
  cancel: "İptal",
  loading: "Yükleniyor…",
  copy: "Yolu kopyala",
  copied: "Yol kopyalandı",
  reveal: "Klasörde göster",
  exportTitle: "Profilleri dışa aktar",
  exportHint: "Profilleri ve içeriği seçin. Arşivler diskinize yazılır.",
  profiles: "Profiller",
  profilesHint: "Dışa aktarmak için bir veya daha fazla profil seçin",
  sectionUnassigned: "Atanmamış",
  selectAll: "Tümünü seç",
  selectNone: "Seçimi temizle",
  profileDefault: "Varsayılan",
  profileSize: "{files} dosya · {size}",
  profileSecrets: "Kimlik bilgileri içerir",
  profileNoFiles: "Seçilen kategorilerde dosya yok",
  categories: "Neler dahil edilsin",
  categoriesHint: "Kategoriler seçilen tüm profillere uygulanır",
  presetEssentials: "Temel",
  presetFull: "Tam",
  presetCustom: "Özel",
  presetHint: "Temel; yapılandırma, anılar, beceriler ve eklentileri içerir. Tam; geçmiş, cron, çalışma alanı ve özelleştirmeyi gizli bilgiler olmadan ekler.",
  "category.config": "Yapılandırma ve persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml ve diğer kök yapılandırma dosyaları",
  "category.memories": "Anılar",
  "categoryHint.memories": "Düzenlenmiş bellek, bilgi ve tercihler",
  "category.skills": "Beceriler",
  "categoryHint.skills": "Yüklü ve paketlenmiş beceriler",
  "category.plugins": "Eklentiler",
  "categoryHint.plugins": "Profil eklenti klasörleri ve ayarları",
  "category.history": "Oturumlar ve geçmiş",
  "categoryHint.history": "Sohbet geçmişi, durum veritabanı ve projeler",
  "category.cron": "Cron görevleri",
  "categoryHint.cron": "Profildeki zamanlanmış görevler",
  "category.workspace": "Çalışma alanı ve planlar",
  "categoryHint.workspace": "Çalışma alanı dosyaları ve planlar",
  "category.customization": "Özelleştirme ve diğer",
  "categoryHint.customization": "Temalar, betikler, kancalar ve diğer profil dosyaları",
  "category.secrets": "Kimlik bilgileri ve gizli bilgiler",
  "categoryHint.secrets": "API anahtarları, belirteçler, kimlik depoları ve alt süreç HOME",
  secretsWarning: "Bu arşiv kimlik bilgileri ve gizli değerler içerecek. Güvenli saklayın ve asla paylaşmayın.",
  secretsConfirm: "Bu arşivin gizli bilgiler içereceğini anlıyorum",
  format: "Arşiv biçimi",
  formatHint: ".tar.gz yerel Hermes profil içe aktarımıyla çalışır; .zip her işletim sisteminde kullanışlıdır.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Dosya adı",
  fileNamePlaceholder: "Otomatik ad için boş bırakın",
  fileNameHint: "Uzantı otomatik eklenir",
  destination: "Hedef klasör",
  destinationPlaceholder: "Yönetilen dışa aktarma klasörü",
  destinationHint: "Hermes profilleri dışında isteğe bağlı mutlak klasör. Yönetilen klasör için boş bırakın.",
  exportButton: "Arşivi dışa aktar",
  exporting: "Dışa aktarılıyor…",
  exportSummary: "{profiles} profil · {files} dosya · {size}",
  exportEstimate: "Seçili: {profiles} profil · {size}",
  exportDone: "Arşiv oluşturuldu",
  exportResultTitle: "Dışa aktarma tamamlandı",
  savedTo: "Kaydedildi",
  exportNoProfiles: "En az bir profil seçin.",
  exportNoCategories: "En az bir kategori seçin.",
  exportSecretsUnconfirmed: "Dışa aktarmadan önce gizli bilgilerin dahil olduğunu onaylayın.",
  importTitle: "Arşivi içe aktar",
  importHint: "İçe aktarmadan önce arşivi inceleyin. Her profil yeni olarak içe aktarılır; mevcut hiçbir şeyin üzerine yazılmaz.",
  importChoose: "Arşiv seç",
  importChooseHint: "Bu cihazdan bir .tar.gz, .tgz veya .zip dosyası yükleyin",
  importOrPath: "Veya bu diskte olan bir arşivi inceleyin",
  importPathPlaceholder: "Arşive mutlak yol",
  importInspectPath: "Yolu incele",
  importInspecting: "İnceleniyor…",
  importPickFile: "Dosya seç",
  importNoFile: "Önce bir arşiv dosyası seçin.",
  importArchiveSummary: "{format} · {size} · {profiles} profil · {files} dosya",
  importHasSecrets: "Arşiv kimlik bilgileri içeriyor",
  importProfiles: "Bu arşivdeki profiller",
  importProfilesHint: "Profilleri ve her biri için yeni bir ad seçin",
  importSource: "Arşiv profili",
  importTarget: "Şu adla içe aktar",
  importTargetPlaceholder: "Yeni profil adı",
  importTargetInvalid: "Küçük harf, rakam, tire veya alt çizgi kullanın",
  importTargetReserved: "Bu ad ayrılmış",
  importTargetExists: "Bu adla bir profil zaten var",
  importTargetDuplicate: "Hedef adlar benzersiz olmalıdır",
  importCategories: "Neler içe aktarılsın",
  importCategoriesHint: "Arşivden yalnızca seçilen kategoriler çıkarılır",
  importSecretsWarning: "Arşiv kimlik dosyaları içeriyor. Kimlik bilgileri ve gizli bilgiler seçilmedikçe atlanır.",
  importSecretsConfirm: "Kimlik dosyalarının içe aktarılacağını anlıyorum",
  importApply: "Seçilen profilleri içe aktar",
  importApplying: "İçe aktarılıyor…",
  importDone: "İçe aktarma tamamlandı",
  importResultHint: "Oluşturulan profiller",
  importWarnings: "Notlar",
  importNoSelection: "En az bir profil seçin.",
  importNoCategories: "İçe aktarmak için en az bir kategori seçin.",
  importNoCategoryFiles: "Seçilen profillerde bu kategorilerde dosya yok.",
  "warnings.profile_empty": "“{profile}” seçilen kategorilerde dosya içermiyordu ve atlandı.",
  "warnings.identity_seeded": "Hermes’in yeni profili tanıması için minimal bir profile.yaml eklendi.",
  "warnings.hermes_notify_failed": "Profil içe aktarıldı ancak Hermes takma adları veya ağ geçitlerini otomatik güncelleyemedi.",
  historyTitle: "Dışa aktarımlar ve geçmiş",
  historyHint: "Bu eklentinin kaydettiği arşivler ve son aktarımlar",
  managedExports: "Yönetilen dışa aktarımlar",
  managedExportsHint: "{dir} içindeki dosyalar",
  noExports: "Henüz dışa aktarma yok.",
  recentHistory: "Son etkinlik",
  noHistory: "Henüz aktarım yok.",
  historyExport: "Dışa aktarma",
  historyImport: "İçe aktarma",
  historyProfiles: "Profiller: {profiles}",
  historyCategories: "Kategoriler: {categories}",
  historySecrets: "Gizli bilgiler dahil",
  deleteHint: "{name} silinsin mi?",
  deleteConfirm: "Sil",
  deleteCancel: "Sakla",
  deleteDone: "Dışa aktarma silindi",
  storagePaths: "Depolama konumları",
  exportsDir: "Dışa aktarma klasörü",
  dataDir: "Eklenti verileri",
  profilesRoot: "Profiller klasörü",
  hermesHome: "Hermes ana dizini",
  "errors.bad_request": "İstek geçersiz.",
  "errors.not_found": "Bulunamadı.",
  "errors.storage_error": "Eklenti verileri okunamadı veya yazılamadı.",
  "errors.profile_not_found": "“{profile}” profili bulunamadı.",
  "errors.profile_exists": "“{profile}” adlı bir profil zaten var.",
  "errors.profile_invalid_name": "Geçersiz profil adı. {reason}",
  "errors.profile_reserved": "“{reason}” profil adı ayrılmıştır.",
  "errors.export_no_profiles": "Dışa aktarmak için en az bir profil seçin.",
  "errors.export_no_categories": "En az bir içerik kategorisi seçin.",
  "errors.export_empty": "Seçilen profiller ve kategorilerle eşleşen dosya yok.",
  "errors.secrets_confirmation_required": "Arşivin kimlik bilgileri ve gizli bilgiler içerebileceğini onaylayın.",
  "errors.format_unsupported": "Desteklenmeyen arşiv biçimi.",
  "errors.destination_invalid": "Profiller dışında geçerli bir hedef klasör seçin.",
  "errors.export_failed": "Profil arşivi oluşturulamadı.",
  "errors.import_missing_file": "İçe aktarmak için bir arşiv dosyası seçin.",
  "errors.upload_missing": "Arşiv yüklenmedi.",
  "errors.upload_too_large": "Yüklenen arşiv çok büyük.",
  "errors.archive_not_found": "Arşiv bulunamadı.",
  "errors.archive_invalid": "Dosya geçerli bir profil arşivi değil.",
  "errors.archive_unsafe": "Arşiv güvenli olmayan bir yol veya bağlantı içeriyor.",
  "errors.archive_too_large": "Arşiv içe aktarmak için çok büyük.",
  "errors.archive_too_many_files": "Arşiv çok fazla dosya içeriyor.",
  "errors.import_token_invalid": "İncelenen arşivin süresi doldu veya bilinmiyor. Yeniden inceleyin.",
  "errors.import_no_profiles": "İçe aktarmak için en az bir profil seçin.",
  "errors.import_profile_missing": "Seçilen profil arşivde yok.",
  "errors.import_empty": "Seçimde içe aktarılacak dosya yok.",
  "errors.import_failed": "Profil arşivi içe aktarılamadı.",
  "errors.import_no_categories": "İçe aktarmak için en az bir kategori seçin.",
  "errors.export_not_found": "Dışa aktarma dosyası bulunamadı.",
  "errors.unknown": "Bir şeyler ters gitti.",
  "fields.profile": "Profil",
  "fields.path": "Yol",
  "fields.fileName": "Dosya adı",
  "fields.destination": "Hedef",
  "fields.categories": "Kategoriler",
  "fields.selections": "Profiller"
};

// locales/uk.json
var uk_default = {
  "meta.name": "Перенесення профілів",
  "meta.subtitle": "Безпечний експорт та імпорт профілів Hermes",
  "nav.profileTransfer": "Перенесення профілів",
  "palette.open": "Перенесення профілів: відкрити сторінку",
  tabExport: "Експорт",
  tabImport: "Імпорт",
  tabHistory: "Експорт та історія",
  errorTitle: "Щось пішло не так",
  retry: "Повторити",
  cancel: "Скасувати",
  loading: "Завантаження…",
  copy: "Копіювати шлях",
  copied: "Шлях скопійовано",
  reveal: "Показати в папці",
  exportTitle: "Експорт профілів",
  exportHint: "Виберіть профілі та вміст. Архіви зберігаються на ваш диск.",
  profiles: "Профілі",
  profilesHint: "Виберіть один або кілька профілів для експорту",
  sectionUnassigned: "Без розділу",
  selectAll: "Вибрати всі",
  selectNone: "Зняти вибір",
  profileDefault: "За замовчуванням",
  profileSize: "{files} файлів · {size}",
  profileSecrets: "Містить облікові дані",
  profileNoFiles: "Немає файлів у вибраних категоріях",
  categories: "Що включити",
  categoriesHint: "Категорії застосовуються до всіх вибраних профілів",
  presetEssentials: "Базовий",
  presetFull: "Повний",
  presetCustom: "Свій",
  presetHint: "Базовий: конфіг, пам’ять, навички та плагіни. Повний додає історію, cron, робочу область і оформлення без секретів.",
  "category.config": "Конфіг і персона",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml та інші файли конфігурації",
  "category.memories": "Пам’ять",
  "categoryHint.memories": "Пам’ять, знання та вподобання",
  "category.skills": "Навички",
  "categoryHint.skills": "Встановлені та вбудовані навички",
  "category.plugins": "Плагіни",
  "categoryHint.plugins": "Папки плагінів профілю та налаштування",
  "category.history": "Сесії та історія",
  "categoryHint.history": "Історія чатів, база стану та проєкти",
  "category.cron": "Завдання cron",
  "categoryHint.cron": "Заплановані завдання профілю",
  "category.workspace": "Робоча область і плани",
  "categoryHint.workspace": "Файли робочої області та плани",
  "category.customization": "Оформлення та інше",
  "categoryHint.customization": "Теми, скрипти, хуки та інші файли профілю",
  "category.secrets": "Облікові дані та секрети",
  "categoryHint.secrets": "API-ключі, токени, сховища авторизації та HOME підпроцесів",
  secretsWarning: "Архів міститиме облікові дані та секретні значення. Зберігайте його надійно й нікому не передавайте.",
  secretsConfirm: "Я розумію, що архів міститиме секрети",
  format: "Формат архіву",
  formatHint: ".tar.gz підходить для штатного імпорту профілю Hermes; .zip зручний у будь-якій ОС.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "Ім’я файлу",
  fileNamePlaceholder: "Залиште порожнім для автоматичного імені",
  fileNameHint: "Розширення додається автоматично",
  destination: "Папка призначення",
  destinationPlaceholder: "Папка експортів плагіна",
  destinationHint: "Необов’язкова абсолютна папка поза профілями Hermes. Залиште порожньою, щоб використати папку експортів плагіна.",
  exportButton: "Експортувати архів",
  exporting: "Експорт…",
  exportSummary: "{profiles} профілів · {files} файлів · {size}",
  exportEstimate: "Вибрано: {profiles} профілів · {size}",
  exportDone: "Архів створено",
  exportResultTitle: "Експорт завершено",
  savedTo: "Збережено в",
  exportNoProfiles: "Виберіть хоча б один профіль.",
  exportNoCategories: "Виберіть хоча б одну категорію.",
  exportSecretsUnconfirmed: "Підтвердьте включення секретів перед експортом.",
  importTitle: "Імпорт архіву",
  importHint: "Перевірте архів перед імпортом. Кожен профіль імпортується як новий; наявні не перезаписуються.",
  importChoose: "Вибрати архів",
  importChooseHint: "Завантажте файл .tar.gz, .tgz або .zip з цього пристрою",
  importOrPath: "Або перевірте архів, що вже є на диску",
  importPathPlaceholder: "Абсолютний шлях до архіву",
  importInspectPath: "Перевірити шлях",
  importInspecting: "Перевірка…",
  importPickFile: "Вибрати файл",
  importNoFile: "Спершу виберіть файл архіву.",
  importArchiveSummary: "{format} · {size} · профілів: {profiles} · файлів: {files}",
  importHasSecrets: "Архів містить облікові дані",
  importProfiles: "Профілі в архіві",
  importProfilesHint: "Виберіть профілі та нове ім’я для кожного",
  importSource: "Профіль в архіві",
  importTarget: "Імпортувати як",
  importTargetPlaceholder: "Ім’я нового профілю",
  importTargetInvalid: "Використовуйте малі літери, цифри, дефіси або підкреслення",
  importTargetReserved: "Це ім’я зарезервоване",
  importTargetExists: "Профіль із таким ім’ям уже існує",
  importTargetDuplicate: "Імена профілів мають бути унікальними",
  importCategories: "Що імпортувати",
  importCategoriesHint: "З архіву витягуються лише вибрані категорії",
  importSecretsWarning: "Архів містить файли облікових даних. Їх пропущено, якщо не вибрати «Облікові дані та секрети».",
  importSecretsConfirm: "Я розумію, що файли облікових даних буде імпортовано",
  importApply: "Імпортувати вибрані профілі",
  importApplying: "Імпорт…",
  importDone: "Імпорт завершено",
  importResultHint: "Створені профілі",
  importWarnings: "Примітки",
  importNoSelection: "Виберіть хоча б один профіль.",
  importNoCategories: "Виберіть хоча б одну категорію для імпорту.",
  importNoCategoryFiles: "У вибраних профілях немає файлів вибраних категорій.",
  "warnings.profile_empty": "«{profile}» не містить файлів у вибраних категоріях і був пропущений.",
  "warnings.identity_seeded": "Додано мінімальний profile.yaml, щоб Hermes розпізнав новий профіль.",
  "warnings.hermes_notify_failed": "Профіль імпортовано, але Hermes не зміг автоматично оновити аліаси чи шлюзи.",
  historyTitle: "Експорт та історія",
  historyHint: "Архіви, збережені плагіном, і останні операції",
  managedExports: "Експорти плагіна",
  managedExportsHint: "Файли в {dir}",
  noExports: "Експортів ще немає.",
  recentHistory: "Останні дії",
  noHistory: "Операцій ще немає.",
  historyExport: "Експорт",
  historyImport: "Імпорт",
  historyProfiles: "Профілі: {profiles}",
  historyCategories: "Категорії: {categories}",
  historySecrets: "Із секретами",
  deleteHint: "Видалити {name}?",
  deleteConfirm: "Видалити",
  deleteCancel: "Залишити",
  deleteDone: "Експорт видалено",
  storagePaths: "Розташування",
  exportsDir: "Папка експортів",
  dataDir: "Дані плагіна",
  profilesRoot: "Папка профілів",
  hermesHome: "Домашня папка Hermes",
  "errors.bad_request": "Некоректний запит.",
  "errors.not_found": "Не знайдено.",
  "errors.storage_error": "Не вдалося прочитати або записати дані плагіна.",
  "errors.profile_not_found": "Профіль «{profile}» не знайдено.",
  "errors.profile_exists": "Профіль із ім’ям «{profile}» уже існує.",
  "errors.profile_invalid_name": "Недопустиме ім’я профілю. {reason}",
  "errors.profile_reserved": "Ім’я профілю «{reason}» зарезервоване.",
  "errors.export_no_profiles": "Виберіть хоча б один профіль для експорту.",
  "errors.export_no_categories": "Виберіть хоча б одну категорію вмісту.",
  "errors.export_empty": "Немає файлів під вибрані профілі та категорії.",
  "errors.secrets_confirmation_required": "Підтвердьте, що архів може містити облікові дані та секрети.",
  "errors.format_unsupported": "Непідтримуваний формат архіву.",
  "errors.destination_invalid": "Виберіть коректну папку призначення поза профілями.",
  "errors.export_failed": "Не вдалося створити архів профілю.",
  "errors.import_missing_file": "Виберіть файл архіву для імпорту.",
  "errors.upload_missing": "Архів не було завантажено.",
  "errors.upload_too_large": "Завантажений архів завеликий.",
  "errors.archive_not_found": "Архів не знайдено.",
  "errors.archive_invalid": "Файл не є коректним архівом профілю.",
  "errors.archive_unsafe": "Архів містить небезпечний шлях або посилання.",
  "errors.archive_too_large": "Архів завеликий для імпорту.",
  "errors.archive_too_many_files": "Архів містить забагато файлів.",
  "errors.import_token_invalid": "Перевірений архів застарів або невідомий. Перевірте його знову.",
  "errors.import_no_profiles": "Виберіть хоча б один профіль для імпорту.",
  "errors.import_profile_missing": "Вибраного профілю немає в архіві.",
  "errors.import_empty": "У вибраних даних немає файлів для імпорту.",
  "errors.import_failed": "Не вдалося імпортувати архів профілю.",
  "errors.import_no_categories": "Виберіть хоча б одну категорію для імпорту.",
  "errors.export_not_found": "Файл експорту не знайдено.",
  "errors.unknown": "Щось пішло не так.",
  "fields.profile": "Профіль",
  "fields.path": "Шлях",
  "fields.fileName": "Ім’я файлу",
  "fields.destination": "Папка призначення",
  "fields.categories": "Категорії",
  "fields.selections": "Профілі"
};

// locales/zh.json
var zh_default = {
  "meta.name": "配置文件传输",
  "meta.subtitle": "安全地导出和导入 Hermes 配置文件",
  "nav.profileTransfer": "配置文件传输",
  "palette.open": "配置文件传输：打开页面",
  tabExport: "导出",
  tabImport: "导入",
  tabHistory: "导出与历史",
  errorTitle: "出了点问题",
  retry: "重试",
  cancel: "取消",
  loading: "加载中…",
  copy: "复制路径",
  copied: "路径已复制",
  reveal: "在文件夹中显示",
  exportTitle: "导出配置文件",
  exportHint: "选择配置文件和要包含的内容。归档将写入本地磁盘。",
  profiles: "配置文件",
  profilesHint: "选择一个或多个要导出的配置文件",
  sectionUnassigned: "未分组",
  selectAll: "全选",
  selectNone: "清除选择",
  profileDefault: "默认",
  profileSize: "{files} 个文件 · {size}",
  profileSecrets: "包含凭据",
  profileNoFiles: "所选分类中没有文件",
  categories: "包含内容",
  categoriesHint: "分类将应用于所有选中的配置文件",
  presetEssentials: "基础",
  presetFull: "完整",
  presetCustom: "自定义",
  presetHint: "基础包含配置、记忆、技能和插件。完整还会加入历史、cron、工作区和个性化，但不包含机密。",
  "category.config": "配置与角色",
  "categoryHint.config": "config.yaml、SOUL.md、profile.yaml 及其他根配置文件",
  "category.memories": "记忆",
  "categoryHint.memories": "整理后的记忆、知识和偏好",
  "category.skills": "技能",
  "categoryHint.skills": "已安装和内置的技能",
  "category.plugins": "插件",
  "categoryHint.plugins": "配置文件的插件文件夹和设置",
  "category.history": "会话与历史",
  "categoryHint.history": "聊天历史、状态数据库和项目",
  "category.cron": "Cron 任务",
  "categoryHint.cron": "配置文件中存储的计划任务",
  "category.workspace": "工作区与计划",
  "categoryHint.workspace": "工作区文件和计划",
  "category.customization": "个性化与其他",
  "categoryHint.customization": "主题、脚本、钩子及其他配置文件",
  "category.secrets": "凭据与机密",
  "categoryHint.secrets": "API 密钥、令牌、认证存储和子进程 HOME",
  secretsWarning: "此归档将包含凭据和机密值。请妥善保管，切勿分享。",
  secretsConfirm: "我了解此归档将包含机密",
  format: "归档格式",
  formatHint: ".tar.gz 可用于 Hermes 原生配置文件导入；.zip 在任何操作系统上都方便。",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "文件名",
  fileNamePlaceholder: "留空以自动命名",
  fileNameHint: "自动添加扩展名",
  destination: "目标文件夹",
  destinationPlaceholder: "受管理的导出文件夹",
  destinationHint: "可选：Hermes 配置文件之外的绝对路径文件夹。留空使用受管理的导出文件夹。",
  exportButton: "导出归档",
  exporting: "正在导出…",
  exportSummary: "{profiles} 个配置文件 · {files} 个文件 · {size}",
  exportEstimate: "已选：{profiles} 个配置文件 · {size}",
  exportDone: "归档已创建",
  exportResultTitle: "导出完成",
  savedTo: "保存到",
  exportNoProfiles: "请至少选择一个配置文件。",
  exportNoCategories: "请至少选择一个分类。",
  exportSecretsUnconfirmed: "导出前请确认包含机密。",
  importTitle: "导入归档",
  importHint: "导入前先检查归档。每个配置文件都会作为新配置文件导入；不会覆盖现有内容。",
  importChoose: "选择归档",
  importChooseHint: "从此设备上传 .tar.gz、.tgz 或 .zip 文件",
  importOrPath: "或检查磁盘上已有的归档",
  importPathPlaceholder: "归档的绝对路径",
  importInspectPath: "检查路径",
  importInspecting: "检查中…",
  importPickFile: "选择文件",
  importNoFile: "请先选择归档文件。",
  importArchiveSummary: "{format} · {size} · {profiles} 个配置文件 · {files} 个文件",
  importHasSecrets: "归档包含凭据",
  importProfiles: "此归档中的配置文件",
  importProfilesHint: "选择配置文件并为每个填写新名称",
  importSource: "归档中的配置文件",
  importTarget: "导入为",
  importTargetPlaceholder: "新配置文件名称",
  importTargetInvalid: "仅使用小写字母、数字、连字符或下划线",
  importTargetReserved: "该名称已被保留",
  importTargetExists: "已存在同名配置文件",
  importTargetDuplicate: "目标名称必须唯一",
  importCategories: "导入内容",
  importCategoriesHint: "仅从归档中提取所选分类",
  importSecretsWarning: "归档包含凭据文件。除非选择“凭据与机密”，否则会跳过。",
  importSecretsConfirm: "我了解将导入凭据文件",
  importApply: "导入所选配置文件",
  importApplying: "正在导入…",
  importDone: "导入完成",
  importResultHint: "已创建的配置文件",
  importWarnings: "备注",
  importNoSelection: "请至少选择一个配置文件。",
  importNoCategories: "请至少选择一个要导入的分类。",
  importNoCategoryFiles: "所选配置文件在这些分类中没有文件。",
  "warnings.profile_empty": "“{profile}”在所选分类中没有文件，已跳过。",
  "warnings.identity_seeded": "已添加最小的 profile.yaml，使 Hermes 识别新配置文件。",
  "warnings.hermes_notify_failed": "配置文件已导入，但 Hermes 无法自动刷新别名或网关。",
  historyTitle: "导出与历史",
  historyHint: "此插件保存的归档和最近传输",
  managedExports: "受管理的导出",
  managedExportsHint: "{dir} 中的文件",
  noExports: "暂无导出。",
  recentHistory: "最近活动",
  noHistory: "暂无传输。",
  historyExport: "导出",
  historyImport: "导入",
  historyProfiles: "配置文件：{profiles}",
  historyCategories: "分类：{categories}",
  historySecrets: "包含机密",
  deleteHint: "删除 {name}？",
  deleteConfirm: "删除",
  deleteCancel: "保留",
  deleteDone: "导出已删除",
  storagePaths: "存储位置",
  exportsDir: "导出文件夹",
  dataDir: "插件数据",
  profilesRoot: "配置文件文件夹",
  hermesHome: "Hermes 主目录",
  "errors.bad_request": "请求无效。",
  "errors.not_found": "未找到。",
  "errors.storage_error": "无法读写插件数据。",
  "errors.profile_not_found": "未找到配置文件“{profile}”。",
  "errors.profile_exists": "名为“{profile}”的配置文件已存在。",
  "errors.profile_invalid_name": "配置文件名称无效。{reason}",
  "errors.profile_reserved": "配置文件名称“{reason}”已被保留。",
  "errors.export_no_profiles": "请至少选择一个要导出的配置文件。",
  "errors.export_no_categories": "请至少选择一个内容分类。",
  "errors.export_empty": "选定的配置文件和分类中没有匹配的文件。",
  "errors.secrets_confirmation_required": "请确认归档可能包含凭据和机密。",
  "errors.format_unsupported": "不支持的归档格式。",
  "errors.destination_invalid": "请选择配置文件之外的有效目标文件夹。",
  "errors.export_failed": "无法创建配置文件归档。",
  "errors.import_missing_file": "请选择要导入的归档文件。",
  "errors.upload_missing": "未上传归档。",
  "errors.upload_too_large": "上传的归档过大。",
  "errors.archive_not_found": "未找到归档。",
  "errors.archive_invalid": "该文件不是有效的配置文件归档。",
  "errors.archive_unsafe": "归档包含不安全的路径或链接。",
  "errors.archive_too_large": "归档过大，无法导入。",
  "errors.archive_too_many_files": "归档包含的文件过多。",
  "errors.import_token_invalid": "已检查的归档已过期或未知。请重新检查。",
  "errors.import_no_profiles": "请至少选择一个要导入的配置文件。",
  "errors.import_profile_missing": "所选配置文件不在归档中。",
  "errors.import_empty": "所选内容中没有可导入的文件。",
  "errors.import_failed": "无法导入配置文件归档。",
  "errors.import_no_categories": "请至少选择一个要导入的分类。",
  "errors.export_not_found": "未找到导出文件。",
  "errors.unknown": "出了点问题。",
  "fields.profile": "配置文件",
  "fields.path": "路径",
  "fields.fileName": "文件名",
  "fields.destination": "目标",
  "fields.categories": "分类",
  "fields.selections": "配置文件"
};

// locales/zh-hant.json
var zh_hant_default = {
  "meta.name": "設定檔傳輸",
  "meta.subtitle": "安全地匯出與匯入 Hermes 設定檔",
  "nav.profileTransfer": "設定檔傳輸",
  "palette.open": "設定檔傳輸：開啟頁面",
  tabExport: "匯出",
  tabImport: "匯入",
  tabHistory: "匯出與歷史",
  errorTitle: "發生錯誤",
  retry: "重試",
  cancel: "取消",
  loading: "載入中…",
  copy: "複製路徑",
  copied: "路徑已複製",
  reveal: "在資料夾中顯示",
  exportTitle: "匯出設定檔",
  exportHint: "選擇設定檔與要包含的內容。封存檔會寫入本機磁碟。",
  profiles: "設定檔",
  profilesHint: "選擇一個或多個要匯出的設定檔",
  sectionUnassigned: "未分組",
  selectAll: "全選",
  selectNone: "清除選取",
  profileDefault: "預設",
  profileSize: "{files} 個檔案 · {size}",
  profileSecrets: "包含憑證",
  profileNoFiles: "所選類別中沒有檔案",
  categories: "包含內容",
  categoriesHint: "類別會套用至所有選取的設定檔",
  presetEssentials: "基本",
  presetFull: "完整",
  presetCustom: "自訂",
  presetHint: "基本包含設定、記憶、技能與外掛。完整另含歷史、cron、工作區與個人化，但不含機密。",
  "category.config": "設定與角色",
  "categoryHint.config": "config.yaml、SOUL.md、profile.yaml 及其他根設定檔",
  "category.memories": "記憶",
  "categoryHint.memories": "整理過的記憶、知識與偏好",
  "category.skills": "技能",
  "categoryHint.skills": "已安裝與內建的技能",
  "category.plugins": "外掛",
  "categoryHint.plugins": "設定檔的外掛資料夾與設定",
  "category.history": "工作階段與歷史",
  "categoryHint.history": "聊天歷史、狀態資料庫與專案",
  "category.cron": "Cron 工作",
  "categoryHint.cron": "設定檔中儲存的排程工作",
  "category.workspace": "工作區與計畫",
  "categoryHint.workspace": "工作區檔案與計畫",
  "category.customization": "個人化與其他",
  "categoryHint.customization": "主題、指令碼、鉤子及其他設定檔檔案",
  "category.secrets": "憑證與機密",
  "categoryHint.secrets": "API 金鑰、權杖、驗證儲存與子程序 HOME",
  secretsWarning: "此封存檔將包含憑證與機密值。請妥善保存，切勿分享。",
  secretsConfirm: "我了解此封存檔將包含機密",
  format: "封存格式",
  formatHint: ".tar.gz 適用於 Hermes 原生設定檔匯入；.zip 在任何作業系統都方便。",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "檔案名稱",
  fileNamePlaceholder: "留空以自動命名",
  fileNameHint: "會自動加上副檔名",
  destination: "目的地資料夾",
  destinationPlaceholder: "受管理的匯出資料夾",
  destinationHint: "選填：Hermes 設定檔之外的絕對路徑資料夾。留空使用受管理的匯出資料夾。",
  exportButton: "匯出封存檔",
  exporting: "正在匯出…",
  exportSummary: "{profiles} 個設定檔 · {files} 個檔案 · {size}",
  exportEstimate: "已選取：{profiles} 個設定檔 · {size}",
  exportDone: "已建立封存檔",
  exportResultTitle: "匯出完成",
  savedTo: "儲存於",
  exportNoProfiles: "請至少選擇一個設定檔。",
  exportNoCategories: "請至少選擇一個類別。",
  exportSecretsUnconfirmed: "匯出前請確認包含機密。",
  importTitle: "匯入封存檔",
  importHint: "匯入前請檢查封存檔。每個設定檔都會匯入為新設定檔；不會覆寫現有內容。",
  importChoose: "選擇封存檔",
  importChooseHint: "從此裝置上傳 .tar.gz、.tgz 或 .zip 檔案",
  importOrPath: "或檢查磁碟上已有的封存檔",
  importPathPlaceholder: "封存檔的絕對路徑",
  importInspectPath: "檢查路徑",
  importInspecting: "檢查中…",
  importPickFile: "選擇檔案",
  importNoFile: "請先選擇封存檔。",
  importArchiveSummary: "{format} · {size} · {profiles} 個設定檔 · {files} 個檔案",
  importHasSecrets: "封存檔包含憑證",
  importProfiles: "此封存檔中的設定檔",
  importProfilesHint: "選擇設定檔並為每個輸入新名稱",
  importSource: "封存檔中的設定檔",
  importTarget: "匯入為",
  importTargetPlaceholder: "新設定檔名稱",
  importTargetInvalid: "僅使用小寫字母、數字、連字號或底線",
  importTargetReserved: "此名稱已被保留",
  importTargetExists: "已有同名設定檔",
  importTargetDuplicate: "目標名稱必須唯一",
  importCategories: "匯入內容",
  importCategoriesHint: "僅從封存檔擷取所選類別",
  importSecretsWarning: "封存檔包含憑證檔案。除非選擇「憑證與機密」，否則會略過。",
  importSecretsConfirm: "我了解將匯入憑證檔案",
  importApply: "匯入選取的設定檔",
  importApplying: "正在匯入…",
  importDone: "匯入完成",
  importResultHint: "已建立的設定檔",
  importWarnings: "備註",
  importNoSelection: "請至少選擇一個設定檔。",
  importNoCategories: "請至少選擇一個要匯入的類別。",
  importNoCategoryFiles: "選取的設定檔在這些類別中沒有檔案。",
  "warnings.profile_empty": "「{profile}」在所選類別中沒有檔案，已略過。",
  "warnings.identity_seeded": "已加入最小的 profile.yaml，讓 Hermes 辨識新設定檔。",
  "warnings.hermes_notify_failed": "設定檔已匯入，但 Hermes 無法自動更新別名或閘道。",
  historyTitle: "匯出與歷史",
  historyHint: "此外掛儲存的封存檔與最近傳輸",
  managedExports: "受管理的匯出",
  managedExportsHint: "{dir} 中的檔案",
  noExports: "尚無匯出。",
  recentHistory: "最近活動",
  noHistory: "尚無傳輸。",
  historyExport: "匯出",
  historyImport: "匯入",
  historyProfiles: "設定檔：{profiles}",
  historyCategories: "類別：{categories}",
  historySecrets: "包含機密",
  deleteHint: "刪除 {name}？",
  deleteConfirm: "刪除",
  deleteCancel: "保留",
  deleteDone: "已刪除匯出",
  storagePaths: "儲存位置",
  exportsDir: "匯出資料夾",
  dataDir: "外掛資料",
  profilesRoot: "設定檔資料夾",
  hermesHome: "Hermes 主目錄",
  "errors.bad_request": "要求無效。",
  "errors.not_found": "找不到。",
  "errors.storage_error": "無法讀寫外掛資料。",
  "errors.profile_not_found": "找不到設定檔「{profile}」。",
  "errors.profile_exists": "名為「{profile}」的設定檔已存在。",
  "errors.profile_invalid_name": "設定檔名稱無效。{reason}",
  "errors.profile_reserved": "設定檔名稱「{reason}」已被保留。",
  "errors.export_no_profiles": "請至少選擇一個要匯出的設定檔。",
  "errors.export_no_categories": "請至少選擇一個內容類別。",
  "errors.export_empty": "選取的設定檔與類別中沒有符合的檔案。",
  "errors.secrets_confirmation_required": "請確認封存檔可能包含憑證與機密。",
  "errors.format_unsupported": "不支援的封存格式。",
  "errors.destination_invalid": "請選擇設定檔之外的有效目的地資料夾。",
  "errors.export_failed": "無法建立設定檔封存檔。",
  "errors.import_missing_file": "請選擇要匯入的封存檔。",
  "errors.upload_missing": "未上傳封存檔。",
  "errors.upload_too_large": "上傳的封存檔過大。",
  "errors.archive_not_found": "找不到封存檔。",
  "errors.archive_invalid": "此檔案不是有效的設定檔封存檔。",
  "errors.archive_unsafe": "封存檔包含不安全的路徑或連結。",
  "errors.archive_too_large": "封存檔過大，無法匯入。",
  "errors.archive_too_many_files": "封存檔包含過多檔案。",
  "errors.import_token_invalid": "已檢查的封存檔已過期或未知。請重新檢查。",
  "errors.import_no_profiles": "請至少選擇一個要匯入的設定檔。",
  "errors.import_profile_missing": "選取的設定檔不在封存檔中。",
  "errors.import_empty": "選取內容中沒有可匯入的檔案。",
  "errors.import_failed": "無法匯入設定檔封存檔。",
  "errors.import_no_categories": "請至少選擇一個要匯入的類別。",
  "errors.export_not_found": "找不到匯出檔案。",
  "errors.unknown": "發生錯誤。",
  "fields.profile": "設定檔",
  "fields.path": "路徑",
  "fields.fileName": "檔案名稱",
  "fields.destination": "目的地",
  "fields.categories": "類別",
  "fields.selections": "設定檔"
};

// desktop/src/i18n.js
var BUNDLES = { ar: ar_default, de: de_default, en: en_default, es: es_default, fr: fr_default, it: it_default, ja: ja_default, ko: ko_default, pt: pt_default, ru: ru_default, tr: tr_default, uk: uk_default, zh: zh_default, "zh-hant": zh_hant_default };
function isRtlLocale(locale) {
  const code = String(locale || "").trim().toLowerCase().replace("_", "-").split("-")[0];
  return ["ar", "he", "fa", "ur"].includes(code);
}
var PLACEHOLDER = /\{(\w+)\}/g;
function format(template, params = {}) {
  if (typeof template !== "string") return "";
  return template.replace(
    PLACEHOLDER,
    (match, name) => Object.hasOwn(params, name) ? String(params[name]) : match
  );
}

// desktop/src/lib/styles.js
var STYLE_ID = "hermes-profile-transfer-styles";
function injectStyles(doc, css) {
  if (!doc || !doc.head || typeof doc.createElement !== "function") return () => {
  };
  let element = typeof doc.getElementById === "function" ? doc.getElementById(STYLE_ID) : null;
  if (!element) {
    element = doc.createElement("style");
    element.id = STYLE_ID;
    doc.head.appendChild(element);
  }
  element.textContent = css;
  return () => {
    if (element && element.parentNode) element.parentNode.removeChild(element);
  };
}

// desktop/src/pages/App.js
import {
  Tabs,
  TabsList,
  TabsTrigger,
  queryClient,
  useI18n,
  usePluginI18n,
  useQuery
} from "@hermes/plugin-sdk";
import { useState as useState4 } from "react";
import { jsx as jsx8, jsxs as jsxs6 } from "react/jsx-runtime";

// desktop/assets/plugin-icon.png
var plugin_icon_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAA6ElEQVR42u3YSw7CMAxF0S6NZTBgKSyQXRV1UKlCQD9xHD/7RvI00j2jONPzMc+VZwIAAAAAAAAAAAAAAAAAAACgYUYcAAAAAAAAABAAiHgvAAAAAAAAbIMAAAAAAADUjb/fXnUBlviyAGt8SYBtvCmAwlP4M74UwLf4MgC/4ksA/ItPD7AXnxrgSLwbgPe3+NH4lABn4tMBnI1PBXAlPg3A1fgUAC3x8gCt8dLboEW8LIBVvCSAZbwcgHW8FECPeBmAXvESAD3jwwP0jg8N4BEfFsArPiSAZ3w4AO/4UAAj4sMAjIpfAN6Uww9me5v5IAAAAABJRU5ErkJggg==";

// desktop/src/components/ErrorBoundary.js
import { Button, ErrorState } from "@hermes/plugin-sdk";
import { Component } from "react";
import { jsx } from "react/jsx-runtime";

// desktop/src/lib/ui.js
var FALLBACK = {
  "meta.name": "Profile Transfer",
  "meta.subtitle": "Export and import Hermes profiles safely",
  "nav.profileTransfer": "Profile Transfer",
  "palette.open": "Profile Transfer: open page",
  tabExport: "Export",
  tabImport: "Import",
  tabHistory: "Exports & history",
  errorTitle: "Something went wrong",
  retry: "Retry",
  cancel: "Cancel",
  loading: "Loading…",
  copy: "Copy path",
  copied: "Path copied",
  reveal: "Show in folder",
  exportTitle: "Export profiles",
  exportHint: "Pick profiles and what to include. Archives are written to your local disk.",
  profiles: "Profiles",
  profilesHint: "Select one or more profiles to export",
  sectionUnassigned: "Unassigned",
  selectAll: "Select all",
  selectNone: "Clear selection",
  profileDefault: "Default",
  profileSize: "{files} files · {size}",
  profileSecrets: "Contains credentials",
  profileNoFiles: "No files in the selected categories",
  categories: "What to include",
  categoriesHint: "Categories apply to every selected profile",
  presetEssentials: "Essentials",
  presetFull: "Full",
  presetCustom: "Custom",
  presetHint: "Essentials include config, memories, skills and plugins. Full adds history, cron, workspace and customization without secrets.",
  "category.config": "Config & persona",
  "categoryHint.config": "config.yaml, SOUL.md, profile.yaml and other root config files",
  "category.memories": "Memories",
  "categoryHint.memories": "Curated memory, knowledge and preferences",
  "category.skills": "Skills",
  "categoryHint.skills": "Installed and bundled skills",
  "category.plugins": "Plugins",
  "categoryHint.plugins": "Profile plugin folders and settings",
  "category.history": "Sessions & history",
  "categoryHint.history": "Chat history, state database and projects",
  "category.cron": "Cron jobs",
  "categoryHint.cron": "Scheduled jobs stored in the profile",
  "category.workspace": "Workspace & plans",
  "categoryHint.workspace": "Workspace files and plans",
  "category.customization": "Customization & other",
  "categoryHint.customization": "Skins, scripts, hooks and other profile files",
  "category.secrets": "Credentials & secrets",
  "categoryHint.secrets": "API keys, tokens, auth stores and subprocess HOME",
  secretsWarning: "This archive will contain credentials and secret values. Store it securely and never share it.",
  secretsConfirm: "I understand this archive will contain secrets",
  format: "Archive format",
  formatHint: ".tar.gz works with the native Hermes profile import; .zip is convenient on any operating system.",
  formatTarGz: "TAR.GZ",
  formatZip: "ZIP",
  fileName: "File name",
  fileNamePlaceholder: "Leave empty for an automatic name",
  fileNameHint: "The extension is added automatically",
  destination: "Destination folder",
  destinationPlaceholder: "Managed exports folder",
  destinationHint: "Optional absolute folder outside Hermes profiles. Leave empty to use the managed exports folder.",
  exportButton: "Export archive",
  exporting: "Exporting…",
  exportSummary: "{profiles} profiles · {files} files · {size}",
  exportEstimate: "Selected: {profiles} profiles · {size}",
  exportDone: "Archive created",
  exportResultTitle: "Export complete",
  savedTo: "Saved to",
  exportNoProfiles: "Select at least one profile.",
  exportNoCategories: "Select at least one category.",
  exportSecretsUnconfirmed: "Confirm that secrets are included before exporting.",
  importTitle: "Import archive",
  importHint: "Inspect an archive before importing. Every profile is imported as a new profile; nothing existing is overwritten.",
  importChoose: "Choose archive",
  importChooseHint: "Upload a .tar.gz, .tgz or .zip file from this device",
  importOrPath: "Or inspect an archive already on this disk",
  importPathPlaceholder: "Absolute path to an archive",
  importInspectPath: "Inspect path",
  importInspecting: "Inspecting…",
  importPickFile: "Choose file",
  importNoFile: "Choose an archive file first.",
  importArchiveSummary: "{format} · {size} · {profiles} profiles · {files} files",
  importHasSecrets: "Archive contains credentials",
  importProfiles: "Profiles in this archive",
  importProfilesHint: "Choose profiles and a new name for each one",
  importSource: "Archive profile",
  importTarget: "Import as",
  importTargetPlaceholder: "New profile name",
  importTargetInvalid: "Use lowercase letters, numbers, dashes or underscores",
  importTargetReserved: "That name is reserved",
  importTargetExists: "A profile with this name already exists",
  importTargetDuplicate: "Target names must be unique",
  importCategories: "What to import",
  importCategoriesHint: "Only selected categories are extracted from the archive",
  importSecretsWarning: "The archive contains credential files. They are skipped unless you select Credentials & secrets.",
  importSecretsConfirm: "I understand credential files will be imported",
  importApply: "Import selected profiles",
  importApplying: "Importing…",
  importDone: "Import complete",
  importResultHint: "Created profiles",
  importWarnings: "Notes",
  importNoSelection: "Select at least one profile.",
  importNoCategories: "Select at least one category to import.",
  importNoCategoryFiles: "The selected profiles have no files in these categories.",
  "warnings.profile_empty": "“{profile}” had no files in the selected categories and was skipped.",
  "warnings.identity_seeded": "A minimal profile.yaml was added so Hermes recognizes the new profile.",
  "warnings.hermes_notify_failed": "The profile was imported, but Hermes could not refresh aliases or gateways automatically.",
  historyTitle: "Exports & history",
  historyHint: "Archives saved by this plugin and recent transfers",
  managedExports: "Managed exports",
  managedExportsHint: "Files in {dir}",
  noExports: "No exports yet.",
  recentHistory: "Recent activity",
  noHistory: "No transfers yet.",
  historyExport: "Export",
  historyImport: "Import",
  historyProfiles: "Profiles: {profiles}",
  historyCategories: "Categories: {categories}",
  historySecrets: "Secrets included",
  deleteHint: "Delete {name}?",
  deleteConfirm: "Delete",
  deleteCancel: "Keep",
  deleteDone: "Export deleted",
  storagePaths: "Storage locations",
  exportsDir: "Exports folder",
  dataDir: "Plugin data",
  profilesRoot: "Profiles folder",
  hermesHome: "Hermes home",
  "errors.bad_request": "The request was invalid.",
  "errors.not_found": "Not found.",
  "errors.storage_error": "Could not read or write plugin data.",
  "errors.profile_not_found": "Profile “{profile}” was not found.",
  "errors.profile_exists": "A profile named “{profile}” already exists.",
  "errors.profile_invalid_name": "Invalid profile name. {reason}",
  "errors.profile_reserved": "The profile name “{reason}” is reserved.",
  "errors.export_no_profiles": "Select at least one profile to export.",
  "errors.export_no_categories": "Select at least one content category.",
  "errors.export_empty": "No files matched the selected profiles and categories.",
  "errors.secrets_confirmation_required": "Confirm that the archive may contain credentials and secrets.",
  "errors.format_unsupported": "Unsupported archive format.",
  "errors.destination_invalid": "Choose a valid destination folder outside profiles.",
  "errors.export_failed": "Could not create the profile archive.",
  "errors.import_missing_file": "Choose an archive file to import.",
  "errors.upload_missing": "No archive was uploaded.",
  "errors.upload_too_large": "The uploaded archive is too large.",
  "errors.archive_not_found": "The archive could not be found.",
  "errors.archive_invalid": "The file is not a valid profile archive.",
  "errors.archive_unsafe": "The archive contains an unsafe path or link.",
  "errors.archive_too_large": "The archive is too large to import.",
  "errors.archive_too_many_files": "The archive contains too many files.",
  "errors.import_token_invalid": "The inspected archive expired or is unknown. Inspect it again.",
  "errors.import_no_profiles": "Select at least one profile to import.",
  "errors.import_profile_missing": "The selected profile is not in the archive.",
  "errors.import_empty": "The selection contains no files to import.",
  "errors.import_failed": "Could not import the profile archive.",
  "errors.import_no_categories": "Select at least one category to import.",
  "errors.export_not_found": "The export file was not found.",
  "errors.unknown": "Something went wrong.",
  "fields.profile": "Profile",
  "fields.path": "Path",
  "fields.fileName": "File name",
  "fields.destination": "Destination",
  "fields.categories": "Categories",
  "fields.selections": "Profiles"
};
function makeT(t) {
  const translate2 = typeof t === "function" ? t : () => "";
  return (key, params = {}) => {
    const value = translate2(key);
    const text = value && value !== key ? value : FALLBACK[key] || key;
    return format(text, params);
  };
}
function fieldLabel(t, field) {
  if (typeof field !== "string" || !field) return "";
  const key = `fields.${field}`;
  const label = t(key);
  return label && label !== key ? label : field;
}
function withReason(text, params) {
  const reason = typeof params?.reason === "string" ? params.reason.trim() : "";
  if (!reason || text.includes(reason)) return text;
  return `${text} (${reason})`;
}
function errorText(t, error) {
  let code = null;
  let params = {};
  let detail = "";
  let text = "";
  if (error && typeof error === "object") {
    if (typeof error.code === "string") {
      code = error.code;
      params = error.params && typeof error.params === "object" ? { ...error.params } : {};
    }
    if (typeof error.detail === "string") detail = error.detail;
    if (typeof error.message === "string") text = error.message;
    else if (!code && !detail) text = String(error);
  } else if (typeof error === "string") {
    text = error;
  }
  if (!code && text) {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(text.slice(start, end + 1));
        if (parsed && typeof parsed === "object") {
          if (typeof parsed.code === "string") {
            code = parsed.code;
            params = parsed.params && typeof parsed.params === "object" ? { ...parsed.params } : {};
          }
          if (!detail && typeof parsed.detail === "string") detail = parsed.detail;
        }
      } catch {
      }
    }
  }
  if (code) {
    const values = { ...params };
    if (values.field) values.field = fieldLabel(t, values.field);
    const key = `errors.${code}`;
    const translated = t(key, values);
    if (translated && translated !== key) return withReason(translated, params);
    if (detail) return withReason(detail, params);
    if (text) return withReason(text, params);
    return withReason(t("errors.unknown"), params);
  }
  if (detail) return detail;
  return text || t("errors.unknown");
}
function warningText(t, warning) {
  const code = warning && typeof warning === "object" ? warning.code : warning;
  if (typeof code !== "string" || !code) return "";
  const key = `warnings.${code}`;
  const params = warning && typeof warning === "object" ? warning : {};
  const text = t(key, params);
  return text && text !== key ? text : code;
}

// desktop/src/components/ErrorBoundary.js
var ErrorBoundary = class extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  reset() {
    this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    const { t } = this.props;
    return jsx(ErrorState, {
      title: t("errorTitle"),
      description: errorText(t, this.state.error),
      children: jsx(Button, {
        onClick: this.reset,
        size: "sm",
        variant: "secondary",
        children: t("retry")
      })
    });
  }
};

// desktop/src/components/ErrorView.js
import { Button as Button2, ErrorState as ErrorState2 } from "@hermes/plugin-sdk";
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
function ErrorView({ error, t, onRetry }) {
  return jsx2(ErrorState2, {
    title: t("errorTitle"),
    description: errorText(t, error),
    children: onRetry ? jsxs(Button2, {
      onClick: onRetry,
      size: "sm",
      variant: "secondary",
      children: t("retry")
    }) : null
  });
}

// desktop/src/components/PageHeader.js
import * as sdk from "@hermes/plugin-sdk";
import { jsx as jsx3 } from "react/jsx-runtime";
function PageHeader({ children, id = "hermes-profile-transfer:page-header" }) {
  const Host = sdk.WorkspacePageHeaderControl;
  if (!Host) {
    return jsx3("div", { className: "hpt-page-header hpt-page-header--inline", children });
  }
  return jsx3(Host, { id, children: jsx3("div", { className: "hpt-page-header", children }) });
}

// desktop/src/pages/ExportView.js
import { Badge, Button as Button3, Input, SegmentedControl, host } from "@hermes/plugin-sdk";
import { useMemo, useState } from "react";
import { jsx as jsx5, jsxs as jsxs3 } from "react/jsx-runtime";

// desktop/src/components/ui.js
import { cloneElement, isValidElement } from "react";
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";

// desktop/src/lib/sections.js
var UNASSIGNED_SECTION_KEY = "section:unassigned";
function cleanText(value) {
  return String(value ?? "").trim();
}
function groupProfilesBySection(profiles = []) {
  const named = /* @__PURE__ */ new Map();
  const unassigned = [];
  for (const profile of profiles || []) {
    const sectionId = cleanText(profile?.sectionId);
    const sectionName = cleanText(profile?.sectionName);
    const id = sectionId || (sectionName ? `name:${sectionName}` : "");
    if (!id) {
      unassigned.push(profile);
      continue;
    }
    let block = named.get(id);
    if (!block) {
      block = {
        id,
        key: `section:${id}`,
        name: sectionName || sectionId,
        items: []
      };
      named.set(id, block);
    } else if (!block.name && sectionName) {
      block.name = sectionName;
    }
    block.items.push(profile);
  }
  const blocks = Array.from(named.values()).sort((left, right) => left.name.localeCompare(right.name));
  if (unassigned.length) {
    blocks.push({
      id: null,
      key: UNASSIGNED_SECTION_KEY,
      name: "",
      items: unassigned
    });
  }
  return blocks;
}

// desktop/src/components/ui.js
function profileInitials(label) {
  const words = String(label || "").trim().split(/[\s_-]+/).filter(Boolean);
  if (!words.length) return "?";
  return words.slice(0, 2).map((word) => Array.from(word)[0] || "").join("").toLocaleUpperCase();
}
function avatarTone(name) {
  let hash = 0;
  for (const char of String(name || "")) hash = hash * 31 + (char.codePointAt(0) || 0) >>> 0;
  return hash % 6;
}
function ProfileAvatar({ name, displayName }) {
  const label = displayName || name || "";
  return jsx4("span", {
    "aria-hidden": "true",
    className: `hpt-avatar hpt-avatar--tone-${avatarTone(name || label)}`,
    children: profileInitials(label || name)
  });
}
function PageIntro({ title, hint }) {
  return jsxs2("header", {
    className: "hpt-page-intro",
    children: [
      jsx4("h1", { className: "hpt-page-intro__title", children: title }, "title"),
      hint ? jsx4("p", { className: "hpt-page-intro__hint", children: hint }, "hint") : null
    ].filter(Boolean)
  });
}
function Section({ icon: Icon, title, hint, meta, aside, className, children }) {
  const hasHead = Icon || title || hint || meta || aside;
  const head = hasHead ? jsxs2(
    "div",
    {
      className: "hpt-section__head",
      children: [
        jsx4(
          "div",
          {
            className: "hpt-section__heading",
            children: [
              Icon || title ? jsxs2(
                "div",
                {
                  className: "hpt-section__title-row",
                  children: [
                    Icon ? jsx4(Icon, { className: "hpt-section__icon", size: 13 }, "icon") : null,
                    title ? jsx4("h2", { className: "hpt-section__title", children: title }, "title") : null
                  ].filter(Boolean)
                },
                "title-row"
              ) : null,
              hint || meta ? jsxs2(
                "p",
                {
                  className: "hpt-section__hint",
                  children: [
                    hint ? jsx4("span", { children: hint }, "hint") : null,
                    meta ? jsx4("span", { className: "hpt-section__meta", children: meta }, "meta") : null
                  ].filter(Boolean)
                },
                "hint"
              ) : null
            ].filter(Boolean)
          },
          "heading"
        ),
        aside ? jsx4("div", { className: "hpt-section__aside", children: aside }, "aside") : null
      ].filter(Boolean)
    },
    "head"
  ) : null;
  const raw = Array.isArray(children) ? children.flat() : [children];
  const content = raw.filter((child) => child !== null && child !== void 0 && child !== false).map(
    (child, index) => isValidElement(child) ? cloneElement(child, { key: child.key ?? `content-${index}` }) : child
  );
  return jsxs2("section", {
    className: `hpt-section${className ? ` ${className}` : ""}`,
    children: [head, ...content].filter(Boolean)
  });
}
function Notice({ tone = "info", icon: Icon, role = "status", children }) {
  return jsxs2("div", {
    className: `hpt-notice hpt-notice--${tone}`,
    role,
    children: [
      Icon ? jsx4(Icon, { size: 12, className: "hpt-notice__icon" }, "icon") : null,
      jsx4("span", { className: "hpt-notice__body", children }, "body")
    ].filter(Boolean)
  });
}
function ProfileGroupHeader({ name, count }) {
  return jsxs2("div", {
    className: "hpt-group-head",
    children: [
      jsx4("span", { className: "hpt-group-head__name", children: name }, "name"),
      jsx4("span", { className: "hpt-group-head__count", children: count }, "count")
    ]
  });
}
function ProfileGroupList({ items = [], renderItem, unassignedLabel, className = "hpt-list" }) {
  const groups = groupProfilesBySection(items);
  const grouped = groups.some((group) => group.id);
  if (!grouped) {
    return jsx4("div", { className, children: items.map(renderItem) });
  }
  return jsx4("div", {
    className: "hpt-profile-groups",
    children: groups.map(
      (group) => jsxs2(
        "div",
        {
          className: "hpt-profile-group",
          children: [
            jsx4(
              ProfileGroupHeader,
              {
                count: group.items.length,
                name: group.id ? group.name : unassignedLabel
              },
              "head"
            ),
            jsx4("div", { className, children: group.items.map(renderItem) }, "rows")
          ]
        },
        group.key
      )
    )
  });
}
function CheckRow({ checked, onChange, label, description, meta, disabled, tone, name }) {
  return jsxs2("label", {
    className: `hpt-checkrow${disabled ? " hpt-checkrow--disabled" : ""}${tone ? ` hpt-checkrow--${tone}` : ""}`,
    children: [
      jsx4(
        "input",
        {
          checked: Boolean(checked),
          className: "hpt-checkbox",
          disabled: Boolean(disabled),
          name,
          onChange: (event) => onChange?.(event.target.checked),
          type: "checkbox"
        },
        "checkbox"
      ),
      jsxs2(
        "span",
        {
          className: "hpt-checkrow__body",
          children: [
            jsx4("span", { className: "hpt-checkrow__label", children: label }, "label"),
            description ? jsx4("span", { className: "hpt-checkrow__desc", children: description }, "desc") : null
          ].filter(Boolean)
        },
        "body"
      ),
      meta ? jsx4("span", { className: "hpt-checkrow__meta", children: meta }, "meta") : null
    ].filter(Boolean)
  });
}

// desktop/src/format.js
function formatNumber(value, locale = "en", options = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  try {
    return new Intl.NumberFormat(locale, options).format(number);
  } catch {
    return String(number);
  }
}
var UNITS = ["B", "KB", "MB", "GB", "TB"];
function formatBytes(bytes, locale = "en") {
  const number = Number(bytes);
  if (!Number.isFinite(number) || number < 0) return "—";
  let value = number;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${formatNumber(value, locale, { maximumFractionDigits: digits })} ${UNITS[unit]}`;
}
function formatDateTime(iso, locale = "en") {
  if (!iso || typeof iso !== "string") return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(date);
  } catch {
    return iso;
  }
}

// desktop/src/pages/ExportView.js
function sameSet(list, set) {
  if (list.length !== set.size) return false;
  return list.every((item) => set.has(item));
}
function presetOf(selected) {
  if (sameSet(DEFAULT_CATEGORIES, selected)) return "essentials";
  if (sameSet(FULL_CATEGORIES, selected)) return "full";
  return "custom";
}
function ExportView({ t, locale, health, profilesQuery, refreshAll, ctx }) {
  const api = getApi();
  const items = profilesQuery?.data?.items || [];
  const [unselected, setUnselected] = useState({});
  const [selectedCats, setSelectedCats] = useState(() => new Set(DEFAULT_CATEGORIES));
  const [format2, setFormat] = useState("tar.gz");
  const [fileName, setFileName] = useState("");
  const [destination, setDestination] = useState("");
  const [confirmSecrets, setConfirmSecrets] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const selectedProfiles = items.filter((item) => !unselected[item.name]);
  const selectedNames = selectedProfiles.map((item) => item.name);
  const preset = presetOf(selectedCats);
  const aggregate = useMemo(() => {
    const totals = {};
    for (const category of CATEGORIES) totals[category] = { files: 0, bytes: 0 };
    for (const item of selectedProfiles) {
      for (const category of CATEGORIES) {
        const stat = item.categories?.[category];
        if (!stat) continue;
        totals[category].files += stat.files || 0;
        totals[category].bytes += stat.bytes || 0;
      }
    }
    return totals;
  }, [items, unselected]);
  const selectedStats = useMemo(() => {
    let files = 0;
    let bytes = 0;
    for (const category of selectedCats) {
      files += aggregate[category]?.files || 0;
      bytes += aggregate[category]?.bytes || 0;
    }
    return { files, bytes };
  }, [aggregate, selectedCats]);
  const selectPreset = (value) => {
    if (value === "essentials") {
      setSelectedCats(new Set(DEFAULT_CATEGORIES));
      setConfirmSecrets(false);
    } else if (value === "full") {
      setSelectedCats(new Set(FULL_CATEGORIES));
      setConfirmSecrets(false);
    }
  };
  const toggleCategory = (category, checked) => {
    setSelectedCats((current) => {
      const next = new Set(current);
      if (checked) next.add(category);
      else next.delete(category);
      return next;
    });
    if (!checked && category === SECRET_CATEGORY) setConfirmSecrets(false);
  };
  const toggleAll = (selected) => {
    if (selected) setUnselected({});
    else {
      const next = {};
      for (const item of items) next[item.name] = true;
      setUnselected(next);
    }
  };
  const onExport = async () => {
    setError("");
    if (!selectedNames.length) {
      setError(t("exportNoProfiles"));
      return;
    }
    if (!selectedCats.size) {
      setError(t("exportNoCategories"));
      return;
    }
    if (selectedCats.has(SECRET_CATEGORY) && !confirmSecrets) {
      setError(t("exportSecretsUnconfirmed"));
      return;
    }
    setBusy(true);
    try {
      const response = await api.exportProfiles({
        profiles: selectedNames,
        categories: Array.from(selectedCats),
        format: format2,
        fileName: fileName.trim(),
        destination: destination.trim(),
        confirmSecrets
      });
      setResult(response);
      host.notify({ kind: "info", message: t("exportDone") });
      await refreshAll?.();
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };
  const reveal = (path) => {
    if (ctx?.os?.revealPath) ctx.os.revealPath(path);
  };
  const copyPath = async (path) => {
    if (!ctx?.os?.writeClipboard) return;
    const ok = await ctx.os.writeClipboard(path);
    if (ok) host.notify({ kind: "info", message: t("copied") });
  };
  const allSelected = items.length > 0 && selectedProfiles.length === items.length;
  const renderProfileRow = (item) => {
    const checked = !unselected[item.name];
    return jsxs3(
      "label",
      {
        className: `hpt-profile${checked ? " hpt-profile--selected" : ""}`,
        children: [
          jsx5("input", {
            checked,
            className: "hpt-checkbox",
            onChange: (event) => setUnselected((current) => {
              const next = { ...current };
              if (event.target.checked) delete next[item.name];
              else next[item.name] = true;
              return next;
            }),
            type: "checkbox",
            "aria-label": item.displayName || item.name
          }),
          jsx5(ProfileAvatar, {
            name: item.name,
            displayName: item.displayName
          }),
          jsxs3("span", {
            className: "hpt-profile__body",
            children: [
              jsxs3("span", {
                className: "hpt-profile__title",
                children: [
                  jsx5(
                    "span",
                    {
                      children: item.displayName || item.name
                    },
                    "display"
                  ),
                  jsx5(
                    Badge,
                    {
                      variant: "muted",
                      size: "xs",
                      children: item.name
                    },
                    "id"
                  ),
                  item.isDefault ? jsx5(
                    Badge,
                    {
                      variant: "outline",
                      size: "xs",
                      children: t("profileDefault")
                    },
                    "default"
                  ) : null,
                  item.hasSecrets ? jsx5(
                    Badge,
                    {
                      variant: "warn",
                      size: "xs",
                      children: t("profileSecrets")
                    },
                    "secrets"
                  ) : null
                ].filter(Boolean)
              }),
              item.description ? jsx5("span", {
                className: "hpt-profile__desc",
                children: item.description
              }) : null,
              jsx5("span", {
                className: "hpt-profile__meta",
                children: t("profileSize", {
                  files: item.totalFiles ?? 0,
                  size: formatBytes(item.totalBytes ?? 0, locale)
                })
              })
            ]
          })
        ]
      },
      item.name
    );
  };
  return jsxs3("div", {
    className: "hpt-stack",
    children: [
      jsx5(PageIntro, { title: t("exportTitle"), hint: t("exportHint") }),
      jsxs3("div", {
        className: "hpt-columns",
        children: [
          jsxs3("div", {
            className: "hpt-stack hpt-columns__side",
            children: [
              jsx5(Section, {
                title: t("profiles"),
                hint: t("profilesHint"),
                aside: jsxs3("div", {
                  className: "hpt-actions",
                  children: [
                    jsx5(Button3, {
                      onClick: () => toggleAll(true),
                      size: "xs",
                      variant: "ghost",
                      disabled: allSelected,
                      children: t("selectAll")
                    }),
                    jsx5(Button3, {
                      onClick: () => toggleAll(false),
                      size: "xs",
                      variant: "ghost",
                      disabled: selectedProfiles.length === 0,
                      children: t("selectNone")
                    })
                  ]
                }),
                children: profilesQuery?.isPending && !profilesQuery?.data ? jsx5(Notice, { children: t("loading") }) : items.length === 0 ? jsx5(Notice, { children: t("profileNoFiles") }) : jsx5(ProfileGroupList, {
                  items,
                  renderItem: renderProfileRow,
                  unassignedLabel: t("sectionUnassigned")
                })
              })
            ]
          }),
          jsxs3("div", {
            className: "hpt-stack",
            children: [
              jsx5(Section, {
                title: t("categories"),
                hint: t("categoriesHint"),
                aside: jsx5(SegmentedControl, {
                  onChange: selectPreset,
                  options: [
                    { id: "essentials", label: t("presetEssentials") },
                    { id: "full", label: t("presetFull") },
                    { id: "custom", label: t("presetCustom") }
                  ],
                  value: preset
                }),
                children: jsxs3("div", {
                  className: "hpt-stack hpt-stack--sm",
                  children: [
                    jsx5(Notice, { children: t("presetHint") }),
                    jsx5("div", {
                      className: "hpt-list",
                      children: CATEGORIES.map((category) => {
                        const stat = aggregate[category] || { files: 0, bytes: 0 };
                        return jsx5(
                          CheckRow,
                          {
                            checked: selectedCats.has(category),
                            description: t(`categoryHint.${category}`),
                            label: t(`category.${category}`),
                            meta: stat.files > 0 ? t("profileSize", {
                              files: stat.files,
                              size: formatBytes(stat.bytes, locale)
                            }) : "—",
                            name: `category-${category}`,
                            onChange: (checked) => toggleCategory(category, checked),
                            tone: category === SECRET_CATEGORY ? "danger" : void 0
                          },
                          category
                        );
                      })
                    })
                  ]
                })
              }),
              selectedCats.has(SECRET_CATEGORY) ? jsxs3("div", {
                className: "hpt-stack hpt-stack--sm",
                children: [
                  jsx5(Notice, {
                    role: "alert",
                    tone: "danger",
                    children: t("secretsWarning")
                  }),
                  jsx5(CheckRow, {
                    checked: confirmSecrets,
                    label: t("secretsConfirm"),
                    name: "confirm-secrets",
                    onChange: setConfirmSecrets,
                    tone: "danger"
                  })
                ]
              }) : null,
              jsx5(Section, {
                title: t("format"),
                hint: t("formatHint"),
                children: jsx5(SegmentedControl, {
                  onChange: setFormat,
                  options: FORMATS.map((item) => ({ id: item.id, label: t(item.labelKey) })),
                  value: format2
                })
              }),
              jsx5("div", {
                className: "hpt-field-grid",
                children: [
                  jsxs3("label", {
                    className: "hpt-field",
                    children: [
                      jsx5("span", { className: "hpt-field__label", children: t("fileName") }),
                      jsx5(Input, {
                        "aria-label": t("fileName"),
                        onChange: (event) => setFileName(event.target.value),
                        placeholder: t("fileNamePlaceholder"),
                        value: fileName
                      }),
                      jsx5("span", { className: "hpt-field__hint", children: t("fileNameHint") })
                    ]
                  }),
                  jsxs3("label", {
                    className: "hpt-field",
                    children: [
                      jsx5("span", { className: "hpt-field__label", children: t("destination") }),
                      jsx5(Input, {
                        "aria-label": t("destination"),
                        onChange: (event) => setDestination(event.target.value),
                        placeholder: health?.exportsDir || t("destinationPlaceholder"),
                        value: destination
                      }),
                      jsx5("span", { className: "hpt-field__hint", children: t("destinationHint") })
                    ]
                  })
                ]
              }),
              jsx5(Notice, {
                children: t("exportEstimate", {
                  profiles: selectedProfiles.length,
                  size: formatBytes(selectedStats.bytes, locale)
                })
              }),
              error ? jsx5("p", { className: "hpt-error", role: "alert", children: error }) : null,
              jsxs3("div", {
                className: "hpt-actions",
                children: [
                  jsx5(Button3, {
                    disabled: busy || !selectedNames.length || !selectedCats.size || selectedCats.has(SECRET_CATEGORY) && !confirmSecrets,
                    loading: busy,
                    onClick: () => void onExport(),
                    children: busy ? t("exporting") : t("exportButton")
                  })
                ]
              })
            ]
          })
        ]
      }),
      result ? jsxs3(Section, {
        title: t("exportResultTitle"),
        hint: result.fileName,
        children: jsxs3("div", {
          className: "hpt-stack hpt-stack--sm",
          children: [
            jsx5(Notice, {
              children: t("exportSummary", {
                profiles: result.profiles?.length ?? 0,
                files: (result.profiles || []).reduce((sum, item) => sum + (item.files || 0), 0),
                size: formatBytes(result.sizeBytes, locale)
              })
            }),
            jsxs3("div", {
              className: "hpt-result",
              children: [
                jsx5("span", { className: "hpt-result__label", children: t("savedTo") }),
                jsx5("code", { className: "hpt-code", children: result.archive })
              ]
            }),
            jsxs3("div", {
              className: "hpt-actions",
              children: [
                jsx5(Button3, {
                  onClick: () => reveal(result.archive),
                  size: "sm",
                  variant: "secondary",
                  children: t("reveal")
                }),
                jsx5(Button3, {
                  onClick: () => void copyPath(result.archive),
                  size: "sm",
                  variant: "ghost",
                  children: t("copy")
                })
              ]
            }),
            (result.warnings || []).length ? jsxs3("div", {
              className: "hpt-stack hpt-stack--sm",
              children: (result.warnings || []).map(
                (warning, index) => jsx5(
                  Notice,
                  { tone: "warn", children: warningText(t, warning) },
                  `${warning.code || "warning"}-${index}`
                )
              )
            }) : null
          ]
        })
      }) : null
    ]
  });
}

// desktop/src/pages/HistoryView.js
import { Badge as Badge2, Button as Button4, host as host2 } from "@hermes/plugin-sdk";
import { useState as useState2 } from "react";
import { jsx as jsx6, jsxs as jsxs4 } from "react/jsx-runtime";
function HistoryView({ t, locale, exportsQuery, historyQuery, refreshAll, ctx, health }) {
  const api = getApi();
  const [pendingDelete, setPendingDelete] = useState2("");
  const [busy, setBusy] = useState2("");
  const [error, setError] = useState2("");
  const exports = exportsQuery?.data?.items || [];
  const history = historyQuery?.data?.items || [];
  const reveal = (path) => {
    if (ctx?.os?.revealPath) ctx.os.revealPath(path);
  };
  const deleteExport = async (name) => {
    setBusy(name);
    setError("");
    try {
      await api.deleteExport(name);
      setPendingDelete("");
      host2.notify({ kind: "info", message: t("deleteDone") });
      await refreshAll?.();
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  return jsxs4("div", {
    className: "hpt-stack",
    children: [
      jsx6(PageIntro, { title: t("historyTitle"), hint: t("historyHint") }),
      jsxs4(Section, {
        title: t("managedExports"),
        hint: t("managedExportsHint", { dir: health?.exportsDir || "—" }),
        children: exports.length ? jsx6("div", {
          className: "hpt-list",
          children: exports.map(
            (item) => jsxs4(
              "div",
              {
                className: "hpt-history-row",
                children: [
                  jsxs4("div", {
                    className: "hpt-history-row__body",
                    children: [
                      jsx6("span", { className: "hpt-row__name", children: item.name }),
                      jsx6("span", {
                        className: "hpt-profile__meta",
                        children: `${formatBytes(item.sizeBytes, locale)} · ${formatDateTime(item.modifiedAt, locale)}`
                      })
                    ]
                  }),
                  jsxs4("div", {
                    className: "hpt-actions",
                    children: [
                      jsx6(Button4, {
                        onClick: () => reveal(item.path),
                        size: "xs",
                        variant: "ghost",
                        children: t("reveal")
                      }),
                      pendingDelete === item.name ? jsxs4("div", {
                        className: "hpt-actions",
                        children: [
                          jsx6("span", {
                            className: "hpt-note",
                            children: t("deleteHint", { name: item.name })
                          }),
                          jsx6(Button4, {
                            disabled: busy === item.name,
                            onClick: () => void deleteExport(item.name),
                            size: "xs",
                            variant: "secondary",
                            children: t("deleteConfirm")
                          }),
                          jsx6(Button4, {
                            onClick: () => setPendingDelete(""),
                            size: "xs",
                            variant: "ghost",
                            children: t("deleteCancel")
                          })
                        ]
                      }) : jsx6(Button4, {
                        onClick: () => setPendingDelete(item.name),
                        size: "xs",
                        variant: "ghost",
                        children: t("deleteConfirm")
                      })
                    ]
                  })
                ]
              },
              item.name
            )
          )
        }) : jsx6(Notice, { children: t("noExports") })
      }),
      error ? jsx6("p", { className: "hpt-error", role: "alert", children: error }) : null,
      jsx6(Section, {
        title: t("recentHistory"),
        children: history.length ? jsx6("div", {
          className: "hpt-list",
          children: history.map((item) => {
            const action = item.action === "import" ? "import" : "export";
            const profiles = Array.isArray(item.profiles) ? item.profiles.join(", ") : "";
            const categories = Array.isArray(item.categories) ? item.categories.join(", ") : "";
            const size = item.sizeBytes ?? item.archiveSizeBytes ?? 0;
            return jsxs4(
              "div",
              {
                className: "hpt-history-row",
                children: [
                  jsxs4("div", {
                    className: "hpt-history-row__body",
                    children: [
                      jsxs4("div", {
                        className: "hpt-profile__title",
                        children: [
                          jsx6(Badge2, {
                            variant: action === "import" ? "success" : "muted",
                            size: "xs",
                            children: t(action === "import" ? "historyImport" : "historyExport")
                          }),
                          jsx6("span", {
                            className: "hpt-row__name",
                            children: item.fileName || item.archive || "—"
                          }),
                          item.hasSecrets ? jsx6(Badge2, {
                            variant: "warn",
                            size: "xs",
                            children: t("historySecrets")
                          }) : null
                        ].filter(Boolean)
                      }),
                      jsx6("span", {
                        className: "hpt-profile__meta",
                        children: `${formatDateTime(item.at, locale)} · ${formatBytes(size, locale)}`
                      }),
                      profiles ? jsx6("span", {
                        className: "hpt-profile__meta",
                        children: t("historyProfiles", { profiles })
                      }) : null,
                      categories ? jsx6("span", {
                        className: "hpt-profile__meta",
                        children: t("historyCategories", { categories })
                      }) : null
                    ]
                  }),
                  item.action === "export" && item.managed && item.archive ? jsx6(Button4, {
                    onClick: () => reveal(item.archive),
                    size: "xs",
                    variant: "ghost",
                    children: t("reveal")
                  }) : null
                ]
              },
              item.id || `${item.at}-${item.fileName}`
            );
          })
        }) : jsx6(Notice, { children: t("noHistory") })
      }),
      jsx6(Section, {
        title: t("storagePaths"),
        children: jsxs4("dl", {
          className: "hpt-paths",
          children: [
            ["hermesHome", health?.hermesHome],
            ["profilesRoot", health?.profilesRoot],
            ["exportsDir", health?.exportsDir],
            ["dataDir", health?.dataDir]
          ].map(
            ([label, value]) => jsxs4(
              "div",
              {
                className: "hpt-paths__row",
                children: [
                  jsx6("dt", { children: t(label) }),
                  jsx6("dd", { className: "hpt-code", children: value || "—" })
                ]
              },
              label
            )
          )
        })
      })
    ]
  });
}

// desktop/src/pages/ImportView.js
import { Badge as Badge3, Button as Button5, Input as Input2, host as host3 } from "@hermes/plugin-sdk";
import { useMemo as useMemo2, useRef, useState as useState3 } from "react";
import { jsx as jsx7, jsxs as jsxs5 } from "react/jsx-runtime";

// desktop/src/lib/importPlan.js
function normalizeTargetInput(value) {
  return String(value ?? "").trim().toLowerCase();
}
function validateTargetName(value, { existing = [], otherTargets = [] } = {}) {
  const target = normalizeTargetInput(value);
  if (!target || !PROFILE_NAME_RE.test(target)) return { target, error: "importTargetInvalid" };
  if (RESERVED_PROFILE_NAMES.includes(target)) return { target, error: "importTargetReserved" };
  if (existing.includes(target)) return { target, error: "importTargetExists" };
  if (otherTargets.includes(target)) return { target, error: "importTargetDuplicate" };
  return { target, error: null };
}
function defaultProfileCategories(profile) {
  const stats = profile?.categories || {};
  return CATEGORIES.filter((category) => category !== SECRET_CATEGORY && (stats[category]?.files || 0) > 0);
}
function categorySet(value) {
  if (value instanceof Set) return value;
  if (Array.isArray(value)) return new Set(value);
  return /* @__PURE__ */ new Set();
}
function categoriesForProfile(profile, selectedCategories) {
  if (selectedCategories instanceof Set || Array.isArray(selectedCategories)) {
    const global = categorySet(selectedCategories);
    return CATEGORIES.filter((category) => global.has(category));
  }
  const perProfile = categorySet(selectedCategories?.[profile.sourceName]);
  return CATEGORIES.filter((category) => perProfile.has(category));
}
function buildSelections({ profiles, included, targets, selectedCategories }) {
  const selections = [];
  for (const profile of profiles) {
    if (!included?.[profile.sourceName]) continue;
    let target = normalizeTargetInput(
      targets?.[profile.sourceName] ?? profile.suggestedName ?? profile.sourceName
    );
    if (!target) target = profile.suggestedName || profile.sourceName;
    selections.push({
      source: profile.sourceName,
      target,
      categories: categoriesForProfile(profile, selectedCategories)
    });
  }
  return selections;
}

// desktop/src/pages/ImportView.js
function ImportView({ t, locale, existingProfiles = [], refreshAll }) {
  const api = getApi();
  const fileRef = useRef(null);
  const [pathInput, setPathInput] = useState3("");
  const [inspected, setInspected] = useState3(null);
  const [included, setIncluded] = useState3({});
  const [targets, setTargets] = useState3({});
  const [selectedCats, setSelectedCats] = useState3({});
  const [confirmSecrets, setConfirmSecrets] = useState3(false);
  const [busy, setBusy] = useState3("");
  const [error, setError] = useState3("");
  const [result, setResult] = useState3(null);
  const profiles = inspected?.profiles || [];
  const setupInspection = (data) => {
    setInspected(data);
    setResult(null);
    setError("");
    const nextIncluded = {};
    const nextTargets = {};
    const nextCategories = {};
    for (const profile of data.profiles || []) {
      nextIncluded[profile.sourceName] = true;
      nextTargets[profile.sourceName] = profile.suggestedName || profile.sourceName;
      nextCategories[profile.sourceName] = new Set(defaultProfileCategories(profile));
    }
    setIncluded(nextIncluded);
    setTargets(nextTargets);
    setSelectedCats(nextCategories);
    setConfirmSecrets(false);
  };
  const runInspect = async (work, key) => {
    setError("");
    setBusy(key);
    try {
      const data = await work();
      setupInspection(data);
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  const onFile = async (event) => {
    const input = event.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      setError(t("importNoFile"));
      return;
    }
    await runInspect(async () => {
      const bytes = await file.arrayBuffer();
      return api.inspectUpload({
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
        bytes
      });
    }, "inspect");
  };
  const onPath = async (event) => {
    event?.preventDefault?.();
    if (!pathInput.trim()) {
      setError(t("importNoFile"));
      return;
    }
    await runInspect(() => api.inspectPath(pathInput.trim()), "inspect");
  };
  const selectedCategoriesFor = (profile) => selectedCats[profile.sourceName] || /* @__PURE__ */ new Set();
  const toggleCategory = (sourceName, category, checked) => {
    setSelectedCats((current) => {
      const next = new Set(current[sourceName] || []);
      if (checked) next.add(category);
      else next.delete(category);
      return { ...current, [sourceName]: next };
    });
    if (!checked && category === SECRET_CATEGORY) {
      const otherHasSecrets = profiles.some(
        (profile) => profile.sourceName !== sourceName && included[profile.sourceName] && selectedCategoriesFor(profile).has(SECRET_CATEGORY)
      );
      if (!otherHasSecrets) setConfirmSecrets(false);
    }
  };
  const targetCheck = (profile) => {
    const raw = targets[profile.sourceName] ?? "";
    const otherTargets = profiles.filter((item) => item.sourceName !== profile.sourceName && included[item.sourceName]).map((item) => normalizeTargetInput(targets[item.sourceName]));
    return validateTargetName(raw, { existing: existingProfiles, otherTargets });
  };
  const activeProfiles = profiles.filter((profile) => included[profile.sourceName]);
  const hasInvalidTarget = activeProfiles.some((profile) => targetCheck(profile).error);
  const hasProfileWithoutCategories = activeProfiles.some(
    (profile) => selectedCategoriesFor(profile).size === 0
  );
  const activeSecretsSelected = activeProfiles.some(
    (profile) => selectedCategoriesFor(profile).has(SECRET_CATEGORY)
  );
  const selectedFileCount = useMemo2(() => {
    let files = 0;
    for (const profile of activeProfiles) {
      for (const category of selectedCats[profile.sourceName] || []) {
        files += profile.categories?.[category]?.files || 0;
      }
    }
    return files;
  }, [inspected, included, selectedCats]);
  const onApply = async () => {
    setError("");
    if (!activeProfiles.length) {
      setError(t("importNoSelection"));
      return;
    }
    if (hasProfileWithoutCategories) {
      setError(t("importNoCategories"));
      return;
    }
    if (activeSecretsSelected && !confirmSecrets) {
      setError(t("importSecretsConfirm"));
      return;
    }
    if (hasInvalidTarget) {
      setError(t("importTargetInvalid"));
      return;
    }
    if (selectedFileCount === 0) {
      setError(t("importNoCategoryFiles"));
      return;
    }
    setBusy("apply");
    try {
      const selections = buildSelections({
        profiles,
        included,
        targets,
        selectedCategories: selectedCats
      });
      const response = await api.applyImport({
        token: inspected.token,
        selections,
        confirmSecrets
      });
      setResult(response);
      setInspected(null);
      host3.notify({ kind: "info", message: t("importDone") });
      await refreshAll?.();
    } catch (err) {
      setError(errorText(t, err));
    } finally {
      setBusy("");
    }
  };
  const renderProfileRow = (profile) => {
    const check = targetCheck(profile);
    const selected = selectedCategoriesFor(profile);
    const presentCategories = CATEGORIES.filter(
      (category) => (profile.categories?.[category]?.files || 0) > 0
    );
    const isIncluded = Boolean(included[profile.sourceName]);
    return jsxs5(
      "div",
      {
        className: `hpt-import-row${isIncluded ? " hpt-import-row--selected" : ""}`,
        children: [
          jsx7("input", {
            checked: isIncluded,
            className: "hpt-checkbox",
            "aria-label": profile.sourceName,
            onChange: (event) => setIncluded((current) => ({
              ...current,
              [profile.sourceName]: event.target.checked
            })),
            type: "checkbox"
          }),
          jsx7(ProfileAvatar, {
            name: profile.sourceName,
            displayName: profile.displayName
          }),
          jsxs5("div", {
            className: "hpt-import-row__body",
            children: [
              jsxs5(
                "div",
                {
                  className: "hpt-profile__title",
                  children: [
                    jsx7(
                      "span",
                      {
                        children: profile.displayName || profile.sourceName
                      },
                      "display"
                    ),
                    jsx7(
                      Badge3,
                      {
                        variant: "muted",
                        size: "xs",
                        children: profile.sourceName
                      },
                      "id"
                    ),
                    profile.hasSecrets ? jsx7(
                      Badge3,
                      {
                        variant: "warn",
                        size: "xs",
                        children: t("profileSecrets")
                      },
                      "secrets"
                    ) : null
                  ].filter(Boolean)
                },
                "title"
              ),
              jsxs5(
                "label",
                {
                  className: "hpt-field hpt-field--compact",
                  children: [
                    jsx7("span", {
                      className: "hpt-field__label",
                      children: t("importTarget")
                    }),
                    jsx7(Input2, {
                      "aria-label": `${t("importTarget")} ${profile.sourceName}`,
                      disabled: !isIncluded,
                      onChange: (event) => setTargets((current) => ({
                        ...current,
                        [profile.sourceName]: event.target.value
                      })),
                      placeholder: t("importTargetPlaceholder"),
                      value: targets[profile.sourceName] ?? ""
                    })
                  ]
                },
                "target"
              ),
              check.error ? jsx7(
                "span",
                {
                  className: "hpt-field__error",
                  role: "alert",
                  children: t(check.error)
                },
                "target-error"
              ) : null,
              jsx7(
                "span",
                {
                  className: "hpt-profile__meta",
                  children: t("profileSize", {
                    files: profile.files,
                    size: formatBytes(profile.bytes, locale)
                  })
                },
                "meta"
              ),
              isIncluded ? jsxs5(
                "div",
                {
                  className: "hpt-import-cats",
                  children: [
                    jsx7(
                      "span",
                      {
                        className: "hpt-field__label",
                        children: t("importCategories")
                      },
                      "label"
                    ),
                    jsx7(
                      "div",
                      {
                        className: "hpt-import-cats__grid",
                        children: presentCategories.map((category) => {
                          const stat = profile.categories[category];
                          return jsx7(
                            CheckRow,
                            {
                              checked: selected.has(category),
                              label: t(`category.${category}`),
                              meta: t("profileSize", {
                                files: stat.files,
                                size: formatBytes(stat.bytes, locale)
                              }),
                              name: `import-category-${profile.sourceName}-${category}`,
                              onChange: (checked) => toggleCategory(profile.sourceName, category, checked),
                              tone: category === SECRET_CATEGORY ? "danger" : void 0
                            },
                            category
                          );
                        })
                      },
                      "grid"
                    ),
                    selected.size === 0 ? jsx7(
                      "span",
                      {
                        className: "hpt-field__error",
                        role: "alert",
                        children: t("importNoCategories")
                      },
                      "empty"
                    ) : null
                  ].filter(Boolean)
                },
                "categories"
              ) : null
            ].filter(Boolean)
          })
        ]
      },
      profile.sourceName
    );
  };
  return jsxs5("div", {
    className: "hpt-stack",
    children: [
      jsx7(PageIntro, { title: t("importTitle"), hint: t("importHint") }),
      jsxs5("div", {
        className: "hpt-stack",
        children: [
          jsx7("input", {
            accept: FILE_ACCEPT,
            "aria-hidden": "true",
            onChange: (event) => void onFile(event),
            ref: fileRef,
            style: { display: "none" },
            tabIndex: -1,
            type: "file"
          }),
          jsxs5("div", {
            className: "hpt-inspect-grid",
            children: [
              jsxs5("div", {
                className: "hpt-panel",
                children: [
                  jsx7("div", { className: "hpt-panel__title", children: t("importChoose") }),
                  jsx7("div", {
                    className: "hpt-panel__hint",
                    children: t("importChooseHint")
                  }),
                  jsx7(Button5, {
                    disabled: busy === "inspect",
                    loading: busy === "inspect",
                    onClick: () => fileRef.current?.click(),
                    size: "sm",
                    variant: "secondary",
                    children: busy === "inspect" ? t("importInspecting") : t("importPickFile")
                  })
                ]
              }),
              jsxs5("form", {
                className: "hpt-panel",
                onSubmit: (event) => void onPath(event),
                children: [
                  jsx7("div", { className: "hpt-panel__title", children: t("importOrPath") }),
                  jsxs5("div", {
                    className: "hpt-path-form",
                    children: [
                      jsx7(Input2, {
                        "aria-label": t("importPathPlaceholder"),
                        onChange: (event) => setPathInput(event.target.value),
                        placeholder: t("importPathPlaceholder"),
                        value: pathInput
                      }),
                      jsx7(Button5, {
                        disabled: busy === "inspect",
                        size: "sm",
                        type: "submit",
                        variant: "secondary",
                        children: t("importInspectPath")
                      })
                    ]
                  })
                ]
              })
            ]
          }),
          error ? jsx7("p", { className: "hpt-error", role: "alert", children: error }) : null
        ]
      }),
      inspected ? jsxs5("div", {
        className: "hpt-stack",
        children: [
          jsxs5(Section, {
            title: inspected.fileName,
            hint: t("importArchiveSummary", {
              format: inspected.format,
              size: formatBytes(inspected.archiveSizeBytes, locale),
              profiles: profiles.length,
              files: inspected.totalFiles
            }),
            aside: inspected.hasSecrets ? jsx7(Badge3, { variant: "warn", size: "xs", children: t("importHasSecrets") }) : null,
            children: [
              jsx7(Section, {
                title: t("importProfiles"),
                hint: `${t("importProfilesHint")} ${t("importCategoriesHint")}`,
                children: jsx7(ProfileGroupList, {
                  items: profiles,
                  renderItem: renderProfileRow,
                  unassignedLabel: t("sectionUnassigned")
                })
              }),
              inspected.hasSecrets ? jsx7(Notice, {
                tone: "warn",
                children: t("importSecretsWarning")
              }) : null,
              activeSecretsSelected ? jsxs5("div", {
                className: "hpt-stack hpt-stack--sm",
                children: [
                  jsx7(Notice, {
                    role: "alert",
                    tone: "danger",
                    children: t("secretsWarning")
                  }),
                  jsx7(CheckRow, {
                    checked: confirmSecrets,
                    label: t("importSecretsConfirm"),
                    name: "import-confirm-secrets",
                    onChange: setConfirmSecrets,
                    tone: "danger"
                  })
                ]
              }) : null,
              jsxs5("div", {
                className: "hpt-actions",
                children: [
                  jsx7(Button5, {
                    disabled: busy === "apply" || !activeProfiles.length || hasProfileWithoutCategories || selectedFileCount === 0 || hasInvalidTarget || activeSecretsSelected && !confirmSecrets,
                    loading: busy === "apply",
                    onClick: () => void onApply(),
                    children: busy === "apply" ? t("importApplying") : t("importApply")
                  })
                ]
              })
            ]
          })
        ]
      }) : null,
      result ? jsx7(Section, {
        title: t("importResultHint"),
        hint: t("importDone"),
        children: jsxs5("div", {
          className: "hpt-stack hpt-stack--sm",
          children: [
            jsx7("div", {
              className: "hpt-list",
              children: (result.imported || []).map(
                (item) => jsxs5(
                  "div",
                  {
                    className: "hpt-result",
                    children: [
                      jsx7(Badge3, { variant: "success", size: "xs", children: item.name }),
                      jsx7("code", { className: "hpt-code", children: item.path }),
                      jsx7("span", {
                        className: "hpt-profile__meta",
                        children: t("profileSize", {
                          files: item.files,
                          size: formatBytes(item.bytes, locale)
                        })
                      })
                    ]
                  },
                  item.name
                )
              )
            }),
            (result.warnings || []).length ? jsxs5("div", {
              className: "hpt-stack hpt-stack--sm",
              children: [
                jsx7("span", { className: "hpt-field__label", children: t("importWarnings") }),
                ...(result.warnings || []).map(
                  (warning, index) => jsx7(
                    Notice,
                    { tone: "warn", children: warningText(t, warning) },
                    `${warning}-${index}`
                  )
                )
              ]
            }) : null
          ]
        })
      }) : null
    ]
  });
}

// desktop/src/pages/App.js
function App({ ctx }) {
  const t = makeT(usePluginI18n(ID));
  const { locale } = useI18n();
  const api = getApi();
  const [tab, setTab] = useState4("export");
  const healthQuery = useQuery({
    queryKey: [ID, "health"],
    queryFn: () => api.health(),
    staleTime: 6e4
  });
  const profilesQuery = useQuery({
    queryKey: [ID, "profiles"],
    queryFn: () => api.profiles(),
    staleTime: 15e3
  });
  const exportsQuery = useQuery({
    queryKey: [ID, "exports"],
    queryFn: () => api.listExports(),
    staleTime: 1e4
  });
  const historyQuery = useQuery({
    queryKey: [ID, "history"],
    queryFn: () => api.history(),
    staleTime: 1e4
  });
  const refreshAll = async () => {
    await queryClient.invalidateQueries?.({ queryKey: [ID] });
  };
  const existingProfiles = (profilesQuery.data?.items || []).map((item) => item.name);
  const header = jsx8(
    PageHeader,
    {
      children: jsxs6("div", {
        className: "hpt-header",
        children: [
          jsx8(
            "img",
            {
              "aria-hidden": "true",
              alt: "",
              className: "hpt-header__icon",
              src: plugin_icon_default
            },
            "icon"
          ),
          jsx8("span", { className: "hpt-header__title", children: t("meta.name") }, "title"),
          jsx8("span", { className: "hpt-header__subtitle", children: t("meta.subtitle") }, "subtitle"),
          jsx8(
            "div",
            {
              className: "hpt-header__nav",
              children: jsx8(Tabs, {
                onValueChange: setTab,
                value: tab,
                children: jsx8(TabsList, {
                  children: TABS.map(
                    (item) => jsx8(
                      TabsTrigger,
                      {
                        value: item.id,
                        children: t(item.labelKey)
                      },
                      item.id
                    )
                  )
                })
              })
            },
            "nav"
          )
        ]
      })
    },
    "header"
  );
  const view = () => {
    if (tab === "import") {
      return jsx8(ImportView, {
        existingProfiles,
        locale,
        refreshAll,
        t
      });
    }
    if (tab === "history") {
      return jsx8(HistoryView, {
        ctx,
        exportsQuery,
        health: healthQuery.data,
        historyQuery,
        locale,
        refreshAll,
        t
      });
    }
    if (profilesQuery.error && !profilesQuery.data) {
      return jsx8(ErrorView, {
        error: profilesQuery.error,
        onRetry: () => profilesQuery.refetch?.(),
        t
      });
    }
    return jsx8(ExportView, {
      ctx,
      health: healthQuery.data,
      locale,
      profilesQuery,
      refreshAll,
      t
    });
  };
  return jsx8(ErrorBoundary, {
    t,
    children: jsxs6("div", {
      className: "hpt-page",
      dir: isRtlLocale(locale) ? "rtl" : "ltr",
      children: [
        header,
        jsx8(
          "div",
          {
            className: "hpt-body",
            children: view()
          },
          "body"
        )
      ]
    })
  });
}

// desktop/src/styles.css
var styles_default = "/* Hermes Profile Transfer — desktop surfaces.\n   Every colour, stroke and surface comes from the app's theme tokens, so the\n   plugin follows light/dark and custom themes. Disk plugins are not scanned\n   by Tailwind; this file is bundled into plugin.js and injected at register time. */\n\n.hpt-page {\n  --hpt-space-0-5: 2px;\n  --hpt-space-1: 4px;\n  --hpt-space-1-5: 6px;\n  --hpt-space-2: 8px;\n  --hpt-space-2-5: 10px;\n  --hpt-space-3: 12px;\n  --hpt-space-4: 16px;\n  --hpt-space-5: 20px;\n  --hpt-space-6: 24px;\n  --hpt-space-7: 28px;\n  --hpt-content-max: 1280px;\n  --hpt-surface: var(--ui-bg-elevated);\n  --hpt-surface-hover: var(--ui-row-hover-background);\n  --hpt-surface-selected: var(--ui-bg-quinary);\n  --hpt-border: var(--ui-stroke-tertiary);\n  --hpt-border-hover: var(--ui-stroke-secondary);\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--ui-surface-background);\n  color: var(--ui-text-primary);\n  font-family: var(--font-sans);\n  font-size: 0.8125rem;\n  line-height: 1.5;\n  container-type: inline-size;\n}\n\n.hpt-page-header {\n  display: flex;\n  align-items: center;\n  flex: 1 1 auto;\n  gap: var(--hpt-space-2);\n  width: 100%;\n  min-width: 0;\n}\n\n.hpt-page-header--inline {\n  width: 100%;\n  max-width: calc(var(--hpt-content-max) + 2 * var(--hpt-space-3));\n  margin-inline: auto;\n  padding: var(--hpt-space-3);\n  border-bottom: 1px solid var(--hpt-border);\n}\n\n.hpt-header {\n  display: flex;\n  align-items: center;\n  gap: var(--hpt-space-2);\n  width: 100%;\n  min-width: 0;\n}\n\n.hpt-header__nav {\n  display: flex;\n  align-items: center;\n  margin-inline-start: auto;\n  flex-shrink: 0;\n  min-width: 0;\n}\n\n.hpt-header__icon {\n  width: 20px;\n  height: 20px;\n  border-radius: var(--radius-sm);\n  flex-shrink: 0;\n}\n\n.hpt-header__title {\n  font-size: 0.9375rem;\n  font-weight: 600;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n  white-space: nowrap;\n}\n\n.hpt-header__subtitle {\n  min-width: 0;\n  font-size: 0.75rem;\n  line-height: 1.4;\n  color: var(--ui-text-secondary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.hpt-body {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  padding: var(--hpt-space-3);\n}\n\n.hpt-body > .hpt-stack {\n  width: 100%;\n  max-width: var(--hpt-content-max);\n  margin-inline: auto;\n}\n\n.hpt-stack {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-3);\n  min-width: 0;\n}\n\n.hpt-stack--sm {\n  gap: var(--hpt-space-1-5);\n}\n\n.hpt-columns {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);\n  gap: var(--hpt-space-5);\n  align-items: start;\n}\n\n.hpt-columns__side {\n  position: sticky;\n  top: 0;\n}\n\n.hpt-page-intro {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1);\n  padding-bottom: var(--hpt-space-2);\n  border-bottom: 1px solid var(--hpt-border);\n  min-width: 0;\n}\n\n.hpt-page-intro__title {\n  margin: 0;\n  font-size: 1rem;\n  font-weight: 600;\n  line-height: 1.35;\n  color: var(--ui-text-primary);\n  overflow-wrap: break-word;\n  min-width: 0;\n}\n\n.hpt-page-intro__hint {\n  margin: 0;\n  max-width: 75ch;\n  font-size: 0.8125rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n}\n\n.hpt-section {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-2);\n  min-width: 0;\n}\n\n.hpt-section__head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: var(--hpt-space-1-5) var(--hpt-space-2);\n  min-width: 0;\n}\n\n.hpt-section__heading {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-0-5);\n  flex: 1 1 220px;\n  min-width: 0;\n}\n\n.hpt-section__title-row {\n  display: flex;\n  align-items: center;\n  gap: var(--hpt-space-1-5);\n  min-width: 0;\n}\n\n.hpt-section__icon {\n  flex-shrink: 0;\n  color: var(--ui-text-tertiary);\n}\n\n.hpt-section__title {\n  margin: 0;\n  min-width: 0;\n  font-size: 0.8125rem;\n  font-weight: 600;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n  overflow-wrap: break-word;\n}\n\n.hpt-section__hint {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0 var(--hpt-space-2);\n  margin: 0;\n  max-width: 65ch;\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n}\n\n.hpt-section__meta {\n  color: var(--ui-text-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n\n.hpt-section__aside {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: var(--hpt-space-2);\n  margin-inline-start: auto;\n  flex-shrink: 0;\n}\n\n.hpt-actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: var(--hpt-space-2);\n  min-width: 0;\n}\n\n.hpt-notice {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--hpt-space-2);\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n  min-width: 0;\n}\n\n.hpt-notice__body {\n  min-width: 0;\n  overflow-wrap: break-word;\n}\n\n.hpt-notice__icon {\n  flex-shrink: 0;\n  margin-top: var(--hpt-space-0-5);\n}\n\n.hpt-notice--warn {\n  color: var(--ui-orange);\n}\n\n.hpt-notice--danger {\n  color: var(--dt-destructive);\n}\n\n.hpt-error {\n  margin: 0;\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--dt-destructive);\n}\n\n.hpt-list {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1);\n}\n\n.hpt-profile-groups {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-3);\n  min-width: 0;\n}\n\n.hpt-profile-group {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1-5);\n  min-width: 0;\n}\n\n.hpt-group-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--hpt-space-2);\n  padding-inline: var(--hpt-space-0-5);\n  min-width: 0;\n}\n\n.hpt-group-head__name {\n  min-width: 0;\n  font-size: 0.6875rem;\n  font-weight: 600;\n  letter-spacing: 0.04em;\n  line-height: 1.4;\n  text-transform: uppercase;\n  color: var(--ui-text-tertiary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.hpt-group-head__count {\n  flex-shrink: 0;\n  font-size: 0.6875rem;\n  line-height: 1.4;\n  color: var(--ui-text-quaternary);\n  font-variant-numeric: tabular-nums;\n}\n\n.hpt-profile,\n.hpt-checkrow,\n.hpt-import-row {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--hpt-space-2-5);\n  padding: var(--hpt-space-2);\n  border: 1px solid var(--hpt-border);\n  border-radius: var(--radius-md);\n  background: var(--hpt-surface);\n  min-width: 0;\n}\n\n.hpt-profile,\n.hpt-checkrow {\n  cursor: pointer;\n}\n\n.hpt-profile:hover,\n.hpt-checkrow:hover {\n  background: var(--hpt-surface-hover);\n  border-color: var(--hpt-border-hover);\n}\n\n.hpt-profile--selected,\n.hpt-import-row--selected {\n  border-color: var(--ui-accent);\n  background: var(--hpt-surface-selected);\n}\n\n.hpt-profile--selected:hover {\n  background: var(--hpt-surface-hover);\n}\n\n.hpt-import-cats {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1);\n  padding-top: var(--hpt-space-2);\n  border-top: 1px solid var(--hpt-border);\n  min-width: 0;\n}\n\n.hpt-import-cats__grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--hpt-space-1);\n  min-width: 0;\n}\n\n.hpt-import-cats .hpt-checkrow {\n  padding: var(--hpt-space-1-5);\n  background: transparent;\n}\n\n.hpt-checkrow--disabled {\n  cursor: default;\n  opacity: 0.55;\n}\n\n.hpt-checkrow--danger .hpt-checkrow__label {\n  color: var(--dt-destructive);\n}\n\n.hpt-checkbox {\n  flex-shrink: 0;\n  width: 14px;\n  height: 14px;\n  margin: var(--hpt-space-0-5) 0 0;\n  accent-color: var(--ui-accent);\n  cursor: pointer;\n}\n\n.hpt-checkbox:focus-visible {\n  outline: 2px solid var(--ui-accent);\n  outline-offset: 2px;\n}\n\n.hpt-avatar {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n  width: 32px;\n  height: 32px;\n  border-radius: var(--radius-md);\n  background: var(--ui-bg-secondary);\n  color: var(--ui-text-primary);\n  font-size: 0.75rem;\n  font-weight: 600;\n  line-height: 1;\n  user-select: none;\n}\n\n.hpt-avatar--tone-0 {\n  background: color-mix(in srgb, var(--ui-blue) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-avatar--tone-1 {\n  background: color-mix(in srgb, var(--ui-green) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-avatar--tone-2 {\n  background: color-mix(in srgb, var(--ui-orange) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-avatar--tone-3 {\n  background: color-mix(in srgb, var(--ui-purple) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-avatar--tone-4 {\n  background: color-mix(in srgb, var(--ui-cyan) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-avatar--tone-5 {\n  background: color-mix(in srgb, var(--ui-yellow) 18%, var(--ui-bg-elevated));\n}\n\n.hpt-profile:has(.hpt-checkbox:focus-visible),\n.hpt-checkrow:has(.hpt-checkbox:focus-visible),\n.hpt-import-row:has(.hpt-checkbox:focus-visible) {\n  outline: 2px solid var(--ui-accent);\n  outline-offset: 1px;\n}\n\n.hpt-checkrow--disabled .hpt-checkbox {\n  cursor: default;\n}\n\n.hpt-profile__body,\n.hpt-checkrow__body,\n.hpt-import-row__body,\n.hpt-history-row__body {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1);\n  flex: 1;\n  min-width: 0;\n}\n\n.hpt-profile__title {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: var(--hpt-space-1-5);\n  min-width: 0;\n  font-size: 0.8125rem;\n  font-weight: 500;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n}\n\n.hpt-profile__desc,\n.hpt-profile__meta,\n.hpt-checkrow__desc,\n.hpt-checkrow__meta,\n.hpt-field__hint,\n.hpt-field__error,\n.hpt-panel__hint,\n.hpt-note {\n  font-size: 0.75rem;\n  line-height: 1.5;\n}\n\n.hpt-profile__desc,\n.hpt-checkrow__desc,\n.hpt-checkrow__meta,\n.hpt-field__hint,\n.hpt-panel__hint,\n.hpt-note {\n  color: var(--ui-text-secondary);\n}\n\n.hpt-profile__meta,\n.hpt-checkrow__meta {\n  color: var(--ui-text-tertiary);\n  font-variant-numeric: tabular-nums;\n}\n\n.hpt-field__error {\n  color: var(--dt-destructive);\n}\n\n.hpt-checkrow__label {\n  font-size: 0.8125rem;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n}\n\n.hpt-checkrow__meta {\n  flex-shrink: 0;\n  white-space: nowrap;\n  padding-top: 1px;\n}\n\n.hpt-field-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--hpt-space-3);\n}\n\n.hpt-field {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1);\n  min-width: 0;\n}\n\n.hpt-field--compact {\n  gap: var(--hpt-space-0-5);\n}\n\n.hpt-field__label {\n  font-size: 0.75rem;\n  line-height: 1.4;\n  color: var(--ui-text-secondary);\n}\n\n.hpt-inspect-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--hpt-space-3);\n  align-items: stretch;\n}\n\n.hpt-panel {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: var(--hpt-space-2);\n  padding: var(--hpt-space-3);\n  border: 1px solid var(--hpt-border);\n  border-radius: var(--radius-md);\n  background: var(--hpt-surface);\n  min-width: 0;\n}\n\n.hpt-panel__title {\n  font-size: 0.8125rem;\n  font-weight: 600;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n}\n\n.hpt-panel__hint {\n  margin: 0;\n}\n\n.hpt-path-form {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) auto;\n  align-items: stretch;\n  gap: var(--hpt-space-2);\n  width: 100%;\n  min-width: 0;\n}\n\n.hpt-path-form > * {\n  min-width: 0;\n}\n\n.hpt-result {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: var(--hpt-space-1-5);\n  padding: var(--hpt-space-2);\n  border: 1px solid var(--hpt-border);\n  border-radius: var(--radius-md);\n  background: var(--hpt-surface);\n  min-width: 0;\n}\n\n.hpt-result__label {\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n}\n\n.hpt-code {\n  font-family: var(--font-mono);\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n\n.hpt-history-row {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--hpt-space-2);\n  padding: var(--hpt-space-2);\n  border: 1px solid var(--hpt-border);\n  border-radius: var(--radius-md);\n  background: var(--hpt-surface);\n  min-width: 0;\n}\n\n.hpt-row__name {\n  min-width: 0;\n  font-size: 0.8125rem;\n  font-weight: 500;\n  line-height: 1.4;\n  color: var(--ui-text-primary);\n  overflow-wrap: anywhere;\n}\n\n.hpt-paths {\n  display: flex;\n  flex-direction: column;\n  gap: var(--hpt-space-1-5);\n  margin: 0;\n  padding: var(--hpt-space-2);\n  border: 1px solid var(--hpt-border);\n  border-radius: var(--radius-md);\n  background: var(--hpt-surface);\n}\n\n.hpt-paths__row {\n  display: grid;\n  grid-template-columns: 128px minmax(0, 1fr);\n  gap: var(--hpt-space-2);\n  align-items: baseline;\n  min-width: 0;\n}\n\n.hpt-paths dt {\n  font-size: 0.75rem;\n  line-height: 1.5;\n  color: var(--ui-text-secondary);\n}\n\n.hpt-paths dd {\n  margin: 0;\n  min-width: 0;\n}\n\n@container (max-width: 760px) {\n  .hpt-columns {\n    grid-template-columns: minmax(0, 1fr);\n    gap: var(--hpt-space-4);\n  }\n\n  .hpt-columns__side {\n    position: static;\n  }\n}\n\n@container (max-width: 560px) {\n  .hpt-header__subtitle {\n    display: none;\n  }\n\n  .hpt-section__aside {\n    margin-inline-start: 0;\n  }\n\n  .hpt-field-grid,\n  .hpt-inspect-grid,\n  .hpt-path-form,\n  .hpt-import-cats__grid {\n    grid-template-columns: minmax(0, 1fr);\n  }\n\n  .hpt-history-row {\n    flex-direction: column;\n    align-items: stretch;\n  }\n\n  .hpt-paths__row {\n    grid-template-columns: minmax(0, 1fr);\n    gap: var(--hpt-space-0-5);\n  }\n}\n";

// desktop/src/index.js
function translate(ctx) {
  return (key, fallback) => {
    const value = ctx.i18n?.t?.(key);
    return value && value !== key ? value : fallback;
  };
}
function contributions(ctx) {
  const pick = translate(ctx);
  return [
    {
      id: "page",
      area: ROUTES_AREA,
      data: { path: PAGE_PATH },
      render: () => jsx9(App, { ctx })
    },
    {
      id: "nav",
      area: SIDEBAR_NAV_AREA,
      order: 62,
      data: {
        path: PAGE_PATH,
        label: pick("nav.profileTransfer", "Profile Transfer"),
        codicon: "arrow-swap"
      }
    },
    {
      id: "open",
      area: PALETTE_AREA,
      data: {
        id: "hermes-profile-transfer.open",
        label: pick("palette.open", "Profile Transfer: open page"),
        keywords: ["profile", "transfer", "export", "import", "backup"],
        run: () => host4.navigate(PAGE_PATH)
      }
    }
  ];
}
var index_default = {
  id: ID,
  name: "Profile Transfer",
  defaultEnabled: false,
  register(ctx) {
    setRest(ctx.rest);
    ctx.i18n?.register?.(BUNDLES);
    const disposeStyles = injectStyles(typeof document === "undefined" ? null : document, styles_default);
    let disposeContributions = null;
    const contribute = () => {
      disposeContributions?.();
      disposeContributions = ctx.registerMany(contributions(ctx));
    };
    contribute();
    const disposeLocale = ctx.i18n?.onLocaleChange?.(contribute);
    ctx.onDispose?.(() => {
      disposeLocale?.();
      disposeContributions?.();
      disposeStyles?.();
    });
  }
};
export {
  index_default as default
};
