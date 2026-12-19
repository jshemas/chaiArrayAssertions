import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?chai-as-promised-tests";
import chaiAsPromised from "chai-as-promised";
import * as arrayPluginModule from "../dist/esm/index.js";

const pluginExport = arrayPluginModule.default ?? arrayPluginModule;
const arrayPlugin = pluginExport.default ?? pluginExport;

chai.use(arrayPlugin);
chai.use(chaiAsPromised);
chai.should();

describe("chai-as-promised integration", function () {
  it("checks every resolved array element with expect", async function () {
    await chai
      .expect(Promise.resolve([{ test: "test" }, { test: "test" }]))
      .to.eventually.all.have.property("test", "test");
  });

  it("checks every resolved array element with should", async function () {
    await Promise.resolve([{ test: "test" }, { test: "test" }])
      .should.eventually.all.have.property("test", "test");
  });

  it("rejects a promise when an array element fails", async function () {
    await assert.rejects(
      async () =>
        await chai
          .expect(Promise.resolve([{ test: "test" }, { test: "wrong" }]))
          .to.eventually.all.have.property("test", "test"),
      chai.AssertionError,
    );
  });
});
