import { Suspense } from "react";
import SettingsClient from "./SettingsClient";

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <SettingsClient />
    </Suspense>
  );
}