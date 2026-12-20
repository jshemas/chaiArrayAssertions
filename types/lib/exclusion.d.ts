import type { AssertionConstructor, ChaiApi, ChaiUtils } from "./types.js";
export declare function removeExcludedKeys(value: unknown, properties: readonly string[], recursive?: boolean): unknown;
export declare function installExclusionAssertions(chai: ChaiApi, Assertion: AssertionConstructor, utils: ChaiUtils): void;
