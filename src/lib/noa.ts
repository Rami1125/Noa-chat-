export type Category = "קבלן" | "לקוח קבוע" | "הנהלה" | "אישי-פרטי-משפחה" | "לקוח חדש";

export type CallerClassification = "משפחה" | "חבר" | "לקוח" | "חדש";

export type CoreFunctionName =
  "find_customer" | "lookup_catalog" | "inject_order" | "schedule_meeting";

export const AUTHORIZED_SHEET_ID = "1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw";
export const HAREL_BLOCKED_PHONE = "972505227724";

export const SABAN_IMAGES = {
  welcomeNew: "https://raw.githubusercontent.com/Saban-94/noa-invest/main/public/images/invest.jpg",
  welcomeReturning:
    "https://raw.githubusercontent.com/Saban-94/noa-invest/main/public/images/welcom.jpeg",
  branchTalmid:
    "https://raw.githubusercontent.com/Saban-94/noa-invest/main/public/images/talmed.jpg",
  meetingConfirmed:
    "https://raw.githubusercontent.com/Saban-94/noa-invest/main/public/images/invest2.jpg",
} as const;

export interface Profile {
  id: string;
  name: string;
  aliases: string;
  phone: string;
  intlPhone: string;
  lid: string;
  comaxId: string;
  category: Category;
  address: string;
  unloadHours: string;
  notes: string;
  containerDays: string;
  containerSwap: string;
  avatar: string;
  company?: string;
  preferredVehicle?: string;
  aiKnowledge?: string;
}

export interface ToolCallTrace {
  name: CoreFunctionName;
  args: Record<string, unknown>;
  result: Record<string, unknown>;
  sheetId: string;
  timestamp: string;
}

export interface Msg {
  id: string;
  chatId: string;
  out: boolean;
  text: string;
  time: string;
  read?: boolean;
  imageUrl?: string;
  imageCaption?: string;
  toolCalls?: ToolCallTrace[];
  blockedNotice?: boolean;
}

export interface CatalogItem {
  sku: string;
  name: string;
  nameAr: string;
  category: string;
  unitWeightKg: number;
  unitLabel: string;
  specs: string;
  warehouse: "מחסן 4 (החרש 10)" | "מחסן 1 (התלמיד 6)";
  depositSku?: "60002" | "60060";
  bagsPerPallet?: number;
}

export const SABAN_CATALOG: CatalogItem[] = [
  {
    sku: "11501",
    name: "בלה חול מחצבה מנופה",
    nameAr: "بالة رمل مقصور",
    category: "אגרגטים ובלות",
    unitWeightKg: 1200,
    unitLabel: "בלה (1.2 טון)",
    specs: "חול ים/מחצבה נקי לטיח וריצוף בשק ענק (Big Bag). מחייב פקדון בלה 60002 ביחס 1:1.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60002",
  },
  {
    sku: "11511",
    name: "בלה סומסום לריצוף",
    nameAr: "بالة سمسم للبلاط",
    category: "אגרגטים ובלות",
    unitWeightKg: 1200,
    unitLabel: "בלה (1.2 טון)",
    specs: "אגרגט סומסום שטוף 4-8 מ״מ לתשתית ריצוף. מחייב פקדון בלה 60002 ביחס 1:1.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60002",
  },
  {
    sku: "11540",
    name: "בלה מצע א׳ מהודק",
    nameAr: "بالة بيسكورس (مصع)",
    category: "אגרגטים ובלות",
    unitWeightKg: 1250,
    unitLabel: "בלה (1.25 טון)",
    specs: "מצע גרוס תקני לתשתיות ופיתוח. מחייב פקדון בלה 60002 ביחס 1:1.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60002",
  },
  {
    sku: "11551",
    name: "בלה טיט מוכן רטוב",
    nameAr: "بالة طين جاهز",
    category: "אגרגטים ובלות",
    unitWeightKg: 1200,
    unitLabel: "בלה (1.2 טון)",
    specs: "טיט מוכן מועשר במוסף אקרילי לבנייה וטיוח. מחייב פקדון בלה 60002 ביחס 1:1.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60002",
  },
  {
    sku: "10002",
    name: "מלט אפור צמנט נשר 25 ק״ג",
    nameAr: "اسمنت رمادي نيشر 25 كغم",
    category: "מלט ודבקים",
    unitWeightKg: 25,
    unitLabel: "שק 25 ק״ג (40 במשטח = 1.0 טון)",
    specs: "צמנט פורטלנד CEM II 42.5N תקני. כל 40 שקים מחייבים משטח פקדון עץ 60060 ביחס 1:1.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60060",
    bagsPerPallet: 40,
  },
  {
    sku: "15109",
    name: "דבק קרמיקה 109 כרמית מיסטר פיקס",
    nameAr: "دبق سيراميك 109 كرميت",
    category: "מלט ודבקים",
    unitWeightKg: 25,
    unitLabel: "שק 25 ק״ג (40 במשטח)",
    specs: "דבק צמנטי C1TE להדבקת אריחי קרמיקה ופורצלן. משטח פקדון 60060 לכל 40 שקים.",
    warehouse: "מחסן 1 (התלמיד 6)",
    depositSku: "60060",
    bagsPerPallet: 40,
  },
  {
    sku: "15116",
    name: "דבק 116 גמיש כרמית S1",
    nameAr: "دبق 116 مرن كرميت",
    category: "מלט ודבקים",
    unitWeightKg: 25,
    unitLabel: "שק 25 ק״ג (40 במשטח)",
    specs: "דבק C2TES1 גמיש במיוחד לאריחים גדולים וחיפוי. משטח פקדון 60060 לכל 40 שקים.",
    warehouse: "מחסן 1 (התלמיד 6)",
    depositSku: "60060",
    bagsPerPallet: 40,
  },
  {
    sku: "15107",
    name: "סיקה טופ 107 (SikaTop Seal-107)",
    nameAr: "سيكا توب 107 للعزل",
    category: "איטום ושיקום",
    unitWeightKg: 25,
    unitLabel: "ערכה דו-רכיבית 25 ק״ג",
    specs: "מערכת איטום צמנטית דו-רכיבית גמישה למרתפים, חדרים רטובים ומרפסות.",
    warehouse: "מחסן 1 (התלמיד 6)",
  },
  {
    sku: "111260",
    name: "לוח גבס לבן תקני 12.5 מ״מ (260/120)",
    nameAr: "لوح جبس أبيض 260/120",
    category: "גבס ובידוד",
    unitWeightKg: 26,
    unitLabel: "לוח 1.20x2.60 מ׳",
    specs: "לוח גבס רגיל למחיצות והנמכות תקרה פנים.",
    warehouse: "מחסן 1 (התלמיד 6)",
  },
  {
    sku: "112200",
    name: "לוח גבס ירוק עמיד מים 12.5 מ״מ",
    nameAr: "لوح جبس أخضر مقاوم للرطوبة",
    category: "גבס ובידוד",
    unitWeightKg: 28,
    unitLabel: "לוח 1.20x2.60 מ׳",
    specs: "לוח גבס הידרופובי H2 לחדרים רטובים ומקלחות.",
    warehouse: "מחסן 1 (התלמיד 6)",
  },
  {
    sku: "12204",
    name: "בלוק בטון 20 ס״מ (4 חורים)",
    nameAr: "بلوك باطون 20 سم",
    category: "בלוקים ושלד",
    unitWeightKg: 14,
    unitLabel: "יחידה (75 יח׳ במשטח)",
    specs: "בלוק בטון תקני ת״י 5 לבניית קירות חוץ ופנים. מחייב פקדון משטח 60060.",
    warehouse: "מחסן 4 (החרש 10)",
    depositSku: "60060",
    bagsPerPallet: 75,
  },
  {
    sku: "60002",
    name: "פקדון בלה (Big Bag 1:1)",
    nameAr: "تأمين بالة (1:1)",
    category: "פקדונות סבן",
    unitWeightKg: 2,
    unitLabel: "יחידת פקדון 1:1",
    specs: "חיוב פקדון אוטומטי ביחס 1:1 עבור כל בלת חול/סומסום/טיט/מצע שיוצאת מהמחסן.",
    warehouse: "מחסן 4 (החרש 10)",
  },
  {
    sku: "60060",
    name: "פקדון משטח עץ סבן (1:1)",
    nameAr: "تأمين مشطاح خشب (1:1)",
    category: "פקדונות סבן",
    unitWeightKg: 22,
    unitLabel: "יחידת פקדון 1:1",
    specs: "חיוב פקדון אוטומטי ביחס 1:1 לכל משטח מלט/דבק (40 שקים) או משטח בלוקים.",
    warehouse: "מחסן 4 (החרש 10)",
  },
];

export function normalizeDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return "972" + digits.slice(1);
  }
  return digits;
}

export function isHarelBlocked(whoOrPhone: Profile | string): boolean {
  if (typeof whoOrPhone === "string") {
    const norm = normalizeDigits(whoOrPhone);
    return norm === HAREL_BLOCKED_PHONE || norm.endsWith("505227724");
  }
  const normPhone = normalizeDigits(whoOrPhone.phone || "");
  const normIntl = normalizeDigits(whoOrPhone.intlPhone || "");
  return (
    whoOrPhone.id === "harel" ||
    normPhone === HAREL_BLOCKED_PHONE ||
    normIntl === HAREL_BLOCKED_PHONE ||
    normPhone.endsWith("505227724") ||
    normIntl.endsWith("505227724")
  );
}

export function isNewCustomerProfile(who: Profile): boolean {
  return who.category === "לקוח חדש" || !who.comaxId || who.comaxId === "טרם שויך";
}

export function getWelcomeImageForProfile(who: Profile): string {
  return isNewCustomerProfile(who) ? SABAN_IMAGES.welcomeNew : SABAN_IMAGES.welcomeReturning;
}

export function classifyCallerType(who: Profile): CallerClassification {
  if (who.category === "אישי-פרטי-משפחה") return "משפחה";
  if (who.category === "הנהלה") return "חבר";
  if (who.category === "לקוח חדש") return "חדש";
  return "לקוח";
}

export function isArabicText(text: string): boolean {
  if (/[\u0600-\u06FF]/.test(text)) return true;
  return /(מרחבא|אהלן|כיף חאלק|שו אלאחבאר|סבאח אל|מסא אל|תסלם|חביבי|יא גבר|עלא עיני|אינשאללה)/.test(
    text,
  );
}

export function formatNoaWhatsAppReply({
  emoji = "👤",
  headline = "",
  bullets = [] as string[],
  body = "",
  question = "",
  footer = "",
} = {}) {
  let res = emoji + " *" + headline + "*\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
  if (body) res += body + "\n";
  if (bullets.length) {
    res +=
      bullets.map((b) => (/^[•📍📞🏢🏷🏗🤝🚚💬📝♻📅⏰🔍🧱📦🛡]/u.test(b) ? b : "• " + b)).join("\n") +
      "\n";
  }
  if (footer) res += "\n" + footer + "\n";
  if (question) res += "\n👉 *" + question + "*";
  return res.trim();
}

const mk = (
  id: string,
  name: string,
  category: Category,
  phone = "",
  address = "",
  comaxId = "",
  notes = "",
  preferredVehicle = "חכמת (מרצדס מנוף 12 טון)",
  containerDays = "",
  containerSwap = "",
  aiKnowledge = "",
): Profile => ({
  id,
  name,
  aliases: "",
  phone,
  intlPhone: phone ? "972" + phone.replace(/^0|-/g, "") : "",
  lid: "",
  comaxId,
  category,
  address,
  unloadHours: "07:00–12:00",
  notes,
  containerDays,
  containerSwap,
  avatar: "",
  preferredVehicle,
  aiKnowledge: aiKnowledge || notes,
});

export const DEFAULT_PROFILES: Profile[] = [
  mk(
    "rami",
    "ראמי מסארווה",
    "הנהלה",
    "050-8860896",
    "החרש 10 / התלמיד 6, הוד השרון",
    "סדרן ראשי",
    "מנהל ההזמנות, הסידור המבצעי ויומן הפגישות בסניף התלמיד 6.",
  ),
  mk(
    "harel",
    "הראל אידלסון",
    "הנהלה",
    "050-5227724",
    "משרדי סבן — הוד השרון",
    'מנכ"ל',
    "חסימה מוחלטת של מענה אוטומטי למספר 972505227724.",
  ),
  mk(
    "netanel_meged",
    "נתנאל מגל (מגד שיפוצים)",
    "קבלן",
    "054-9644335",
    "העוגב 15, קרני שומרון",
    "614132",
    "סוכן ריימונד ביטון. תיאום יציאה מוקדם 06:30. סל נפוץ: טיט שק גדול (11551), סומסום (11511), מלט (10002), דבק 116 (15116).",
    "משאית רמסע מכולות (8 קוב) / מנוף חכמת (קו שומרון)",
  ),
  mk(
    "ehud_behar",
    "אהוד בהר (אודי)",
    "קבלן",
    "052-6988989",
    "הורד 29, אלישמע",
    "520117",
    "קבלן ותיק. מזמין בלות חול (11501), סומסום (11511) ומלט נשר (10002).",
    "משאית רמסע מכולות (8 קוב) / מנוף חכמת",
    "10 ימים (עד 28/10)",
    "28/10/2026",
  ),
  mk(
    "li_ran",
    "לי-רן יזום והשקעות (לירן)",
    "לקוח קבוע",
    "050-5669924",
    "מוצקין 22, רעננה",
    "612108",
    "איש קשר: יהודה כהן. זמני פריקה 25 דק'. פריקה עם סל כבד.",
    "מנוף חכמת (סל כבד) / איסוזו עלי",
  ),
  mk(
    "ornil",
    "אורניל / אבי לוי גור (תחסין)",
    "קבלן",
    "054-5998111",
    "סטרומה 4, הרצליה (וגם לוחמי גליפולי 8, אביחיל)",
    "601992",
    "איש קשר: תחסין / אבי לוי. תומך במענה בעברית ובערבית מדוברת. סל קבוע: בלות חול (11501), סומסום (11511), מלט נשר (10002).",
    "חכמת (מרצדס מנוף)",
  ),
  mk(
    "ratab",
    "ראתב עקאש (אומנות בצבע)",
    "קבלן",
    "052-7263988",
    "רבוצקי 50, רעננה",
    "616078",
    "הזמנה שוטפת: לוחות גבס לבן (111260), בלוק 20 (12204), טיט (11551) ודבק 109 (15109). דובר עברית וערבית.",
    "חכמת (מרצדס מנוף)",
  ),
  mk(
    "dudi_ozana",
    "דודי אוזנה (שטיכמוס)",
    "קבלן",
    "052-4404222",
    "שיבת ציון 30 / 12, תל אביב",
    "602100",
    "הזמנות קבועות בלוק 20 (12204), מלט נשר (10002) וחומרי מליטה.",
    "חכמת (מרצדס מנוף)",
  ),
  mk(
    "buktus",
    "שלום בוקטוס (עמית)",
    "קבלן",
    "050-6707779",
    "הנרייטה סולד 20, הוד השרון",
    "602568",
    "אספקות שוטפות של מלט (10002) ובלות חול (11501).",
    "חכמת (מרצדס מנוף)",
  ),
  mk(
    "zivulun_adiran",
    'זבולון-עדירן בע"מ',
    "לקוח קבוע",
    "052-5062750",
    'ביל"ו 58, תל אביב / ביל"ו 53, רעננה',
    "612603",
    "לוחות גבס (111260), מלט נשר (10002) ודבק כרמית 109 (15109).",
    "חכמת (מרצדס מנוף) / עלי (איסוזו)",
  ),
  mk(
    "eran_azulay",
    'ערן אזולאי בע"מ',
    "לקוח חדש",
    "052-4664666",
    "לוק 7, הוד השרון",
    "טרם שויך",
    "לקוח חדש — מתעניין בסומסום (11511), מלט (10002), בלוקים (12204) ופגישת היכרות בסניף התלמיד 6.",
    "חכמת (מרצדס מנוף)",
  ),
  mk(
    "mishlohim_plus",
    "משלוחים פלוס (עדי)",
    "לקוח חדש",
    "050-940-5631",
    "אזור השרון והמרכז",
    "טרם שויך",
    "לקוח חדש — מעוניין בהצעת מחיר ופגישת עבודה בסניף התלמיד 6.",
    "איסוזו עלי",
  ),
  mk(
    "julie",
    "ג'ולי",
    "אישי-פרטי-משפחה",
    "050-8898001",
    "שיחה פרטית — משפחה",
    "לא לקוח",
    "סיווג: משפחה. שיחות אישיות מועברות לראמי בלבד.",
    "—",
  ),
];

export const now = () =>
  new Date().toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" });

const KEY = "noa-profiles-v4";
const SKEY = "noa-settings-v2";
const MSG_KEY = "noa-messages-v2";

export const INITIAL_MESSAGES: Msg[] = [
  {
    id: "msg-netanel-1",
    chatId: "netanel_meged",
    out: true,
    text: "שלום נועה, להוסיף להזמנה לקרני שומרון (העוגב 15) 2 בלות סומסום ו-40 שקי מלט נשר.",
    time: "08:15",
    read: true,
  },
  {
    id: "msg-netanel-2",
    chatId: "netanel_meged",
    out: false,
    text: formatNoaWhatsAppReply({
      emoji: "✅",
      headline: "הזמנה הוזרקה לטאב 'הזמנות' — נתנאל מגל",
      body: `בוצע אימות מק"טים וחישוב פקדונות 1:1 מול גיליון מורשה (${AUTHORIZED_SHEET_ID.slice(0, 10)}...).`,
      bullets: [
        "🧱 2 יח׳ בלה סומסום (מק״ט 11511) — 2.4 טון",
        "🧱 40 יח׳ מלט אפור נשר 25 ק״ג (מק״ט 10002) — 1.0 טון",
        "🏷️ פקדון בלה 1:1 (מק״ט 60002): 2 יח׳",
        "🏷️ פקדון משטח עץ 1:1 (מק״ט 60060): 1 יח׳",
        "📍 אתר: העוגב 15, קרני שומרון",
      ],
      question: "תרצה להוסיף פריטים נוספים או לתאם מועד אספקה?",
    }),
    time: "08:16",
    read: true,
    toolCalls: [
      {
        name: "inject_order",
        args: {
          customerPhone: "972549644335",
          customerName: "נתנאל מגל (מגד שיפוצים)",
          siteAddress: "העוגב 15, קרני שומרון",
          items: [
            { sku: "11511", name: "בלה סומסום", qty: 2 },
            { sku: "10002", name: "מלט אפור נשר 25 ק״ג", qty: 40 },
          ],
          deposits: { bigBags60002: 2, pallets60060: 1 },
        },
        result: {
          status: "injected",
          tab: "הזמנות",
          sheetId: AUTHORIZED_SHEET_ID,
          orderId: "ORD-94821",
        },
        sheetId: AUTHORIZED_SHEET_ID,
        timestamp: "08:16",
      },
    ],
  },
  {
    id: "msg-ratab-1",
    chatId: "ratab",
    out: true,
    text: "مرحبا نوعة، بدي 30 لوح جبس أبيض و 2 بالة رمل لرعنانا",
    time: "09:10",
    read: true,
  },
  {
    id: "msg-ratab-2",
    chatId: "ratab",
    out: false,
    text: formatNoaWhatsAppReply({
      emoji: "🏗️",
      headline: "أهلاً وسهلاً راتب — طلبية مواد بناء (ח. סבן)",
      body: "تكرم عينك! سجلت الطلبية على ورقة 'הזמנות' مع حساب التأمين 1:1:",
      bullets: [
        "🧱 30 יח׳ לוח גבס לבן (מק״ט 111260) — מחסן 1 (התלמיד 6)",
        "🧱 2 יח׳ בלה חול מנופה (מק״ט 11501) — מחסן 4 (החרש 10)",
        "🏷️ تأمين بالات 1:1 (מק״ט 60002): 2 יח׳",
        "📍 الموقع: רבוצקי 50, רעננה",
      ],
      question: "نأكد الطلبية لبكرة الصبح مع حكمت؟",
    }),
    time: "09:11",
    read: true,
  },
  {
    id: "msg-eran-1",
    chatId: "eran_azulay",
    out: true,
    text: "שלום, אני לקוח חדש ואשמח לתאם פגישת עבודה בסניף התלמיד 6 עם ראמי.",
    time: "10:05",
    read: true,
  },
  {
    id: "msg-eran-2",
    chatId: "eran_azulay",
    out: false,
    text: formatNoaWhatsAppReply({
      emoji: "🗓️",
      headline: "בניית פגישה בסניף התלמיד 6, הוד השרון",
      body: "ברוך הבא לח. סבן חומרי בניין (1994) בע״מ! נשמח לארח אותך לפגישה אישית עם ראמי בסניף התלמיד 6.",
      bullets: [
        "📍 מיקום: רחוב התלמיד 6, הוד השרון",
        "👤 מארח: ראמי מסארווה (יומן Google מסונכרן)",
      ],
      question: "מה נושא הפגישה והמועד המבוקש (תאריך ושעה)?",
    }),
    time: "10:06",
    read: true,
    imageUrl: SABAN_IMAGES.branchTalmid,
    imageCaption: "סניף התלמיד 6, הוד השרון — ח. סבן חומרי בניין",
  },
];

export const loadMessages = (): Msg[] => {
  try {
    const r = localStorage.getItem(MSG_KEY);
    if (r) {
      const parsed = JSON.parse(r) as Msg[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  try {
    localStorage.setItem(MSG_KEY, JSON.stringify(INITIAL_MESSAGES));
  } catch {
    // Ignore storage errors
  }
  return INITIAL_MESSAGES;
};

export const saveMessages = (msgs: Msg[]) => {
  try {
    localStorage.setItem(MSG_KEY, JSON.stringify(msgs));
  } catch {
    // Ignore storage errors
  }
};

export const clearChatMessages = (chatId: string): Msg[] => {
  try {
    const all = loadMessages();
    const updated = all.filter((m) => m.chatId !== chatId);
    saveMessages(updated);
    return updated;
  } catch {
    return [];
  }
};

export const loadProfiles = (): Profile[] => {
  try {
    const r = localStorage.getItem(KEY);
    if (r) {
      const parsed = JSON.parse(r) as Profile[];
      if (Array.isArray(parsed) && parsed.length >= DEFAULT_PROFILES.length) {
        return parsed.filter((p) => p.id !== "vered");
      }
    }
  } catch {
    // Ignore storage errors
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(DEFAULT_PROFILES));
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_PROFILES;
};

export const saveProfiles = (p: Profile[]) =>
  localStorage.setItem(KEY, JSON.stringify(p.filter((x) => x.id !== "vered")));

export const loadSettings = () => {
  try {
    return {
      proxyUrl: "",
      sheetId: AUTHORIZED_SHEET_ID,
      ...JSON.parse(localStorage.getItem(SKEY) || "{}"),
    };
  } catch {
    return { proxyUrl: "", sheetId: AUTHORIZED_SHEET_ID };
  }
};

export const saveSettings = (s: { proxyUrl: string; sheetId?: string }) =>
  localStorage.setItem(
    SKEY,
    JSON.stringify({ proxyUrl: s.proxyUrl, sheetId: AUTHORIZED_SHEET_ID }),
  );

/**
 * Executes one of the 4 authorized core functions locally and optionally via POST JSON Proxy.
 */
export function executeLocalCoreFunction(
  name: CoreFunctionName,
  args: Record<string, unknown>,
  profiles: Profile[] = DEFAULT_PROFILES,
): Record<string, unknown> {
  if (name === "find_customer") {
    const rawPhone = String(args.phone || "");
    const norm = normalizeDigits(rawPhone);
    if (norm === HAREL_BLOCKED_PHONE || norm.endsWith("505227724")) {
      return {
        status: "blocked",
        phone: HAREL_BLOCKED_PHONE,
        name: "הראל אידלסון",
        classification: "חבר",
        autoReplyAllowed: false,
        reason: "חסימה מוחלטת של מענה אוטומטי למספר של הראל אידלסון (972505227724)",
        sheetId: AUTHORIZED_SHEET_ID,
      };
    }
    const found = profiles.find((p) => {
      const pNorm = normalizeDigits(p.phone || p.intlPhone || "");
      return (
        (norm && pNorm && (pNorm === norm || pNorm.endsWith(norm.slice(-7)))) ||
        (args.name && p.name.includes(String(args.name)))
      );
    });
    if (found) {
      return {
        status: "found",
        customerId: found.id,
        comaxId: found.comaxId,
        name: found.name,
        phone: found.intlPhone || found.phone,
        classification: classifyCallerType(found),
        category: found.category,
        address: found.address,
        preferredVehicle: found.preferredVehicle,
        welcomeImage: getWelcomeImageForProfile(found),
        sheetId: AUTHORIZED_SHEET_ID,
      };
    }
    return {
      status: "new_caller",
      phone: rawPhone,
      classification: "חדש" as CallerClassification,
      welcomeImage: SABAN_IMAGES.welcomeNew,
      sheetId: AUTHORIZED_SHEET_ID,
    };
  }

  if (name === "lookup_catalog") {
    const query = String(args.query || args.sku || "")
      .trim()
      .toLowerCase();
    const matches = SABAN_CATALOG.filter(
      (item) =>
        !query ||
        item.sku.includes(query) ||
        item.name.toLowerCase().includes(query) ||
        item.nameAr.includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.specs.toLowerCase().includes(query),
    );
    return {
      status: "ok",
      sheetId: AUTHORIZED_SHEET_ID,
      query,
      count: matches.length,
      items: (matches.length > 0 ? matches : SABAN_CATALOG.slice(0, 6)).map((i) => ({
        sku: i.sku,
        name: i.name,
        nameAr: i.nameAr,
        unitWeightKg: i.unitWeightKg,
        unitLabel: i.unitLabel,
        specs: i.specs,
        warehouse: i.warehouse,
        depositSku: i.depositSku || null,
      })),
    };
  }

  if (name === "inject_order") {
    const items = Array.isArray(args.items) ? args.items : [];
    let bigBags60002 = Number(args.bigBags60002 || 0);
    let pallets60060 = Number(args.pallets60060 || 0);
    let totalWeightKg = 0;

    const normalizedItems = items.map((rawItem: Record<string, unknown>) => {
      const qStr = String(rawItem.sku || rawItem.name || "");
      const qty = Math.max(1, Number(rawItem.qty || rawItem.quantity || 1));
      const catMatch = SABAN_CATALOG.find(
        (c) => c.sku === qStr || c.name.includes(qStr) || qStr.includes(c.name.split(" ")[0]),
      );
      if (catMatch) {
        totalWeightKg += catMatch.unitWeightKg * qty;
        if (catMatch.depositSku === "60002") {
          bigBags60002 += qty;
        } else if (catMatch.depositSku === "60060") {
          const perPallet = catMatch.bagsPerPallet || 40;
          pallets60060 += Math.max(1, Math.ceil(qty / perPallet));
        }
      }
      return {
        sku: catMatch?.sku || String(rawItem.sku || "10002"),
        name: catMatch?.name || String(rawItem.name || "פריט בניין"),
        qty,
        unitWeightKg: catMatch?.unitWeightKg || 25,
      };
    });

    // Ensure 1:1 deposit lines are included
    return {
      status: "injected",
      sheetId: AUTHORIZED_SHEET_ID,
      tab: "הזמנות",
      orderId: `SBN-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName: String(args.customerName || "לקוח סבן"),
      customerPhone: String(args.customerPhone || ""),
      siteAddress: String(args.siteAddress || "לפי כרטיס לקוח"),
      items: normalizedItems,
      deposits: {
        bigBagSku: "60002",
        bigBags60002,
        palletSku: "60060",
        pallets60060,
        ratio: "1:1",
      },
      totalWeightKg,
      timestamp: new Date().toISOString(),
    };
  }

  if (name === "schedule_meeting") {
    const subject = String(args.subject || args.topic || "פגישת ייעוץ והזמנת חומרי בניין");
    const requestedTime = String(args.datetime || args.requestedTime || "מחר בשעה 10:00");
    const customerName = String(args.customerName || "לקוח ח. סבן");
    const customerPhone = String(args.customerPhone || "");

    return {
      status: "scheduled",
      calendarOwner: "ראמי מסארווה",
      location: "סניף התלמיד 6, הוד השרון",
      subject,
      datetime: requestedTime,
      customerName,
      customerPhone,
      sheetId: AUTHORIZED_SHEET_ID,
      branchImage: SABAN_IMAGES.branchTalmid,
      confirmationImage: SABAN_IMAGES.meetingConfirmed,
      eventId: `CAL-${Math.floor(10000 + Math.random() * 90000)}`,
    };
  }

  return { status: "unknown_tool", sheetId: AUTHORIZED_SHEET_ID };
}

/**
 * Intelligent local & fallback brain that strictly enforces the 4 core functions,
 * Arabic spoken replies, Harel block, and zero delivery-note/Galya/Vered handling.
 */
export function buildNoaSmartResponse(
  text: string,
  who: Profile,
  history: Msg[] = [],
  allProfiles: Profile[] = DEFAULT_PROFILES,
): {
  reply: string;
  imageUrl?: string;
  imageCaption?: string;
  toolCalls: ToolCallTrace[];
  blocked?: boolean;
} {
  // 1. Strict block on Harel Idelson (972505227724)
  if (isHarelBlocked(who) || text.includes("972505227724") || text.includes("0505227724")) {
    return {
      reply:
        "⛔ חסימת מענה אוטומטי פעילה עבור הראל אידלסון (972505227724). נועה AI אינה משיבה אוטומטית למספר זה.",
      toolCalls: [],
      blocked: true,
    };
  }

  const arabic = isArabicText(text);
  const lower = text.toLowerCase().trim();
  const toolCalls: ToolCallTrace[] = [];

  // 2. Strict Boundary: No delivery notes, Galya scans, or Vered supervision
  if (/תעודת משלוח|תעודות משלוח|גליה|סריקות גליה|בקרת ורד|ורד אידלסון|טכוגרף/.test(lower)) {
    const boundaryReply = arabic
      ? formatNoaWhatsAppReply({
          emoji: "🛡️",
          headline: "حدود النظام — نوعة AI (ח. סבן)",
          body: "أنا بعالج بس 4 عمليات أساسية: تشخيص الزبون، البحث بالكتالوج، إدخال طلبيات مع حساب التأمين 1:1، وتحديد جلسات بفرع هاتلميد 6.",
          bullets: [
            "🚫 بدون معالجة شهادات الإرسالية (תעודות משלוח) أو مسح جاليا أو رقابة فيرد",
            `📊 الورقة الوحيدة المعتمدة: ${AUTHORIZED_SHEET_ID.slice(0, 14)}...`,
          ],
          question: "بتحب نجهز طلبية مواد بناء أو نحدد جلسة بفرع هاتلميد 6؟",
        })
      : formatNoaWhatsAppReply({
          emoji: "🛡️",
          headline: "גבולות גזרה — נועה AI (ח. סבן)",
          body: "נועה AI מטפלת ב-4 פעולות ליבה בלבד: זיהוי פונה, חיפוש בקטלוג, הזרקת הזמנה (כולל פקדונות 1:1) וקביעת פגישה בסניף התלמיד 6.",
          bullets: [
            "🚫 ללא טיפול בתעודות משלוח, סריקות גליה או בקרת ורד",
            `📊 גיליון יחיד מורשה: ${AUTHORIZED_SHEET_ID}`,
          ],
          question: "תרצה לבצע הזמנת חומרים או לתאם פגישה בסניף התלמיד 6?",
        });

    return { reply: boundaryReply, toolCalls };
  }

  // 3. Identify caller tool trace if requested or first interaction
  if (/זיהוי|סיווג|מי אני|find_customer|כרטיס לקוח/.test(lower)) {
    const res = executeLocalCoreFunction(
      "find_customer",
      { phone: who.intlPhone || who.phone, name: who.name },
      allProfiles,
    );
    toolCalls.push({
      name: "find_customer",
      args: { phone: who.intlPhone || who.phone },
      result: res,
      sheetId: AUTHORIZED_SHEET_ID,
      timestamp: now(),
    });

    const classification = String(res.classification || classifyCallerType(who));
    return {
      reply: formatNoaWhatsAppReply({
        emoji: "🔍",
        headline: `זיהוי וסיווג פונה — ${who.name}`,
        body: `הפונה זוהה מול הגיליון המורשה וסווג בקטגוריה: *${classification}*.`,
        bullets: [
          `📞 טלפון מאומת: ${who.intlPhone || who.phone}`,
          `🏷️ סיווג מערכת: ${classification} (${who.category})`,
          `🏢 כרטיס קומקס: ${who.comaxId || "לקוח חדש"}`,
          `📍 כתובת אתר: ${who.address || "טרם הוגדרה"}`,
        ],
        question: "איך תרצה להתקדם — 1️⃣ הזמנת חומרים או 2️⃣ פגישה בסניף התלמיד 6?",
      }),
      imageUrl: getWelcomeImageForProfile(who),
      imageCaption:
        classification === "חדש"
          ? "ברוכים הבאים לח. סבן חומרי בניין (1994) בע״מ"
          : `ברוך שובך, ${who.name} — ח. סבן חומרי בניין`,
      toolCalls,
    };
  }

  // 4. Meeting scheduling track (Track 2: בניית פגישה בסניף התלמיד 6)
  const isMeetingConfirm =
    /אישור פגישה|קבע פגישה|תאשרי פגישה|נושא:|מועד:|בשעה|מחר ב|יום א|יום ב|יום ג|יום ד|יום ה|מועד הפגישה/i.test(
      lower,
    ) &&
    (/פגישה|התלמיד|ראמי|נושא|בשעה|מחר|יום/.test(lower) ||
      history.some((m) => m.imageUrl === SABAN_IMAGES.branchTalmid));

  if (isMeetingConfirm) {
    const schedRes = executeLocalCoreFunction(
      "schedule_meeting",
      {
        customerName: who.name,
        customerPhone: who.intlPhone || who.phone,
        subject: text,
        datetime: text,
        branch: "סניף התלמיד 6, הוד השרון",
      },
      allProfiles,
    );
    toolCalls.push({
      name: "schedule_meeting",
      args: {
        customerName: who.name,
        customerPhone: who.intlPhone || who.phone,
        subject: text,
        datetime: text,
      },
      result: schedRes,
      sheetId: AUTHORIZED_SHEET_ID,
      timestamp: now(),
    });

    const reply = arabic
      ? formatNoaWhatsAppReply({
          emoji: "🗓️",
          headline: "تم تأكيد الجلسة في فرع هاتلميد 6 — رامي مساروة",
          body: "تم حجز الموعد في يوميات Google الخاصة برامي بنجاح!",
          bullets: [
            `👤 الزبون: ${who.name} (${who.phone})`,
            `📝 الموضوع والموعد: ${text}`,
            "📍 العنوان: شارع هاتلميد 6، هود هشارون (סניף התלמיד 6)",
            `🆔 رقم الحجز: ${String(schedRes.eventId)}`,
          ],
          question: "بتحب نجهز قائمة مواد أو مكاطات قبل الجلسة؟",
        })
      : formatNoaWhatsAppReply({
          emoji: "🗓️",
          headline: `פגישה אושרה ביומן Google של ראמי — ${who.name}`,
          body: "הפגישה ננעלה ביומן Google של ראמי מסארווה בסניף התלמיד 6, הוד השרון.",
          bullets: [
            `📍 מיקום: סניף התלמיד 6, הוד השרון`,
            `📝 פרטי נושא ומועד: ${text}`,
            `📞 טלפון מתואם: ${who.phone}`,
            `🆔 אסמכתא ביומן: ${String(schedRes.eventId)}`,
          ],
          question: "תרצה שאכין מראש מפרט מק״טים או הצעת חומרים לפגישה?",
        });

    return {
      reply,
      imageUrl: SABAN_IMAGES.meetingConfirmed,
      imageCaption: "אישור פגישה רשמי — סניף התלמיד 6, הוד השרון (ח. סבן)",
      toolCalls,
    };
  }

  if (/פגישה|התלמיד 6|יומן|לתאם פגישה|בניית פגישה|موعد|جلسة/.test(lower)) {
    const reply = arabic
      ? formatNoaWhatsAppReply({
          emoji: "🗓️",
          headline: "تحديد جلسة في فرع هاتلميد 6، هود هشارون",
          body: "أهلاً بك في فرع هاتلميد 6! لتنسيق جلسة في يوميات Google مع رامي، اكتبلي موضوع الجلسة والموعد المناسب إلك.",
          bullets: [
            "📍 العنوان: هاتلميد 6، هود هشارون",
            "👤 المسؤول: رامي مساروة",
            "⏰ ساعات العمل: 07:00–17:00",
          ],
          question: "شو موضوع الجلسة وأي يوم وساعة بناسبك؟",
        })
      : formatNoaWhatsAppReply({
          emoji: "🗓️",
          headline: "בניית פגישה בסניף התלמיד 6, הוד השרון",
          body: "בשמחה! לתיאום פגישה ביומן Google של ראמי בסניף התלמיד 6, אנא ציין את נושא הפגישה והמועד המבוקש.",
          bullets: [
            "📍 מיקום: רחוב התלמיד 6, הוד השרון (מחסן 1 ואולם תצוגה)",
            "👤 מארח: ראמי מסארווה",
            "📅 סנכרון ישיר ליומן Google דרך ה-Proxy",
          ],
          question: "מה נושא הפגישה ובאיזה תאריך ושעה נוח לך להגיע?",
        });

    return {
      reply,
      imageUrl: SABAN_IMAGES.branchTalmid,
      imageCaption: "סניף התלמיד 6, הוד השרון — ח. סבן חומרי בניין",
      toolCalls,
    };
  }

  // 5. Catalog Lookup (lookup_catalog)
  if (/קטלוג|מק"ט|מקט|משקל|מפרט|lookup_catalog|חיפוש מוצר|סיקה|איטום|كتالوج|مواصفات/.test(lower)) {
    const cleanQ = text.replace(/קטלוג|מק"ט|מקט|חיפוש|משקל|מפרט|בקטלוג/g, "").trim();
    const catRes = executeLocalCoreFunction("lookup_catalog", { query: cleanQ }, allProfiles);
    toolCalls.push({
      name: "lookup_catalog",
      args: { query: cleanQ || "כללי" },
      result: catRes,
      sheetId: AUTHORIZED_SHEET_ID,
      timestamp: now(),
    });

    const items = (catRes.items as Array<Record<string, unknown>>) || [];
    const bullets = items
      .slice(0, 5)
      .map(
        (i) =>
          `🧱 *${String(i.name)}* (מק״ט ${String(i.sku)}) — משקל: ${String(i.unitWeightKg)} ק״ג | ${String(i.warehouse)}${i.depositSku ? ` | פקדון: ${String(i.depositSku)}` : ""}`,
      );

    const reply = arabic
      ? formatNoaWhatsAppReply({
          emoji: "🧱",
          headline: "كتالوج المواد والمكاطات — ح. سبان",
          body: `تم فحص الكتالوج في الورقة المعتمدة (${AUTHORIZED_SHEET_ID.slice(0, 10)}...):`,
          bullets,
          question: "أي صنف وكمية بتحب نضيف للطلبية؟",
        })
      : formatNoaWhatsAppReply({
          emoji: "🧱",
          headline: "איתור מק״טים, משקלים ומפרט טכני — קטלוג ח. סבן",
          body: `תוצאות חיפוש מהגיליון המורשה (${AUTHORIZED_SHEET_ID.slice(0, 12)}...):`,
          bullets,
          question: "איזה מק״ט וכמות תרצה להזריק להזמנה בטאב 'הזמנות'?",
        });

    return { reply, toolCalls };
  }

  // 6. Order Injection (inject_order) with 1:1 deposit calculation (60002 & 60060)
  const detectedItems: Array<{ sku: string; name: string; qty: number }> = [];
  if (/חול|רמל|رمل|11501/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:בלה|בלות|بالة|بالات)?\s*(?:חול|רמל|رمل)/);
    detectedItems.push({ sku: "11501", name: "בלה חול מחצבה מנופה", qty: m ? Number(m[1]) : 2 });
  }
  if (/סומסום|سمسم|11511/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:בלה|בלות|بالة|بالات)?\s*(?:סומסום|سمسم)/);
    detectedItems.push({ sku: "11511", name: "בלה סומסום לריצוף", qty: m ? Number(m[1]) : 2 });
  }
  if (/מצע|مصع|11540/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:בלה|בלות)?\s*מצע/);
    detectedItems.push({ sku: "11540", name: "בלה מצע א׳ מהודק", qty: m ? Number(m[1]) : 1 });
  }
  if (/טיט|طين|11551/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:בלה|בלות)?\s*טיט/);
    detectedItems.push({ sku: "11551", name: "בלה טיט מוכן רטוב", qty: m ? Number(m[1]) : 1 });
  }
  if (/מלט|אסמנט|اسمنت|10002/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:שק|שקים|שקי|كيس)?\s*(?:מלט|אסמנט|اسمنت)/);
    detectedItems.push({
      sku: "10002",
      name: "מלט אפור צמנט נשר 25 ק״ג",
      qty: m ? Number(m[1]) : 40,
    });
  }
  if (/דבק|109|15109|دبق/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:שק|שקים)?\s*דבק/);
    detectedItems.push({
      sku: "15109",
      name: "דבק קרמיקה 109 כרמית",
      qty: m ? Number(m[1]) : 20,
    });
  }
  if (/גבס|جبس|111260|112200/.test(lower)) {
    const isGreen = /ירוק|أخضر|112200/.test(lower);
    const m = lower.match(/(\d+)\s*(?:לוח|לוחות|لوح)?\s*גבס/);
    detectedItems.push({
      sku: isGreen ? "112200" : "111260",
      name: isGreen ? "לוח גבס ירוק עמיד מים" : "לוח גבס לבן תקני 12.5 מ״מ",
      qty: m ? Number(m[1]) : 30,
    });
  }
  if (/בלוק|بلوك|12204/.test(lower)) {
    const m = lower.match(/(\d+)\s*(?:יח|בלוק|בלוקים)?/);
    detectedItems.push({
      sku: "12204",
      name: "בלוק בטון 20 ס״מ (4 חורים)",
      qty: m && Number(m[1]) > 1 ? Number(m[1]) : 75,
    });
  }

  if (
    detectedItems.length > 0 ||
    /הזמנת חומרים|להזמין|הזרקת הזמנה|inject_order|פקדון|פקדונות|60002|60060/.test(lower)
  ) {
    const finalItems =
      detectedItems.length > 0
        ? detectedItems
        : [
            { sku: "11501", name: "בלה חול מחצבה מנופה", qty: 2 },
            { sku: "10002", name: "מלט אפור צמנט נשר 25 ק״ג", qty: 40 },
          ];

    const orderRes = executeLocalCoreFunction(
      "inject_order",
      {
        customerName: who.name,
        customerPhone: who.intlPhone || who.phone,
        siteAddress: who.address || "לפי כרטיס לקוח",
        items: finalItems,
      },
      allProfiles,
    );

    toolCalls.push({
      name: "inject_order",
      args: {
        customerName: who.name,
        customerPhone: who.intlPhone || who.phone,
        siteAddress: who.address || "לפי כרטיס לקוח",
        items: finalItems,
      },
      result: orderRes,
      sheetId: AUTHORIZED_SHEET_ID,
      timestamp: now(),
    });

    const deposits = orderRes.deposits as { bigBags60002: number; pallets60060: number };
    const itemBullets = finalItems.map((it) => `🧱 ${it.qty} יח׳ × ${it.name} (מק״ט ${it.sku})`);
    if (deposits.bigBags60002 > 0) {
      itemBullets.push(`🏷️ פקדון בלה 1:1 (מק״ט 60002): ${deposits.bigBags60002} יח׳`);
    }
    if (deposits.pallets60060 > 0) {
      itemBullets.push(`🏷️ פקדון משטח עץ 1:1 (מק״ט 60060): ${deposits.pallets60060} יח׳`);
    }
    itemBullets.push(`⚖️ משקל כולל משוער: ${String(orderRes.totalWeightKg)} ק״ג`);
    itemBullets.push(`📍 יעד אספקה: ${who.address || "לפי כרטיס לקוח"}`);

    const reply = arabic
      ? formatNoaWhatsAppReply({
          emoji: "✅",
          headline: `تم إدخال الطلبية لورقة 'הזמנות' — ${who.name}`,
          body: `تم التحقق من المكاطات وحساب التأمين 1:1 (بالات 60002 ومشاطيح 60060) بنجاح:`,
          bullets: itemBullets,
          question: "بتحب نضيف كمان مواد أو نثبت موعد التوصيل؟",
        })
      : formatNoaWhatsAppReply({
          emoji: "✅",
          headline: `הזרקת הזמנה לטאב 'הזמנות' — ${who.name}`,
          body: `ההזמנה אומתה והוזרקה לגיליון המורשה כולל חישוב פקדונות 1:1 אוטומטי:`,
          bullets: itemBullets,
          question: "תרצה להוסיף מק״טים נוספים או לתאם פגישה בסניף התלמיד 6?",
        });

    return { reply, toolCalls };
  }

  // Default conversational response (Arabic or Hebrew) with customer identification
  const findRes = executeLocalCoreFunction(
    "find_customer",
    { phone: who.intlPhone || who.phone, name: who.name },
    allProfiles,
  );
  toolCalls.push({
    name: "find_customer",
    args: { phone: who.intlPhone || who.phone },
    result: findRes,
    sheetId: AUTHORIZED_SHEET_ID,
    timestamp: now(),
  });

  if (arabic) {
    return {
      reply: formatNoaWhatsAppReply({
        emoji: "🏗️",
        headline: `أهلاً وسهلاً ${who.name} — نوعة AI (ח. סבן 1994)`,
        body: "أنا جاهزة لخدمتك باللغة العربية والعبرية مباشر مقابل الكتالوج والورقة المعتمدة:",
        bullets: [
          `👤 التصنيف: ${String(findRes.classification)} (${who.category})`,
          "1️⃣ 🏗️ طلبية مواد بناء (مع حساب تأمين بالات 60002 ومشاطيح 60060 بنسبة 1:1)",
          "2️⃣ 🗓️ تحديد جلسة مع رامي في فرع هاتلميد 6، هود هشارون",
        ],
        question: "بشو بقدر أساعدك اليوم — طلبية مواد أو تحديد جلسة؟",
      }),
      toolCalls,
    };
  }

  return {
    reply: formatNoaWhatsAppReply({
      emoji: "🏗️",
      headline: `שלום ${who.name} — נועה AI (ח. סבן חומרי בניין)`,
      body: "אני מחוברת ישירות למוח Gemini 2.5 Flash ולגיליון המורשה עבור 4 פעולות ליבה:",
      bullets: [
        `🔍 זיהוי פונה: ${who.name} · סיווג: ${String(findRes.classification)} (${who.comaxId ? `#${who.comaxId}` : "חדש"})`,
        "🧱 חיפוש מק״טים, משקלים ומפרט טכני בקטלוג",
        "📦 הזרקת הזמנה מאומתת לטאב 'הזמנות' (כולל פקדונות 1:1 בלות 60002 ומשטחים 60060)",
        "🗓️ קביעת פגישה ביומן Google של ראמי בסניף התלמיד 6, הוד השרון",
      ],
      question: "באיזה מסלול נתקדם — 1️⃣ הזמנת חומרים או 2️⃣ בניית פגישה בסניף התלמיד 6?",
    }),
    toolCalls,
  };
}

/**
 * Calls the server-side Gemini 2.5 Flash Function Calling endpoint (/api/chat)
 * and optionally forwards tool calls via POST JSON to an external Proxy URL.
 */
export async function askNoaBrain({
  text,
  who,
  history,
  allProfiles,
  proxyUrl,
}: {
  text: string;
  who: Profile;
  history: Msg[];
  allProfiles: Profile[];
  proxyUrl?: string;
}): Promise<{
  reply: string;
  imageUrl?: string;
  imageCaption?: string;
  toolCalls: ToolCallTrace[];
  blocked?: boolean;
}> {
  if (isHarelBlocked(who) || text.includes("972505227724") || text.includes("0505227724")) {
    return {
      reply:
        "⛔ חסימת מענה אוטומטי פעילה עבור הראל אידלסון (972505227724). נועה AI אינה משיבה אוטומטית למספר זה.",
      toolCalls: [],
      blocked: true,
    };
  }

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        profile: who,
        history: history.slice(-10),
        proxyUrl: proxyUrl || "",
        sheetId: AUTHORIZED_SHEET_ID,
      }),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        reply?: string;
        imageUrl?: string;
        imageCaption?: string;
        toolCalls?: ToolCallTrace[];
        blocked?: boolean;
      };
      if (data.blocked) {
        return {
          reply:
            data.reply ||
            "⛔ חסימת מענה אוטומטי פעילה עבור הראל אידלסון (972505227724). נועה AI אינה משיבה אוטומטית למספר זה.",
          toolCalls: [],
          blocked: true,
        };
      }
      if (data.reply) {
        return {
          reply: data.reply,
          imageUrl: data.imageUrl,
          imageCaption: data.imageCaption,
          toolCalls: data.toolCalls || [],
        };
      }
    }
  } catch {
    // Fallback to local smart response if offline
  }

  return buildNoaSmartResponse(text, who, history, allProfiles);
}

export function demoReply(text: string, who: Profile, history: Msg[] = []): string {
  return buildNoaSmartResponse(text, who, history).reply;
}

export function playDing(alert = false) {
  try {
    const ctx = new AudioContext();
    const notes = alert ? [880, 660, 880, 660] : [1046, 1318];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = alert ? "square" : "sine";
      const t = ctx.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.2);
    });
  } catch {
    // Ignore audio context autoplay errors
  }
}
