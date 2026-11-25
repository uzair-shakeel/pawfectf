import { getStorage } from "./storage";

const db = () => getStorage().DB;
const bucket = () => getStorage().BUCKET;

function apiBase() {
  const raw = (
    process.env.PAWFECT_API_BASE ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:5000"
  )
    .trim()
    .replace(/\/$/, "");
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

const json = (value: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers },
  });

function fail(message: string, status = 400): never {
  throw Object.assign(new Error(message), { status });
}

function requestOrigin(request: Request) {
  if (process.env.APP_ORIGIN) return new URL(process.env.APP_ORIGIN).origin;
  const url = new URL(request.url);
  url.host = request.headers.get("host") || url.host;
  return url.origin;
}

function tokenFrom(request: Request) {
  const raw = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)pawfect_token=([^;]+)/)?.[1];
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function cookie(token: string, request: Request) {
  const secure = requestOrigin(request).startsWith("https:") ? "; Secure" : "";
  return `pawfect_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secure}`;
}

function clearCookie(request: Request) {
  const secure = requestOrigin(request).startsWith("https:") ? "; Secure" : "";
  return `pawfect_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
}

async function call(path: string, options: {
  method?: string;
  token?: string | null;
  body?: unknown;
} = {}) {
  const headers: Record<string, string> = {};
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  let body: string | undefined;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }
  let response: Response;
  try {
    response = await fetch(apiBase() + path, {
      method: options.method || "GET",
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    fail("Serwer ogłoszeń jest niedostępny. Uruchom backend i spróbuj ponownie.", 503);
  }
  const text = await response.text();
  let data: any = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text.slice(0, 300) };
    }
  }
  if (!response.ok) {
    fail(data.message || data.error || "Nie udało się wykonać operacji.", response.status);
  }
  return data;
}

function fold(value: unknown) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .trim();
}

function speciesId(value: unknown) {
  const key = fold(value).split(/[\s/]+/)[0];
  const table: Record<string, string> = {
    pies: "dog",
    dog: "dog",
    kot: "cat",
    cat: "cat",
    ptak: "bird",
    bird: "bird",
    ptaki: "bird",
    male: "small",
    small: "small",
    rabbit: "small",
    krolik: "small",
    other: "other",
    pozostale: "other",
  };
  if (table[key]) return table[key];
  if (["krolik", "chomik", "swinka", "mysz", "szczur", "fretka"].some((item) => key.includes(item)))
    return "small";
  return key ? "other" : "other";
}

function speciesToApi(id: unknown) {
  return (
    { dog: "Dog", cat: "Cat", bird: "Bird", small: "Rabbit", other: "Other" }[
      speciesId(id)
    ] || "Other"
  );
}

function sexLabel(value: unknown) {
  const key = fold(value);
  if (key.startsWith("samiec") || key === "male" || key === "m") return "Samiec";
  if (key.startsWith("samica") || key === "female" || key === "f") return "Samica";
  return "";
}

function sexToApi(value: unknown) {
  const label = sexLabel(value);
  if (label === "Samiec") return "Male";
  if (label === "Samica") return "Female";
  return "Unknown";
}

function ownerIdOf(pet: any) {
  const created = pet?.createdBy;
  if (!created) return "";
  if (typeof created === "string") return created;
  return String(created._id || created.id || "");
}

function sellerKind(owner: any) {
  const raw = fold(owner?.accountType || owner?.sellerType || "");
  if (raw.includes("fund")) return "foundation";
  if (raw.includes("schron") || raw.includes("shelter")) return "shelter";
  if (raw.includes("company")) return "foundation";
  return "private";
}

function sellerName(owner: any) {
  const kind = sellerKind(owner);
  const person = [owner?.firstName, owner?.lastName].filter(Boolean).join(" ");
  return owner?.companyName || person || (kind === "private" ? "Opiekun prywatny" : "Opiekun");
}

function imagesOf(value: any) {
  const list = Array.isArray(value) ? value : [];
  return list
    .map((item) => (typeof item === "string" ? item : item?.url || item?.src || ""))
    .filter((item) => typeof item === "string" && item && item !== "undefined");
}

function uiStatus(pet: any) {
  if (pet.adoptionStatus === "Adopted") return "complete";
  if (pet.status === "Approved" && pet.adoptionStatus === "Pending") return "paused";
  if (pet.status === "Approved") return "active";
  if (pet.status === "Rejected") return "paused";
  if (pet.submitted) return "pending";
  return "draft";
}

function apiStatus(status: unknown) {
  if (status === "complete") return { adoptionStatus: "Adopted", submitted: true };
  if (status === "paused") return { adoptionStatus: "Pending", submitted: true };
  if (status === "active" || status === "pending")
    return { adoptionStatus: "Available", submitted: true };
  return { adoptionStatus: "Available", submitted: false };
}

function stamp(value: unknown) {
  const time = new Date(value as string).getTime();
  return Number.isFinite(time) ? time : Date.now();
}

function day(value: unknown) {
  if (!value) return "";
  const date = new Date(value as string);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  return date.toISOString().slice(0, 10);
}

export function mapPet(pet: any, owner: any = null) {
  const embedded = pet.createdBy && typeof pet.createdBy === "object" ? pet.createdBy : null;
  const person = owner || embedded || {};
  const images = imagesOf(pet.images);
  const kind = sellerKind(person);
  return {
    id: String(pet._id || pet.id),
    ownerId: ownerIdOf(pet),
    kind: "adoption",
    name: pet.name || pet.title || "Zwierzak",
    breed: pet.breed || pet.species || "Zwierzę",
    species: speciesId(pet.species),
    images,
    photo: images[0] || "",
    age: pet.ageMonths ?? (typeof pet.age === "number" ? pet.age : null),
    sex: sexLabel(pet.gender || pet.sex),
    city: pet.location?.city || pet.city || person.city || "",
    region: pet.location?.region || pet.region || "",
    description: pet.description || "",
    tags: [...(pet.personality || []), ...(pet.healthStatus || [])].filter(Boolean),
    seller: kind,
    sellerName: pet.shelter?.name || sellerName(person),
    ownerName: sellerName(person),
    ownerAvatar: person.image || person.profilePicture || "",
    ownerBio: person.description || "",
    phone: person.phoneNumbers?.[0] || person.phoneNumber || pet.shelter?.contactPhone || "",
    status: uiStatus(pet),
    createdAt: stamp(pet.createdAt),
    updatedAt: stamp(pet.updatedAt || pet.createdAt),
  };
}

function mapReport(entry: any) {
  const images = imagesOf(entry.images);
  const type = fold(entry.type) === "found" ? "found" : "missing";
  const status =
    entry.status === "Resolved" ? "complete" : entry.status === "Archived" ? "draft" : "active";
  return {
    id: String(entry._id || entry.id),
    ownerId: String(entry.reporterId?._id || entry.reporterId || ""),
    kind: type,
    type,
    name: entry.title || entry.name || "Zwierzę",
    breed: entry.breed || "",
    species: speciesId(entry.species),
    images,
    photo: images[0] || "",
    city: entry.location?.city || "",
    region: entry.location?.region || "",
    area: entry.location?.area || "",
    description: entry.description || "",
    date: day(entry.dateLostOrFound || entry.date),
    phone: entry.contactPhone || "",
    status,
    createdAt: stamp(entry.createdAt),
    updatedAt: stamp(entry.updatedAt || entry.createdAt),
  };
}

async function ownerOf(pet: any, token?: string | null) {
  const created = pet?.createdBy;
  if (created && typeof created === "object") return created;
  const id = ownerIdOf(pet);
  if (!id) return null;
  try {
    return await call("/users/public/" + encodeURIComponent(id), { token });
  } catch {
    return null;
  }
}

async function ownersFor(pets: any[]) {
  const ids = [...new Set(pets.map(ownerIdOf).filter(Boolean))];
  const entries = await Promise.all(
    ids.map(async (id) => {
      try {
        return [id, await call("/users/public/" + encodeURIComponent(id))] as const;
      } catch {
        return [id, null] as const;
      }
    }),
  );
  return new Map(entries);
}

export async function publicListings(kind = "adoption") {
  if (kind === "missing" || kind === "found" || kind === "all") {
    const rows = await call("/lost-found");
    return (Array.isArray(rows) ? rows : [])
      .map(mapReport)
      .filter((item) => item.status === "active" && (kind === "all" || item.type === kind));
  }
  const pets = await call("/pets");
  const list = (Array.isArray(pets) ? pets : []).filter(
    (pet) => pet.type !== "food_donation" && (!pet.adoptionStatus || pet.adoptionStatus === "Available"),
  );
  const owners = await ownersFor(list);
  return list.map((pet) => mapPet(pet, owners.get(ownerIdOf(pet)) || pet.createdBy));
}

export async function getListing(id: string) {
  if (!id) return null;
  try {
    const pet = await call("/pets/" + encodeURIComponent(id));
    return mapPet(pet, await ownerOf(pet));
  } catch (error: any) {
    if (error.status !== 404) return null;
  }
  try {
    return mapReport(await call("/lost-found/" + encodeURIComponent(id)));
  } catch {
    return null;
  }
}

function profileFrom(user: any) {
  const type =
    user.accountType || (user.sellerType === "company" ? "Fundacja" : "Prywatny opiekun");
  const org = type === "Fundacja" || type === "Schronisko";
  const person = [user.firstName, user.lastName].filter(Boolean).join(" ");
  return {
    id: String(user._id || user.id),
    email: user.email || "",
    name: (org ? user.companyName : "") || person || user.companyName || "Moje konto",
    city: user.city || "",
    type,
    bio: user.description || "",
    phone: (Array.isArray(user.phoneNumbers) ? user.phoneNumbers[0] : "") || user.phoneNumber || "",
    avatar: user.image || user.profilePicture || "",
    contactMessages: user.contactMessages !== false,
    contactPhone: !!user.contactPhone,
  };
}

function profilePayload(data: any) {
  const type = [
    "Prywatny opiekun",
    "Fundacja",
    "Schronisko",
    "Dom tymczasowy",
  ].includes(data.type)
    ? data.type
    : "Prywatny opiekun";
  const org = type === "Fundacja" || type === "Schronisko";
  const name = String(data.name || "").trim();
  return {
    firstName: name,
    lastName: "",
    companyName: org ? name : "",
    sellerType: org ? "company" : "private",
    accountType: type,
    description: data.bio || "",
    city: data.city || "",
    phoneNumbers: data.phone ? [data.phone] : [],
    image: data.avatar || "",
    profilePicture: data.avatar || "",
    contactMessages: data.contactMessages !== false,
    contactPhone: !!data.contactPhone,
  };
}

function userIdFromToken(token: string) {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString(),
    );
    return String(payload.userId || "");
  } catch {
    return "";
  }
}

async function sessionUser(token: string) {
  try {
    return profileFrom(await call("/users/me", { token }));
  } catch (error: any) {
    const id = userIdFromToken(token);
    if (!id || error.status === 401) throw error;
    return profileFrom(await call("/users/" + encodeURIComponent(id), { token }));
  }
}

export async function getUser(request: Request) {
  const token = tokenFrom(request);
  if (!token) return null;
  try {
    const profile = await sessionUser(token);
    return { ...profile, profile: JSON.stringify(profile) };
  } catch {
    return null;
  }
}

function petPayload(data: any, status: string) {
  const flags = apiStatus(status);
  const name = String(data.name || "").trim() || speciesToApi(data.species);
  return {
    name,
    title: name,
    description: String(data.description || "").trim() || "Szkic ogłoszenia.",
    species: speciesToApi(data.species),
    breed: data.breed || "",
    ageMonths: data.age === "" || data.age == null ? undefined : Number(data.age),
    gender: sexToApi(data.sex),
    images: imagesOf(data.images),
    city: data.city || "",
    region: data.region || "",
    ...flags,
  };
}

function reportPayload(data: any, status: string) {
  return {
    type: data.type === "found" || data.kind === "found" ? "Found" : "Lost",
    title: String(data.name || "").trim() || "Zwierzę",
    description: String(data.description || "").trim() || "Szkic zgłoszenia.",
    species: speciesToApi(data.species),
    breed: data.breed || "",
    gender: sexToApi(data.sex),
    images: imagesOf(data.images),
    dateLostOrFound: data.date || new Date().toISOString().slice(0, 10),
    contactPhone: data.phone || "",
    status: status === "draft" ? "Archived" : status === "complete" ? "Resolved" : "Active",
    location: {
      type: "Point",
      coordinates: [21.01178, 52.22977],
      city: data.city || "",
      region: data.region || "",
      area: data.area || "",
    },
  };
}

function isReport(data: any) {
  return data?.type === "missing" || data?.type === "found" || data?.kind === "missing" || data?.kind === "found";
}

async function savePet(token: string, data: any, id?: string) {
  const status = data.status || "draft";
  if (isReport(data)) {
    const payload = reportPayload(data, status);
    const saved = id
      ? await call("/lost-found/" + encodeURIComponent(id), { method: "PUT", token, body: payload })
      : await call("/lost-found", { method: "POST", token, body: payload });
    return mapReport(saved);
  }
  const payload = petPayload(data, status);
  const saved = id
    ? await call("/pets/" + encodeURIComponent(id), { method: "PUT", token, body: payload })
    : await call("/pets", { method: "POST", token, body: payload });
  const pet = saved.pet || saved;
  return mapPet(pet, await ownerOf(pet, token));
}

async function ensureUploads() {
  db().exec(
    "CREATE TABLE IF NOT EXISTS pawfect_uploads (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, mime TEXT NOT NULL, conversation_id TEXT)",
  );
}

function mapChat(chat: any, userId: string) {
  const participants = Array.isArray(chat.participants) ? chat.participants : [];
  const other = participants.find((person: any) => String(person.id || person) !== String(userId)) || {};
  const pet = chat.petId && typeof chat.petId === "object" ? chat.petId : {};
  const report = chat.lostFoundId && typeof chat.lostFoundId === "object" ? chat.lostFoundId : {};
  const subject = pet._id ? pet : report;
  const unreadMap = chat.unreadCounts || {};
  const unread = Number(unreadMap[userId] || unreadMap.get?.(userId) || 0);
  const photo = imagesOf(subject.images)[0] || "";
  const title = subject.name || subject.title || "Zwierzak";
  const owner = String(pet.createdBy || report.reporterId || "");
  return {
    id: String(chat._id || chat.id),
    aliases: [String(chat._id || chat.id)],
    accountId: String(other.id || ""),
    listingId: String(subject._id || chat.petId || chat.lostFoundId || ""),
    name: [other.firstName, other.lastName].filter(Boolean).join(" ") || other.email || "Opiekun",
    avatar: other.image || "",
    pet: title,
    breed: subject.breed || "",
    photo,
    city: subject.location?.city || "",
    role: owner === String(userId) ? "W sprawie: " + title : "Opiekun zwierzaka",
    lastMessage: chat.lastMessage?.content || "",
    updatedAt: stamp(chat.lastMessage?.timestamp || chat.createdAt),
    unread,
    listingStatus: pet.status === "Approved" || report.status === "Active" ? "active" : "draft",
  };
}

function mapMessage(message: any, userId: string, listing: any) {
  const image = message.attachments?.[0]?.url || message.image || "";
  return {
    id: String(message._id || message.id),
    text: message.content || message.text || "",
    image,
    outgoing: String(message.sender?._id || message.sender) === String(userId),
    createdAt: message.createdAt || Date.now(),
    readAt: Array.isArray(message.seenBy) && message.seenBy.length ? message.seenBy[0] : null,
    listing: {
      id: listing?.id || "",
      name: listing?.name || "Zwierzak",
      photo: listing?.photo || "",
      status: listing?.status || "active",
    },
  };
}

async function readJson(request: Request) {
  const raw = await request.text();
  if (raw.length > 2_000_000) fail("Za dużo danych.", 413);
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    fail("Nieprawidłowe dane.");
  }
}

export async function api(request: Request) {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "").slice(4);
    const method = request.method;
    if (!["GET", "HEAD"].includes(method)) {
      const origin = request.headers.get("origin");
      if (origin && origin !== requestOrigin(request)) fail("Niedozwolone żądanie.", 403);
    }
    const token = tokenFrom(request) || null;

    if (path === "/auth/me" && method === "GET") {
      if (!token) return json({ user: null });
      try {
        return json({ user: await sessionUser(token) });
      } catch {
        return json({ user: null });
      }
    }

    if ((path === "/auth/signup" || path === "/auth/login") && method === "POST") {
      const data = await readJson(request);
      const email = String(data.email || "").trim().toLowerCase();
      const password = typeof data.password === "string" ? data.password : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6)
        fail("Wpisz poprawny e-mail i hasło (minimum 6 znaków).");
      let auth: any;
      if (path.endsWith("login")) {
        auth = await call("/auth/signin", { method: "POST", body: { email, password } });
        if (auth.user?.email && auth.user.isEmailVerified === false) {
          const userId = String(auth.user.id || auth.user._id || "");
          if (userId) {
            try {
              await call("/auth/resend-otp", { method: "POST", body: { userId } });
            } catch {
              /* keep the code that was already sent */
            }
          }
          return json({ requiresOTP: true, userId, email });
        }
      } else {
        const name = String(data.name || "").trim();
        if (name.length < 2) fail("Wpisz imię lub nazwę (co najmniej 2 znaki).");
        auth = await call("/auth/signup", {
          method: "POST",
          body: {
            email,
            password,
            firstName: name,
            lastName: "",
            termsAccepted: true,
            termsVersion: "v1",
          },
        });
        if (auth.requiresOTP) {
          return json({
            requiresOTP: true,
            userId: String(auth.userId || ""),
            email,
          });
        }
        if (auth.token) {
          await call("/users/profile", {
            method: "PUT",
            token: auth.token,
            body: profilePayload({ name, type: data.type, city: "", bio: "", phone: "" }),
          });
        }
      }
      if (!auth.token) fail("Nie udało się zalogować.", 401);
      const user = await sessionUser(auth.token);
      return json({ user }, 200, { "Set-Cookie": cookie(auth.token, request) });
    }

    if (path === "/auth/verify-otp" && method === "POST") {
      const data = await readJson(request);
      const otp = String(data.otp || "").replace(/\D/g, "");
      if (!data.userId || otp.length !== 6) fail("Wpisz 6-cyfrowy kod z e-maila.");
      const auth = await call("/auth/verify-otp", {
        method: "POST",
        body: { userId: data.userId, otp },
      });
      if (!auth.token) fail("Nie udało się potwierdzić kodu.", 400);
      if (String(data.name || "").trim().length >= 2) {
        try {
          await call("/users/profile", {
            method: "PUT",
            token: auth.token,
            body: profilePayload({ name: data.name, type: data.type, city: "", bio: "", phone: "" }),
          });
        } catch {
          /* account is verified; profile can be finished in the dashboard */
        }
      }
      const user = await sessionUser(auth.token);
      return json({ user }, 200, { "Set-Cookie": cookie(auth.token, request) });
    }

    if (path === "/auth/resend-otp" && method === "POST") {
      const data = await readJson(request);
      if (!data.userId) fail("Brak konta do wysłania kodu.");
      await call("/auth/resend-otp", { method: "POST", body: { userId: data.userId } });
      return json({ ok: true });
    }

    if (path === "/auth/logout" && method === "POST") {
      return json({ ok: true }, 200, { "Set-Cookie": clearCookie(request) });
    }

    const uploadMatch = path.match(/^\/uploads\/([a-f0-9-]{36})$/);
    if (uploadMatch && method === "GET") {
      await ensureUploads();
      const record = await db()
        .prepare("SELECT * FROM pawfect_uploads WHERE id=?")
        .bind(uploadMatch[1])
        .first<any>();
      if (!record) fail("Nie znaleziono zdjęcia.", 404);
      if (record.conversation_id) {
        if (!token) fail("Zaloguj się, aby kontynuować.", 401);
        if (record.owner_id !== (await sessionUser(token)).id) {
          await call("/chat/" + encodeURIComponent(record.conversation_id) + "/messages", { token });
        }
      }
      const object = await bucket().get(record.id);
      if (!object) fail("Nie znaleziono zdjęcia.", 404);
      return new Response(object.body, {
        headers: {
          "Content-Type": record.mime,
          "Cache-Control": record.conversation_id ? "private,no-store" : "public,max-age=86400",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    if (path === "/listings" && method === "GET") {
      const kind = url.searchParams.get("kind") || "adoption";
      if (kind === "missing" || kind === "found" || kind === "all") {
        return json({ listings: await publicListings(kind) });
      }
      return json({ listings: await publicListings("adoption") });
    }

    const listingMatch = path.match(/^\/listings\/([a-z0-9-]+)$/);
    if (listingMatch && method === "GET") {
      let pet: any = null;
      try {
        pet = await call("/pets/" + encodeURIComponent(listingMatch[1]), { token });
      } catch (error: any) {
        if (error.status !== 404) throw error;
      }
      if (pet) return json({ listing: mapPet(pet, await ownerOf(pet, token)) });
      const report = await call("/lost-found/" + encodeURIComponent(listingMatch[1]), { token });
      return json({ listing: mapReport(report) });
    }

    if (!token) fail("Zaloguj się, aby kontynuować.", 401);
    const me = await sessionUser(token);

    if (path === "/dashboard" && method === "GET") {
      const [pets, reports, chats, user] = await Promise.all([
        call("/pets/my-pets/all", { token }),
        call("/lost-found/user/all", { token }),
        call("/chat/my-chats", { token }),
        call("/users/me", { token }),
      ]);
      const petList = Array.isArray(pets) ? pets : [];
      return json({
        profile: profileFrom(user),
        listings: petList.map((pet) => mapPet(pet, user)),
        reports: (Array.isArray(reports) ? reports : []).map(mapReport),
        conversations: (Array.isArray(chats) ? chats : []).map((chat) => mapChat(chat, me.id)),
        favorites: (user.savedPets || []).map(String),
        donations: Array.isArray(user.carePlans) ? user.carePlans : [],
      });
    }

    if (path === "/profile" && method === "PATCH") {
      const data = await readJson(request);
      if (String(data.name || "").trim().length < 2) fail("Wpisz swoje imię.");
      const updated = await call("/users/profile", {
        method: "PUT",
        token,
        body: profilePayload({ ...me, ...data }),
      });
      return json({ profile: profileFrom(updated.user || updated) });
    }

    if (path === "/auth/password" && method === "POST") {
      const data = await readJson(request);
      await call("/auth/change-password", {
        method: "PUT",
        token,
        body: { currentPassword: data.currentPassword, newPassword: data.password },
      });
      return json({ user: me }, 200, { "Set-Cookie": cookie(token, request) });
    }

    if (path === "/listings" && method === "POST") {
      return json({ listing: await savePet(token, await readJson(request)) }, 201);
    }
    if (listingMatch && method === "PATCH") {
      return json({ listing: await savePet(token, await readJson(request), listingMatch[1]) });
    }
    if (listingMatch && method === "DELETE") {
      try {
        await call("/pets/" + encodeURIComponent(listingMatch[1]), { method: "DELETE", token });
      } catch (error: any) {
        if (error.status !== 404) throw error;
        await call("/lost-found/" + encodeURIComponent(listingMatch[1]), { method: "DELETE", token });
      }
      return json({ ok: true });
    }

    if (path === "/uploads" && method === "POST") {
      const form = await request.formData();
      const file = form.get("file");
      const conversationId = String(form.get("conversationId") || "");
      if (!(file instanceof File) || file.size > 10 * 1024 * 1024 || file.size < 12)
        fail("Wybierz zdjęcie do 10 MB.", 400);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mime =
        bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
          ? "image/jpeg"
          : bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71
            ? "image/png"
            : bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70
              ? "image/webp"
              : "";
      if (!mime) fail("Wybierz zdjęcie JPG, PNG lub WebP.", 400);
      if (conversationId) {
        await call("/chat/" + encodeURIComponent(conversationId) + "/messages", { token });
      }
      const outbound = new FormData();
      outbound.set("file", new File([bytes], file.name || "photo.jpg", { type: mime }));
      let response: Response;
      try {
        response = await fetch(apiBase() + "/media", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: outbound,
          cache: "no-store",
        });
      } catch {
        fail("Serwer ogłoszeń jest niedostępny. Uruchom backend i spróbuj ponownie.", 503);
      }
      const uploaded = await response.json().catch(() => ({}));
      if (!response.ok || !uploaded.url)
        fail(uploaded.message || uploaded.error || "Nie udało się zapisać zdjęcia.", response.status || 502);
      return json({ url: uploaded.url }, 201);
    }

    if (path === "/favorites" && method === "GET") {
      const user = await call("/users/me", { token });
      return json({ favorites: (user.savedPets || []).map(String) });
    }
    if (path === "/favorites" && method === "POST") {
      const data = await readJson(request);
      await call("/users/saved-pets", {
        method: "POST",
        token,
        body: { petId: data.listingId, saved: data.saved !== false },
      });
      return json({ ok: true });
    }

    if (path === "/conversations" && method === "GET") {
      const chats = await call("/chat/my-chats", { token });
      return json({
        conversations: (Array.isArray(chats) ? chats : []).map((chat) => mapChat(chat, me.id)),
      });
    }
    if (path === "/conversations" && method === "POST") {
      const data = await readJson(request);
      const listingId = String(data.listingId || "");
      let pet: any = null;
      try {
        pet = await call("/pets/" + encodeURIComponent(listingId), { token });
      } catch (error: any) {
        if (error.status !== 404) throw error;
      }
      if (pet) {
        const ownerId = ownerIdOf(pet);
        if (!ownerId) fail("Ogłoszenie nie jest dostępne.", 404);
        if (ownerId === me.id)
          fail("To Twoje ogłoszenie. Rozmowy z zainteresowanymi znajdziesz w Wiadomościach.");
        const chat = await call("/chat/create", {
          method: "POST",
          token,
          body: { petId: String(pet._id), ownerId },
        });
        const mapped = mapPet(pet, await ownerOf(pet, token));
        return json({
          conversation: { ...mapChat({ ...chat, petId: pet }, me.id), id: String(chat._id), listingId: mapped.id },
        });
      }
      const report = await call("/lost-found/" + encodeURIComponent(listingId), { token });
      const ownerId = String(report.reporterId?._id || report.reporterId || "");
      if (!ownerId) fail("Ogłoszenie nie jest dostępne.", 404);
      if (ownerId === me.id)
        fail("To Twoje ogłoszenie. Rozmowy z zainteresowanymi znajdziesz w Wiadomościach.");
      const chat = await call("/chat/create", {
        method: "POST",
        token,
        body: { lostFoundId: String(report._id), ownerId },
      });
      const mapped = mapReport(report);
      return json({
        conversation: { ...mapChat({ ...chat, lostFoundId: report }, me.id), id: String(chat._id), listingId: mapped.id },
      });
    }

    const messagesMatch = path.match(/^\/conversations\/([a-z0-9-]+)\/messages$/);
    if (messagesMatch && method === "GET") {
      const chatId = messagesMatch[1];
      const [messages, chats] = await Promise.all([
        call("/chat/" + encodeURIComponent(chatId) + "/messages", { token }),
        call("/chat/my-chats", { token }),
      ]);
      const chat = (Array.isArray(chats) ? chats : []).find((item) => String(item._id) === chatId);
      const petId = chat?.petId?._id || (chat?.petId && typeof chat.petId !== "object" ? chat.petId : null);
      const report = chat?.lostFoundId && typeof chat.lostFoundId === "object" ? chat.lostFoundId : null;
      const reportId = report?._id || chat?.lostFoundId;
      let listing: any = null;
      if (petId) {
        try {
          listing = mapPet(await call("/pets/" + encodeURIComponent(String(petId)), { token }));
        } catch {
          listing = null;
        }
      } else if (report) {
        listing = mapReport(report);
      } else if (reportId) {
        try {
          listing = mapReport(await call("/lost-found/" + encodeURIComponent(String(reportId)), { token }));
        } catch {
          listing = null;
        }
      }
      return json({
        conversationId: chatId,
        messages: (Array.isArray(messages) ? messages : []).map((message) =>
          mapMessage(message, me.id, listing),
        ),
      });
    }
    if (messagesMatch && method === "POST") {
      const data = await readJson(request);
      const text = String(data.text || "").trim();
      const image = String(data.image || "");
      if (!text && !image) fail("Wpisz wiadomość.");
      const message = await call("/chat/" + encodeURIComponent(messagesMatch[1]) + "/messages", {
        method: "POST",
        token,
        body: { content: text, image },
      });
      let listing: any = null;
      if (data.listingId) {
        try {
          listing = mapPet(await call("/pets/" + encodeURIComponent(String(data.listingId)), { token }));
        } catch {
          listing = null;
        }
      }
      return json({ message: mapMessage(message, me.id, listing) }, 201);
    }

    if (path === "/donations" && method === "POST") {
      const data = await readJson(request);
      const saved = await call("/users/care-plans", { method: "POST", token, body: data });
      return json(saved);
    }
    if (path.startsWith("/donations/") && method === "DELETE") {
      await call("/users/care-plans/" + encodeURIComponent(path.split("/")[2]), {
        method: "DELETE",
        token,
      });
      return json({ ok: true });
    }

    return json({ error: "Nie znaleziono." }, 404);
  } catch (error: any) {
    if (!error.status) console.error("Pawfect request failed", error?.message);
    return json(
      {
        error: error.status
          ? error.message
          : "Nie udało się wykonać operacji. Sprawdź, czy backend działa.",
      },
      error.status || 500,
    );
  }
}
