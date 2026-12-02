import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCheck,
  Check,
  Send,
  Truck,
  History,
  Sparkles,
  Calendar,
  PackagePlus,
  ShieldAlert,
  Cpu,
  X,
} from "lucide-react";
import noaImg from "@/assets/noa.jpg";
import { Avatar } from "./ProfileModal";
import { MessageHistoryModal } from "./MessageHistoryModal";
import {
  AUTHORIZED_SHEET_ID,
  SABAN_CATALOG,
  SABAN_IMAGES,
  askNoaBrain,
  classifyCallerType,
  executeLocalCoreFunction,
  formatNoaWhatsAppReply,
  getWelcomeImageForProfile,
  isHarelBlocked,
  isNewCustomerProfile,
  now,
  playDing,
  type Msg,
  type Profile,
} from "@/lib/noa";

const STEPS = [
  "מזהה פונה ומסווגת מול גיליון סבן...",
  "מחפשת מק״טים ומשקלים בקטלוג...",
  "מחשבת פקדונות 1:1 (בלות 60002 / משטחים 60060)...",
  "מסנכרנת מול Gemini 2.5 Flash ויומן ראמי...",
];

const QUICK_REPLIES = [
  { label: "1️⃣ 🏗️ הזמנת חומרים", query: "הזמנת חומרים: 2 בלות חול ו-40 שקי מלט נשר" },
  { label: "2️⃣ 🗓️ פגישה בסניף התלמיד 6", query: "בניית פגישה בסניף התלמיד 6" },
  { label: "🧱 חיפוש מק״טים בקטלוג", query: "חיפוש בקטלוג מק״טים ומשקלים" },
  { label: "🔍 זיהוי וסיווג פונה", query: "זיהוי וסיווג פונה לפי טלפון" },
  { label: "🏷️ פקדונות 60002 / 60060", query: "הזרקת הזמנה עם חישוב פקדונות 60002 ו-60060" },
  { label: "🗣️ ערבית מדוברת (مرحبا)", query: "مرحبا نوعة، بدي 2 بالة سمسم و 40 كيس اسمنت" },
];

function renderWa(text: string) {
  return text.split("\n").map((line, i) => (
    <div
      key={i}
      className={
        line.startsWith("━")
          ? "my-1 overflow-hidden whitespace-nowrap text-emerald-400/40 select-none"
          : ""
      }
    >
      {line.split(/(\*[^*]+\*)/g).map((s, j) =>
        s.startsWith("*") && s.endsWith("*") && s.length > 2 ? (
          <b key={j} className="font-bold text-white">
            {s.slice(1, -1)}
          </b>
        ) : (
          s
        ),
      )}
      {line === "" && "\u00a0"}
    </div>
  ));
}

function SmartImage({
  src,
  alt,
  caption,
  className = "",
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/90 ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="max-h-56 w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
        />
      ) : (
        <div className="flex h-36 w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950/60 to-slate-900 p-4 text-center">
          <span className="text-2xl">🏗️</span>
          <span className="mt-1 text-xs font-bold text-emerald-300">{alt}</span>
          <span className="mt-0.5 text-[10px] text-slate-400 break-all">{src}</span>
        </div>
      )}
      {caption && (
        <div className="border-t border-slate-800/80 bg-slate-950/70 px-3 py-1.5 text-[11px] font-medium text-emerald-300">
          {caption}
        </div>
      )}
    </div>
  );
}

export function ChatWindow({
  who,
  allProfiles,
  messages,
  onAdd,
  onBack,
  onOpenProfile,
  settings,
  onClearChat,
}: {
  who: Profile;
  allProfiles: Profile[];
  messages: Msg[];
  onAdd: (m: Msg) => void;
  onBack: () => void;
  onOpenProfile: () => void;
  settings: { proxyUrl: string; sheetId?: string };
  onClearChat?: () => void;
}) {
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"idle" | "thinking" | "typing">("idle");
  const [showHistory, setShowHistory] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  // Track 1 (Order Builder) & Track 2 (Meeting Builder at HaTalmid 6)
  const [activeTrack, setActiveTrack] = useState<"none" | "order" | "meeting">("none");
  const [selectedSku, setSelectedSku] = useState(SABAN_CATALOG[0].sku);
  const [orderQty, setOrderQty] = useState(2);
  const [meetingSubject, setMeetingSubject] = useState("תיאום אספקות והצעת מחיר לפרויקט");
  const [meetingTime, setMeetingTime] = useState("מחר בשעה 10:30");

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveTrack("none");
  }, [who.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, phase, typed, activeTrack]);

  const blockedHarel = isHarelBlocked(who);
  const isNewCust = isNewCustomerProfile(who);
  const welcomeImg = getWelcomeImageForProfile(who);
  const classification = classifyCallerType(who);

  const send = async (overrideText?: string) => {
    const t = (overrideText ?? text).trim();
    if (!t || phase !== "idle") return;
    if (!overrideText) setText("");

    const mine: Msg = {
      id: crypto.randomUUID(),
      chatId: who.id,
      out: true,
      text: t,
      time: now(),
      read: false,
    };
    onAdd(mine);

    // Enforce absolute block on automatic replies to Harel Idelson (972505227724)
    if (blockedHarel || t.includes("972505227724") || t.includes("0505227724")) {
      onAdd({
        id: crypto.randomUUID(),
        chatId: who.id,
        out: false,
        text: "⛔ *חסימת מענה אוטומטי (972505227724)*\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\nלפי נוהל ח. סבן, קיימת חסימה מוחלטת של מענה אוטומטי למספר של הראל אידלסון (972505227724). לא נשלח מענה אוטומטי.",
        time: now(),
        blockedNotice: true,
      });
      return;
    }

    setPhase("thinking");
    setStepIdx(0);

    const stepTimer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % STEPS.length);
    }, 500);

    const brainResult = await askNoaBrain({
      text: t,
      who,
      history: [...messages, mine],
      allProfiles,
      proxyUrl: settings.proxyUrl,
    });

    await new Promise((r) => setTimeout(r, 750));
    clearInterval(stepTimer);
    setPhase("typing");
    await new Promise((r) => setTimeout(r, 250));

    const reply = brainResult.reply;
    for (let i = 0; i <= reply.length; i += 5) {
      setTyped(reply.slice(0, i));
      await new Promise((r) => setTimeout(r, 8));
    }
    setTyped(null);
    setPhase("idle");
    onAdd({
      id: crypto.randomUUID(),
      chatId: who.id,
      out: false,
      text: reply,
      time: now(),
      imageUrl: brainResult.imageUrl,
      imageCaption: brainResult.imageCaption,
      toolCalls: brainResult.toolCalls,
      blockedNotice: brainResult.blocked,
    });
    playDing(false);
  };

  const handleStartOrderTrack = () => {
    setActiveTrack("order");
  };

  const handleConfirmOrderTrack = async () => {
    const item = SABAN_CATALOG.find((c) => c.sku === selectedSku) || SABAN_CATALOG[0];
    setActiveTrack("none");
    await send(`הזמנת חומרים: ${orderQty} יחידות ${item.name} (מק"ט ${item.sku})`);
  };

  const handleStartMeetingTrack = () => {
    if (blockedHarel) return;
    setActiveTrack("meeting");
    // Also inject the interactive branch message with talmed.jpg into chat
    onAdd({
      id: crypto.randomUUID(),
      chatId: who.id,
      out: false,
      text: formatNoaWhatsAppReply({
        emoji: "🗓️",
        headline: "מסלול 2️⃣ — בניית פגישה בסניף התלמיד 6, הוד השרון",
        body: "ברוכים הבאים לסניף התלמיד 6! אנא הזינו למטה את נושא הפגישה והמועד המבוקש לסנכרון ביומן Google של ראמי.",
        bullets: ["📍 כתובת: רחוב התלמיד 6, הוד השרון", "👤 יומן יעד: ראמי מסארווה"],
        question: "מלאו נושא + מועד ולחצו על 'אישור וקביעת פגישה' להצגת אישור רשמי.",
      }),
      time: now(),
      imageUrl: SABAN_IMAGES.branchTalmid,
      imageCaption: "סניף התלמיד 6, הוד השרון — ח. סבן חומרי בניין (talmed.jpg)",
    });
  };

  const handleConfirmMeetingTrack = async () => {
    if (!meetingSubject.trim() || !meetingTime.trim()) return;
    const subj = meetingSubject.trim();
    const dt = meetingTime.trim();
    setActiveTrack("none");

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      chatId: who.id,
      out: true,
      text: `אישור פגישה בסניף התלמיד 6 — נושא: ${subj} | מועד: ${dt}`,
      time: now(),
      read: true,
    };
    onAdd(userMsg);

    const schedRes = executeLocalCoreFunction(
      "schedule_meeting",
      {
        customerName: who.name,
        customerPhone: who.intlPhone || who.phone,
        subject: subj,
        datetime: dt,
      },
      allProfiles,
    );

    onAdd({
      id: crypto.randomUUID(),
      chatId: who.id,
      out: false,
      text: formatNoaWhatsAppReply({
        emoji: "✅",
        headline: `הפגישה נקבעה ביומן Google של ראמי — ${who.name}`,
        body: "הפגישה אושרה וננעלה בסניף התלמיד 6, הוד השרון!",
        bullets: [
          `📍 סניף: התלמיד 6, הוד השרון`,
          `📝 נושא הפגישה: ${subj}`,
          `⏰ מועד מתואם: ${dt}`,
          `📞 טלפון לקוח: ${who.phone}`,
          `🆔 מזהה אירוע ביומן: ${String(schedRes.eventId)}`,
        ],
        question: "מחכים לך בסניף התלמיד 6! תרצה להכין גם רשימת חומרים לפגישה?",
      }),
      time: now(),
      imageUrl: SABAN_IMAGES.meetingConfirmed,
      imageCaption: "אישור פגישה רשמי בסניף התלמיד 6 — ח. סבן (invest2.jpg)",
      toolCalls: [
        {
          name: "schedule_meeting",
          args: {
            customerName: who.name,
            customerPhone: who.intlPhone || who.phone,
            subject: subj,
            datetime: dt,
          },
          result: schedRes,
          sheetId: AUTHORIZED_SHEET_ID,
          timestamp: now(),
        },
      ],
    });
    playDing(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#0b1120]">
      {/* Top Chat Header */}
      <header className="flex items-center gap-2.5 border-b border-slate-800/80 bg-slate-900/95 px-3 py-2.5 text-slate-100 backdrop-blur-md">
        <button
          onClick={onBack}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 md:hidden"
          aria-label="חזרה"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
        <div className="relative shrink-0">
          <img
            src={noaImg}
            alt="נועה"
            width={42}
            height={42}
            className="h-[42px] w-[42px] rounded-full border border-emerald-500/40 object-cover"
          />
          <span
            className={`absolute bottom-0 left-0 h-3 w-3 rounded-full border-2 border-slate-900 ${
              blockedHarel ? "bg-red-500" : "online-pulse bg-emerald-400"
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-sm font-bold text-white sm:text-base">
              נועה AI · {who.name}
            </span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
              סיווג: {classification}
            </span>
            {who.comaxId && (
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                #{who.comaxId}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {blockedHarel ? (
              <span className="font-semibold text-red-400">
                ⛔ מענה אוטומטי חסום (972505227724)
              </span>
            ) : phase !== "idle" ? (
              <span className="flex items-center gap-1 font-semibold text-emerald-400">
                <span className="online-pulse h-2 w-2 rounded-full bg-emerald-400" />
                <span>נועה מקלידה...</span>
              </span>
            ) : (
              <span className="text-slate-400">
                Gemini 2.5 Flash · גיליון {AUTHORIZED_SHEET_ID.slice(0, 8)}...
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowHistory(true)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
            title="יומן היסטוריית אינטראקציות והקשר לשאילתות"
          >
            <History className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline">היסטוריה</span>
            <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950">
              {messages.length}
            </span>
          </button>
          <button
            onClick={onOpenProfile}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl hover:bg-slate-800/60"
            title="לחיצה לעריכת כרטיס פונה"
          >
            <Avatar p={who} size={36} />
          </button>
        </div>
      </header>

      {/* Harel Idelson Strict Block Banner */}
      {blockedHarel && (
        <div className="flex items-center gap-2.5 border-b border-red-500/40 bg-red-950/80 px-4 py-2.5 text-xs text-red-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
          <div className="flex-1">
            <span className="font-bold text-red-300">
              חסימה מוחלטת של מענה אוטומטי להראל אידלסון (972505227724):
            </span>{" "}
            נועה AI אינה משיבה אוטומטית למספר זה לעולם.
          </div>
        </div>
      )}

      {/* AI Knowledge Context Bar */}
      {who.aiKnowledge && !blockedHarel && (
        <div
          onClick={onOpenProfile}
          className="flex cursor-pointer items-center justify-between border-b border-slate-800/80 bg-slate-900/60 px-3.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800/70"
          title="לחץ לעריכת כרטיס פונה וידע נועה"
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 font-bold text-emerald-400">🧠 ידע פונה:</span>
            <span className="truncate text-slate-200">{who.aiKnowledge}</span>
          </div>
          <span className="mr-2 shrink-0 text-[10px] text-emerald-400">עריכה ✏️</span>
        </div>
      )}

      {/* Main Chat Feed with Official Welcome Card & 2-Track Menu */}
      <div className="chat-doodle flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-6">
        {/* Official Welcome Card + 2 Tracks Menu */}
        <div className="glass-card mx-auto max-w-xl overflow-hidden rounded-2xl border border-slate-700/70 p-3.5 shadow-xl">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-300 border border-emerald-500/30">
                {isNewCust ? "✨ לקוח חדש — invest.jpg" : "🤝 לקוח חוזר — welcom.jpeg"}
              </span>
              <h3 className="mt-1 text-sm font-bold text-white">
                נועה AI — ח. סבן חומרי בניין (1994) בע״מ
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">{who.phone}</span>
          </div>

          <SmartImage
            src={welcomeImg}
            alt={isNewCust ? "ברוכים הבאים לח. סבן — לקוח חדש" : "ברוכים השבים לח. סבן — לקוח חוזר"}
            caption={
              isNewCust
                ? "ברוכים הבאים לח. סבן חומרי בניין (1994) בע״מ — תמונת פתיחה ללקוח חדש"
                : `שמחים לראותך שוב, ${who.name} — תמונת פתיחה ללקוח חוזר`
            }
          />

          <p className="mt-2.5 text-xs text-slate-300 leading-relaxed">
            בחרו אחד מ-2 המסלולים הרשמיים של נועה AI (ללא תעודות משלוח / גליה / ורד):
          </p>

          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={blockedHarel || phase !== "idle"}
              onClick={handleStartOrderTrack}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-3 text-sm font-bold text-emerald-200 shadow-sm transition-all hover:bg-emerald-600 hover:text-slate-950 active:scale-[0.99] disabled:opacity-40"
            >
              <span>1️⃣ 🏗️ הזמנת חומרים</span>
            </button>
            <button
              type="button"
              disabled={blockedHarel || phase !== "idle"}
              onClick={handleStartMeetingTrack}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-600/20 px-4 py-3 text-sm font-bold text-cyan-200 shadow-sm transition-all hover:bg-cyan-500 hover:text-slate-950 active:scale-[0.99] disabled:opacity-40"
            >
              <span>2️⃣ 🗓️ בניית פגישה בסניף התלמיד 6</span>
            </button>
          </div>
        </div>

        {/* Interactive Track 1: Material Order Builder */}
        {activeTrack === "order" && (
          <div className="glass mx-auto max-w-xl rounded-2xl border border-emerald-500/40 p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PackagePlus className="h-5 w-5 text-emerald-400" />
                <h4 className="text-sm font-bold text-white">
                  1️⃣ 🏗️ הזמנת חומרים לטאב &quot;הזמנות&quot; (פקדונות 1:1 אוטומטיים)
                </h4>
              </div>
              <button
                onClick={() => setActiveTrack("none")}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-xs text-slate-300 sm:col-span-2">
                בחירת פריט מקטלוג ח. סבן
                <select
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                >
                  {SABAN_CATALOG.filter((c) => c.sku !== "60002" && c.sku !== "60060").map(
                    (item) => (
                      <option key={item.sku} value={item.sku}>
                        מק״ט {item.sku} — {item.name} ({item.unitLabel})
                      </option>
                    ),
                  )}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs text-slate-300">
                כמות יחידות
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={orderQty}
                  onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value)))}
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-bold text-white outline-none focus:border-emerald-500"
                />
              </label>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-900/90 px-3 py-2 text-[11px] text-slate-300 border border-slate-800">
              <span>🏷️ פקדונות 1:1 (בלות 60002 / משטחים 60060) יחושבו אוטומטית</span>
              <span className="text-emerald-400 font-semibold">inject_order</span>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleConfirmOrderTrack}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                <span>הזרק הזמנה לגיליון &quot;הזמנות&quot;</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTrack("none")}
                className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs text-slate-300"
              >
                ביטול
              </button>
            </div>
          </div>
        )}

        {/* Interactive Track 2: Meeting Scheduler at HaTalmid 6 */}
        {activeTrack === "meeting" && (
          <div className="glass mx-auto max-w-xl rounded-2xl border border-cyan-500/40 p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-cyan-400" />
                <h4 className="text-sm font-bold text-white">
                  2️⃣ 🗓️ בניית פגישה בסניף התלמיד 6, הוד השרון
                </h4>
              </div>
              <button
                onClick={() => setActiveTrack("none")}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SmartImage
              src={SABAN_IMAGES.branchTalmid}
              alt="סניף התלמיד 6, הוד השרון"
              caption="📍 סניף התלמיד 6, הוד השרון — פגישה אישית ביומן Google של ראמי"
              className="mb-3"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs text-slate-300">
                נושא הפגישה
                <input
                  value={meetingSubject}
                  onChange={(e) => setMeetingSubject(e.target.value)}
                  placeholder="למשל: פתיחת כרטיס והצעת מחיר לפרויקט"
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-slate-300">
                מועד מבוקש (יום ושעה)
                <input
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  placeholder="למשל: מחר בשעה 10:30"
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
              </label>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleConfirmMeetingTrack}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-300"
              >
                <Calendar className="h-4 w-4" />
                <span>אישור וקביעת פגישה ביומן ראמי (מציג invest2.jpg)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTrack("none")}
                className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs text-slate-300"
              >
                ביטול
              </button>
            </div>
          </div>
        )}

        {/* Messages Feed */}
        {messages.map((m) => (
          <Bubble key={m.id} m={m} />
        ))}

        {/* Noa is Typing Visual Animation */}
        {(phase === "thinking" || (phase === "typing" && typed === null)) && (
          <div className="my-2 flex items-end gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="relative shrink-0">
              <img
                src={noaImg}
                alt="נועה"
                className="h-8 w-8 rounded-full border border-emerald-500/30 object-cover shadow-xs"
              />
              <span className="online-pulse absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
            </div>

            <div className="flex max-w-[85%] flex-col gap-1 sm:max-w-[70%]">
              <div className="flex items-center gap-3 rounded-2xl rounded-tl-none border border-slate-700/70 bg-slate-800/90 px-4 py-2.5 shadow-sm">
                <span className="text-xs font-semibold text-slate-100">נועה מקלידה</span>
                <div className="flex items-center gap-1 pt-0.5" dir="ltr">
                  <span
                    className="dot-bounce h-2 w-2 rounded-full bg-emerald-400"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="dot-bounce h-2 w-2 rounded-full bg-emerald-400"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="dot-bounce h-2 w-2 rounded-full bg-emerald-400"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>

              <div className="shimmer-text flex items-center gap-1.5 px-2 text-[11px] text-slate-400">
                <Sparkles className="h-3 w-3 shrink-0 animate-pulse text-emerald-400" />
                <span className="truncate">{STEPS[stepIdx]}</span>
              </div>
            </div>
          </div>
        )}

        {typed !== null && (
          <Bubble m={{ id: "t", chatId: "", out: false, text: typed, time: now() }} />
        )}
        <div ref={endRef} />
      </div>

      {/* Horizontal Quick Replies Bar */}
      <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-800/80 bg-slate-900/90 px-3 py-2 backdrop-blur-md">
        {QUICK_REPLIES.map((qr) => (
          <button
            key={qr.label}
            type="button"
            disabled={phase !== "idle" || blockedHarel}
            onClick={() => {
              if (qr.label.includes("פגישה בסניף התלמיד 6")) {
                handleStartMeetingTrack();
              } else {
                send(qr.query);
              }
            }}
            className="min-h-[38px] shrink-0 rounded-xl border border-emerald-500/30 bg-slate-800/90 px-3.5 py-1.5 text-xs font-medium text-slate-100 transition-all hover:border-emerald-400 hover:bg-emerald-500 hover:text-slate-950 disabled:pointer-events-none disabled:opacity-40"
          >
            {qr.label}
          </button>
        ))}
      </div>

      {/* Bottom Message Input Bar */}
      <div className="flex items-center gap-2 border-t border-slate-800/80 bg-slate-900 px-3 py-2.5">
        <div className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800/80 text-emerald-400">
          <Truck className="h-5 w-5" />
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          disabled={blockedHarel}
          placeholder={
            blockedHarel
              ? "מענה אוטומטי חסום עבור הראל אידלסון (972505227724)"
              : "הקלידו הזמנה בעברית או בערבית (למשל: 2 בלות חול ו-40 מלט)..."
          }
          className="min-h-[46px] flex-1 rounded-xl border border-slate-700/80 bg-slate-800/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 outline-none focus:border-emerald-500 disabled:opacity-50"
        />
        <button
          onClick={() => send()}
          disabled={blockedHarel || phase !== "idle"}
          aria-label="שליחה"
          className="flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 transition-transform active:scale-95 disabled:opacity-40"
        >
          <Send className="h-5 w-5 -scale-x-100" />
        </button>
      </div>

      <MessageHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        who={who}
        messages={messages}
        onSelectContextPrompt={(p) => setText(p)}
        onClearHistory={() => {
          if (onClearChat) onClearChat();
          setShowHistory(false);
        }}
      />
    </div>
  );
}

function Bubble({ m }: { m: Msg }) {
  return (
    <div className={`flex ${m.out ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-3.5 pb-1.5 pt-2.5 text-sm leading-relaxed shadow-md sm:max-w-[70%] ${
          m.blockedNotice
            ? "border border-red-500/50 bg-red-950/90 text-red-100"
            : m.out
              ? "rounded-tr-none border border-emerald-500/30 bg-emerald-950/85 text-slate-100"
              : "rounded-tl-none border border-slate-700/80 bg-slate-800/95 text-slate-100"
        }`}
      >
        {m.imageUrl && (
          <div className="mb-2.5">
            <SmartImage
              src={m.imageUrl}
              alt={m.imageCaption || "תמונה רשמית — ח. סבן"}
              caption={m.imageCaption}
            />
          </div>
        )}

        {m.toolCalls && m.toolCalls.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {m.toolCalls.map((tc, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"
                title={`Sheet: ${tc.sheetId}`}
              >
                <Cpu className="h-3 w-3" />
                <span>Function: {tc.name}()</span>
              </span>
            ))}
          </div>
        )}

        <div className="break-words">{renderWa(m.text)}</div>

        <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
          <span>{m.time}</span>
          {m.out &&
            (m.read ? (
              <CheckCheck className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            ))}
        </div>
      </div>
    </div>
  );
}
