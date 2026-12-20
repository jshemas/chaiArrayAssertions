import type {
  ArrayLikeValue,
  AssertionConstructor,
  ChaiAssertion,
  ChaiUtils,
  Scope,
  ScopeFlag,
} from "./types.js";

export function isArrayLike(value: unknown): value is ArrayLikeValue {
  if (
    value === null ||
    (typeof value !== "object" &&
      typeof value !== "function" &&
      typeof value !== "string")
  ) {
    return false;
  }

  const length: unknown = Reflect.get(Object(value), "length");
  return (
    typeof length === "number" &&
    Number.isSafeInteger(length) &&
    length >= 0
  );
}

export function assertArrayLike(
  value: unknown,
  Assertion: AssertionConstructor,
  scope: Scope | "sorting",
): asserts value is ArrayLikeValue {
  new Assertion(value).assert(
    isArrayLike(value),
    `expected #{this} to be an array-like object for ${scope}`,
  );
}

export function getArrayLike(
  assertion: ChaiAssertion,
  Assertion: AssertionConstructor,
  utils: ChaiUtils,
  scope: Scope,
): ArrayLikeValue {
  const object = utils.flag<unknown>(assertion, "object");
  assertArrayLike(object, Assertion, scope);
  return object;
}

export function scopeFlag(scope: Scope): ScopeFlag {
  return scope === "all" ? "arrayAll" : "something";
}
