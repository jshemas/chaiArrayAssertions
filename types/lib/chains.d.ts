import type { AssertionConstructor, ChaiAssertion, ChaiUtils } from "./types.js";
export declare function createChainMethods(Assertion: AssertionConstructor, utils: ChaiUtils): {
    assertSomething: (this: ChaiAssertion) => void;
    chainSomething: (this: ChaiAssertion) => void;
    chainAll: (this: ChaiAssertion) => void;
};
