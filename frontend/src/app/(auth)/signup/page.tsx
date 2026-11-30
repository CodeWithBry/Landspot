import { Suspense } from "react";
import SignUpClient from "./SignUpClient";

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <SignUpClient />
    </Suspense>
  );
}