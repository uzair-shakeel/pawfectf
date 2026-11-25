export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Region = { name?: string; kind?: string };
type City = { name?: string; province?: string };

let regionsCache: Region[] | null = null;

function titlePl(value: string) {
  const text = value.toLocaleLowerCase("pl");
  return text ? text.charAt(0).toLocaleUpperCase("pl") + text.slice(1) : "";
}

function fold(value: string) {
  return value
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");
}

async function regions() {
  if (regionsCache) return regionsCache;
  const response = await fetch("https://teryt24.pl/v1/regions");
  if (!response.ok) return [];
  const data = (await response.json()) as { regions?: Region[] };
  regionsCache = (data.regions || []).filter((item) => item.kind === "województwo");
  return regionsCache;
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() || "";
  if (query.length < 2) return Response.json({ places: [] });

  const needle = fold(query);
  const [regionList, cityResponse] = await Promise.all([
    regions().catch(() => [] as Region[]),
    fetch(
      "https://teryt24.pl/v1/autosuggest?layers=city&limit=12&mode=autocomplete&q=" +
        encodeURIComponent(query),
    ).catch(() => null),
  ]);

  const voivodeships = regionList
    .filter((item) => item.name && fold(item.name).includes(needle))
    .slice(0, 4)
    .map((item) => ({
      value: titlePl(item.name || ""),
      title: titlePl(item.name || ""),
      meta: "województwo",
    }));

  const cities: { value: string; title: string; meta: string }[] = [];
  if (cityResponse?.ok) {
    const data = (await cityResponse.json()) as { suggestions?: City[] };
    const seen = new Set<string>();
    for (const item of data.suggestions || []) {
      const name = item.name || "";
      const key = fold(name);
      if (!name || seen.has(key)) continue;
      seen.add(key);
      cities.push({
        value: name,
        title: name,
        meta: "miasto · " + titlePl(item.province || ""),
      });
    }
  }

  return Response.json({ places: [...voivodeships, ...cities].slice(0, 12) });
}
