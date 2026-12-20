export type Scope = "something" | "all";
export type ScopeFlag = "something" | "arrayAll";
export type ChainFlags = object;

export interface ArrayLikeValue {
  readonly length: number;
  readonly [index: number]: unknown;
}

export type AssertionMethod = (
  this: ChaiAssertion,
  ...args: unknown[]
) => unknown;

export interface ChaiAssertion {
  __flags: Record<string, unknown>;
  assert(
    test: unknown,
    positiveMessage: string,
    negativeMessage?: string,
    expected?: unknown,
    actual?: unknown,
  ): void;
}

export interface AssertionConstructor {
  new (object: unknown, message?: string): ChaiAssertion;
  prototype: ChaiAssertion;
  addProperty(
    name: string,
    getter: (this: ChaiAssertion) => void,
  ): void;
  addMethod(
    name: string,
    method: AssertionMethod,
  ): void;
  addChainableMethod(
    name: string,
    method: AssertionMethod | null,
    chainingBehavior?: AssertionMethod,
  ): void;
  overwriteMethod(
    name: string,
    factory: (original: AssertionMethod) => AssertionMethod,
  ): void;
  overwriteProperty(
    name: string,
    factory: (original: () => unknown) => () => unknown,
  ): void;
  overwriteChainableMethod(
    name: string,
    methodFactory: (original: AssertionMethod) => AssertionMethod,
    chainingBehaviorFactory: (original: AssertionMethod) => AssertionMethod,
  ): void;
}

export interface ChaiApi {
  Assertion: AssertionConstructor;
  assert: {
    deepEqual(actual: unknown, expected: unknown, message?: string): void;
  };
}

export interface ChaiUtils {
  flag<T>(object: object, key: string, defaultValue?: T): T;
  flag(object: object, key: string, value: unknown): void;
  transferFlags(source: object, target: object, includeAll?: boolean): void;
  addMethod(
    object: object,
    name: string,
    method: (...args: unknown[]) => unknown,
  ): void;
}
