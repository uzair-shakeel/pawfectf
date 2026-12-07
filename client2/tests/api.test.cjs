const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createHarness } = require("./storage-harness.cjs");
test("accounts, ads, uploads, favorites and private two-way chat persist and enforce ownership", async () => {
  const mf = createHarness();
  try {
    const { DB, BUCKET } = mf;
    for (const file of fs
      .readdirSync("migrations")
      .filter((x) => x.endsWith(".sql"))
      .sort())
      DB.exec(fs.readFileSync("migrations/" + file, "utf8"));
    const mod = { exports: {} };
    const js = ts.transpileModule(
      fs.readFileSync("lib/server/api.ts", "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      },
    ).outputText;
    vm.runInNewContext(js, {
      exports: mod.exports,
      module: mod,
      require: (name) => {
        assert.equal(name, "./storage");
        return { getStorage: () => ({ DB, BUCKET }) };
      },
      crypto,
      TextEncoder,
      Request,
      Response,
      File,
      FormData,
      URL,
      Uint8Array,
      console,
      process,
    });
    const api = mod.exports.api;
    const cookies = {};
    async function call(
      path,
      method = "GET",
      body,
      user,
      expected = 200,
      extraHeaders = {},
    ) {
      const res = await api(
        new Request("https://rafraf.test/api" + path, {
          method,
          headers: {
            origin: "https://rafraf.test",
            ...(user && cookies[user] ? { cookie: cookies[user] } : {}),
            ...extraHeaders,
          },
          body:
            body instanceof FormData
              ? body
              : body
                ? JSON.stringify(body)
                : undefined,
        }),
      );
      const data = await res.json();
      assert.equal(res.status, expected, JSON.stringify(data));
      if (user && res.headers.get("set-cookie"))
        cookies[user] = res.headers.get("set-cookie").split(";")[0];
      return data;
    }
    const credentials = [
      {
        email: "first@example.test",
        password: crypto.randomUUID(),
        name: "First",
      },
      {
        email: "second@example.test",
        password: crypto.randomUUID(),
        name: "Second",
        type: "Schronisko",
      },
      {
        email: "third@example.test",
        password: crypto.randomUUID(),
        name: "Third",
        type: "Fundacja",
      },
      {
        email: "fourth@example.test",
        password: crypto.randomUUID(),
        name: "Foster home",
        type: "Dom tymczasowy",
      },
    ];
    await call(
      "/auth/signup",
      "POST",
      {
        email: "invalid@example.test",
        password: crypto.randomUUID(),
        name: "Invalid",
        type: "Administrator",
      },
      null,
      400,
    );
    for (let i = 0; i < credentials.length; i++) {
      const account = credentials[i],
        user = String(i),
        type = account.type || "Prywatny opiekun";
      const signedUp = await call("/auth/signup", "POST", account, user);
      assert.equal(signedUp.user.type, type);
      assert.equal(signedUp.user.name, account.name);
      await call("/auth/logout", "POST", null, user);
      const signedIn = await call("/auth/login", "POST", account, user);
      assert.equal(signedIn.user.type, type);
      const current = await call("/auth/me", "GET", null, user);
      assert.equal(current.user.type, type);
      assert.equal(current.user.name, account.name);
    }
    await call("/auth/signup", "POST", credentials[0], null, 409);
    await call(
      "/auth/login",
      "POST",
      { ...credentials[0], password: "incorrect-password" },
      null,
      401,
    );
    await call("/dashboard", "GET", null, null, 401);
    const profile = await call(
      "/profile",
      "PATCH",
      { name: "First", city: "Warszawa", phone: "+48 123 456 789" },
      "0",
    );
    assert.equal(profile.profile.city, "Warszawa");
    const base = {
      name: "Luna",
      species: "dog",
      sex: "Samica",
      age: 18,
      breed: "Owczarek szkocki długowłosy",
      description: "Pies szuka dobrego, spokojnego domu.",
      images: ["/assets/pet-luna.jpg"],
      status: "active",
    };
    const { listing } = await call("/listings", "POST", base, "0", 201);
    assert.equal(listing.city, "Warszawa");
    assert.equal(listing.breed, base.breed);
    assert.equal(listing.status, "active");
    const savedListings = await call("/listings");
    assert.equal(savedListings.listings.length, 1);
    assert.equal(savedListings.listings[0].breed, base.breed);
    assert.equal(
      (await call("/dashboard", "GET", null, "1")).listings.length,
      0,
    );
    await call(
      "/listings/" + listing.id,
      "PATCH",
      { name: "stolen" },
      "1",
      404,
    );
    await call("/listings/" + listing.id, "DELETE", null, "1", 404);
    await call("/listings/" + listing.id, "PATCH", { status: "paused" }, "0");
    assert.equal((await call("/listings")).listings.length, 0);
    await call("/listings/" + listing.id, "GET", null, "1", 404);
    await call("/listings/" + listing.id, "PATCH", { status: "active" }, "0");
    await call(
      "/favorites",
      "POST",
      { listingId: listing.id, saved: true },
      "1",
    );
    assert.equal(
      (await call("/favorites", "GET", null, "1")).favorites[0],
      listing.id,
    );
    assert.equal(
      (await call("/favorites", "GET", null, "0")).favorites.length,
      0,
    );
    await call("/conversations", "POST", { listingId: listing.id }, "0", 400);
    const { conversation } = await call(
      "/conversations",
      "POST",
      { listingId: listing.id },
      "1",
      201,
    );
    const duplicate = await call(
      "/conversations",
      "POST",
      { listingId: listing.id },
      "1",
      201,
    );
    assert.equal(duplicate.conversation.id, conversation.id);
    await call(
      "/conversations/" + conversation.id + "/messages",
      "POST",
      { text: "Is Luna available?" },
      "1",
      201,
    );
    assert.equal(
      (await call("/conversations", "GET", null, "0")).conversations[0].unread,
      1,
    );
    const received = await call(
      "/conversations/" + conversation.id + "/messages",
      "GET",
      null,
      "0",
    );
    assert.equal(received.messages[0].outgoing, false);
    assert.equal(received.messages[0].text, "Is Luna available?");
    await call(
      "/conversations/" + conversation.id + "/messages",
      "POST",
      { text: "Yes, we can meet." },
      "0",
      201,
    );
    const reply = await call(
      "/conversations/" + conversation.id + "/messages",
      "GET",
      null,
      "1",
    );
    assert.equal(reply.messages.length, 2);
    assert.equal(reply.messages[1].text, "Yes, we can meet.");
    assert.ok(reply.messages[0].readAt);
    await call(
      "/conversations/" + conversation.id + "/messages",
      "GET",
      null,
      "2",
      404,
    );
    await call(
      "/conversations/" + conversation.id + "/messages",
      "POST",
      { text: "intrusion" },
      "2",
      404,
    );
    const form = new FormData();
    form.set(
      "file",
      new File([fs.readFileSync("public/assets/pet-luna.jpg")], "luna.jpg", {
        type: "image/jpeg",
      }),
    );
    form.set("conversationId", conversation.id);
    const uploaded = await call("/uploads", "POST", form, "0", 201);
    await call(
      "/conversations/" + conversation.id + "/messages",
      "POST",
      { image: uploaded.url },
      "0",
      201,
    );
    const privateImage = await api(
      new Request("https://rafraf.test" + uploaded.url, {
        headers: { cookie: cookies["1"] },
      }),
    );
    assert.equal(privateImage.status, 200);
    assert.equal(privateImage.headers.get("content-type"), "image/jpeg");
    const deniedImage = await api(
      new Request("https://rafraf.test" + uploaded.url, {
        headers: { cookie: cookies["2"] },
      }),
    );
    assert.equal(deniedImage.status, 404);
    await call(
      "/listings",
      "POST",
      { ...base, images: [uploaded.url] },
      "0",
      403,
    );
    await call("/profile", "PATCH", { name: "CSRF" }, "0", 403, {
      origin: "https://other.test",
    });
    await call("/auth/logout", "POST", null, "1");
    await call("/dashboard", "GET", null, "1", 401);
    await call("/auth/login", "POST", credentials[1], "1");
    assert.equal(
      (
        await call(
          "/conversations/" + conversation.id + "/messages",
          "GET",
          null,
          "1",
        )
      ).messages.length,
      3,
    );
    await call("/listings/" + listing.id, "DELETE", null, "0");
    assert.equal((await call("/listings")).listings.length, 0);
    await call("/listings/" + listing.id, "GET", null, "0", 404);
    const report = await call(
      "/listings",
      "POST",
      { ...base, type: "missing", date: "2026-11-01" },
      "0",
      201,
    );
    assert.equal((await call("/listings?kind=missing")).listings.length, 1);
    await call(
      "/listings/" + report.listing.id,
      "PATCH",
      { type: "found" },
      "0",
    );
    assert.equal((await call("/listings?kind=missing")).listings.length, 0);
    assert.equal((await call("/listings?kind=found")).listings.length, 1);
    await call(
      "/donations",
      "POST",
      {
        id: "test-donation",
        recipient: "Shelter",
        food: "Cat food",
        amount: 5,
        day: "2026-11-10",
        note: "Delivery",
        status: "planned",
      },
      "0",
    );
    assert.equal(
      (await call("/dashboard", "GET", null, "0")).donations[0].amount,
      5,
    );
    assert.equal(
      (await call("/dashboard", "GET", null, "1")).donations.length,
      0,
    );
    await call(
      "/auth/password",
      "POST",
      { currentPassword: "incorrect", password: crypto.randomUUID() },
      "0",
      400,
    );
    const replacement = crypto.randomUUID();
    await call(
      "/auth/password",
      "POST",
      { currentPassword: credentials[0].password, password: replacement },
      "0",
    );
    await call("/auth/login", "POST", credentials[0], null, 401);
    await call(
      "/auth/login",
      "POST",
      { ...credentials[0], password: replacement },
      "0",
    );
    const users = await DB.prepare(
      "SELECT password_hash,salt FROM users",
    ).all();
    assert.equal(users.results.length, credentials.length);
    for (const row of users.results) {
      assert.equal(row.password_hash.length, 64);
      assert.equal(row.salt.length, 32);
      assert.ok(!credentials.some((x) => x.password === row.password_hash));
    }
  } finally {
    await mf.dispose();
  }
});
