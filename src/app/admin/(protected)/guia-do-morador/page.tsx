
import { redirect } from 'next/navigation'
import { Compass, Construction } from 'lucide-react'

import { requireAdminSession } from '@/lib/auth/session'

export default async function GuiaDoMoradorAdminPage() {
  const admin = await requireAdminSession()

  if (!admin.isOwner) {
    redirect('/admin')
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Compass size={28} />
        </div>

        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Próxima fase do portal
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Guia do Morador
        </h1>

        <p className="mt-2 max-w-2xl text-base-content/60">
          Um espaço para reunir serviços, informações úteis, contatos e
          referências importantes para quem vive em São Francisco do Conde.
        </p>
      </div>

      <div className="rounded-2xl border border-base-300 bg-base-100 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <Construction className="mt-1 shrink-0 text-accent" size={24} />

          <div>
            <h2 className="text-lg font-bold">
              Módulo em planejamento
            </h2>

            <p className="mt-2 leading-7 text-base-content/65">
              Esta área está reservada para a próxima etapa de desenvolvimento.
              A estrutura será criada com categorias, cadastro de serviços,
              contatos úteis, localização e fluxo de revisão antes da
              publicação.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
