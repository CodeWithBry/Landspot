import { Suspense } from "react";
import OTPClient from "./OTPClient";

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <OTPClient />
    </Suspense>
  );
}