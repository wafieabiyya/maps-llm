import { env, http } from "../config.js";

type ParsedIntent = {
  intent: "places" | "directions";
  category?: string;
  near?: string;
  constraints?: { openNow?: boolean; radius?: number };
};

const systemPrompt = `
You extract structured JSON intent for map queries.
Return ONLY JSON. Schema:
{"intent":"places","category":string?,"near":string?,"constraints":{"openNow"?:boolean,"radius"?:number}?}
`;

export async function parseIntentWithLLM(
  prompt: string,
): Promise<ParsedIntent> {
  if (!env.OPEN_WEBUI_BASE) {
    const category = prompt.split(" ").slice(0, 3).join(" ");
    return { intent: "places", category, constraints: {} };
  }

  const res = await http.post(
    `${env.OPEN_WEBUI_BASE}/chat/completions`,
    {
      model: "qwen2.5:3b",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.1,
    },
    env.OPEN_WEBUI_KEY
      ? { headers: { Authorization: `Bearer ${env.OPEN_WEBUI_KEY}` } }
      : undefined,
  );

  const text: string = res.data?.choices?.[0]?.message?.content ?? "{}";
  return JSON.parse(text);
}
