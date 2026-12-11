import LoginForm from "@/components/auth/login-form";
import { PreviousSession } from "@/components/auth/previous-session";
import { Suspense } from "react";

export default function AdminLoginPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Admin Login</h1>
      <LoginForm />
      <Suspense fallback={null}>
        <PreviousSession redirectTo="/admin/login" />
      </Suspense>
    </div>
  );
}
