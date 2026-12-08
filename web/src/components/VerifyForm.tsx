"use client";

import { useState } from "react";
import { sha256File } from "@/lib/hash";
import { getReadContract } from "@/lib/contract";
import { friendlyError } from "@/lib/errors";

const GATEWAY = process.env.NEXT_PUBLIC_PINATA_GATEWAY;

type VerifyResult =
  | { match: false; hash: string }
  | { match: true; hash: string; uploader: string; timestamp: number; cid: string };

export default function VerifyForm() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<VerifyResult | null>(null);

  async function handleVerify() {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      // No upload, no wallet, no gas: hash locally + free on-chain read
      const hash = await sha256File(file);
      const doc = await getReadContract().getDocument(hash);
      if (!doc.exists) {
        setResult({ match: false, hash });
      } else {
        setResult({
          match: true,
          hash,
          uploader: doc.uploader,
          timestamp: Number(doc.timestamp),
          cid: doc.cid,
        });
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-xl border p-6">
      <h2 className="text-xl font-semibold">2. Verify a document</h2>
      <p className="text-sm text-gray-500">Your file is hashed in the browser and never uploaded.</p>
      <input
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="block"
      />
      <button
        onClick={handleVerify}
        disabled={!file || busy}
        className="rounded bg-green-600 px-4 py-2 text-white disabled:opacity-40"
      >
        {busy ? "Checking..." : "Verify"}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {result && !result.match && (
        <div className="rounded bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold"> No match</p>
          <p className="break-all">This file (hash {result.hash}) has never been registered. It may have been altered.</p>
        </div>
      )}

      {result && result.match && (
        <div className="space-y-1 break-all rounded bg-green-50 p-4 text-sm text-green-800">
          <p className="font-semibold">Authentic: matches the on-chain record</p>
          <p>Registered by: {result.uploader}</p>
          <p>Registered at: {new Date(result.timestamp * 1000).toLocaleString()}</p>
          <p>Original on IPFS: <a className="underline" href={`${GATEWAY}/ipfs/${result.cid}`} target="_blank">{result.cid}</a></p>
        </div>
      )}
    </section>
  );
}