"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { LockKeyhole, Mail, LoaderCircle } from "lucide-react";

import { auth } from "@/lib/firebase/client";

export function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password,
      );

      const idToken = await credential.user.getIdToken();

      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Não foi possível iniciar sua sessão.",
        );
      }

      // A sessão agora é mantida pelo cookie HttpOnly.
      await signOut(auth);

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      console.error("Erro no login administrativo:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível realizar o login.",
      );

      // Evita manter uma autenticação parcial no navegador.
      try {
        await signOut(auth);
      } catch {
        // Sem ação adicional.
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      method="post"
      autoComplete="on"
      className="space-y-5"
    >
      <div className="form-control">
        <label className="label" htmlFor="admin-email">
          <span className="label-text font-medium">
            E-mail
          </span>
        </label>

        <label className="input input-bordered flex items-center gap-3 w-full">
          <Mail size={18} className="opacity-50" />

          <input
            id="admin-email"
            name="email"
            type="email"
            className="grow"
            placeholder="seu@email.com"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            readOnly={loading}
          />
        </label>
      </div>

      <div className="form-control">
        <label className="label" htmlFor="admin-password">
          <span className="label-text font-medium">
            Senha
          </span>
        </label>

        <label className="input input-bordered flex items-center gap-3 w-full">
          <LockKeyhole size={18} className="opacity-50" />

          <input
            id="admin-password"
            name="password"
            type="password"
            className="grow"
            placeholder="Sua senha"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            readOnly={loading}
          />
        </label>
      </div>

      {error && (
        <div role="alert" className="alert alert-error text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={loading}
      >
        {loading ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Autenticando...
          </>
        ) : (
          "Entrar no painel"
        )}
      </button>
    </form>
  );
}
