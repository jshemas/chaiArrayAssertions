import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?array-like-tests";
import {
  assertArrayLike,
  getArrayLike,
  isArrayLike,
  scopeFlag,
} from "../dist/esm/lib/array-like.js";

describe("array-like helpers", function () {
  it("recognizes arrays, strings, and safe array-like objects", function () {
    assert.equal(isArrayLike([1, 2]), true);
    assert.equal(isArrayLike("items"), true);
    assert.equal(isArrayLike({ 0: "item", length: 1 }), true);
    assert.equal(isArrayLike(() => undefined), true);
  });

  it("rejects values without a valid non-negative integer length", function () {
    assert.equal(isArrayLike(null), false);
    assert.equal(isArrayLike(1), false);
    assert.equal(isArrayLike({}), false);
    assert.equal(isArrayLike({ length: -1 }), false);
    assert.equal(isArrayLike({ length: 1.5 }), false);
    assert.equal(isArrayLike({ length: Number.MAX_SAFE_INTEGER + 1 }), false);
  });

  it("asserts array-like inputs and reports invalid values", function () {
    assert.doesNotThrow(() => assertArrayLike([1], chai.Assertion, "all"));
    assert.throws(
      () => assertArrayLike({}, chai.Assertion, "something"),
      chai.AssertionError,
    );
  });

  it("reads the assertion object and maps scope flags", function () {
    const assertion = new chai.Assertion([1, 2]);

    assert.deepEqual(
      getArrayLike(assertion, chai.Assertion, chai.util, "all"),
      [1, 2],
    );
    assert.equal(scopeFlag("something"), "something");
    assert.equal(scopeFlag("all"), "arrayAll");
  });
});
