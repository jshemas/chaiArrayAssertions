import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?chains-tests";
import { createChainMethods } from "../dist/esm/lib/chains.js";

const {
  assertSomething,
  chainAll,
  chainAllDepth,
  chainAllRange,
  chainSomething,
} = createChainMethods(
  chai.Assertion,
  chai.util,
);

describe("array assertion chain methods", function () {
  it("requires include/contain before something", function () {
    assert.throws(
      () => chainSomething.call(new chai.Assertion([1])),
      /cannot use something without include or contains/,
    );
  });

  it("stores nested something state after include", function () {
    const assertion = new chai.Assertion([1]);
    chai.util.flag(assertion, "contains", true);

    chainSomething.call(assertion);

    assert.ok(chai.util.flag(assertion, "something"));
  });

  it("sets Chai's all flag and the plugin's array scope", function () {
    const assertion = new chai.Assertion([1]);

    chainAll.call(assertion);

    assert.equal(chai.util.flag(assertion, "all"), true);
    assert.ok(chai.util.flag(assertion, "arrayAll"));
  });

  it("asserts that a something target is non-empty", function () {
    assert.doesNotThrow(() => assertSomething.call(new chai.Assertion([1])));
    assert.throws(
      () => assertSomething.call(new chai.Assertion([])),
      chai.AssertionError,
    );
  });

  it("creates additional scopes for numeric all depths", function () {
    const assertion = new chai.Assertion([[1]]);
    chainAll.call(assertion);
    chainAllDepth.call(assertion, 3);
    assert.ok(chai.util.flag(assertion, "arrayAll"));
  });

  it("stores an inclusive range on the latest all scope", function () {
    const assertion = new chai.Assertion([1, 2, 3]);
    chainAll.call(assertion);
    chainAllRange.call(assertion, 1, 2);

    const scope = chai.util.flag(assertion, "arrayAll");
    assert.deepEqual(chai.util.flag(scope, "arrayRange"), { start: 1, end: 2 });
  });
});
