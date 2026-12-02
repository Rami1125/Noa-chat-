import "./lib/error-capture";

import { FunctionDeclaration, GoogleGenAI, Type } from "@google/genai";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import {
  AUTHORIZED_SHEET_ID,
  SABAN_IMAGES,
  buildNoaSmartResponse,
  executeLocalCoreFunction,
  isHarelBlocked,
  now,
  type CoreFunctionName,
  type Msg,
  type Profile,
  type ToolCallTrace,
} from "./lib/noa";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

const NOA_CORE_TOOLS: FunctionDeclaration[] = [
  {
    name: "find_customer",
    description:
      "זיהוי פונה לפי מספר טלפון וסיווגו לאחת מ-4 קטגוריות: משפחה / חבר / לקוח / חדש בגיליון המורשה 1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        phone: {
          type: Type.STRING,
          description: "מספר הטלפון של הפונה (למשל 972549644335 או 054-9644335)",
        },
        name: {
          type: Type.STRING,
          description: "שם הפונה אם ידוע",
        },
      },
      required: ["phone"],
    },
  },
  {
    name: "lookup_catalog",
    description:
      'חיפוש מק"טים, משקלים ומפרט טכני בגיליון המורשה (1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'מילת חיפוש או מק"ט (לדוגמה: חול, סומסום, מלט, גבס, 11501, 10002)',
        },
      },
      required: ["query"],
    },
  },
  {
    name: "inject_order",
    description:
      'הזרקת הזמנה מאומתת (כולל חישוב פקדונות 1:1 בלות 60002 ומשטחים 60060) לטאב "הזמנות" בגיליון 1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        customerName: {
          type: Type.STRING,
          description: "שם הלקוח המזמין",
        },
        customerPhone: {
          type: Type.STRING,
          description: "טלפון הלקוח המזמין",
        },
        siteAddress: {
          type: Type.STRING,
          description: "כתובת אתר הפריקה",
        },
        items: {
          type: Type.ARRAY,
          description: 'רשימת הפריטים להזמנה (מק"ט, שם, כמות)',
          items: {
            type: Type.OBJECT,
            properties: {
              sku: { type: Type.STRING, description: 'מק"ט הפריט' },
              name: { type: Type.STRING, description: "שם הפריט" },
              qty: { type: Type.NUMBER, description: "כמות יחידות" },
            },
            required: ["name", "qty"],
          },
        },
        bigBags60002: {
          type: Type.NUMBER,
          description: "כמות פקדונות בלה 60002 ביחס 1:1",
        },
        pallets60060: {
          type: Type.NUMBER,
          description: "כמות פקדונות משטח 60060 ביחס 1:1",
        },
      },
      required: ["customerName", "items"],
    },
  },
  {
    name: "schedule_meeting",
    description: "קביעת פגישה ביומן Google של ראמי בסניף התלמיד 6, הוד השרון.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        customerName: {
          type: Type.STRING,
          description: "שם הפונה / הלקוח",
        },
        customerPhone: {
          type: Type.STRING,
          description: "מספר הטלפון של הפונה",
        },
        subject: {
          type: Type.STRING,
          description: "נושא הפגישה המבוקשת",
        },
        datetime: {
          type: Type.STRING,
          description: "מועד הפגישה המבוקש (תאריך ושעה)",
        },
      },
      required: ["customerName", "subject", "datetime"],
    },
  },
];

async function forwardToProxyIfConfigured(
  proxyUrl: string | undefined,
  action: CoreFunctionName,
  args: Record<string, unknown>,
): Promise<Record<string, unknown> | null> {
  if (!proxyUrl || !proxyUrl.trim()) return null;
  try {
    const res = await fetch(proxyUrl.trim(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        sheetId: AUTHORIZED_SHEET_ID,
        payload: args,
      }),
    });
    if (res.ok) {
      return (await res.json()) as Record<string, unknown>;
    }
  } catch {
    // Ignore external proxy network error and rely on verified local execution
  }
  return null;
}

async function handleApiChat(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      message?: string;
      profile?: Profile;
      history?: Msg[];
      proxyUrl?: string;
    };

    const message = String(body.message || "").trim();
    const profile = body.profile;
    const history = Array.isArray(body.history) ? body.history : [];
    const proxyUrl = body.proxyUrl;

    if (!profile) {
      return Response.json({ error: "Missing profile" }, { status: 400 });
    }

    // Enforce strict block on Harel Idelson (972505227724)
    if (
      isHarelBlocked(profile) ||
      message.includes("972505227724") ||
      message.includes("0505227724")
    ) {
      return Response.json({
        blocked: true,
        reply:
          "⛔ חסימת מענה אוטומטי פעילה עבור הראל אידלסון (972505227724). נועה AI אינה משיבה אוטומטית למספר זה.",
        toolCalls: [],
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });

        const systemInstruction = `את "נועה AI" של "ח. סבן חומרי בניין (1994) בע"מ".
חוקי ברזל מחייבים:
1. שפה: עברית מלאה ותקנית. אם הפונה כותב בערבית או פונה בערבית מדוברת, עני לו בערבית מדוברת (פלסטינית/לבנטינית טבעית ומכבדת).
2. מוח מרכזי ללא Kapso: יש לך אך ורק 4 פונקציות ליבה (Function Calling):
   - find_customer: זיהוי פונה לפי טלפון וסיווגו (משפחה / חבר / לקוח / חדש).
   - lookup_catalog: חיפוש מק"טים, משקלים ומפרט טכני בגיליון.
   - inject_order: הזרקת הזמנה מאומתת (כולל חישוב פקדונות 1:1 בלות 60002 ומשטחים 60060) לטאב "הזמנות".
   - schedule_meeting: קביעת פגישה ביומן Google של ראמי בסניף התלמיד 6, הוד השרון.
3. גיליון יחיד מורשה: ${AUTHORIZED_SHEET_ID}.
4. גבולות ואיסורים קשיחים:
   - חל איסור מוחלט לטפל בתעודות משלוח, סריקות גליה, או בקרת ורד. אם שואלים על כך, הבהירי שאינך מטפלת בתעודות משלוח/גליה/ורד אלא רק ב-4 פעולות הליבה.
   - חסימה מוחלטת של מענה אוטומטי למספר של הראל אידלסון (972505227724).
5. פרטי הפונה הנוכחי: שם: ${profile.name}, טלפון: ${profile.intlPhone || profile.phone}, סיווג: ${profile.category}, קומקס: ${profile.comaxId || "חדש"}, כתובת: ${profile.address || "לא צוינה"}, ידע נוסף: ${profile.aiKnowledge || "אין"}.
6. סגנון: תמציתי, מקצועי, ממוקד וברור עם מסקנה או שאלה ממוקדת להמשך.`;

        const response1 = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [{ role: "user", parts: [{ text: message }] }],
          config: {
            systemInstruction,
            tools: [{ functionDeclarations: NOA_CORE_TOOLS }],
          },
        });

        const toolCalls: ToolCallTrace[] = [];
        let imageUrl: string | undefined;
        let imageCaption: string | undefined;

        const fnCalls = response1.functionCalls;
        if (fnCalls && fnCalls.length > 0) {
          const fnResponsesParts = [];
          for (const fc of fnCalls) {
            const fnName = fc.name as CoreFunctionName;
            const fnArgs = (fc.args || {}) as Record<string, unknown>;
            const proxyRes = await forwardToProxyIfConfigured(proxyUrl, fnName, fnArgs);
            const localRes = executeLocalCoreFunction(fnName, fnArgs);
            const mergedResult = proxyRes ? { ...localRes, proxyResponse: proxyRes } : localRes;

            toolCalls.push({
              name: fnName,
              args: fnArgs,
              result: mergedResult,
              sheetId: AUTHORIZED_SHEET_ID,
              timestamp: now(),
            });

            if (fnName === "schedule_meeting") {
              imageUrl = SABAN_IMAGES.meetingConfirmed;
              imageCaption = "אישור פגישה רשמי — סניף התלמיד 6, הוד השרון (ח. סבן)";
            }

            fnResponsesParts.push({
              functionResponse: {
                id: fc.id,
                name: fnName,
                response: mergedResult,
              },
            });
          }

          const prevContent = response1.candidates?.[0]?.content;
          if (prevContent) {
            const response2 = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: [
                { role: "user", parts: [{ text: message }] },
                prevContent,
                { role: "user", parts: fnResponsesParts },
              ],
              config: {
                systemInstruction,
                tools: [{ functionDeclarations: NOA_CORE_TOOLS }],
              },
            });

            if (response2.text) {
              return Response.json({
                reply: response2.text,
                imageUrl,
                imageCaption,
                toolCalls,
              });
            }
          }
        } else if (response1.text) {
          // Also enrich with local tool trace if applicable
          const fallback = buildNoaSmartResponse(message, profile, history);
          return Response.json({
            reply: response1.text,
            imageUrl: fallback.imageUrl,
            imageCaption: fallback.imageCaption,
            toolCalls: fallback.toolCalls,
          });
        }
      } catch (err) {
        console.warn("Gemini API fallback to smart local engine:", err);
      }
    }

    // Smart deterministic execution when GEMINI_API_KEY is not set or offline
    const smart = buildNoaSmartResponse(message, profile, history);
    for (const tc of smart.toolCalls) {
      await forwardToProxyIfConfigured(proxyUrl, tc.name, tc.args);
    }
    return Response.json(smart);
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 500 });
  }
}

async function handleApiProxy(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as {
      action?: CoreFunctionName;
      sheetId?: string;
      payload?: Record<string, unknown>;
    };
    const action = body.action || "lookup_catalog";
    const payload = body.payload || {};
    const result = executeLocalCoreFunction(action, payload);
    return Response.json({
      ok: true,
      sheetId: AUTHORIZED_SHEET_ID,
      action,
      result,
    });
  } catch (err) {
    return Response.json({ ok: false, error: (err as Error).message }, { status: 400 });
  }
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (request.method === "POST" && url.pathname === "/api/chat") {
        return await handleApiChat(request);
      }
      if (request.method === "POST" && url.pathname === "/api/proxy") {
        return await handleApiProxy(request);
      }

      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
