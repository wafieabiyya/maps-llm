export function normalizeKeyword(s: string) {
  const t = s.toLowerCase().trim();
  if (t.includes("ramen")) return "ramen";
  if (t.includes("coffee")) return "coffee";
  if (t.includes("sushi")) return "sushi";
  return s.split(/[,\-]/)[0];
}
