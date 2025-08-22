const UniversalVoting = artifacts.require("UniversalVoting");

module.exports = function (deployer) {
  deployer.deploy(UniversalVoting);
};