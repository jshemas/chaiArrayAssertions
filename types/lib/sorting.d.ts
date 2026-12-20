import type { AssertionConstructor, ChaiUtils } from "./types.js";
export interface SortedOptions {
    descending?: boolean;
}
export declare function installSortingAssertions(Assertion: AssertionConstructor, utils: ChaiUtils): void;
