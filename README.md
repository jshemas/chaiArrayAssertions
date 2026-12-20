# chai-array-assertions

Array and array-like assertions for [Chai](https://www.chaijs.com/). Use Chai's
existing assertion methods to check whether **some** or **all** elements match,
without writing an `Array.some()` or `Array.every()` callback for each check.

## Contents

- [Installation](#installation)
- [Setup](#setup)
- [Examples](#examples)
- [Sorting assertions](#sorting-assertions)
- [Excluding object properties](#excluding-object-properties)
- [chai-as-promised](#chai-as-promised)
- [sinon-chai](#sinon-chai)
- [TypeScript](#typescript)
- [Behavior](#behavior)
- [Troubleshooting](#troubleshooting)
- [Support](#support)
- [License](#license)
- [Security](#security)

## Installation

```sh
npm install --save-dev chai chai-array-assertions
```

This package requires Node.js 18 or newer and is designed for Chai 6 or newer.

## Setup

Register the plugin once before running your assertions:

### ES modules

```js
import * as chai from "chai";
import chaiArrayAssertions from "chai-array-assertions";

chai.use(chaiArrayAssertions);

const { expect } = chai;
```

### CommonJS

```js
const chai = require("chai");
const chaiArrayAssertions =
  require("chai-array-assertions").default;

chai.use(chaiArrayAssertions);

const { expect } = chai;
```

## Examples

Use `.include.something` to assert that at least one element satisfies the
following Chai assertion:

```js
expect([1, 2, 3]).to.include.something.equal(2);
expect([1, 2, 3]).to.contain.something.above(2);
expect([{ id: 1 }, { id: 2 }])
  .to.include.something.have.property("id", 2);
expect(["abc", "bcd"]).to.include.something.include("bc");
```

Use `.all` to assert that every element satisfies the following assertion:

```js
expect([2, 4, 6]).to.have.all.above(0);
expect([{ active: true }, { active: true }])
  .to.have.all.property("active", true);
expect([{ deleted_at: new Date() }, { deleted_at: new Date() }])
  .to.have.all.property("deleted_at").that.is.a("date");
expect(["abc", "bcd"]).to.have.all.include("bc");
expect([true, true]).to.have.all.true;
expect([false, false]).to.have.all.false;
expect([false, true, false]).to.have.all.a("boolean");
```

Use `.all(depth)` to traverse that many nested array levels:

```js
expect([[1], [1]]).to.all(2).equal(1);
expect([[[1]], [[1]]]).to.all(3).equal(1);
```

Use `.each(start, end)` to assert over an inclusive index range. `.each` without
arguments is a synonym for `.all`; with one argument, the range runs from that
start index through the end of the array.

```js
expect([1, 2, 99]).to.each(0, 1).below(3);
expect([99, 1, 2]).to.each(1).below(3);
```

Range indices are clamped to the valid array bounds. A reversed range contains
no elements.

The existential chain is also available as `.thing`, `.item`, `.one`, `.some`,
and `.any`:

```js
expect(["chai", "mocha"]).to.include.some.equal("mocha");
```

Negation works with both forms:

```js
expect([1, 2, 3]).to.not.include.something.equal(4);
expect([1, 2, 3]).to.not.have.all.above(2);
```

## Sorting assertions

Use `.sorted` or the `.ascending` property to assert ascending order:

```js
expect([1, 2, 3]).to.be.sorted();
expect([1, 2, 3]).to.be.ascending;
expect([1, 2, 3]).to.be.sorted({ descending: false });
```

Use `.descending` or `descending: true` for descending order:

```js
expect([3, 2, 1]).to.be.sorted({ descending: true });
expect([3, 2, 1]).to.be.descending;
```

Use `sortedBy`, `ascendingBy`, or `descendingBy` with an object property:

```js
expect([{ id: 1 }, { id: 2 }]).to.be.sortedBy("id");
expect([{ id: 1 }, { id: 2 }]).to.be.ascendingBy("id");
expect([{ id: 2 }, { id: 1 }]).to.be.descendingBy("id");
```

Sorting supports arrays and array-like values. Boolean options remain
supported as a backwards-compatible shorthand:

```js
expect([3, 2, 1]).to.be.sorted(true);
expect([{ id: 2 }, { id: 1 }]).to.be.sortedBy("id", true);
```

## Excluding object properties

Use `.excluding` to remove top-level properties before a deep equality assertion:

```js
expect({ id: 1, name: "A" })
  .excluding("id")
  .to.deep.equal({ id: 99, name: "A" });

expect([{ id: 1, name: "A" }])
  .excluding(["id"])
  .to.deep.equal([{ id: 99, name: "A" }]);
```

Use `.excludingEvery` to remove matching properties at every nested object level:

```js
expect({ id: 1, nested: { id: 2, name: "A" } })
  .excludingEvery("id")
  .to.deep.equal({ nested: { name: "A" } });
```

The assert API has matching helpers:

```js
chai.assert.deepEqualExcluding(
  { id: 1, name: "A" },
  { id: 99, name: "A" },
  "id",
);

chai.assert.deepEqualExcludingEvery(
  { id: 1, nested: { id: 2 } },
  { nested: {} },
  "id",
);
```

## chai-as-promised

Array assertions can be used with promises by registering
`chai-as-promised` after `chai-array-assertions`:

```js
import * as chai from "chai";
import chaiAsPromised from "chai-as-promised";
import chaiArrayAssertions from "chai-array-assertions";

chai.use(chaiArrayAssertions);
chai.use(chaiAsPromised);

await chai
  .expect(Promise.resolve([{ test: "test" }, { test: "test" }]))
  .to.eventually.all.have.property("test", "test");
```

Promise assertions should be awaited or returned from an async test.

## sinon-chai

Array assertions can also scope assertions provided by `sinon-chai`. Register
both plugins before using the assertions:

```js
import * as chai from "chai";
import sinonChai from "sinon-chai";
import sinon from "sinon";
import chaiArrayAssertions from "chai-array-assertions";

chai.use(chaiArrayAssertions);
chai.use(sinonChai);

const spies = [sinon.spy(), sinon.spy(), sinon.spy()];
spies.forEach((spy) => spy());

chai.expect(spies).to.all.have.been.called;
chai.expect(spies).to.all.have.been.calledOnce;
```

Plugin registration order is supported for both plugins.

## TypeScript

TypeScript declarations are included in the package. Import and register the
plugin as usual:

```ts
import * as chai from "chai";
import chaiArrayAssertions from "chai-array-assertions";

chai.use(chaiArrayAssertions);

chai.expect([1, 2, 3]).to.include.something.equal(2);
```

## Behavior

- `.include.something` passes when at least one element matches. It fails for
  an empty collection.
- `.all` passes only when every element matches. It passes for an empty
  collection, following the usual “every element” semantics.
- `.sorted`, `.ascending`, and `.descending` check collection order. Empty
  collections are considered sorted in either direction.
- `.sortedBy`, `.ascendingBy`, and `.descendingBy` check order by an object
  property.
- Chained assertions continue from the selected property, so
  `.property("deleted_at").that.is.a("date")` checks each property's type.
- Assertions are applied to JavaScript arrays and array-like values with a
  non-negative safe-integer `length`.
- Chai's native `.all.keys(...)` assertion remains available for checking
  object keys.

## Troubleshooting

- Register `chai-array-assertions` before running assertions. Repeated
  registration with `chai.use` is not required.
- Register `chai-as-promised` after `chai-array-assertions`, then await or
  return promise assertions.
- `sinon-chai` and `chai-array-assertions` support either registration order.
- Chai's native `.all.keys(...)` assertion remains available for checking
  object keys; it is intentionally not scoped to array elements.

## Support

If chai-array-assertions helps your project, please consider [sponsoring its maintenance](https://github.com/sponsors/jshemas). Sponsorship supports dependency updates, bug fixes, compatibility testing, documentation, and improvements to the library.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

## Security

See [SECURITY.md](SECURITY.md) for security reporting instructions.
