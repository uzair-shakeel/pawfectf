const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

export const SPECIES = [
  { id: "all", label: "Wszystkie" },
  { id: "dog", label: "Psy" },
  { id: "cat", label: "Koty" },
  { id: "small", label: "Małe zwierzęta" },
  { id: "bird", label: "Ptaki" },
  { id: "other", label: "Pozostałe" },
];

const SPECIES_FROM_LABEL = {
  pies: "dog",
  dog: "dog",
  kot: "cat",
  cat: "cat",
  ptak: "bird",
  bird: "bird",
  ptaki: "bird",
  male: "small",
  small: "small",
  other: "other",
  pozostale: "other",
};

export function fold(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .trim();
}

export function speciesId(value) {
  const key = fold(value).split(/[\s/]+/)[0];
  if (SPECIES_FROM_LABEL[key]) return SPECIES_FROM_LABEL[key];
  if (["krolik", "chomik", "swinka", "mysz", "szczur", "fretka"].some((item) => key.includes(item))) {
    return "small";
  }
  if (!key || key === "all") return "all";
  return "other";
}

function imageSrc(raw) {
  if (!raw) return "";
  const value = typeof raw === "string" ? raw : raw.url || raw.src || "";
  if (!value || value === "undefined" || value === "null") return "";
  let url = String(value).trim().replace(/\\/g, "/");
  if (url.startsWith("//")) url = `https:${url}`;
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) return url;
  if (!API_BASE) return "";
  return `${API_BASE}/${url.replace(/^\//, "")}`;
}

export function sexLabel(value) {
  const key = fold(value);
  if (key.startsWith("samiec") || key === "male" || key === "m") return "Samiec";
  if (key.startsWith("samica") || key === "female" || key === "f") return "Samica";
  return "";
}

function sellerKind(pet) {
  const raw = fold(pet.sellerType || pet.createdByType || pet.ownerType || pet.accountType || "");
  if (raw.includes("found")) return "foundation";
  if (raw.includes("private") || raw.includes("person") || raw.includes("indywid")) return "private";
  if (raw.includes("shelter") || raw.includes("schron")) return "shelter";
  if (pet.shelter?.name) return "shelter";
  return "private";
}

export function ageLabel(months) {
  if (months == null || months === "") return "—";
  const value = Number(months);
  if (Number.isNaN(value)) return "—";
  if (value % 12 !== 0 || value === 0) return `${value} mies.`;
  if (value === 12) return "1 rok";
  if (value < 60) return `${Math.floor(value / 12)} lata`;
  return `${Math.floor(value / 12)} lat`;
}

export function ageParts(months) {
  const label = ageLabel(months);
  if (label === "—") return { value: "—", unit: "" };
  const [value, ...rest] = label.split(" ");
  return { value: value.padStart(2, "0"), unit: rest.join(" ") };
}

export function normalizePet(pet) {
  const images = (Array.isArray(pet.images) ? pet.images : [])
    .map(imageSrc)
    .filter(Boolean);
  const seller = sellerKind(pet);
  return {
    id: String(pet._id || pet.id || ""),
    name: pet.name || pet.title || "Zwierzak",
    breed: pet.breed || pet.species || "Zwierzę",
    species: speciesId(pet.species),
    speciesLabel: pet.species || "",
    images: images.length ? images : ["/assets/guide-home.jpg"],
    age: pet.ageMonths ?? (typeof pet.age === "number" ? pet.age : null),
    sex: sexLabel(pet.gender || pet.sex),
    city: pet.location?.city || pet.city || "",
    region: pet.location?.state || pet.location?.region || pet.region || "",
    seller,
    sellerName: pet.shelter?.name || pet.sellerName || pet.ownerName || (seller === "private" ? "Opiekun prywatny" : "Opiekun"),
    description: pet.description || "",
    tags: [...(pet.personality || []), ...(pet.healthStatus || [])].filter(Boolean),
    phone: pet.phone || "",
    createdAt: pet.createdAt || "",
    raw: pet,
  };
}

export function filterPets(pets, filters) {
  const location = fold(filters.location);
  const terms = location.split(/[\s,]+/).filter(Boolean);
  let list = pets.filter((pet) => {
    if (filters.species && filters.species !== "all" && pet.species !== filters.species) return false;
    if (terms.length && !terms.every((term) => fold(`${pet.city} ${pet.region}`).includes(term))) return false;
    if (filters.age === "young" && !(Number(pet.age) <= 12)) return false;
    if (filters.age === "adult" && !(Number(pet.age) > 12)) return false;
    if (filters.sex && filters.sex !== "all" && pet.sex !== filters.sex) return false;
    if (filters.seller && filters.seller !== "all" && pet.seller !== filters.seller) return false;
    return true;
  });
  if (filters.sort === "age-youngest") {
    list = [...list].sort((a, b) => (a.age ?? 999) - (b.age ?? 999));
  } else if (filters.sort === "age-oldest") {
    list = [...list].sort((a, b) => (b.age ?? -1) - (a.age ?? -1));
  } else {
    list = [...list].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }
  return list;
}

export function listingNoun(count) {
  if (count === 1) return "ogłoszenie";
  const mod = count % 10;
  const hundred = count % 100;
  if (mod >= 2 && mod <= 4 && (hundred < 12 || hundred > 14)) return "ogłoszenia";
  return "ogłoszeń";
}

export function catalogQuery(filters) {
  const params = new URLSearchParams();
  if (filters.species && filters.species !== "all") params.set("species", filters.species);
  if (filters.location?.trim()) params.set("location", filters.location.trim());
  if (filters.age && filters.age !== "all") params.set("age", filters.age);
  if (filters.sex && filters.sex !== "all") params.set("sex", filters.sex);
  if (filters.seller && filters.seller !== "all") params.set("seller", filters.seller);
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `/website/pets?${query}` : "/website/pets";
}
