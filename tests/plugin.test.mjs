import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?plugin-tests";
import plugin from "../dist/esm/lib/plugin.js";

describe("plugin registration", function () {
  it("installs the array assertion chains and is safe to register twice", function () {
    chai.use(plugin);
    chai.use(plugin);

    chai.expect([1, 2]).to.include.something.equal(2);
    chai.expect([1, 2]).to.have.all.above(0);
    assert.throws(
      () => chai.expect([1, 2]).to.include.something.equal(3),
      chai.AssertionError,
    );
  });
});
