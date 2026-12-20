import { installArrayAssertionOverrides } from "./array-assertions.js";
import { createChainMethods } from "./chains.js";
import { installExclusionAssertions } from "./exclusion.js";
import { installSortingAssertions } from "./sorting.js";
import type { ChaiApi, ChaiUtils } from "./types.js";

export default function chaiArrayAssertions(chai: ChaiApi, utils: ChaiUtils): void {
  const { Assertion } = chai;
  const assertionPrototype = Assertion.prototype;

  const refreshArrayScopes = installArrayAssertionOverrides(Assertion, utils);

  const {
    assertSomething,
    chainSomething,
    chainAll,
    chainAllDepth,
    chainAllRange,
  } = createChainMethods(Assertion, utils, refreshArrayScopes);

  for (const methodName of [
    "something",
    "thing",
    "item",
    "one",
    "some",
    "any",
  ]) {
    if (!(methodName in assertionPrototype)) {
      Assertion.addChainableMethod(
        methodName,
        assertSomething,
        chainSomething,
      );
    }
  }

  Assertion.addChainableMethod("all", chainAllDepth, chainAll);
  Assertion.addChainableMethod("each", chainAllRange, chainAll);
  installSortingAssertions(Assertion, utils);
  installExclusionAssertions(chai, Assertion, utils);
}
