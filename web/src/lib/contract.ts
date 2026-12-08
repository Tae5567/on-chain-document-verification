import { BrowserProvider, Contract, JsonRpcProvider, type Eip1193Provider } from "ethers";
import { REGISTRY_ABI } from "./abi";

declare global {
  interface Window {
    ethereum?: Eip1193Provider; // injected by MetaMask
  }
}

export const REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_REGISTRY_ADDRESS as string;
const RPC_URL = process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL as string;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7"; // 11155111 in hex

/** READ-ONLY contract: talks to Alchemy directly. No wallet, no gas. */
export function getReadContract() {
  const provider = new JsonRpcProvider(RPC_URL);
  return new Contract(REGISTRY_ADDRESS, REGISTRY_ABI, provider);
}

/** WRITE contract: uses MetaMask to sign transactions. */
export async function getWriteContract() {
  if (!window.ethereum) throw new Error("MetaMask not found. Install it from metamask.io.");

  // 1. Ask the user to connect their wallet (MetaMask popup)
  await window.ethereum.request({ method: "eth_requestAccounts" });

  // 2. Make sure MetaMask is on Sepolia, otherwise ask it to switch
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  if (chainId !== SEPOLIA_CHAIN_ID_HEX) {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
    });
  }

  // 3. Create the provider AFTER switching, then get the signer (the user's account)
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return new Contract(REGISTRY_ADDRESS, REGISTRY_ABI, signer);
}