import { getArrayLike, scopeFlag } from "./array-like.js";
import type {
  AssertionConstructor,
  ChainFlags,
  ChaiAssertion,
  ChaiUtils,
  Scope,
} from "./types.js";

export function createChainMethods(
  Assertion: AssertionConstructor,
  utils: ChaiUtils,
): {
  assertSomething: (this: ChaiAssertion) => void;
  chainSomething: (this: ChaiAssertion) => void;
  chainAll: (this: ChaiAssertion) => void;
} {
  function chainScope(this: ChaiAssertion, scope: Scope): void {
    const flagName = scopeFlag(scope);
    let lastScope: ChainFlags | undefined;
    let nextScope = utils.flag<ChainFlags | false | undefined>(
      this,
      flagName,
    );

    while (nextScope) {
      lastScope = nextScope;
      nextScope = utils.flag<ChainFlags | false | undefined>(
        lastScope,
        flagName,
      );
    }

    const newScope: ChainFlags = {};
    utils.transferFlags(this, newScope, false);

    for (const flag of Object.keys(this.__flags)) {
      if (
        flag !== flagName &&
        flag !== "object" &&
        flag !== "ssfi" &&
        flag !== "message" &&
        !(scope === "all" && flag === "all")
      ) {
        Reflect.deleteProperty(this.__flags, flag);
      }
    }

    utils.flag(lastScope ?? this, flagName, newScope);
    utils.flag(newScope, flagName, false);
  }

  function chainSomething(this: ChaiAssertion): void {
    if (!utils.flag(this, "contains")) {
      throw new Error("cannot use something without include or contains");
    }
    chainScope.call(this, "something");
  }

  function chainAll(this: ChaiAssertion): void {
    utils.flag(this, "all", true);
    chainScope.call(this, "all");
  }

  function assertSomething(this: ChaiAssertion): void {
    const somethingFlags = utils.flag<ChainFlags | false | undefined>(
      this,
      "something",
    );
    utils.flag(this, "something", false);

    if (somethingFlags) {
      utils.transferFlags(somethingFlags, this, true);
    }

    const { length } = getArrayLike(this, Assertion, utils, "something");
    this.assert(
      length > 0,
      "expected #{this} to contain something",
      "expected #{this} not to contain something",
    );
  }

  return { assertSomething, chainSomething, chainAll };
}
