/* Web3 Radar — configuration.
 *
 * Contract addresses are placeholders until the RadarRegistry contract is
 * deployed (testnet first, then mainnet). Fill them in after deploy; the app
 * works fully without them — the on-chain save button stays disabled until
 * a real address is present AND a wallet connection exists (not in this MVP).
 */
"use strict";

const RADAR_CONFIG = {
  // RadarRegistry contract addresses — testnet deployed 2026-11-30 ~20:54 +07,
  // verified on-chain (runtime bytecode matches build exactly).
  CONTRACT_ADDRESS_TESTNET: "0x9efa4528db1a431906e6a6bd2eb4e6bfbb1625c2",
  // Mainnet deployed 2026-11-30 ~21:36 +07 — SAME address as testnet (CREATE
  // address depends only on deployer + nonce 0, identical on both chains).
  CONTRACT_ADDRESS_MAINNET: "0x9efa4528db1a431906e6a6bd2eb4e6bfbb1625c2",

  // Binance Agent ID registry (ERC-721, non-transferable) — verified 2026-11-30.
  AGENT_ID_REGISTRY: "0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F",

  // chainsMask bits (ARCHITECTURE.md §1): 1=BSC, 2=Ethereum, 4=Solana, 8=Base, 16=Robinhood
  CHAINS: { BSC: 1, Ethereum: 2, Solana: 4, Base: 8, Robinhood: 16 },

  // RadarRegistry ABI — matches ARCHITECTURE.md §1 exactly.
  // criteria(address) is the public mapping getter:
  // returns (bool freeOnly, uint256 maxFeeUsdCents, uint256 chainsMask, bool active)
  ABI:   [
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "DuplicateWatch",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "NotAgentIdHolder",
      "type": "error"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "WatchNotFound",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "WatchlistFull",
      "type": "error"
    },
    {
      "inputs": [],
      "name": "ZeroAddress",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "bool",
          "name": "freeOnly",
          "type": "bool"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "maxFeeUsdCents",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "chainsMask",
          "type": "uint256"
        }
      ],
      "name": "CriteriaSet",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "WatchAdded",
      "type": "event"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "address",
          "name": "user",
          "type": "address"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "WatchRemoved",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "AGENT_ID_REGISTRY",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "MAX_WATCHLIST",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "addWatch",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "name": "criteria",
      "outputs": [
        {
          "internalType": "bool",
          "name": "freeOnly",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "maxFeeUsdCents",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "chainsMask",
          "type": "uint256"
        },
        {
          "internalType": "bool",
          "name": "active",
          "type": "bool"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "user",
          "type": "address"
        }
      ],
      "name": "getWatchlist",
      "outputs": [
        {
          "internalType": "address[]",
          "name": "",
          "type": "address[]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "token",
          "type": "address"
        }
      ],
      "name": "removeWatch",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "bool",
          "name": "freeOnly",
          "type": "bool"
        },
        {
          "internalType": "uint256",
          "name": "maxFeeUsdCents",
          "type": "uint256"
        },
        {
          "internalType": "uint256",
          "name": "chainsMask",
          "type": "uint256"
        }
      ],
      "name": "setCriteria",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        },
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "name": "watchlist",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ],

  // Public data sources (all keyless, no sign-in).
  MINTS_INDEX_URL: "https://mints-bnb.pages.dev/projects.json",
  BSC_RPC_URLS: [
    "https://bsc-dataseed2.bnbchain.org",
    "https://bsc-dataseed1.bnbchain.org"
  ],
  SOURCIFY_V2_URL: "https://sourcify.dev/server/v2/contract/56/",
  DEXSCREENER_SEARCH_URL: "https://api.dexscreener.com/latest/dex/search?q=",
  HONEYPOT_URL: "https://api.honeypot.is/v2/IsHoneypot?chainID=56&address=",
  COINGECKO_BNB_URL:
    "https://api.coingecko.com/api/v3/simple/price?ids=binancecoin&vs_currencies=usd"
};
