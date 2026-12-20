import type { ArrayLikeValue, AssertionConstructor, ChaiAssertion, ChaiUtils, Scope, ScopeFlag } from "./types.js";
export declare function isArrayLike(value: unknown): value is ArrayLikeValue;
export declare function assertArrayLike(value: unknown, Assertion: AssertionConstructor, scope: Scope | "sorting"): asserts value is ArrayLikeValue;
export declare function getArrayLike(assertion: ChaiAssertion, Assertion: AssertionConstructor, utils: ChaiUtils, scope: Scope): ArrayLikeValue;
export declare function scopeFlag(scope: Scope): ScopeFlag;
