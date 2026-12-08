# On-Chain Document Verification System

Register a document's fingerprint on Ethereum and let anyone verify a copy later, without trusting a central server.

**Live contract (Sepolia):** [`0xD1904187004429D98EaAC7DF2163a1872307dc4D`](https://sepolia.etherscan.io/address/0xD1904187004429D98EaAC7DF2163a1872307dc4D)

## How it works

1. A user uploads a PDF or image.
2. The app computes the file's **SHA-256 hash** (its unique fingerprint).
3. The file is stored on **IPFS** via Pinata.
4. A **Solidity smart contract** records the hash, IPFS CID, uploader address and timestamp.
5. To verify, anyone uploads a copy. It is hashed **in the browser** and checked against the on-chain record.
   - Match: the file is identical to the original.
   - No match: the file was altered or never registered.

The blockchain stores **proof** of the document, not the document itself.

```
Register:  Browser → Next.js API → Pinata/IPFS (returns CID)
           Browser → MetaMask → DocumentRegistry.registerDocument(hash, CID)

Verify:    Browser hashes file → DocumentRegistry.getDocument(hash)  (free read)
```

## Tech stack

- **Smart contract:** Solidity, Foundry
- **Blockchain:** Ethereum Sepolia testnet
- **Storage:** IPFS (Pinata)
- **Frontend/backend:** Next.js, TypeScript, ethers.js, Tailwind CSS
- **Wallet:** MetaMask

## Project structure

```
doc-verify/
├── contracts/   # Foundry project: contract, tests, deploy script
└── web/         # Next.js app: upload API route + register/verify UI
```

## Run it locally

### Prerequisites
Node.js 20+, Foundry, MetaMask with some Sepolia ETH, and a Pinata account.

### Smart contract
```bash
cd contracts
forge build
forge test -vv
```

### Web app
```bash
cd web
npm install
```

Create `web/.env.local`:
```
PINATA_JWT=<your_pinata_jwt>
NEXT_PUBLIC_REGISTRY_ADDRESS=0xD1904187004429D98EaAC7DF2163a1872307dc4D
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud
```

```bash
npm run dev
```
Open http://localhost:3000.