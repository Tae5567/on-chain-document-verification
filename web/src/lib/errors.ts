import { isError } from "ethers";

export function friendlyError(err: unknown): string {
  if (isError(err, "ACTION_REJECTED")) return "You rejected the request in MetaMask.";
  if (isError(err, "INSUFFICIENT_FUNDS")) return "Not enough Sepolia ETH for gas. Use a faucet.";
  if (isError(err, "CALL_EXCEPTION")) {
    if (err.revert?.name === "AlreadyRegistered") return "This exact document is already registered.";
    if (err.revert) return `Contract rejected the call: ${err.revert.name}`;
    return `Contract call failed: ${err.shortMessage}`;
  }
  if (err instanceof Error) return err.message;
  return String(err);
}