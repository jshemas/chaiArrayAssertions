import type {
  ArrayLikeValue,
  AssertionConstructor,
  AssertionMethod,
  ChainFlags,
  ChaiApi,
  ChaiAssertion,
  ChaiUtils,
  Scope,
  ScopeFlag,
} from "../lib/types.js";

const scope: Scope = "all";
const flag: ScopeFlag = "arrayAll";
const arrayLike: ArrayLikeValue = { 0: "value", length: 1 };
const chainFlags: ChainFlags = {};
const assertionMethod: AssertionMethod = function () {};

function checkModuleTypes(
  chai: ChaiApi,
  utils: ChaiUtils,
  Assertion: AssertionConstructor,
  assertion: ChaiAssertion,
): void {
  const instance = new Assertion(arrayLike);
  utils.transferFlags(assertion, instance);
  assertionMethod.call(assertion, true, "positive", "negative");
  void chai;
}

void scope;
void flag;
void chainFlags;
void checkModuleTypes;
