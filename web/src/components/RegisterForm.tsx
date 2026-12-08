"use client";

import { useState } from "react";
import { EventLog } from "ethers";
import { sha256File } from "@/lib/hash";
import { getReadContract, getWriteContract } from "@/lib/contract";
import { friendlyError } from "@/lib/errors";

const GATEWAY = process.env.NEXT_PUBLIC_PINATA_GATEWAY;

type Registered = {
  hash: string;
  cid: string;
  txHash: string;
  blockNumber: number;
  uploader: string;
  timestamp: number;
};

export default function RegisterForm() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Registered | null>(null);

  async function handleRegister() {
    if (!file) return;
    setBusy(true);
    setResult(null);

    try {
      setStatus("1/5 Hashing the file in your browser...");
      const localHash = await sha256File(file);

      setStatus("2/5 Checking whether this exact file is already registered...");
      const existing = await getReadContract().getDocument(localHash);
      if (existing.exists) {
        const when = new Date(Number(existing.timestamp) * 1000).toLocaleString();
        setStatus(`Already registered by ${existing.uploader} on ${when}. Nothing to do.`);
        return;
      }

      setStatus("3/5 Uploading to IPFS via Pinata...");
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Upload failed");

      // Don't blindly trust the server: compare its hash with ours
      if (data.hash !== localHash) throw new Error("Server hash differs from browser hash. Aborting.");

      setStatus("4/5 Confirm the transaction in MetaMask...");
      const contract = await getWriteContract();
      const tx = await contract.registerDocument(localHash, data.cid);

      setStatus(`5/5 Transaction sent. Waiting for it to be mined (~12s)...`);
      const receipt = await tx.wait();

      // Read the DocumentRegistered event from the transaction logs
      const event = receipt?.logs.find(
        (log: unknown) => log instanceof EventLog && log.eventName === "DocumentRegistered"
      ) as EventLog | undefined;

      setResult({
        hash: localHash,
        cid: data.cid,
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        uploader: event?.args.uploader ?? "",
        timestamp: Number(event?.args.timestamp ?? 0),
      });
      setStatus("Registered on-chain");
    } catch (err) {
      setStatus(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border p-6">
      <h2 className="text-xl font-semibold">1. Register a document</h2>
      <input
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block"
      />
      <button
        onClick={handleRegister}
        disabled={!file || busy}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
      >
        {busy ? "Working..." : "Register on-chain"}
      </button>

      {status && <p className="text-sm">{status}</p>}

      {result && (
        <dl className="space-y-2 break-all text-sm">
          <div><dt className="font-medium">SHA-256</dt><dd>{result.hash}</dd></div>
          <div>
            <dt className="font-medium">IPFS CID</dt>
            <dd><a className="text-blue-600 underline" href={`${GATEWAY}/ipfs/${result.cid}`} target="_blank">{result.cid}</a></dd>
          </div>
          <div><dt className="font-medium">Uploader</dt><dd>{result.uploader}</dd></div>
          <div><dt className="font-medium">Timestamp</dt><dd>{new Date(result.timestamp * 1000).toLocaleString()}</dd></div>
          <div>
            <dt className="font-medium">Transaction (block {result.blockNumber})</dt>
            <dd><a className="text-blue-600 underline" href={`https://sepolia.etherscan.io/tx/${result.txHash}`} target="_blank">{result.txHash}</a></dd>
          </div>
        </dl>
      )}
    </section>
  );
}