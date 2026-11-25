const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const os = require("node:os");
const ts = require("typescript");

exports.createHarness = function () {
  const filename = path.resolve("lib/server/storage.ts");
  const compiled = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const mod = { exports: {} };
  vm.runInThisContext(
    "(function(require,module,exports){" + compiled + "\n})",
    { filename },
  )(require, mod, mod.exports);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "rafraf-test-"));
  const storage = mod.exports.createStorage(directory, false);
  return {
    ...storage,
    dispose() {
      storage.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
};
