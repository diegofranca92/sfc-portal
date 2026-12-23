import { ShieldAlert } from 'lucide-react'
import Link from 'next/link'

export default function NoPermissionPage() {
  return (
    <div className='flex min-h-[60vh] items-center justify-center'>
      <div className='w-full max-w-md rounded-2xl border border-base-300 bg-base-100 p-8 text-center shadow-sm'>
        <div className='mx-auto flex size-14 items-center justify-center rounded-full bg-error/10 text-error'>
          <ShieldAlert size={28} />
        </div>

        <h1 className='mt-5 text-xl font-bold'>Acesso não autorizado</h1>

        <p className='mt-2 text-sm leading-relaxed text-base-content/60'>
          Sua conta não possui as permissões necessárias para acessar esta
          página. Se acredita que isso é um erro, solicite a liberação ao
          administrador do portal.
        </p>

        <Link href='/admin' className='btn btn-primary mt-6'>
          Voltar ao painel
        </Link>
      </div>
    </div>
  )
}
