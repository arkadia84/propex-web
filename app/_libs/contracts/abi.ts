// USDC ABI (minimal)
export const USDC_ADDRESS = "0x176fd87b4758aea708a5bd354fce17177d0c879a";
export const USDC_ABI = [
  {
    "constant": false,
    "inputs": [
      { "name": "_spender", "type": "address" },
      { "name": "_value", "type": "uint256" }
    ],
    "name": "approve",
    "outputs": [{ "name": "", "type": "bool" }],
    "type": "function"
  }
];

// Propex Contract ABI (minimal)
export const PROPEX_ADDRESS = "0xc1da7510756960f5772f14af06e784d2f6291730";
export const PROPEX_ABI = [
  {
    "inputs": [
      { "internalType": "uint256", "name": "_price", "type": "uint256" }
    ],
    "name": "payToAccess",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "tokenId", "type": "uint256" },
      { "internalType": "uint256", "name": "fraction", "type": "uint256" }
    ],
    "name": "fractionalizeProperty",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
]; 