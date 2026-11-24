import { getStorage } from "./storage";
const db = () => getStorage().DB;
const bucket = () => getStorage().BUCKET;
function requestOrigin(request: Request) {
  if (process.env.APP_ORIGIN) return new URL(process.env.APP_ORIGIN).origin;
  const url = new URL(request.url);
  url.host = request.headers.get("host") || url.host;
  if (process.env.TRUST_PROXY_HEADERS === "true") {
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    if (protocol === "https" || protocol === "http") url.protocol = protocol+":";
  }
  return url.origin;
}
const now = () => Date.now();
const uid = () => crypto.randomUUID();
const clean = (v: any, max = 500) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";
const parse = (v: string) => {
  try {
    return JSON.parse(v);
  } catch {
    return {};
  }
};
const json = (value: any, status = 200, headers: Record<string, string> = {}) =>
  Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
function fail(message: string, status = 400): never {
  throw Object.assign(new Error(message), { status });
}
const hex = (bytes: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(bytes))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
const digest = async (value: string) =>
  hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
async function hash(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: new TextEncoder().encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
}
function equal(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
async function body(request: Request) {
  if (Number(request.headers.get("content-length")) > 200000)
    fail("Za dużo danych.", 413);
  const raw = await request.text();
  if (raw.length > 200000) fail("Za dużo danych.", 413);
  try {
    return JSON.parse(raw);
  } catch {
    fail("Nieprawidłowe dane.");
  }
}
async function rate(key: string, limit: number, minutes = 15) {
  const slot = Math.floor(now() / (minutes * 60000));
  const id = await digest(key + ":" + slot);
  await db()
    .prepare(
      "INSERT INTO rate_limits (id,count,expires_at) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1",
    )
    .bind(id, (slot + 1) * minutes * 60000)
    .run();
  const row = await db()
    .prepare("SELECT count FROM rate_limits WHERE id=?")
    .bind(id)
    .first<any>();
  if (row.count > limit)
    fail("Zbyt wiele prób. Spróbuj ponownie za chwilę.", 429);
}
export async function getUser(request: Request) {
  const token = request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)rafraf_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) return null;
  return db()
    .prepare(
      "SELECT u.* FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=? AND s.expires_at>?",
    )
    .bind(await digest(token), now())
    .first<any>();
}
const publicUser = (user: any) => ({
  id: user.id,
  email: user.email,
  ...parse(user.profile),
});
async function requireUser(request: Request) {
  const u = await getUser(request);
  if (!u) fail("Zaloguj się, aby kontynuować.", 401);
  return u;
}
async function session(user: any, request: Request) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await db()
    .prepare("INSERT INTO sessions (token,user_id,expires_at) VALUES (?,?,?)")
    .bind(await digest(token), user.id, now() + 30 * 86400000)
    .run();
  return json({ user: publicUser(user) }, 200, {
    "Set-Cookie": `rafraf_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${requestOrigin(request).startsWith("https:") ? "; Secure" : ""}`,
  });
}
function profileData(data: any, current: any = {}) {
  return {
    ...current,
    name: clean(data.name ?? current.name, 100),
    city: clean(data.city ?? current.city, 150),
    type: [
      "Prywatny opiekun",
      "Fundacja",
      "Schronisko",
      "Dom tymczasowy",
    ].includes(data.type)
      ? data.type
      : current.type || "Prywatny opiekun",
    bio: clean(data.bio ?? current.bio, 2000),
    phone: clean(data.phone ?? current.phone, 30),
    avatar: clean(data.avatar ?? current.avatar, 200),
    contactMessages: data.contactMessages ?? current.contactMessages ?? true,
    contactPhone: data.contactPhone ?? current.contactPhone ?? false,
  };
}
export function listingData(row: any) {
  const data = parse(row.data);
  const owner = parse(row.owner_profile || "{}");
  return {
    ...data,
    id: row.id,
    ownerId: row.owner_id,
    kind: row.kind,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images: data.images || [],
    photo: data.images?.[0] || "",
    seller: "private",
    sellerName: owner.name || "Opiekun",
    ownerName: owner.name || "Opiekun",
    ownerAvatar: owner.avatar || "",
    ownerBio: owner.bio || "",
    phone: owner.phone || data.phone || "",
    region: data.region || "",
  };
}
export async function publicListings(kind = "adoption") {
  const result = await db()
    .prepare(
      "SELECT l.*,u.profile AS owner_profile FROM listings l JOIN users u ON u.id=l.owner_id WHERE l.status=? AND l.kind=? ORDER BY l.updated_at DESC",
    )
    .bind("active", kind)
    .all();
  return result.results.map(listingData);
}
export async function getListing(id: string) {
  let row = await db()
    .prepare(
      "SELECT l.*,u.profile AS owner_profile FROM listings l JOIN users u ON u.id=l.owner_id WHERE l.id=?",
    )
    .bind(id)
    .first();
  if (
    !row &&
    [
      "burek",
      "luna",
      "max",
      "mila",
      "reksio",
      "kicia",
      "hill",
      "fafik",
    ].includes(id)
  )
    row = await db()
      .prepare(
        "SELECT l.*,u.profile AS owner_profile FROM listings l JOIN users u ON u.id=l.owner_id WHERE lower(json_extract(l.data,'$.name'))=? ORDER BY l.created_at LIMIT 1",
      )
      .bind(id)
      .first();
  return row ? listingData(row) : null;
}
async function assertImages(images: any, userId: string) {
  if (!Array.isArray(images) || images.length > 10)
    fail("Dodaj maksymalnie 10 zdjęć.");
  const accepted = [];
  for (const source of images) {
    const value = clean(source, 200);
    if (
      /^\/?assets\/pet-(burek|luna|max|mila|reksio|kicia|hill|fafik)(-gallery)?\.(jpg|webp)$/.test(
        value,
      )
    ) {
      accepted.push("/" + value.replace(/^\//, ""));
      continue;
    }
    const id = value.match(/^\/api\/uploads\/([a-f0-9-]{36})$/)?.[1];
    if (!id) fail("Nieprawidłowe zdjęcie.");
    const upload = await db()
      .prepare(
        "SELECT id FROM uploads WHERE id=? AND owner_id=? AND conversation_id IS NULL",
      )
      .bind(id, userId)
      .first();
    if (!upload) fail("Nie masz dostępu do tego zdjęcia.", 403);
    accepted.push(value);
  }
  return accepted;
}
async function saveListing(data: any, user: any, id?: string) {
  const old = id
    ? await db()
        .prepare(
          "SELECT * FROM listings WHERE id=? AND owner_id=? AND status<>?",
        )
        .bind(id, user.id, "deleted")
        .first<any>()
    : null;
  if (id && !old) fail("Nie znaleziono ogłoszenia.", 404);
  const merged = { ...(old ? parse(old.data) : {}), ...data };
  const kind =
    old?.kind === "adoption"
      ? "adoption"
      : ["missing", "found"].includes(data.type)
        ? data.type
        : old?.kind || "adoption";
  const status = ["active", "draft", "paused", "complete"].includes(data.status)
    ? data.status
    : old?.status || "draft";
  const images = await assertImages(merged.images || [], user.id);
  const profile = parse(user.profile);
  const item = {
    name: clean(merged.name, 100),
    species: ["dog", "cat", "small", "bird", "other", "rabbit"].includes(
      merged.species,
    )
      ? merged.species
      : "other",
    breed: clean(merged.breed, 120),
    age: merged.age === "" || merged.age == null ? null : Number(merged.age),
    ageKnown: merged.age !== null && merged.age !== "",
    sex: ["Samiec", "Samica"].includes(merged.sex) ? merged.sex : "",
    city: clean(merged.city || profile.city, 150),
    locationSource: merged.locationSource === "manual" ? "manual" : "profile",
    region: clean(merged.region, 100),
    description: clean(merged.description, 5000),
    images,
    tags: Array.isArray(merged.tags)
      ? merged.tags.slice(0, 8).map((x: any) => clean(x, 50))
      : [],
    type: kind === "adoption" ? undefined : kind,
    date: clean(merged.date, 10),
    area: clean(merged.area, 150),
    phone: clean(merged.phone || profile.phone, 30),
  };
  if (
    item.age !== null &&
    (!Number.isInteger(item.age) || item.age < 0 || item.age > 600)
  )
    fail("Wpisz poprawny wiek.");
  if (
    status === "active" &&
    (!item.name ||
      !item.city ||
      item.description.length < 20 ||
      !images.length ||
      (kind === "adoption" && !item.sex))
  )
    fail(
      "Uzupełnij nazwę, lokalizację, opis, płeć i zdjęcie przed publikacją.",
    );
  const listingId = id || uid();
  if (old)
    await db()
      .prepare(
        "UPDATE listings SET kind=?,status=?,data=?,updated_at=? WHERE id=? AND owner_id=?",
      )
      .bind(kind, status, JSON.stringify(item), now(), listingId, user.id)
      .run();
  else
    await db()
      .prepare(
        "INSERT INTO listings (id,owner_id,kind,status,data,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      )
      .bind(
        listingId,
        user.id,
        kind,
        status,
        JSON.stringify(item),
        now(),
        now(),
      )
      .run();
  return getListing(listingId);
}
async function member(id: string, userId: string) {
  const row = await db()
    .prepare(
      "SELECT * FROM conversations WHERE id=? AND (buyer_id=? OR seller_id=?)",
    )
    .bind(id, userId, userId)
    .first<any>();
  if (!row) fail("Nie znaleziono rozmowy.", 404);
  return row;
}
const pairWhere =
  "((buyer_id=? AND seller_id=?) OR (buyer_id=? AND seller_id=?))";
const pairValues = (chat: any) => [
  chat.buyer_id,
  chat.seller_id,
  chat.seller_id,
  chat.buyer_id,
];
async function canonicalChat(chat: any) {
  return db()
    .prepare(
      "SELECT * FROM conversations WHERE " +
        pairWhere +
        " ORDER BY created_at,id LIMIT 1",
    )
    .bind(...pairValues(chat))
    .first<any>();
}
async function pairId(first: string, second: string) {
  const value = await digest(JSON.stringify([first, second].sort()));
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-8${value.slice(13, 16)}-a${value.slice(17, 20)}-${value.slice(20, 32)}`;
}
function messageData(m: any, userId: string) {
  const listing = parse(m.listing_data || "{}");
  return {
    id: m.id,
    text: m.body,
    image: m.image,
    outgoing: m.sender_id === userId,
    createdAt: m.created_at,
    readAt: m.read_at,
    listing: {
      id: m.context_listing_id,
      name: listing.name || "Zwierzak",
      photo: listing.images?.[0] || "",
      status: m.listing_status,
    },
  };
}
async function chatList(userId: string) {
  const rows = await db()
    .prepare(
      `SELECT c.*,u.id AS other_id,u.profile AS other_profile,m.id AS last_message_id,m.body AS last_message,m.image AS last_image,m.created_at AS last_message_at,l.id AS context_listing_id,l.owner_id AS listing_owner_id,l.data AS listing_data,l.status AS listing_status,(SELECT COUNT(*) FROM messages WHERE conversation_id=c.id AND sender_id<>? AND read_at IS NULL) AS unread FROM conversations c JOIN users u ON u.id=CASE WHEN c.buyer_id=? THEN c.seller_id ELSE c.buyer_id END LEFT JOIN messages m ON m.id=(SELECT id FROM messages WHERE conversation_id=c.id ORDER BY created_at DESC,id DESC LIMIT 1) JOIN listings l ON l.id=COALESCE(m.listing_id,c.listing_id) WHERE c.buyer_id=? OR c.seller_id=? ORDER BY c.created_at,c.id`,
    )
    .bind(userId, userId, userId, userId)
    .all<any>();
  const groups = new Map<string, any>();
  for (const row of rows.results) {
    let group = groups.get(row.other_id);
    if (!group) {
      group = { id: row.id, aliases: [], unread: 0, latest: row };
      groups.set(row.other_id, group);
    }
    group.aliases.push(row.id);
    group.unread += Number(row.unread);
    const latest = group.latest;
    if (
      (row.last_message_id && !latest.last_message_id) ||
      (!!row.last_message_id === !!latest.last_message_id &&
        ((row.last_message_at || row.updated_at) >
          (latest.last_message_at || latest.updated_at) ||
          ((row.last_message_at || row.updated_at) ===
            (latest.last_message_at || latest.updated_at) &&
            String(row.last_message_id || row.id) >
              String(latest.last_message_id || latest.id))))
    )
      group.latest = row;
  }
  return [...groups.values()]
    .map((group) => {
      const r = group.latest,
        p = parse(r.other_profile),
        l = parse(r.listing_data);
      return {
        id: group.id,
        aliases: group.aliases,
        accountId: r.other_id,
        listingId: r.context_listing_id,
        name: p.name || "Opiekun",
        avatar: p.avatar || "",
        pet: l.name,
        breed: l.breed,
        photo: l.images?.[0] || "",
        city: l.city,
        role:
          r.listing_owner_id === userId
            ? "W sprawie: " + l.name
            : "Opiekun zwierzaka",
        lastMessage: r.last_message || (r.last_image ? "Zdjęcie" : ""),
        updatedAt: r.last_message_at || r.updated_at,
        unread: group.unread,
        listingStatus: r.listing_status,
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id));
}
export async function api(request: Request) {
  try {
    const url = new URL(request.url),
      path = url.pathname.replace(/\/$/, "").slice(4),
      method = request.method;
    if (!["GET", "HEAD"].includes(method)) {
      const origin = request.headers.get("origin");
      if (origin && origin !== requestOrigin(request)) fail("Niedozwolone żądanie.", 403);
      if (request.headers.get("sec-fetch-site") === "cross-site")
        fail("Niedozwolone żądanie.", 403);
    }
    const ip =
      process.env.TRUST_PROXY_HEADERS === "true"
        ? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "local"
        : "local";
    if (path === "/auth/me" && method === "GET") {
      const user = await getUser(request);
      return json({ user: user ? publicUser(user) : null });
    }
    if (
      (path === "/auth/signup" || path === "/auth/login") &&
      method === "POST"
    ) {
      await rate("auth:" + ip, 30);
      const data = await body(request);
      const email = clean(data.email, 254).toLowerCase(),
        password = typeof data.password === "string" ? data.password : "";
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        password.length < 8 ||
        password.length > 128
      )
        fail("Wpisz poprawny e-mail i hasło (8–128 znaków).");
      await rate("auth-email:" + email, 15);
      await db()
        .prepare("DELETE FROM sessions WHERE expires_at<?")
        .bind(now())
        .run();
      await db()
        .prepare("DELETE FROM rate_limits WHERE expires_at<?")
        .bind(now())
        .run();
      const existing = await db()
        .prepare("SELECT * FROM users WHERE email=?")
        .bind(email)
        .first<any>();
      if (path.endsWith("login")) {
        const computed = await hash(
          password,
          existing?.salt || "rafraf-missing-user-salt",
        );
        if (!existing || !equal(computed, existing.password_hash))
          fail("Nieprawidłowy e-mail lub hasło.", 401);
        return session(existing, request);
      }
      if (existing) fail("Konto z tym adresem już istnieje. Zaloguj się.", 409);
      if (
        data.type !== undefined &&
        ![
          "Prywatny opiekun",
          "Fundacja",
          "Schronisko",
          "Dom tymczasowy",
        ].includes(data.type)
      )
        fail("Wybierz poprawny typ konta.");
      const profile = profileData(data);
      if (profile.name.length < 2)
        fail("Wpisz imię lub nazwę (co najmniej 2 znaki).");
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      const user = {
        id: uid(),
        email,
        password_hash: await hash(password, salt),
        salt,
        profile: JSON.stringify(profile),
      };
      await db()
        .prepare(
          "INSERT INTO users (id,email,password_hash,salt,profile,created_at) VALUES (?,?,?,?,?,?)",
        )
        .bind(user.id, email, user.password_hash, salt, user.profile, now())
        .run();
      return session(user, request);
    }
    if (path === "/auth/logout" && method === "POST") {
      const token = request.headers
        .get("cookie")
        ?.match(/(?:^|;\s*)rafraf_session=([a-f0-9]{64})/)?.[1];
      if (token)
        await db()
          .prepare("DELETE FROM sessions WHERE token=?")
          .bind(await digest(token))
          .run();
      return json({ ok: true }, 200, {
        "Set-Cookie": `rafraf_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${requestOrigin(request).startsWith("https:") ? "; Secure" : ""}`,
      });
    }
    if (path === "/listings" && method === "GET") {
      const kind = url.searchParams.get("kind") || "adoption";
      return json({ listings: await publicListings(kind) });
    }
    const listingMatch = path.match(/^\/listings\/([a-z0-9-]+)$/);
    if (listingMatch && method === "GET") {
      const listing = await getListing(listingMatch[1]);
      if (!listing || listing.status === "deleted")
        fail("Ogłoszenie nie jest dostępne.", 404);
      if (listing.status !== "active") {
        const user = await requireUser(request);
        if (user.id !== listing.ownerId)
          fail("Ogłoszenie nie jest dostępne.", 404);
      }
      return json({ listing });
    }
    const uploadMatch = path.match(/^\/uploads\/([a-f0-9-]{36})$/);
    if (uploadMatch && method === "GET") {
      const record = await db()
        .prepare("SELECT * FROM uploads WHERE id=?")
        .bind(uploadMatch[1])
        .first<any>();
      if (!record) fail("Nie znaleziono zdjęcia.", 404);
      if (record.conversation_id) {
        const u = await requireUser(request);
        await member(record.conversation_id, u.id);
      }
      const object = await bucket().get(record.id);
      if (!object) fail("Nie znaleziono zdjęcia.", 404);
      return new Response(object.body, {
        headers: {
          "Content-Type": record.mime,
          "Cache-Control": record.conversation_id
            ? "private,no-store"
            : "public,max-age=86400",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    const user = await requireUser(request);
    if (path === "/dashboard" && method === "GET") {
      const rows = await db()
        .prepare(
          "SELECT l.*,u.profile AS owner_profile FROM listings l JOIN users u ON u.id=l.owner_id WHERE owner_id=? AND status<>? ORDER BY updated_at DESC",
        )
        .bind(user.id, "deleted")
        .all();
      const items = rows.results.map(listingData);
      const fav = await db()
        .prepare("SELECT listing_id FROM favorites WHERE user_id=?")
        .bind(user.id)
        .all<any>();
      const donations = await db()
        .prepare("SELECT data FROM donations WHERE user_id=?")
        .bind(user.id)
        .all<any>();
      return json({
        profile: publicUser(user),
        listings: items.filter((x) => x.kind === "adoption"),
        reports: items.filter((x) => x.kind !== "adoption"),
        conversations: await chatList(user.id),
        favorites: fav.results.map((x) => x.listing_id),
        donations: donations.results.map((x) => parse(x.data)),
      });
    }
    if (path === "/profile" && method === "PATCH") {
      const data = await body(request),
        profile = profileData(data, parse(user.profile));
      if (profile.name.length < 2) fail("Wpisz swoje imię.");
      if (profile.avatar) await assertImages([profile.avatar], user.id);
      await db()
        .prepare("UPDATE users SET profile=? WHERE id=?")
        .bind(JSON.stringify(profile), user.id)
        .run();
      return json({ profile: { id: user.id, email: user.email, ...profile } });
    }
    if (path === "/auth/password" && method === "POST") {
      const data = await body(request);
      if (
        typeof data.password !== "string" ||
        data.password.length < 8 ||
        data.password.length > 128
      )
        fail("Nowe hasło musi mieć od 8 do 128 znaków.");
      if (
        !equal(
          await hash(String(data.currentPassword || ""), user.salt),
          user.password_hash,
        )
      )
        fail("Obecne hasło jest nieprawidłowe.", 400);
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      await db().batch([
        db()
          .prepare("UPDATE users SET password_hash=?,salt=? WHERE id=?")
          .bind(await hash(data.password, salt), salt, user.id),
        db().prepare("DELETE FROM sessions WHERE user_id=?").bind(user.id),
      ]);
      return session(user, request);
    }
    if (path === "/listings" && method === "POST") {
      await rate("listing:" + user.id, 50);
      return json(
        { listing: await saveListing(await body(request), user) },
        201,
      );
    }
    if (listingMatch && method === "PATCH")
      return json({
        listing: await saveListing(await body(request), user, listingMatch[1]),
      });
    if (listingMatch && method === "DELETE") {
      const result = await db()
        .prepare(
          "UPDATE listings SET status=?,updated_at=? WHERE id=? AND owner_id=?",
        )
        .bind("deleted", now(), listingMatch[1], user.id)
        .run();
      if (!result.meta.changes) fail("Nie znaleziono ogłoszenia.", 404);
      return json({ ok: true });
    }
    if (path === "/uploads" && method === "POST") {
      await rate("upload:" + user.id, 80);
      if (Number(request.headers.get("content-length")) > 10500000)
        fail("Maksymalny rozmiar zdjęcia to 10 MB.", 413);
      const form = await request.formData(),
        file = form.get("file"),
        conversationId = clean(form.get("conversationId"), 36);
      if (
        !(file instanceof File) ||
        file.size > 10 * 1024 * 1024 ||
        file.size < 12
      )
        fail("Wybierz zdjęcie do 10 MB.", 400);
      if (conversationId) await member(conversationId, user.id);
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mime =
        bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
          ? "image/jpeg"
          : bytes[0] === 137 &&
              bytes[1] === 80 &&
              bytes[2] === 78 &&
              bytes[3] === 71
            ? "image/png"
            : String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
                String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
              ? "image/webp"
              : "";
      if (!mime) fail("Wybierz JPG, PNG lub WebP.");
      const id = uid();
      await bucket().put(id, bytes, { httpMetadata: { contentType: mime } });
      try {
        await db()
          .prepare(
            "INSERT INTO uploads (id,owner_id,conversation_id,mime,size,created_at) VALUES (?,?,?,?,?,?)",
          )
          .bind(id, user.id, conversationId || null, mime, file.size, now())
          .run();
      } catch (error) {
        await bucket().delete(id);
        throw error;
      }
      return json({ url: "/api/uploads/" + id }, 201);
    }
    if (path === "/favorites" && method === "GET") {
      const rows = await db()
        .prepare("SELECT listing_id FROM favorites WHERE user_id=?")
        .bind(user.id)
        .all<any>();
      return json({ favorites: rows.results.map((x) => x.listing_id) });
    }
    if (path === "/favorites" && method === "POST") {
      const data = await body(request);
      const listing = await getListing(clean(data.listingId, 100));
      if (!listing || listing.status !== "active")
        fail("Ogłoszenie nie jest dostępne.", 404);
      if (data.saved === false)
        await db()
          .prepare("DELETE FROM favorites WHERE user_id=? AND listing_id=?")
          .bind(user.id, listing.id)
          .run();
      else
        await db()
          .prepare(
            "INSERT OR IGNORE INTO favorites (id,user_id,listing_id) VALUES (?,?,?)",
          )
          .bind(uid(), user.id, listing.id)
          .run();
      return json({ ok: true });
    }
    if (path === "/conversations" && method === "GET")
      return json({ conversations: await chatList(user.id) });
    if (path === "/conversations" && method === "POST") {
      await rate("conversation:" + user.id, 30);
      const data = await body(request),
        listing = await getListing(clean(data.listingId, 100));
      if (!listing || listing.status !== "active")
        fail("Ogłoszenie nie jest dostępne.", 404);
      if (listing.ownerId === user.id)
        fail(
          "To Twoje ogłoszenie. Rozmowy z zainteresowanymi znajdziesz w Wiadomościach.",
        );
      const pair = { buyer_id: user.id, seller_id: listing.ownerId };
      let conversation = await canonicalChat(pair);
      if (!conversation) {
        const id = await pairId(user.id, listing.ownerId),
          time = now();
        await db()
          .prepare(
            "INSERT OR IGNORE INTO conversations (id,listing_id,buyer_id,seller_id,created_at,updated_at) VALUES (?,?,?,?,?,?)",
          )
          .bind(id, listing.id, user.id, listing.ownerId, time, time)
          .run();
        conversation = await canonicalChat(pair);
      }
      return json(
        { conversation: { id: conversation.id, listingId: listing.id } },
        201,
      );
    }
    const messagesMatch = path.match(
      /^\/conversations\/([a-f0-9-]{36})\/messages$/,
    );
    if (messagesMatch) {
      const requested = await member(messagesMatch[1], user.id),
        conversation = await canonicalChat(requested),
        id = conversation.id,
        scope = "SELECT id FROM conversations WHERE " + pairWhere;
      if (method === "GET") {
        await db()
          .prepare(
            "UPDATE messages SET read_at=? WHERE conversation_id IN (" +
              scope +
              ") AND sender_id<>? AND read_at IS NULL",
          )
          .bind(now(), ...pairValues(conversation), user.id)
          .run();
        const messages = await db()
          .prepare(
            "SELECT * FROM (SELECT m.*,l.id AS context_listing_id,l.data AS listing_data,l.status AS listing_status FROM messages m JOIN conversations c ON c.id=m.conversation_id JOIN listings l ON l.id=COALESCE(m.listing_id,c.listing_id) WHERE m.conversation_id IN (" +
              scope +
              ") ORDER BY m.created_at DESC,m.id DESC LIMIT 500) ORDER BY created_at,id",
          )
          .bind(...pairValues(conversation))
          .all<any>();
        return json({
          conversationId: id,
          messages: messages.results.map((m) => messageData(m, user.id)),
        });
      }
      if (method === "POST") {
        await rate("message:" + user.id, 90, 1);
        const data = await body(request),
          text = clean(data.text, 3000),
          image = clean(data.image, 200),
          listingId = clean(data.listingId, 100) || requested.listing_id;
        if (!text && !image) fail("Napisz wiadomość lub dodaj zdjęcie.");
        const listing = await getListing(listingId);
        if (
          !listing ||
          ![conversation.buyer_id, conversation.seller_id].includes(
            listing.ownerId,
          )
        )
          fail("Ogłoszenie nie należy do uczestników rozmowy.", 403);
        if (listing.status !== "active") {
          const shared = await db()
            .prepare(
              "SELECT id FROM conversations WHERE id IN (" +
                scope +
                ") AND listing_id=? UNION ALL SELECT id FROM messages WHERE conversation_id IN (" +
                scope +
                ") AND listing_id=? LIMIT 1",
            )
            .bind(
              ...pairValues(conversation),
              listing.id,
              ...pairValues(conversation),
              listing.id,
            )
            .first();
          if (!shared)
            fail("Ogłoszenie nie jest dostępne w tej rozmowie.", 403);
        }
        if (image) {
          const imageId = image.match(/^\/api\/uploads\/([a-f0-9-]{36})$/)?.[1];
          const upload = imageId
            ? await db()
                .prepare(
                  "SELECT id FROM uploads WHERE id=? AND owner_id=? AND conversation_id IN (" +
                    scope +
                    ")",
                )
                .bind(imageId, user.id, ...pairValues(conversation))
                .first()
            : null;
          if (!upload) fail("Nieprawidłowy załącznik.", 403);
        }
        const messageId = uid(),
          time = now();
        await db().batch([
          db()
            .prepare(
              "INSERT INTO messages (id,conversation_id,sender_id,listing_id,body,image,created_at) VALUES (?,?,?,?,?,?,?)",
            )
            .bind(messageId, id, user.id, listing.id, text, image, time),
          db()
            .prepare("UPDATE conversations SET updated_at=? WHERE id=?")
            .bind(time, id),
        ]);
        return json(
          {
            conversationId: id,
            message: {
              id: messageId,
              text,
              image,
              outgoing: true,
              createdAt: time,
              readAt: null,
              listing: {
                id: listing.id,
                name: listing.name,
                photo: listing.photo,
                status: listing.status,
              },
            },
          },
          201,
        );
      }
    }
    if (path === "/donations" && method === "POST") {
      const data = await body(request),
        id = clean(data.id, 100) || uid();
      const existing = await db()
        .prepare("SELECT user_id FROM donations WHERE id=?")
        .bind(id)
        .first<any>();
      if (existing && existing.user_id !== user.id) fail("Brak dostępu.", 403);
      const item = {
        id,
        recipient: clean(data.recipient, 150),
        food: clean(data.food, 120),
        amount: Number(data.amount) || 0,
        day: clean(data.day, 10),
        note: clean(data.note, 1000),
        status: ["planned", "complete", "completed"].includes(data.status)
          ? data.status
          : "planned",
        createdAt: now(),
      };
      await db()
        .prepare(
          "INSERT INTO donations (id,user_id,data) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data WHERE user_id=excluded.user_id",
        )
        .bind(id, user.id, JSON.stringify(item))
        .run();
      return json({ donation: item });
    }
    if (path.startsWith("/donations/") && method === "DELETE") {
      await db()
        .prepare("DELETE FROM donations WHERE id=? AND user_id=?")
        .bind(path.split("/")[2], user.id)
        .run();
      return json({ ok: true });
    }
    return json({ error: "Nie znaleziono." }, 404);
  } catch (error: any) {
    if (!error.status)
      console.error(
        "Request failed",
        new URL(request.url).pathname,
        error?.message,
      );
    return json(
      {
        error: error.status
          ? error.message
          : "Nie udało się wykonać operacji. Spróbuj ponownie.",
      },
      error.status || 500,
    );
  }
}
