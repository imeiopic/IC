/**
 * iopic.world Hardhat Verification Script
 * Verifies a deployed BusinessMoleculeSettlement contract on the VRE explorer mesh.
 */

import hre from 'hardhat';

async function main() {
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!contractAddress) {
    throw new Error('CONTRACT_ADDRESS must be set before running verify.js');
  }

  console.log(`[VRE-VERIFY] Verifying contract at ${contractAddress}...`);

  await hre.run('verify:verify', {
    address: contractAddress,
    constructorArguments: [],
  });

  console.log('[VRE-VERIFY] Contract verification complete.');
}

main().catch((error) => {
  console.error('[VRE-VERIFY] Verification failure:', error);
  process.exitCode = 1;
});
