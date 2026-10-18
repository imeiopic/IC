/**
 * iopic.world Hardhat Deployment Script
 * Deploys BusinessMoleculeSettlement.sol to the VRE network
 * Governed by the Respect Protocol and Equation of State: I = V * R^2
 */

import hre from 'hardhat';

async function main() {
  console.log('[VRE-DEPLOY] Initiating Business Molecule Settlement Contract deployment...');

  const [deployer] = await hre.ethers.getSigners();
  console.log(`[VRE-DEPLOY] Deploying contracts with sovereign node account: ${deployer.address}`);

  const BusinessMoleculeSettlement = await hre.ethers.getContractFactory('BusinessMoleculeSettlement');
  const settlementEngine = await BusinessMoleculeSettlement.deploy();

  await settlementEngine.waitForDeployment();

  const contractAddress = await settlementEngine.getAddress();
  console.log(`[VRE-DEPLOY] BusinessMoleculeSettlement deployed successfully to: ${contractAddress}`);
  console.log('[VRE-DEPLOY] Reality State Counter: 1111111111111111');
  console.log('[VRE-DEPLOY] Motto: 1 world 1 people 1 goal 1 reality!');

  if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
    console.log('[VRE-DEPLOY] Waiting for block confirmations before automated verification...');
    await settlementEngine.deploymentTransaction().wait(5);

    try {
      await hre.run('verify:verify', {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log('[VRE-DEPLOY] Contract successfully verified on explorer mesh.');
    } catch (error) {
      console.error('[VRE-DEPLOY] Verification warning:', error.message);
    }
  }
}

main().catch((error) => {
  console.error('[VRE-DEPLOY] Deployment failure:', error);
  process.exitCode = 1;
});
