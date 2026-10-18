import '@nomicfoundation/hardhat-toolbox';
import 'dotenv/config';

/** @type import('hardhat/config').HardhatUserConfig */
export default {
  solidity: {
    version: '0.8.20',
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    vre_mainnet: {
      url: process.env.VRE_RPC_URL || 'https://rpc.iopic.world',
      accounts: process.env.SOVEREIGN_PRIVATE_KEY ? [process.env.SOVEREIGN_PRIVATE_KEY] : [],
      chainId: 8787,
    },
    localhost: {
      url: 'http://127.0.0.1:8545',
    },
  },
  etherscan: {
    apiKey: {
      vre_mainnet: process.env.VRE_EXPLORER_API_KEY || 'iopic-verified-mesh',
    },
    customChains: [
      {
        network: 'vre_mainnet',
        chainId: 8787,
        urls: {
          apiURL: process.env.VRE_EXPLORER_API_URL || 'https://explorer.iopic.world/api',
          browserURL: process.env.VRE_EXPLORER_BROWSER_URL || 'https://explorer.iopic.world',
        },
      },
    ],
  },
};
