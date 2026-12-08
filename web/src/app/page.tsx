import RegisterForm from "@/components/RegisterForm";
import VerifyForm from "@/components/VerifyForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-bold">On-Chain Document Verification</h1>
        <p className="mt-2 text-gray-500">
          Register a document&apos;s fingerprint on Ethereum Sepolia. Anyone can later check a copy against it.
        </p>
      </div>
      <RegisterForm />
      <VerifyForm />
    </main>
  );
}