import assert from "node:assert/strict";
import * as chaiArrayFirst from "../node_modules/chai/index.js?sinon-array-first-tests";
import * as chaiSinonFirst from "../node_modules/chai/index.js?sinon-sinon-first-tests";
import sinon from "sinon";
import sinonChaiModule from "sinon-chai";
import * as arrayPluginModule from "../dist/esm/index.js";

const sinonChai =
  sinonChaiModule.default ?? sinonChaiModule;
const arrayPluginExport =
  arrayPluginModule.default ?? arrayPluginModule;
const arrayPlugin =
  arrayPluginExport.default ?? arrayPluginExport;

describe("sinon-chai integration", function () {
  it("scopes Sinon properties when the array plugin is registered first", function () {
    chaiArrayFirst.use(arrayPlugin);
    chaiArrayFirst.use(sinonChai);

    const spies = [sinon.spy(), sinon.spy(), sinon.spy()];
    spies.forEach((spy) => spy());

    chaiArrayFirst.expect(spies).to.all.have.been.called;
    chaiArrayFirst.expect(spies).to.all.have.been.calledOnce;

    assert.throws(
      () => chaiArrayFirst.expect([sinon.spy(), sinon.spy()]).to.all.have.been.called,
      chaiArrayFirst.AssertionError,
    );
  });

  it("scopes existing Sinon properties when Sinon-Chai is registered first", function () {
    chaiSinonFirst.use(sinonChai);
    chaiSinonFirst.use(arrayPlugin);

    const spies = [sinon.spy(), sinon.spy()];
    spies.forEach((spy) => spy(0));

    chaiSinonFirst.expect(spies).to.all.have.been.called;
    chaiSinonFirst.expect(spies).to.all.have.been.calledOnce;
    chaiSinonFirst.expect(spies).to.all.have.been.calledWith(0);

    assert.throws(
      () =>
        chaiSinonFirst
          .expect([sinon.spy(), sinon.spy()])
          .to.all.have.been.called,
      chaiSinonFirst.AssertionError,
    );
  });
});
