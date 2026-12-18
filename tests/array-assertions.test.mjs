import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?array-assertion-tests";
import { installArrayAssertionOverrides } from "../dist/esm/lib/array-assertions.js";
import { createChainMethods } from "../dist/esm/lib/chains.js";

const { Assertion } = chai;
const { assertSomething, chainAll, chainSomething } = createChainMethods(
  Assertion,
  chai.util,
);

installArrayAssertionOverrides(Assertion, chai.util);
Assertion.addChainableMethod(
  "something",
  assertSomething,
  chainSomething,
);
Assertion.addChainableMethod("all", null, chainAll);

describe("array assertion method overrides", function () {
  it("passes when some element satisfies the assertion", function () {
    chai.expect([1, 2]).to.include.something.equal(2);
  });

  it("fails when no element satisfies the assertion", function () {
    assert.throws(
      () => chai.expect([1, 2]).to.include.something.equal(3),
      chai.AssertionError,
    );
  });

  it("applies assertions to every element with all", function () {
    chai.expect([1, 2]).to.have.all.above(0);
    assert.throws(
      () => chai.expect([1, -1]).to.have.all.above(0),
      chai.AssertionError,
    );
  });

  it("handles negated and empty array assertions", function () {
    chai.expect([1, 2]).to.not.include.something.equal(3);
    chai.expect([]).to.have.all.equal(1);
    assert.throws(
      () => chai.expect([1, 2]).to.not.include.something.equal(2),
      chai.AssertionError,
    );
    assert.throws(
      () => chai.expect([]).to.not.have.all.equal(1),
      chai.AssertionError,
    );
  });

  it("preserves Chai's native all.keys behavior", function () {
    chai.expect({ first: 1, second: 2 }).to.have.all.keys("first", "second");
  });
});
