import { getArrayLike, scopeFlag } from "./array-like.js";
import type {
  ArrayLikeValue,
  AssertionConstructor,
  AssertionMethod,
  ChainFlags,
  ChaiAssertion,
  ChaiUtils,
  Scope,
} from "./types.js";

function toError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  if (typeof error === "string") {
    return new Error(error);
  }
  return new Error("unknown assertion error");
}

export function installArrayAssertionOverrides(
  Assertion: AssertionConstructor,
  utils: ChaiUtils,
): () => void {
  const assertionPrototype = Assertion.prototype;
  const refreshedMethods = new Map<string, unknown>();
  const refreshedProperties = new Set<string>();
  const chainPropertyNames = new Set([
    "not",
    "deep",
    "nested",
    "own",
    "ordered",
    "any",
    "all",
    "have",
    "be",
    "been",
    "is",
    "that",
    "which",
    "and",
    "with",
  ]);

  function overwritePropertyForScope(
    propertyName: string,
    scope: Scope,
  ): void {
    Assertion.overwriteProperty(propertyName, (original) =>
      createScopedMethod(propertyName, scope, function () {
        return original.call(this);
      }),
    );
  }

  function installPropertyScopes(propertyName: string): void {
    const descriptor = Object.getOwnPropertyDescriptor(
      assertionPrototype,
      propertyName,
    );
    if (refreshedMethods.has(propertyName)) {
      return;
    }
    if (typeof descriptor?.value === "function") {
      return;
    }
    if (
      chainPropertyNames.has(propertyName) ||
      refreshChainableNames.has(propertyName) ||
      refreshedProperties.has(propertyName)
    ) {
      return;
    }
    overwritePropertyForScope(propertyName, "something");
    overwritePropertyForScope(propertyName, "all");
    refreshedProperties.add(propertyName);
  }

  function copyAssertion(
    baseAssertion: ChaiAssertion,
    item: unknown,
    assert: AssertionMethod,
    negate = false,
  ): ChaiAssertion {
    const assertion = new Assertion(item);
    utils.transferFlags(baseAssertion, assertion, false);
    utils.flag(assertion, "object", item);
    assertion.assert = assert;

    if (negate) {
      utils.flag(
        assertion,
        "negate",
        !utils.flag<boolean>(assertion, "negate"),
      );
    }

    return assertion;
  }

  function createArrayAssert(
    scope: Scope,
    negate: boolean,
    arrayObject: ArrayLikeValue,
  ): AssertionMethod {
    return function arrayAssert(
      this: ChaiAssertion,
      ...args: unknown[]
    ): void {
      const [test, positive, negative, expected, actual] = args;
      const positiveMessage =
        typeof positive === "string"
          ? positive
          : "expected #{this} to satisfy the assertion";
      const negativeMessage =
        typeof negative === "string"
          ? negative
          : "expected #{this} not to satisfy the assertion";
      const replacement =
        scope === "something"
          ? `${negate ? "no" : "an"} element of #{this}`
          : `${negate ? "not " : ""}all elements of #{this}`;

      utils.flag(this, "object", arrayObject);
      assertionPrototype.assert.call(
        this,
        test,
        (negate ? negativeMessage : positiveMessage).replace(
          "#{this}",
          replacement,
        ),
        (negate ? positiveMessage : negativeMessage).replace(
          "#{this}",
          replacement,
        ),
        expected,
        actual,
      );
    };
  }

  function clampIndex(value: unknown, minimum: number, maximum: number): number {
    if (typeof value !== "number" || !Number.isSafeInteger(value)) {
      return minimum;
    }
    return Math.min(Math.max(value, minimum), maximum);
  }

  function applyRange(
    arrayObject: ArrayLikeValue,
    range: unknown,
  ): ArrayLikeValue {
    if (!range || typeof range !== "object") {
      return arrayObject;
    }

    const { start, end } = range as { start?: unknown; end?: unknown };
    if (arrayObject.length === 0) {
      return { length: 0 };
    }

    const first = clampIndex(start, 0, arrayObject.length - 1);
    const last =
      end === undefined
        ? arrayObject.length - 1
        : clampIndex(end, 0, arrayObject.length - 1);

    if (first > last) {
      return { length: 0 };
    }

    const ranged: { length: number; [index: number]: unknown } = {
      length: last - first + 1,
    };
    for (let index = 0; index < ranged.length; index++) {
      ranged[index] = arrayObject[first + index];
    }
    return ranged;
  }

  function createScopedMethod(
    methodName: string,
    scope: Scope,
    original: AssertionMethod,
  ): AssertionMethod {
    return function arrayMethod(
      this: ChaiAssertion,
      ...args: unknown[]
    ): unknown {
      if (utils.flag<boolean>(this, "chaiArraySkipScope")) {
        return original.apply(this, args);
      }

      const flagName = scopeFlag(scope);
      const scopeFlags = utils.flag<ChainFlags | false | undefined>(
        this,
        flagName,
      );
      if (!scopeFlags) {
        return original.apply(this, args);
      }

      if (scope === "all" && methodName === "keys") {
        utils.flag(this, flagName, false);
        utils.flag(this, "chaiArraySkipScope", true);
        try {
          return original.apply(this, args);
        } finally {
          utils.flag(this, "chaiArraySkipScope", false);
        }
      }

      utils.flag(
        this,
        flagName,
        utils.flag<ChainFlags | false | undefined>(scopeFlags, flagName),
      );

      const arrayObject = applyRange(
        getArrayLike(this, Assertion, utils, scope),
        utils.flag<unknown>(scopeFlags, "arrayRange"),
      );
      const { length } = arrayObject;
      const negate = utils.flag<boolean>(scopeFlags, "negate");

      if (scope === "something") {
        if (negate && length === 0) {
          return;
        }

        new Assertion(arrayObject).assert(
          length > 0,
          "expected #{this} to contain something",
        );
      } else if (!negate && length === 0) {
        return;
      } else if (negate && length === 0) {
        new Assertion(arrayObject).assert(
          false,
          "expected not all elements of #{this} to satisfy the assertion",
        );
        return;
      }

      const arrayAssert = createArrayAssert(scope, negate, arrayObject);
      let assertionError: unknown;
      let item: unknown;
      const propertyValues: unknown[] = [];

      for (let index = 0; index < length; index++) {
        item = arrayObject[index];
        const itemAssertion = copyAssertion(this, item, arrayAssert);
        assertionError = null;
        try {
          arrayMethod.apply(itemAssertion, args);
        } catch (error) {
          assertionError = error;
        }

        if (
          methodName === "property" &&
          args.length === 1 &&
          !assertionError
        ) {
          propertyValues.push(utils.flag<unknown>(itemAssertion, "object"));
        }

        if (scope === "something" && !assertionError) {
          if (negate) {
            if (!utils.flag(scopeFlags, "something")) {
              const negatedItemAssertion = copyAssertion(
                this,
                item,
                arrayAssert,
                true,
              );
              arrayMethod.apply(negatedItemAssertion, args);
            }

            new Assertion(arrayObject).assert(
              false,
              "expected no element of #{this} to satisfy the assertion",
            );
          }

          if (propertyValues.length > 0) {
            utils.flag(this, "object", propertyValues);
            utils.flag(this, flagName, scopeFlags);
          }
          return;
        }

        if (scope === "all" && assertionError) {
          if (!negate) {
            if (!utils.flag(scopeFlags, "arrayAll")) {
              throw toError(assertionError);
            }

            new Assertion(arrayObject).assert(
              false,
              "expected all elements of #{this} to satisfy the assertion",
            );
          }

          return;
        }
      }

      if (scope === "something" && !negate) {
        throw toError(assertionError);
      }

      if (
        scope === "all" &&
        !negate &&
        methodName === "property" &&
        args.length === 1 &&
        propertyValues.length === length
      ) {
        utils.flag(this, "object", propertyValues);
        utils.flag(this, flagName, scopeFlags);
      }

      if (scope === "all" && negate) {
        const negatedItemAssertion = copyAssertion(
          this,
          item,
          arrayAssert,
          true,
        );
        arrayMethod.apply(negatedItemAssertion, args);
        new Assertion(arrayObject).assert(
          false,
          "expected not all elements of #{this} to satisfy the assertion",
        );
      }
    };
  }

  function overwriteForScope(methodName: string, scope: Scope): void {
    Assertion.overwriteMethod(methodName, (original) =>
      createScopedMethod(methodName, scope, original),
    );
  }

  function overwriteChainableForScope(methodName: string, scope: Scope): void {
    Assertion.overwriteChainableMethod(
      methodName,
      (original) => createScopedMethod(methodName, scope, original),
      (original) => original,
    );
  }

  const chainableMethodNames = [
    "a",
    "an",
    "include",
    "contain",
    "contains",
    "includes",
    "length",
    "lengthOf",
  ];
  const refreshChainableNames = new Set([
    ...chainableMethodNames,
    "all",
    "each",
    "something",
    "thing",
    "item",
    "one",
    "some",
    "any",
  ]);

  for (const methodName of chainableMethodNames) {
    overwriteChainableForScope(methodName, "something");
    overwriteChainableForScope(methodName, "all");
    refreshedMethods.set(
      methodName,
      Object.getOwnPropertyDescriptor(assertionPrototype, methodName)?.value,
    );
  }
  const methodNames = Object.getOwnPropertyNames(assertionPrototype).filter(
    (propertyName) =>
      typeof Object.getOwnPropertyDescriptor(assertionPrototype, propertyName)
        ?.value === "function",
  );

  for (const methodName of methodNames) {
    if (!chainableMethodNames.includes(methodName)) {
      overwriteForScope(methodName, "something");
      overwriteForScope(methodName, "all");
      refreshedMethods.set(
        methodName,
        Object.getOwnPropertyDescriptor(assertionPrototype, methodName)?.value,
      );
    }
  }

  const propertyNamesAtInstall = new Set(
    Object.getOwnPropertyNames(assertionPrototype),
  );
  const sinonPropertyNames = new Set([
    "called",
    "calledOnce",
    "calledTwice",
    "calledThrice",
    "calledWithNew",
  ]);

  for (const propertyName of [
    "true",
    "false",
    ...sinonPropertyNames,
  ]) {
    if (propertyNamesAtInstall.has(propertyName)) {
      installPropertyScopes(propertyName);
    }
  }

  return (): void => {
    for (const propertyName of Object.getOwnPropertyNames(assertionPrototype)) {
      const descriptor = Object.getOwnPropertyDescriptor(
        assertionPrototype,
        propertyName,
      );
      if (
        typeof descriptor?.get === "function" &&
        !propertyNamesAtInstall.has(propertyName) &&
        sinonPropertyNames.has(propertyName)
      ) {
        installPropertyScopes(propertyName);
      }
    }
  };
}
