import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Settings,
  MapPin,
  Search,
  Download,
  Smartphone,
  ShieldAlert,
  CheckCircle2,
  Cpu,
  X,
  Share,
  PlusSquare,
} from "lucide-react";
import noaImg from "@/assets/noa.jpg";
import { ChatWindow } from "@/components/ChatWindow";
import { Avatar, ProfileModal } from "@/components/ProfileModal";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import {
  AUTHORIZED_SHEET_ID,
  DEFAULT_PROFILES,
  SABAN_IMAGES,
  classifyCallerType,
  isHarelBlocked,
  loadProfiles,
  loadSettings,
  saveProfiles,
  saveSettings,
  loadMessages,
  saveMessages,
  clearChatMessages,
  type Msg,
  type Profile,
} from "@/lib/noa";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "נועה AI - ח. סבן חומרי בניין (1994) בע״מ" },
      {
        name: "description",
        content:
          "אפליקציית PWA מתקדמת לנועה AI — ח. סבן חומרי בניין: הזמנת חומרים, חיפוש בקטלוג וקביעת פגישה בסניף התלמיד 6.",
      },
      { property: "og:title", content: "נועה AI - ח. סבן" },
      {
        property: "og:description",
        content: "מערכת הזמנות חומרי בניין וקביעת פגישות בסניף התלמיד 6 עם מוח Gemini 2.5 Flash",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [profiles, setProfiles] = useState<Profile[]>(DEFAULT_PROFILES);
  const [settings, setSettings] = useState({ proxyUrl: "", sheetId: AUTHORIZED_SHEET_ID });
  const [active, setActive] = useState<string | null>("netanel_meged");
  const [editing, setEditing] = useState<Profile | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [contactSearch, setContactSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("הכל");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [welcomePreviewMode, setWelcomePreviewMode] = useState<"new" | "returning">("new");

  const { isInstalled, isIOS, showInstallGuide, setShowInstallGuide, promptInstall } =
    usePWAInstall();

  useEffect(() => {
    setProfiles(loadProfiles());
    setSettings(loadSettings());
    setMsgs(loadMessages());
  }, []);

  const who = profiles.find((p) => p.id === active);

  const save = (p: Profile) => {
    const n = profiles.map((x) => (x.id === p.id ? p : x));
    setProfiles(n);
    saveProfiles(n);
    setEditing(null);
  };

  const addMsg = (m: Msg) =>
    setMsgs((prev) => {
      const marked = m.out
        ? prev
        : prev.map((x) => (x.chatId === m.chatId && x.out ? { ...x, read: true } : x));
      const next = [...marked, m];
      saveMessages(next);
      return next;
    });

  const filteredProfiles = profiles.filter((p) => {
    const matchFilter =
      selectedFilter === "הכל" ||
      (selectedFilter === "קבלנים" && p.category === "קבלן") ||
      (selectedFilter === "קבועים" && p.category === "לקוח קבוע") ||
      (selectedFilter === "חדשים" && p.category === "לקוח חדש") ||
      (selectedFilter === "הנהלה" && p.category === "הנהלה") ||
      (selectedFilter === "משפחה" && p.category === "אישי-פרטי-משפחה");

    const cleanSearch = contactSearch.trim().toLowerCase();
    const matchSearch =
      !cleanSearch ||
      p.name.toLowerCase().includes(cleanSearch) ||
      p.phone.includes(cleanSearch) ||
      (p.address && p.address.toLowerCase().includes(cleanSearch)) ||
      (p.comaxId && p.comaxId.includes(cleanSearch));

    return matchFilter && matchSearch;
  });

  return (
    <div
      dir="rtl"
      className="mx-auto flex h-[100dvh] max-w-7xl flex-col overflow-hidden bg-[#0f172a] text-slate-100 md:shadow-2xl"
    >
      {/* Top Global PWA Bar with Install App Prompt Button */}
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-950/90 px-3 py-2 backdrop-blur-md sm:px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 online-pulse" />
          <span className="truncate text-xs font-extrabold tracking-tight text-white sm:text-sm">
            נועה AI — ח. סבן חומרי בניין (1994) בע״מ
          </span>
          <span className="hidden rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 lg:inline-block">
            Gemini 2.5 Flash · ללא Kapso
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isInstalled ? (
            <button
              type="button"
              onClick={promptInstall}
              className="flex min-h-[38px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-md shadow-emerald-500/20 transition-transform hover:brightness-110 active:scale-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span>התקן אפליקציה</span>
            </button>
          ) : (
            <span className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-950/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>מותקן כ-PWA</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="הגדרות מוח ו-Proxy"
            className="flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-800/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
          >
            <Settings className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline">מוח &amp; גיליון</span>
          </button>
        </div>
      </div>

      {/* Main Responsive Split View */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar: Callers & Classification */}
        <aside
          className={`${
            who ? "hidden md:flex" : "flex"
          } w-full flex-col border-l border-slate-800/80 bg-slate-900/90 md:w-[370px]`}
        >
          <header className="flex items-center gap-3 border-b border-slate-800/80 bg-slate-900 px-4 py-3">
            <div className="relative shrink-0">
              <img
                src={noaImg}
                alt="נועה AI"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full border border-emerald-500/40 object-cover"
              />
              <span className="online-pulse absolute bottom-0 left-0 h-3 w-3 rounded-full border-2 border-slate-900 bg-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold text-white">אינדקס פונים ולקוחות</div>
              <div className="truncate text-[11px] text-emerald-400">
                גיליון מורשה: {AUTHORIZED_SHEET_ID.slice(0, 14)}...
              </div>
            </div>
          </header>

          {/* Search & Category Filters */}
          <div className="space-y-2 border-b border-slate-800/80 bg-slate-950/40 px-3 py-2.5">
            <div className="relative">
              <input
                value={contactSearch}
                onChange={(e) => setContactSearch(e.target.value)}
                placeholder="חיפוש לפי שם, טלפון, אתר או קומקס..."
                className="min-h-[40px] w-full rounded-xl border border-slate-700/80 bg-slate-900 py-1.5 pr-9 pl-3 text-xs text-white placeholder:text-slate-400 outline-none focus:border-emerald-500"
              />
              <Search className="absolute top-2.5 right-3 h-4 w-4 text-slate-400" />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-0.5 text-[11px]">
              {["הכל", "קבלנים", "קבועים", "חדשים", "הנהלה", "משפחה"].map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFilter(f)}
                  className={`min-h-[32px] whitespace-nowrap rounded-xl px-3 py-1 transition-colors ${
                    selectedFilter === f
                      ? "bg-emerald-500 font-bold text-slate-950"
                      : "border border-slate-700/80 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Caller List */}
          <ul className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
            {filteredProfiles.map((p) => {
              const last = [...msgs].reverse().find((m) => m.chatId === p.id);
              const blocked = isHarelBlocked(p);
              const callerClass = classifyCallerType(p);

              return (
                <li
                  key={p.id}
                  onClick={() => setActive(p.id)}
                  onDoubleClick={() => setEditing(p)}
                  className={`flex min-h-[68px] cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-800/60 ${
                    active === p.id ? "bg-emerald-950/40 border-r-2 border-r-emerald-400" : ""
                  }`}
                >
                  <Avatar p={p} size={46} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-white">{p.name}</span>
                      <span className="whitespace-nowrap text-[10px] text-slate-400">
                        {last?.time || (p.comaxId ? `#${p.comaxId}` : "חדש")}
                      </span>
                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.2 text-[10px] font-semibold ${
                          blocked
                            ? "bg-red-500/20 text-red-300 border border-red-500/30"
                            : callerClass === "חדש"
                              ? "bg-cyan-500/20 text-cyan-300"
                              : callerClass === "משפחה"
                                ? "bg-purple-500/20 text-purple-300"
                                : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {blocked ? "⛔ חסום (972505227724)" : `סיווג: ${callerClass}`}
                      </span>
                      <span className="truncate text-xs text-slate-400">
                        {last ? (
                          last.text.replace(/\*/g, "").split("\n")[0]
                        ) : p.address ? (
                          <>
                            <MapPin className="inline h-3 w-3 text-emerald-400" /> {p.address}
                          </>
                        ) : (
                          p.phone
                        )}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Branch Navigation Footer */}
          <div className="border-t border-slate-800/80 bg-slate-950/80 p-3">
            <a
              href="https://waze.com/ul?q=%D7%94%D7%AA%D7%9C%D7%9E%D7%99%D7%93%206%20%D7%94%D7%95%D7%93%20%D7%94%D7%A9%D7%A8%D7%95%D7%9F"
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-900/50"
            >
              <span>📍 סניף התלמיד 6, הוד השרון · ניווט Waze</span>
              <span className="text-[10px] text-emerald-400">פתח מפה ↗</span>
            </a>
          </div>
        </aside>

        {/* Main Chat or Official Welcome Screen */}
        <main className={`${who ? "flex" : "hidden md:flex"} flex-1 flex-col overflow-hidden`}>
          {who ? (
            <ChatWindow
              who={who}
              allProfiles={profiles}
              settings={settings}
              messages={msgs.filter((m) => m.chatId === who.id)}
              onAdd={addMsg}
              onBack={() => setActive(null)}
              onOpenProfile={() => setEditing(who)}
              onClearChat={() => {
                if (who) {
                  const updated = clearChatMessages(who.id);
                  setMsgs(updated);
                }
              }}
            />
          ) : (
            <div className="chat-doodle flex flex-1 flex-col items-center justify-center overflow-y-auto p-6">
              <div className="glass max-w-lg w-full rounded-3xl border border-slate-700/80 p-5 text-center shadow-2xl">
                <div className="mb-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setWelcomePreviewMode("new")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      welcomePreviewMode === "new"
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    לקוח חדש (invest.jpg)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWelcomePreviewMode("returning")}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                      welcomePreviewMode === "returning"
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    לקוח חוזר (welcom.jpeg)
                  </button>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
                  <img
                    src={
                      welcomePreviewMode === "new"
                        ? SABAN_IMAGES.welcomeNew
                        : SABAN_IMAGES.welcomeReturning
                    }
                    alt="תמונת פתיחה רשמית — ח. סבן"
                    referrerPolicy="no-referrer"
                    className="h-52 w-full object-cover"
                  />
                </div>

                <h1 className="mt-4 text-xl font-extrabold text-white">
                  נועה AI — ח. סבן חומרי בניין (1994) בע״מ
                </h1>
                <p className="mt-1 text-xs text-slate-300">
                  בחרו לקוח מהרשימה או לחצו על אחד מ-2 המסלולים הרשמיים להתחלה מיידית:
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setActive("netanel_meged")}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-emerald-400"
                  >
                    <span>1️⃣ 🏗️ הזמנת חומרים</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActive("eran_azulay")}
                    className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-cyan-300"
                  >
                    <span>2️⃣ 🗓️ בניית פגישה בסניף התלמיד 6</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {editing && <ProfileModal profile={editing} onSave={save} onClose={() => setEditing(null)} />}

      {/* PWA Install Guide Modal (Android / iOS / Desktop) */}
      {showInstallGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowInstallGuide(false)}
        >
          <div
            dir="rtl"
            className="glass w-full max-w-md space-y-4 rounded-3xl border border-slate-700 p-6 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    התקנת אפליקציית נועה AI - ח. סבן
                  </h2>
                  <p className="text-xs text-emerald-400">PWA מלאה למובייל ולדסקטופ (Standalone)</p>
                </div>
              </div>
              <button
                onClick={() => setShowInstallGuide(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 text-xs text-slate-200">
                <div className="font-bold text-emerald-300">התקנה ב-iPhone / iPad (Safari):</div>
                <div className="flex items-center gap-2">
                  <Share className="h-4 w-4 shrink-0 text-cyan-400" />
                  <span>1. לחצו על כפתור ה-Share (שיתוף) בתחתית הדפדפן.</span>
                </div>
                <div className="flex items-center gap-2">
                  <PlusSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>2. בחרו ב-&quot;הוסף למסך הבית&quot; (Add to Home Screen).</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 text-xs text-slate-200">
                <div className="font-bold text-emerald-300">
                  התקנה ב-Samsung Galaxy / Android / Desktop:
                </div>
                <p>1. לחצו על תפריט הדפדפן (⋮) או על סמל ההתקנה בשורת הכתובת.</p>
                <p>
                  2. בחרו ב-<b>&quot;התקן אפליקציה&quot; (Install App)</b> או{" "}
                  <b>&quot;הוסף למסך הבית&quot;</b> כדי לפתוח את נועה AI במסך מלא.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="min-h-[44px] w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              הבנתי, תודה
            </button>
          </div>
        </div>
      )}

      {/* Brain & Authorized Sheet Settings Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowSettings(false)}
        >
          <div
            dir="rtl"
            className="glass w-full max-w-lg space-y-4 rounded-3xl border border-slate-700 p-6 text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-bold text-white">
                  מוח מרכזי — Gemini 2.5 Flash &amp; Proxy
                </h2>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs">
              <div className="font-bold text-emerald-300">📊 גיליון יחיד מורשה (קשיח):</div>
              <code
                dir="ltr"
                className="block rounded-lg bg-slate-950 px-3 py-2 text-[11px] text-emerald-400 select-all"
              >
                {AUTHORIZED_SHEET_ID}
              </code>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-3.5 text-xs">
              <div className="font-bold text-white">
                ⚡ 4 פעולות ליבה מורשות בלבד (Function Calling):
              </div>
              <ul className="space-y-1 text-slate-300">
                <li>
                  • <b>find_customer</b>: זיהוי פונה לפי טלפון וסיווגו (משפחה / חבר / לקוח / חדש)
                </li>
                <li>
                  • <b>lookup_catalog</b>: חיפוש מק״טים, משקלים ומפרט טכני בגיליון
                </li>
                <li>
                  • <b>inject_order</b>: הזרקת הזמנה מאומתת (כולל פקדונות 1:1 בלות 60002 ומשטחים
                  60060) לטאב &quot;הזמנות&quot;
                </li>
                <li>
                  • <b>schedule_meeting</b>: קביעת פגישה ביומן Google של ראמי בסניף התלמיד 6
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" />
              <span>
                גבולות קשיחים: ללא תעודות משלוח / גליה / ורד · חסימה מוחלטת למספר הראל אידלסון
                (972505227724).
              </span>
            </div>

            <label className="block space-y-1 text-xs text-slate-300">
              <span>כתובת Proxy חיצונית (POST JSON — אופציונלי, ברירת מחדל: /api/proxy):</span>
              <input
                value={settings.proxyUrl}
                onChange={(e) => setSettings({ ...settings, proxyUrl: e.target.value })}
                placeholder="https://script.google.com/macros/s/.../exec"
                dir="ltr"
                className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
              />
            </label>

            <button
              onClick={() => {
                saveSettings(settings);
                setShowSettings(false);
              }}
              className="min-h-[46px] w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              שמירה וסגירה
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
