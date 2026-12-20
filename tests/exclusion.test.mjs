import assert from "node:assert/strict";
import * as chai from "../node_modules/chai/index.js?exclusion-tests";
import * as pluginModule from "../dist/esm/lib/plugin.js";

describe("property exclusion assertions", function () {
  const pluginExport = pluginModule.default ?? pluginModule;
  const plugin = pluginExport.default ?? pluginExport;
  chai.use(plugin);

  it("excludes top-level properties", function () {
    chai.expect({ id: 1, name: "A" })
      .excluding("id")
      .to.deep.equal({ id: 99, name: "A" });

    chai.expect([{ id: 1, name: "A" }])
      .excluding(["id"])
      .to.deep.equal([{ id: 99, name: "A" }]);
  });

  it("excludes properties recursively", function () {
    chai.expect({
      id: 1,
      nested: {
        id: 2,
        name: "A",
      },
    })
      .excludingEvery("id")
      .to.deep.equal({
        nested: {
          name: "A",
        },
      });
  });

  it("supports the assert API", function () {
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
  });

  it("supports circular object references", function () {
    const actual = { id: 1, name: "A" };
    actual.self = actual;
    const expected = { id: 99, name: "A" };
    expected.self = expected;

    chai.expect(actual)
      .excluding("id")
      .to.deep.equal(expected);
  });

  it("validates property arguments", function () {
    assert.throws(
      () => chai.expect({ id: 1 }).excluding(123),
      TypeError,
    );
  });
});
