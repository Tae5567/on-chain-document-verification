import { NextResponse } from "next/server";
import { createHash } from "crypto";



const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    // Validate input
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File too large (max 10 MB)" }, { status: 400 });
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "Only PDF, PNG and JPEG are allowed" }, { status: 400 });
    }

    // 1. SHA-256 on the server
    const bytes = Buffer.from(await file.arrayBuffer());
    const hash = "0x" + createHash("sha256").update(bytes).digest("hex");

    // 2. Pin the file to IPFS through Pinata
    const pinataForm = new FormData();
    pinataForm.append("file", file, file.name);
    pinataForm.append(
      "pinataMetadata",
      JSON.stringify({ name: file.name, keyvalues: { sha256: hash } })
    );

    const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.PINATA_JWT}` },
      body: pinataForm,
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json({ error: `Pinata error: ${text}` }, { status: 502 });
    }

    const data = (await res.json()) as { IpfsHash: string };
    return NextResponse.json({ hash, cid: data.IpfsHash });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}