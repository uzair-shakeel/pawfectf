const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync("public/contact.js", "utf8"), context);
vm.runInNewContext(
  fs.readFileSync("public/dashboard/intake-core.js", "utf8"),
  context,
);
const core = context.window.RafRafIntakeCore;
const labels = JSON.parse(
  fs.readFileSync("public/assets/vision/pet-labels.json", "utf8"),
);
test("classifies a confident animal and leaves uncertain photos unanswered", () => {
  assert.equal(
    core.suggest(
      [
        { id: 207, probability: 0.78 },
        { id: 208, probability: 0.1 },
      ],
      labels,
    ).species,
    "dog",
  );
  assert.equal(
    core.suggest([{ id: 207, probability: 0.78 }], labels).breed,
    "Golden retriever",
  );
  assert.equal(
    core.suggest(
      [
        { id: 207, probability: 0.35 },
        { id: 281, probability: 0.33 },
      ],
      labels,
    ),
    null,
  );
  assert.equal(
    core.suggest(
      [
        { id: 950, probability: 0.97 },
        { id: 207, probability: 0.03 },
      ],
      labels,
    ),
    null,
  );
  assert.equal(
    core.suggest(
      [
        { id: 207, probability: 0.39 },
        { id: 208, probability: 0.35 },
      ],
      labels,
    ).breed,
    "",
  );
  assert.equal(labels[235].breed, "Owczarek niemiecki");
  assert.equal(labels[242].breed, "Bokser");
});
test("converts age without inventing an unknown age", () => {
  assert.equal(core.ageMonths("2", "years"), 24);
  assert.equal(core.ageMonths(".5", "years"), 6);
  assert.equal(core.ageMonths("18", "months"), 18);
  assert.equal(core.ageMonths("", "months"), "");
  assert.equal(core.ageMonths("12", "unknown"), "");
  for (const [value, unit] of [
    ["-1", "months"],
    ["601", "months"],
    ["51", "years"],
    ["bad", "years"],
    ["1.5", "months"],
  ])
    assert.equal(core.ageMonths(value, unit), null);
});
test("appends speech while preserving written content and maximum length", () => {
  assert.equal(
    core.appendSpeech("Lubi spacery.", " Jest spokojny. "),
    "Lubi spacery. Jest spokojny.",
  );
  assert.equal(core.appendSpeech("", " Miły pies. "), "Miły pies.");
  assert.equal(core.appendSpeech("a".repeat(2998), "pies").length, 3000);
});
test("does not duplicate finalized speech or save unconfirmed interim words", () => {
  const done = new Set(),
    result = (transcript, isFinal) => ({ 0: { transcript }, isFinal });
  const first = core.speechResult(
    "Lubi spacery.",
    [result("Jest łagodny.", true), result("Lubi", false)],
    done,
  );
  assert.equal(first.text, "Lubi spacery. Jest łagodny.");
  assert.equal(first.interim, "Lubi");
  const second = core.speechResult(
    first.text,
    [result("Jest łagodny.", true), result("Lubi zabawę.", true)],
    done,
  );
  assert.equal(second.text, "Lubi spacery. Jest łagodny. Lubi zabawę.");
  assert.equal(second.interim, "");
});
test("validates required content before preview and keeps drafts non-public", () => {
  const data = {
    species: "cat",
    sex: "Samica",
    name: "",
    age: "",
    city: "Warszawa",
    description: "Spokojny kot szuka bezpiecznego domu.",
    images: Array.from(
      { length: 3 },
      (_, i) => `data:image/jpeg;base64,photo${i}`,
    ),
  };
  assert.equal(Object.keys(core.validate(data)).length, 0);
  for (const length of [0])
    assert.ok(
      core.validate({ ...data, images: data.images.slice(0, length) }).photos,
    );
  for (const length of [1, 2, 3, 10]) {
    const images = Array.from(
      { length },
      (_, i) => `data:image/jpeg;base64,photo${i}`,
    );
    assert.equal(core.validate({ ...data, images }).photos, undefined);
    assert.equal(
      core.draft({ ...data, images }, "photos").images.length,
      length,
    );
  }
  assert.ok(core.validate({ ...data, species: "" }).species);
  assert.ok(core.validate({ ...data, description: "krótko" }).description);
  const result = core.draft(data, "fixture");
  assert.equal(result.name, "Kot do adopcji");
  assert.equal(result.id, "fixture");
  assert.equal(result.status, "draft");
  assert.equal(result.age, "");
});
test("retains the listing phone and only builds safe callable numbers", () => {
  const contact = context.window.RafRafContact;
  for (const value of ["", undefined]) assert.equal(contact.valid(value), true);
  for (const value of ["+48 123 456 789", "(123) 456-7890", "0048 123 456 789"])
    assert.equal(contact.valid(value), true);
  for (const value of [
    "123",
    "+48 abc 123456789",
    "tel:+48123456789",
    "++48123456789",
    "1234567890123456",
    "<img src=x>",
  ]) {
    assert.equal(contact.valid(value), false);
    assert.equal(contact.markup(value), "");
    assert.equal(core.validate({ phone: value }).phone, undefined);
  }
  assert.equal(contact.phone("+48 123 456 789").href, "tel:+48123456789");
  assert.equal(
    core.draft({ phone: " +48 123 456 789 " }, "phone-fixture").phone,
    "+48 123 456 789",
  );
  assert.equal(core.draft({ phone: "" }, "phone-fixture").phone, "");
});

test("combines year and month selectors and restores saved ages", () => {
  assert.equal(core.ageFromParts("2", "5"), 29);
  assert.equal(core.ageFromParts("0", "0"), 0);
  assert.equal(core.ageFromParts("", ""), "");
  assert.equal(core.ageFromParts("", "7"), 7);
  assert.equal(core.ageFromParts("50", "0"), 600);
  for (const pair of [
    ["50", "1"],
    ["2", "12"],
    ["-1", "0"],
    ["1.5", "0"],
    ["x", "2"],
  ])
    assert.equal(core.ageFromParts(...pair), null);
  assert.equal(core.splitAge(29).years, "2");
  assert.equal(core.splitAge(29).months, "5");
  assert.equal(core.splitAge("").years, "");
  assert.equal(core.ageLabel(29), "2 lata 5 mies.");
  assert.equal(core.ageLabel(264), "22 lata");
});
test("uses the profile location only for new or empty listings and requires known sex", () => {
  const profile = { city: "Warszawa", phone: "+48 123 456 789" };
  assert.equal(core.initialData(profile).city, "Warszawa");
  assert.equal(core.initialData(profile, { city: "Kraków" }).city, "Kraków");
  assert.equal(core.initialData(profile, { city: "" }).city, "Warszawa");
  assert.equal(core.initialData(profile, { sex: "Nieznana" }).sex, "");
  for (const sex of ["", undefined, "Nieznana"])
    assert.ok(core.validate({ sex }).sex);
  for (const sex of ["Samica", "Samiec"])
    assert.equal(core.validate({ sex }).sex, undefined);
});
test("offers breeds for the selected species and preserves existing custom breeds", () => {
  assert.ok(core.breedOptions("dog").includes("Golden retriever"));
  assert.ok(core.breedOptions("dog").includes("Kundelek / mieszaniec"));
  assert.ok(core.breedOptions("cat").includes("Maine coon"));
  assert.ok(!core.breedOptions("cat").includes("Golden retriever"));
  assert.ok(core.breedOptions("cat", "Własny typ").includes("Własny typ"));
  assert.ok(core.breedOptions("bird").includes("Inna rasa / typ"));
});

test("replaces photo-derived locations with the profile and keeps deliberate address overrides", () => {
  const profile = { city: "Kraków" };
  const previousPhoto = {
    city: "Warszawa",
    locationSource: "photo",
    photoLocations: [{ status: "found", city: "Warszawa" }],
  };
  const restored = core.initialData(profile, previousPhoto);
  assert.equal(restored.city, "Kraków");
  assert.equal(restored.locationSource, "profile");
  assert.equal(restored.photoLocations, undefined);
  assert.equal(
    core.initialData(profile, { city: "Warszawa", locationSource: "profile" })
      .city,
    "Kraków",
  );
  assert.equal(
    core.initialData(profile, { city: "Gdańsk", locationSource: "manual" })
      .city,
    "Gdańsk",
  );
  assert.equal(core.initialData({}, previousPhoto).city, "");
});
