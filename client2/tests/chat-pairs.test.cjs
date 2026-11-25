const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { createHarness } = require("./storage-harness.cjs");
test("one conversation per account pair preserves legacy histories, listing context, attachments and access", async () => {
  const mf = createHarness();
  try {
    const { DB, BUCKET } = mf;
    const migrations = fs
      .readdirSync("migrations")
      .filter((x) => x.endsWith(".sql"))
      .sort();
    async function migrate(file) {
      DB.exec(fs.readFileSync("migrations/" + file, "utf8"));
    }
    await migrate(migrations[0]);
    const users = [
        crypto.randomUUID(),
        crypto.randomUUID(),
        crypto.randomUUID(),
      ],
      cookies = [];
    for (let i = 0; i < users.length; i++) {
      await DB.prepare(
        "INSERT INTO users (id,email,password_hash,salt,profile,created_at) VALUES (?,?,?,?,?,?)",
      )
        .bind(
          users[i],
          i + "@example.test",
          "unused",
          "unused",
          JSON.stringify({ name: i ? "Same name" : "Owner" }),
          1000,
        )
        .run();
      const token =
        crypto.randomUUID().replaceAll("-", "") +
        crypto.randomUUID().replaceAll("-", "");
      const digest = Buffer.from(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)),
      ).toString("hex");
      await DB.prepare(
        "INSERT INTO sessions (token,user_id,expires_at) VALUES (?,?,?)",
      )
        .bind(digest, users[i], Date.now() + 600000)
        .run();
      cookies.push("rafraf_session=" + token);
    }
    const listingIds = Array.from({ length: 5 }, () => crypto.randomUUID());
    for (let i = 0; i < listingIds.length; i++)
      await DB.prepare(
        "INSERT INTO listings (id,owner_id,kind,status,data,created_at,updated_at) VALUES (?,?,?,?,?,?,?)",
      )
        .bind(
          listingIds[i],
          users[i < 3 ? 0 : i - 2],
          "adoption",
          "active",
          JSON.stringify({
            name: "Pet " + i,
            city: "Warszawa",
            breed: "Kot domowy",
            images: ["/assets/pet-luna.jpg"],
          }),
          1000,
          1000,
        )
        .run();
    const legacy = Array.from({ length: 3 }, () => crypto.randomUUID());
    for (let i = 0; i < legacy.length; i++)
      await DB.prepare(
        "INSERT INTO conversations (id,listing_id,buyer_id,seller_id,created_at,updated_at) VALUES (?,?,?,?,?,?)",
      )
        .bind(
          legacy[i],
          listingIds[i === 2 ? 3 : i],
          users[i === 2 ? 0 : 1],
          users[i === 2 ? 1 : 0],
          1000 + i,
          2000 + i,
        )
        .run();
    const attachmentId = crypto.randomUUID();
    await BUCKET.put(
      attachmentId,
      fs.readFileSync("public/assets/pet-luna.jpg"),
    );
    await DB.prepare(
      "INSERT INTO uploads (id,owner_id,conversation_id,mime,size,created_at) VALUES (?,?,?,?,?,?)",
    )
      .bind(attachmentId, users[1], legacy[1], "image/jpeg", 123, 1500)
      .run();
    const oldMessages = [];
    for (let i = 0; i < 3; i++) {
      const id = crypto.randomUUID();
      oldMessages.push(id);
      await DB.prepare(
        "INSERT INTO messages (id,conversation_id,sender_id,body,image,created_at,read_at) VALUES (?,?,?,?,?,?,?)",
      )
        .bind(
          id,
          legacy[i],
          users[i === 2 ? 0 : 1],
          "Legacy " + i,
          i === 1 ? "/api/uploads/" + attachmentId : "",
          2000 + i,
          i === 0 ? 2100 : null,
        )
        .run();
    }
    for (const file of migrations.slice(1)) await migrate(file);
    const mod = { exports: {} },
      js = ts.transpileModule(fs.readFileSync("lib/server/api.ts", "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText;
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
    async function call(path, method = "GET", body, user = 0, expected = 200) {
      const response = await mod.exports.api(
        new Request("https://rafraf.test/api" + path, {
          method,
          headers: { cookie: cookies[user], origin: "https://rafraf.test" },
          body: body ? JSON.stringify(body) : undefined,
        }),
      );
      const data = await response.json();
      assert.equal(response.status, expected, JSON.stringify(data));
      return data;
    }
    const inbox = await call("/conversations");
    assert.equal(inbox.conversations.length, 1);
    assert.equal(inbox.conversations[0].id, legacy[0]);
    assert.equal(inbox.conversations[0].aliases.length, 3);
    assert.equal(inbox.conversations[0].unread, 1);
    assert.equal(inbox.conversations[0].lastMessage, "Legacy 2");
    assert.equal((await call("/dashboard")).conversations.length, 1);
    for (const oldId of legacy) {
      const data = await call("/conversations/" + oldId + "/messages");
      assert.equal(data.conversationId, legacy[0]);
      assert.deepEqual(
        Array.from(data.messages, (m) => m.id),
        oldMessages,
      );
      assert.deepEqual(
        Array.from(data.messages, (m) => m.listing.id),
        [listingIds[0], listingIds[1], listingIds[3]],
      );
    }
    assert.equal((await call("/conversations")).conversations[0].unread, 0);
    assert.equal(
      (await call("/conversations/" + legacy[0] + "/messages")).messages[0]
        .readAt,
      2100,
    );
    for (let i = 0; i < 3; i++) {
      const opened = await call(
        "/conversations",
        "POST",
        { listingId: listingIds[i] },
        1,
        201,
      );
      assert.equal(opened.conversation.id, legacy[0]);
      assert.equal(opened.conversation.listingId, listingIds[i]);
    }
    const reverse = await call(
      "/conversations",
      "POST",
      { listingId: listingIds[3] },
      0,
      201,
    );
    assert.equal(reverse.conversation.id, legacy[0]);
    assert.equal(
      (await DB.prepare("SELECT COUNT(*) AS count FROM conversations").first())
        .count,
      3,
    );
    await call(
      "/conversations/" + legacy[1] + "/messages",
      "GET",
      null,
      2,
      404,
    );
    await call(
      "/conversations/" + legacy[1] + "/messages",
      "POST",
      { text: "forbidden" },
      2,
      404,
    );
    await call(
      "/conversations/" + legacy[0] + "/messages",
      "POST",
      { text: "wrong context", listingId: listingIds[4] },
      0,
      403,
    );
    await DB.prepare("UPDATE listings SET status='draft' WHERE id=?")
      .bind(listingIds[2])
      .run();
    await call(
      "/conversations/" + legacy[0] + "/messages",
      "POST",
      { text: "private context", listingId: listingIds[2] },
      1,
      403,
    );
    await DB.prepare("UPDATE listings SET status='active' WHERE id=?")
      .bind(listingIds[2])
      .run();
    const denied = await mod.exports.api(
      new Request("https://rafraf.test/api/uploads/" + attachmentId, {
        headers: { cookie: cookies[2] },
      }),
    );
    assert.equal(denied.status, 404);
    const allowed = await mod.exports.api(
      new Request("https://rafraf.test/api/uploads/" + attachmentId, {
        headers: { cookie: cookies[0] },
      }),
    );
    assert.equal(allowed.status, 200);
    const sent = await call(
      "/conversations/" + legacy[2] + "/messages",
      "POST",
      {
        text: "About the third pet",
        listingId: listingIds[2],
        image: "/api/uploads/" + attachmentId,
      },
      1,
      201,
    );
    assert.equal(sent.conversationId, legacy[0]);
    assert.equal(sent.message.listing.id, listingIds[2]);
    const received = await call("/conversations/" + legacy[0] + "/messages");
    assert.equal(received.messages.length, 4);
    assert.equal(received.messages[3].text, "About the third pet");
    assert.equal(received.messages[3].outgoing, false);
    assert.equal(received.messages[3].listing.name, "Pet 2");
    const updated = await call("/conversations");
    assert.equal(updated.conversations.length, 1);
    assert.equal(updated.conversations[0].listingId, listingIds[2]);
    assert.equal(updated.conversations[0].pet, "Pet 2");
    const openings = await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        call(
          "/conversations",
          "POST",
          { listingId: listingIds[i % 3] },
          2,
          201,
        ),
      ),
    );
    const newId = openings[0].conversation.id;
    assert.ok(openings.every((x) => x.conversation.id === newId));
    const reverseNew = await call(
      "/conversations",
      "POST",
      { listingId: listingIds[4] },
      0,
      201,
    );
    assert.equal(reverseNew.conversation.id, newId);
    assert.equal(
      (await DB.prepare("SELECT COUNT(*) AS count FROM conversations").first())
        .count,
      4,
    );
    const separate = await call("/conversations");
    assert.equal(separate.conversations.length, 2);
    assert.equal(
      separate.conversations[0].name,
      separate.conversations[1].name,
    );
    assert.notEqual(
      separate.conversations[0].accountId,
      separate.conversations[1].accountId,
    );
    await call(
      "/conversations/" + newId + "/messages",
      "POST",
      { text: "stolen image", image: "/api/uploads/" + attachmentId },
      2,
      403,
    );
    await call(
      "/conversations/" + newId + "/messages",
      "POST",
      { text: "Private second pair", listingId: listingIds[0] },
      2,
      201,
    );
    const firstPair = await call("/conversations/" + legacy[0] + "/messages");
    assert.equal(firstPair.messages.length, 4);
    assert.ok(
      !firstPair.messages.some((m) => m.text === "Private second pair"),
    );
    await call(
      "/conversations/" + legacy[0] + "/messages",
      "POST",
      { text: "Reply from owner", listingId: listingIds[2] },
      0,
      201,
    );
    const replied = await call(
      "/conversations/" + legacy[1] + "/messages",
      "GET",
      null,
      1,
    );
    assert.equal(replied.messages.length, 5);
    assert.equal(replied.messages.at(-1).outgoing, false);
    const unchanged = await DB.prepare(
      "SELECT id,conversation_id FROM messages WHERE id IN (?,?,?) ORDER BY created_at",
    )
      .bind(...oldMessages)
      .all();
    assert.deepEqual(
      unchanged.results.map((m) => m.conversation_id),
      legacy,
    );
    await DB.prepare("UPDATE listings SET status='deleted' WHERE id=?")
      .bind(listingIds[2])
      .run();
    assert.equal(
      (await call("/conversations")).conversations.find(
        (c) => c.id === legacy[0],
      ).listingStatus,
      "deleted",
    );
    assert.equal(
      (await call("/conversations/" + legacy[0] + "/messages")).messages.length,
      5,
    );
    await call(
      "/conversations/" + legacy[0] + "/messages",
      "POST",
      { text: "Follow-up after adoption", listingId: listingIds[2] },
      1,
      201,
    );
  } finally {
    await mf.dispose();
  }
});
