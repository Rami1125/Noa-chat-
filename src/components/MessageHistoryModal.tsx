import { useState } from "react";
import {
  History,
  Search,
  Sparkles,
  Clock,
  Trash2,
  CornerDownLeft,
  X,
  Bot,
  User,
  Copy,
  Check,
  Cpu,
} from "lucide-react";
import { AUTHORIZED_SHEET_ID, classifyCallerType, type Msg, type Profile } from "@/lib/noa";

export function MessageHistoryModal({
  isOpen,
  onClose,
  who,
  messages,
  onSelectContextPrompt,
  onClearHistory,
}: {
  isOpen: boolean;
  onClose: () => void;
  who: Profile;
  messages: Msg[];
  onSelectContextPrompt: (promptText: string) => void;
  onClearHistory: () => void;
}) {
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const chatMessages = messages.filter((m) => m.chatId === who.id);

  const recentTexts = chatMessages.map((m) => m.text).join(" ");
  const hasMeeting = /פגישה|התלמיד 6|יומן|ראמי/.test(recentTexts);
  const hasCatalog = /קטלוג|מק"ט|מקט|משקל/.test(recentTexts);
  const hasOrder = /בלה|מלט|חול|גבס|בלוק|דבק|טיט|הזמנ|60002|60060/.test(recentTexts);

  let currentTopic = "זיהוי וסיווג פונה (find_customer)";
  if (hasMeeting) currentTopic = "תיאום פגישה בסניף התלמיד 6 (schedule_meeting)";
  else if (hasOrder) currentTopic = "הזרקת הזמנה ופקדונות 1:1 (inject_order)";
  else if (hasCatalog) currentTopic = "איתור מק״טים ומשקלים בקטלוג (lookup_catalog)";

  const filtered = chatMessages.filter(
    (m) => !search.trim() || m.text.toLowerCase().includes(search.toLowerCase()),
  );

  const copyTranscript = () => {
    const transcript = chatMessages
      .map((m) => `[${m.time}] ${m.out ? who.name : "נועה AI"}:\n${m.text}\n`)
      .join("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n");
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const smartPrompts = [
    `הזמנת חומרים עבור ${who.name}: 2 בלות סומסום ו-40 שקי מלט נשר`,
    "בניית פגישה בסניף התלמיד 6 עם ראמי מחר ב-10:30",
    "חיפוש בקטלוג מק״טים ומשקלים (בלה חול 11501 / מלט 10002)",
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="glass flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold leading-tight text-white">
                יומן אינטראקציות ו-Function Calling — {who.name}
              </h2>
              <p className="text-xs text-slate-400">
                {chatMessages.length} הודעות שמורות · גיליון {AUTHORIZED_SHEET_ID.slice(0, 12)}...
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
            aria-label="סגירה"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-3 border-b border-slate-800 bg-slate-900/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Sparkles className="h-4 w-4" />
              <span>הקשר פעיל למוח Gemini 2.5 Flash (4 פעולות ליבה בלבד)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={copyTranscript}
                className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:bg-slate-700"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "הועתק!" : "העתק תמלול"}</span>
              </button>
              {chatMessages.length > 0 && (
                <button
                  onClick={onClearHistory}
                  className="flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-300 transition-colors hover:bg-red-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>איפוס יומן</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-2.5">
              <span className="block text-[11px] text-slate-400">פעולת ליבה אחרונה:</span>
              <span className="block truncate font-semibold text-white">{currentTopic}</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-2.5">
              <span className="block text-[11px] text-slate-400">סיווג פונה (find_customer):</span>
              <span className="block truncate font-semibold text-emerald-300">
                {classifyCallerType(who)} ({who.category})
              </span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-2.5">
              <span className="block text-[11px] text-slate-400">כתובת אתר:</span>
              <span className="block truncate font-semibold text-white">
                {who.address || "סניף התלמיד 6, הוד השרון"}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-slate-400">
              ⚡ שאילתות מהירות להזרקה לצ׳אט:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {smartPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectContextPrompt(p);
                    onClose();
                  }}
                  className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500 hover:text-slate-950"
                >
                  <CornerDownLeft className="h-3 w-3" />
                  <span>{p}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="border-b border-slate-800 bg-slate-900 px-4 py-2.5">
          <div className="relative">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="חיפוש ביומן השיחה (מלט, בלה, 60002, התלמיד 6)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-800/90 py-2 pr-9 pl-3 text-xs text-white outline-none focus:border-emerald-500"
            />
            <Search className="absolute top-2.5 right-3 h-4 w-4 text-slate-400" />
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <History className="mb-2 h-10 w-10 opacity-30" />
              <p className="text-sm font-medium">אין היסטוריית אינטראקציות להצגה</p>
            </div>
          ) : (
            filtered.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col rounded-2xl border p-3 text-xs ${
                  m.out
                    ? "ml-6 mr-0 border-emerald-500/30 bg-emerald-950/30"
                    : "ml-0 mr-6 border-slate-800 bg-slate-900/90"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    {m.out ? (
                      <>
                        <User className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-white">פונה: {who.name}</span>
                      </>
                    ) : (
                      <>
                        <Bot className="h-3.5 w-3.5 text-cyan-400" />
                        <span className="text-cyan-300">נועה AI (Gemini 2.5 Flash)</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>{m.time}</span>
                  </div>
                </div>
                {m.toolCalls && m.toolCalls.length > 0 && (
                  <div className="mb-1.5 flex flex-wrap gap-1">
                    {m.toolCalls.map((tc, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300"
                      >
                        <Cpu className="h-3 w-3" />
                        {tc.name}()
                      </span>
                    ))}
                  </div>
                )}
                <div className="whitespace-pre-wrap leading-relaxed text-slate-200">{m.text}</div>
              </div>
            ))
          )}
        </div>

        <footer className="flex items-center justify-between border-t border-slate-800 bg-slate-900 px-5 py-3">
          <div className="text-[11px] text-slate-400">
            ללא תעודות משלוח / גליה / ורד · גיליון יחיד מורשה בלבד
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            סגור
          </button>
        </footer>
      </div>
    </div>
  );
}
