import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?array-assertion-tests";
import { installArrayAssertionOverrides } from "../dist/esm/lib/array-assertions.js";
import { createChainMethods } from "../dist/esm/lib/chains.js";

const { Assertion } = chai;
const {
  assertSomething,
  chainAll,
  chainAllDepth,
  chainAllRange,
  chainSomething,
} = createChainMethods(
  Assertion,
  chai.util,
);

installArrayAssertionOverrides(Assertion, chai.util);
Assertion.addChainableMethod(
  "something",
  assertSomething,
  chainSomething,
);
Assertion.addChainableMethod("all", chainAllDepth, chainAll);
Assertion.addChainableMethod("each", chainAllRange, chainAll);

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

  it("applies true and false properties to every element", function () {
    chai.expect([true, true]).to.have.all.true;
    chai.expect([false, false]).to.have.all.false;
    assert.throws(
      () => chai.expect([true, false]).to.have.all.true,
      chai.AssertionError,
    );
    assert.throws(
      () => chai.expect([false, true]).to.have.all.false,
      chai.AssertionError,
    );
  });

  it("applies type assertions to properties of every element", function () {
    chai.expect([
      { deleted_at: new Date("2020-01-01") },
      { deleted_at: new Date("2021-01-01") },
    ]).to.have.all.property("deleted_at").that.is.a("date");

    assert.throws(
      () =>
        chai.expect([
          { deleted_at: new Date("2020-01-01") },
          { deleted_at: "2021-01-01" },
        ]).to.have.all.property("deleted_at").that.is.a("date"),
      chai.AssertionError,
    );
  });

  it("applies lengthOf assertions to nested array elements", function () {
    chai.expect([[], [], []]).to.have.all.lengthOf(0);
    assert.throws(
      () => chai.expect([[], [1], []]).to.have.all.lengthOf(0),
      chai.AssertionError,
    );
  });

  it("supports numeric nested all depths", function () {
    chai.expect([[1], [1]]).to.all(2).equal(1);
    chai.expect([[[1]], [[1]]]).to.all(3).equal(1);
    assert.throws(
      () => chai.expect([[1], [2]]).to.all(2).equal(1),
      chai.AssertionError,
    );
  });

  it("supports each as all and inclusive clamped ranges", function () {
    chai.expect([1, 2, 99]).to.each(0, 1).below(3);
    chai.expect([99, 1, 2]).to.each(1).below(3);
    chai.expect([1, 2, 99]).to.each(20, 30).equal(99);
    chai.expect([1, 1]).to.each.equal(1);
    assert.throws(
      () => chai.expect([1, 99, 2]).to.each(0, 1).below(3),
      chai.AssertionError,
    );
  });

  it("supports include and contain after all", function () {
    chai.expect(["abc", "bcd"]).to.all.include("bc");
    chai.expect(["abc", "bcd"]).to.all.contain("bc");
    assert.throws(
      () => chai.expect(["abc", "de"]).to.all.include("bc"),
      chai.AssertionError,
    );
  });

  it("supports include and contain after something", function () {
    chai.expect(["abc", "de"]).to.include.something.include("bc");
    chai.expect(["abc", "de"]).to.include.something.contain("bc");
    assert.throws(
      () => chai.expect(["abc", "de"]).to.include.something.include("xy"),
      chai.AssertionError,
    );
  });

  it("handles negated and empty array assertions", function () {
    chai.expect([1, 2]).to.not.include.something.equal(3);
    chai.expect([]).to.have.all.equal(1);
    chai.expect(["abc", "de"]).to.not.all.include("xy");
    chai.expect(["abc", "de"]).to.not.include.something.include("xy");
    assert.throws(
      () => chai.expect([1, 2]).to.not.include.something.equal(2),
      chai.AssertionError,
    );
    assert.throws(
      () => chai.expect(["abc", "bcd"]).to.not.all.include("bc"),
      chai.AssertionError,
    );
    assert.throws(
      () => chai.expect(["abc", "de"]).to.not.include.something.include("bc"),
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
