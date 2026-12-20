import { assertArrayLike } from "./array-like.js";
import type {
  AssertionConstructor,
  ChaiAssertion,
  ChaiUtils,
} from "./types.js";

export interface SortedOptions {
  descending?: boolean;
}

function getProperty(value: unknown, key: PropertyKey): unknown {
  const result: unknown = Reflect.get(Object(value), key);
  return result;
}

function isSorted(
  value: unknown,
  descending = false,
): boolean {
  if (
    value === null ||
    (typeof value !== "object" &&
      typeof value !== "function" &&
      typeof value !== "string")
  ) {
    return false;
  }

  const length: unknown = getProperty(value, "length");
  if (
    typeof length !== "number" ||
    !Number.isSafeInteger(length) ||
    length < 0
  ) {
    return false;
  }

  for (let index = 0; index < length - 1; index++) {
    const current = getProperty(value, index);
    const next = getProperty(value, index + 1);
    if (
      current === undefined ||
      next === undefined ||
      (typeof current === "object" && current !== null) ||
      (typeof next === "object" && next !== null) ||
      typeof current === "symbol" ||
      typeof next === "symbol"
    ) {
      return false;
    }

    let inOrder: boolean;
    if (typeof current === "string" && typeof next === "string") {
      inOrder = descending
        ? current >= next
        : current <= next;
    } else {
      const currentNumber = typeof current === "number"
        ? current
        : typeof current === "boolean"
          ? Number(current)
          : typeof current === "string"
            ? Number(current)
            : null;
      const nextNumber = typeof next === "number"
        ? next
        : typeof next === "boolean"
          ? Number(next)
          : typeof next === "string"
            ? Number(next)
            : null;
      inOrder = currentNumber !== null &&
        nextNumber !== null &&
        (descending
          ? currentNumber >= nextNumber
          : currentNumber <= nextNumber);
    }
    if (!inOrder) {
      return false;
    }
  }

  return true;
}

function getDescending(options: unknown): boolean {
  if (typeof options === "boolean") {
    return options;
  }
  if (
    options !== null &&
    typeof options === "object" &&
    "descending" in options
  ) {
    return getProperty(options, "descending") === true;
  }
  return false;
}

export function installSortingAssertions(
  Assertion: AssertionConstructor,
  utils: ChaiUtils,
): void {
  function assertSorted(
    this: ChaiAssertion,
    options?: unknown,
  ): void {
    const object = utils.flag<unknown>(this, "object");
    assertArrayLike(object, Assertion, "sorting");
    const descending = getDescending(options);
    this.assert(
      isSorted(object, descending),
      `expected #{this} to be sorted in ${descending ? "descending" : "ascending"} order`,
      "expected #{this} to not be sorted",
    );
  }

  function assertSortedBy(
    this: ChaiAssertion,
    key: unknown,
    options?: unknown,
  ): void {
    if (typeof key !== "string") {
      throw new TypeError("sortedBy key must be a string");
    }

    const object = utils.flag<unknown>(this, "object");
    assertArrayLike(object, Assertion, "sorting");
    const values: unknown[] = [];
    const lengthValue = getProperty(object, "length");
    if (typeof lengthValue !== "number") {
      throw new TypeError("array-like length must be a number");
    }
    const length = lengthValue;
    for (let index = 0; index < length; index++) {
      const item = getProperty(object, index);
      values.push(
        item !== null &&
          (typeof item === "object" || typeof item === "function")
          ? getProperty(item, key)
          : undefined,
      );
    }

    const descending = getDescending(options);
    this.assert(
      isSorted(values, descending),
      `expected #{this} to be sorted by ${key} in ${descending ? "descending" : "ascending"} order`,
      `expected #{this} to not be sorted by ${key}`,
    );
  }

  const ascendingProperty = function (this: ChaiAssertion): void {
    assertSorted.call(this, false);
  };
  const descendingProperty = function (this: ChaiAssertion): void {
    assertSorted.call(this, true);
  };
  const ascendingBy = function (
    this: ChaiAssertion,
    key: unknown,
  ): void {
    assertSortedBy.call(this, key, false);
  };
  const descendingBy = function (
    this: ChaiAssertion,
    key: unknown,
  ): void {
    assertSortedBy.call(this, key, true);
  };

  Assertion.addMethod("sorted", assertSorted);
  Assertion.addMethod("sortedBy", assertSortedBy);
  Assertion.addProperty("ascending", ascendingProperty);
  Assertion.addProperty("descending", descendingProperty);
  Assertion.addMethod("ascendingBy", ascendingBy);
  Assertion.addMethod("descendingBy", descendingBy);
}
