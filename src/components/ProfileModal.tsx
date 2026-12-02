import { useState } from "react";
import { classifyCallerType, isHarelBlocked, type Category, type Profile } from "@/lib/noa";

const CATS: Category[] = ["קבלן", "לקוח קבוע", "לקוח חדש", "הנהלה", "אישי-פרטי-משפחה"];

export function ProfileModal({
  profile,
  onSave,
  onClose,
}: {
  profile: Profile;
  onSave: (p: Profile) => void;
  onClose: () => void;
}) {
  const [p, setP] = useState(profile);
  const set = (k: keyof Profile) => (e: { target: { value: string } }) =>
    setP({ ...p, [k]: e.target.value });
  const onFile = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => setP({ ...p, avatar: String(r.result) });
    r.readAsDataURL(f);
  };
  const field = (label: string, k: keyof Profile, ph = "") => (
    <label className="flex flex-col gap-1 text-xs text-slate-300">
      {label}
      <input
        value={p[k] as string}
        onChange={set(k)}
        placeholder={ph}
        className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
      />
    </label>
  );

  const blocked = isHarelBlocked(p);
  const callerClass = classifyCallerType(p);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        dir="rtl"
        className="glass max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-700/80 p-5 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">כרטיס פונה — {p.name}</h2>
            <p className="text-xs text-emerald-400">
              סיווג find_customer: <b>{callerClass}</b>
            </p>
          </div>
          {blocked && (
            <span className="rounded-lg border border-red-500/40 bg-red-950/90 px-2.5 py-1 text-[11px] font-bold text-red-300">
              ⛔ חסום למענה אוטומטי
            </span>
          )}
        </div>

        <div className="mb-4 flex items-center gap-4">
          <Avatar p={p} size={68} />
          <div className="flex flex-1 flex-col gap-2">
            <label className="cursor-pointer rounded-xl bg-emerald-500 px-3 py-2 text-center text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400">
              העלאת תמונת פרופיל
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
            <input
              value={p.avatar.startsWith("data:") ? "" : p.avatar}
              onChange={set("avatar")}
              placeholder="או כתובת URL לתמונה"
              className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {field("שם מלא", "name")}
          {field("כינויים", "aliases", "מופרדים בפסיק")}
          {field("טלפון ראשי", "phone")}
          {field("טלפון בינלאומי", "intlPhone")}
          {field("מספר לקוח קומקס", "comaxId")}
          {field("שם חברה / עוסק", "company", "לדוגמה: מגד שיפוצים")}
          <label className="flex flex-col gap-1.5 text-xs text-slate-300 sm:col-span-2">
            סיווג כרטיס (משפיע על תמונת פתיחה invest.jpg / welcom.jpeg)
            <div className="flex flex-wrap gap-2">
              {CATS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setP({ ...p, category: c })}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    p.category === c
                      ? c === "אישי-פרטי-משפחה"
                        ? "border-red-500 bg-red-600 text-white"
                        : "border-emerald-400 bg-emerald-500 text-slate-950"
                      : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </label>
          <div className="sm:col-span-2">{field("כתובת אתר קבועה", "address")}</div>
          {field("חלון פריקה מועדף", "unloadHours", "07:00–12:00")}
          {field("משאית מועדפת / סוג פריקה", "preferredVehicle", "חכמת מנוף / עלי איסוזו")}

          <label className="flex flex-col gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/25 p-3.5 text-xs text-slate-300 sm:col-span-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                🧠 ידע ודגשים ייחודיים לנועה AI על הפונה
              </span>
              <span className="text-[10px] font-medium text-emerald-400">
                מוזרק ל-Gemini 2.5 Flash
              </span>
            </div>
            <textarea
              value={p.aiKnowledge || ""}
              onChange={(e) => setP({ ...p, aiKnowledge: e.target.value })}
              rows={3}
              placeholder="לדוגמה: מזמין קבוע של בלות חול 11501 ומלט 10002 / דובר ערבית מדוברת / מעדיף איסוף מסניף התלמיד 6..."
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-xs leading-relaxed text-white outline-none focus:border-emerald-500"
            />
          </label>
        </div>

        <div className="mt-5 flex gap-2.5">
          <button
            onClick={() => onSave(p)}
            className="min-h-[46px] flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
          >
            שמירת כרטיס
          </button>
          <button
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm text-slate-200 hover:bg-slate-700"
          >
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}

export function Avatar({
  p,
  size = 44,
  src,
}: {
  p: { name: string; avatar?: string };
  size?: number;
  src?: string;
}) {
  const img = src || p.avatar;
  return img ? (
    <img
      src={img}
      alt={p.name}
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-slate-700 object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <div
      className="flex shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-950/80 font-bold text-emerald-300"
      style={{ width: size, height: size, fontSize: size / 2.5 }}
    >
      {p.name.slice(0, 1)}
    </div>
  );
}
