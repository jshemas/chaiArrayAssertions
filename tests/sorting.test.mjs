import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?sorting-tests";
import * as pluginModule from "../dist/esm/lib/plugin.js";

const pluginExport = pluginModule.default ?? pluginModule;
const plugin = pluginExport.default ?? pluginExport;
chai.use(plugin);

describe("sorting assertions", function () {
  it("checks ascending and descending values", function () {
    chai.expect([1, 2, 3]).to.be.sorted();
    chai.expect([1, 2, 3]).to.be.ascending;
    chai.expect([3, 2, 1]).to.be.sorted({ descending: true });
    chai.expect([3, 2, 1]).to.be.descending;
  });

  it("supports booleans and strings", function () {
    chai.expect([false, false, true, true]).to.be.sorted();
    chai.expect(["a", "b", "c"]).to.be.sorted();
    chai.expect(["c", "b", "a"]).to.be.descending;
  });

  it("allows equal adjacent values", function () {
    chai.expect([1, 1, 2]).to.be.sorted();
    chai.expect([2, 1, 1]).to.be.descending;
  });

  it("supports negation and rejects unsorted values", function () {
    chai.expect([1, 3, 2]).to.not.be.sorted();
    chai.expect([1, 2]).to.not.be.descending;
    assert.throws(
      () => chai.expect([1, 3, 2]).to.be.sorted(),
      chai.AssertionError,
    );
  });

  it("supports sortedBy and explicit by-property chains", function () {
    chai.expect([{ id: 1 }, { id: 2 }]).to.be.sortedBy("id");
    chai.expect([{ id: 1 }, { id: 2 }]).to.be.ascendingBy("id");
    chai.expect([{ id: 2 }, { id: 1 }]).to.be.sortedBy("id", { descending: true });
    chai.expect([{ id: 2 }, { id: 1 }]).to.be.descendingBy("id");
  });

  it("supports backwards-compatible boolean options", function () {
    chai.expect([3, 2, 1]).to.be.sorted(true);
    chai.expect([{ id: 2 }, { id: 1 }]).to.be.sortedBy("id", true);
  });

  it("supports array-like values", function () {
    chai.expect({ 0: 1, 1: 2, length: 2 }).to.be.sorted();
    chai.expect("abc").to.be.sorted();
  });

  it("rejects non-array-like values and invalid sortedBy keys", function () {
    assert.throws(
      () => chai.expect({ 0: 1 }).to.be.sorted(),
      chai.AssertionError,
    );
    assert.throws(
      () => chai.expect([1, 2]).to.be.sortedBy(1),
      TypeError,
    );
  });
});
