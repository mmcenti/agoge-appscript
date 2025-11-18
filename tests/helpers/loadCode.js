const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const loadCode = (overrides = {}) => {
  const codePath = path.resolve(__dirname, "..", "..", "dist", "Code.js");
  const source = fs.readFileSync(codePath, "utf8");

  const context = vm.createContext({
    console,
    Math,
    ...overrides,
  });

  vm.runInContext(source, context);

  return context;
};

module.exports = { loadCode };

