import type { AssertionConstructor, ChaiAssertion, ChaiUtils } from "./types.js";
export declare function createChainMethods(Assertion: AssertionConstructor, utils: ChaiUtils, refreshArrayScopes?: () => void): {
    assertSomething: (this: ChaiAssertion) => void;
    chainSomething: (this: ChaiAssertion) => void;
    chainAll: (this: ChaiAssertion) => void;
    chainAllDepth: (this: ChaiAssertion, depth: unknown) => void;
    chainAllRange: (this: ChaiAssertion, start?: unknown, end?: unknown) => void;
};
