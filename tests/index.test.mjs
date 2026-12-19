import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?entry-tests";
import * as pluginModule from "../dist/esm/index.js";

describe("package entry point", function () {
  it("exports the plugin as the default entry", function () {
    const pluginExport = pluginModule.default ?? pluginModule;
    const plugin = pluginExport.default ?? pluginExport;
    assert.equal(typeof plugin, "function");

    chai.use(plugin);
    chai.expect([1, 2]).to.include.something.equal(2);
  });
});
