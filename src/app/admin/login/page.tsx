
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/auth/session";

function LoginLoading() {
  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center">
      <span className="loading loading-spinner loading-lg text-primary" />
    </main>
  );
}

async function LoginPageContent() {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-content mb-5">
            <ShieldCheck size={32} />
          </div>

          <p className="text-sm uppercase tracking-[0.2em] text-base-content/60 mb-2">
            SFC — A Joia do Recôncavo
          </p>

          <h1 className="text-3xl font-bold">
            Área administrativa
          </h1>

          <p className="text-base-content/60 mt-3">
            Entre com suas credenciais para gerenciar o portal.
          </p>
        </div>

        <div className="card bg-base-100 shadow-xl border border-base-300">
          <div className="card-body p-7 sm:p-9">
            <h2 className="text-xl font-semibold mb-1">
              Acessar painel
            </h2>

            <p className="text-sm text-base-content/60 mb-5">
              Utilize seu e-mail e senha cadastrados.
            </p>

            <LoginForm />
          </div>
        </div>

        <p className="text-center text-xs text-base-content/50 mt-7">
          SFC — Portal de Cultura e Turismo
        </p>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginPageContent />
    </Suspense>
  );
}
