import type {
  AssertionConstructor,
  AssertionMethod,
  ChaiApi,
  ChaiAssertion,
  ChaiUtils,
} from "./types.js";

type CloneContext = WeakMap<object, unknown>;

function cloneValue(value: unknown, context: CloneContext): unknown {
  if (value === null || typeof value !== "object") {
    return value;
  }

  const existing = context.get(value);
  if (existing !== undefined) {
    return existing;
  }

  if (value instanceof Date) {
    return new Date(value.getTime());
  }
  if (value instanceof RegExp) {
    return new RegExp(value.source, value.flags);
  }
  if (value instanceof Map) {
    const copy = new Map();
    context.set(value, copy);
    for (const [key, item] of value) {
      copy.set(cloneValue(key, context), cloneValue(item, context));
    }
    return copy;
  }
  if (value instanceof Set) {
    const copy = new Set();
    context.set(value, copy);
    for (const item of value) {
      copy.add(cloneValue(item, context));
    }
    return copy;
  }
  if (ArrayBuffer.isView(value)) {
    if (value instanceof DataView) {
      const copy = new DataView(value.buffer.slice(
        value.byteOffset,
        value.byteOffset + value.byteLength,
      ));
      context.set(value, copy);
      return copy;
    }
    const Copy = value.constructor as new (
      source: ArrayLike<number>,
    ) => unknown;
    const copy = new Copy(value as unknown as ArrayLike<number>);
    context.set(value, copy);
    return copy;
  }
  if (value instanceof ArrayBuffer) {
    return value.slice(0);
  }

  if (Array.isArray(value)) {
    const copy: unknown[] = [];
    context.set(value, copy);
    for (let index = 0; index < value.length; index++) {
      copy[index] = cloneValue(value[index], context);
    }
    return copy;
  }

  const copy = Object.create(Reflect.getPrototypeOf(value)) as object;
  context.set(value, copy);
  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor) {
      continue;
    }
    if ("value" in descriptor) {
      descriptor.value = cloneValue(descriptor.value, context);
    }
    Object.defineProperty(copy, key, descriptor);
  }
  return copy;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== "object") {
    return false;
  }
  const prototype = Reflect.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function removeExcludedKeys(
  value: unknown,
  properties: readonly string[],
  recursive = false,
): unknown {
  const context: CloneContext = new WeakMap();

  function remove(item: unknown): unknown {
    if (item === null || typeof item !== "object") {
      return cloneValue(item, context);
    }

    const existing = context.get(item);
    if (existing !== undefined) {
      return existing;
    }

    if (Array.isArray(item)) {
      const copy: unknown[] = [];
      context.set(item, copy);
      for (let index = 0; index < item.length; index++) {
        copy[index] = remove(item[index]);
      }
      return copy;
    }

    if (!isPlainObject(item)) {
      return cloneValue(item, context);
    }

    const copy = Object.create(Reflect.getPrototypeOf(item)) as Record<
      string,
      unknown
    >;
    context.set(item, copy);
    for (const key of Object.keys(item)) {
      if (properties.includes(key)) {
        continue;
      }
      copy[key] = recursive ? remove(item[key]) : cloneValue(item[key], context);
    }
    return copy;
  }

  return remove(value);
}

export function installExclusionAssertions(
  chai: ChaiApi,
  Assertion: AssertionConstructor,
  utils: ChaiUtils,
): void {
  function normalizeProperties(properties: unknown): string[] | null {
    if (properties === undefined || properties === null) {
      return null;
    }
    if (typeof properties === "string") {
      return [properties];
    }
    if (Array.isArray(properties) && properties.every(
      (property) => typeof property === "string",
    )) {
      return properties;
    }
    throw new TypeError("excluding properties must be a string or an array of strings");
  }

  function exclude(
    this: ChaiAssertion,
    properties: unknown,
    recursive: boolean,
  ): void {
    const object = utils.flag<unknown>(this, "object");
    if (!isPlainObject(object) && !Array.isArray(object)) {
      throw new TypeError("exclusion is only supported for objects and arrays");
    }

    const normalized = normalizeProperties(properties);
    if (normalized === null) {
      return;
    }

    const excluded = removeExcludedKeys(object, normalized, recursive);
    utils.flag(this, "object", excluded);
    utils.flag(this, recursive ? "excludingEvery" : "excluding", true);
    utils.flag(this, "excludingProps", normalized);
  }

  function removeKeysAndAssert(
    original: AssertionMethod,
  ): AssertionMethod {
    return function (this: ChaiAssertion, ...args: unknown[]): unknown {
      const properties = utils.flag<unknown>(this, "excludingProps");
      if (Array.isArray(properties)) {
        const strings = properties.filter(
          (property): property is string => typeof property === "string",
        );
        if (utils.flag<boolean>(this, "excluding")) {
          args[0] = removeExcludedKeys(args[0], strings);
        } else if (utils.flag<boolean>(this, "excludingEvery")) {
          args[0] = removeExcludedKeys(args[0], strings, true);
        }
      }
      return original.apply(this, args);
    };
  }

  function keepChainingBehavior(
    original: AssertionMethod,
  ): AssertionMethod {
    return function (this: ChaiAssertion, ...args: unknown[]): unknown {
      return original.apply(this, args);
    };
  }

  Assertion.addMethod("excluding", function (
    this: ChaiAssertion,
    properties: unknown,
  ): void {
    exclude.call(this, properties, false);
  });
  Assertion.addMethod("excludingEvery", function (
    this: ChaiAssertion,
    properties: unknown,
  ): void {
    exclude.call(this, properties, true);
  });

  utils.addMethod(
    chai.assert,
    "deepEqualExcluding",
    function (...args: unknown[]): void {
      const actual = args[0];
      const expected = args[1];
      const properties = args[2];
      const message = typeof args[3] === "string" ? args[3] : undefined;
      const normalized = normalizeProperties(properties);
      if (normalized === null) {
        chai.assert.deepEqual(actual, expected, message);
        return;
      }
      chai.assert.deepEqual(
        removeExcludedKeys(actual, normalized),
        removeExcludedKeys(expected, normalized),
        message,
      );
    },
  );

  utils.addMethod(
    chai.assert,
    "deepEqualExcludingEvery",
    function (...args: unknown[]): void {
      const actual = args[0];
      const expected = args[1];
      const properties = args[2];
      const message = typeof args[3] === "string" ? args[3] : undefined;
      const normalized = normalizeProperties(properties);
      if (normalized === null) {
        chai.assert.deepEqual(actual, expected, message);
        return;
      }
      chai.assert.deepEqual(
        removeExcludedKeys(actual, normalized, true),
        removeExcludedKeys(expected, normalized, true),
        message,
      );
    },
  );

  for (const methodName of ["eq", "eql", "eqls", "equal", "equals"]) {
    Assertion.overwriteMethod(
      methodName,
      (original) => removeKeysAndAssert(original),
    );
  }

  for (const methodName of ["include", "contain", "contains", "includes"]) {
    Assertion.overwriteChainableMethod(
      methodName,
      (original) => removeKeysAndAssert(original),
      (original) => keepChainingBehavior(original),
    );
  }
}
