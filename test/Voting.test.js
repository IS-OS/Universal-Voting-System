const UniversalVoting = artifacts.require("UniversalVoting");
const { expectRevert } = require('@openzeppelin/test-helpers');

contract("UniversalVoting", (accounts) => {
  let voting;
  before(async () => {
    voting = await UniversalVoting.deployed();
  });

  it("should create a petition", async () => {
    await voting.createPetition("Test Title", "Test Desc", 3600, { from: accounts[0] });
    const count = await voting.petitionCount();
    assert.equal(count, 1);
  });

  it("should allow voting", async () => {
    await voting.vote(1, true, { from: accounts[1] });
    const [yes] = await voting.getResults(1);
    assert.equal(yes, 1);
  });

  it("should prevent double voting", async () => {
    await expectRevert(voting.vote(1, true, { from: accounts[1] }), "Already voted");
  });

  it("should emit results", async () => {
    // Fast-forward time in Ganache to end voting
    await voting.emitResults(1, { from: accounts[0] });
  });
});