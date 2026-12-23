import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin')
  return !origin || origin === request.nextUrl.origin
}

export async function GET(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getApiAdminAccess('site.banners.view')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  try {
    const snapshot = await adminDb.collection('settings').doc('homepage').get()

    const data = snapshot.data()

    return NextResponse.json({
      autoplay: typeof data?.autoplay === 'boolean' ? data.autoplay : true
    })
  } catch (error) {
    console.error('Erro ao buscar configurações da página inicial:', error)

    return NextResponse.json(
      { error: 'Não foi possível carregar as configurações.' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Origem inválida.' }, { status: 403 })
  }

  const access = await getApiAdminAccess('site.banners.toggle')

  if (!access.authorized) {
    return NextResponse.json({ error: access.error }, { status: access.status })
  }

  const admin = access.admin

  try {
    const body = await request.json()

    if (typeof body.autoplay !== 'boolean') {
      return NextResponse.json(
        { error: 'O valor do autoplay deve ser verdadeiro ou falso.' },
        { status: 400 }
      )
    }

    const settings = {
      autoplay: body.autoplay,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.email
    }

    await adminDb
      .collection('settings')
      .doc('homepage')
      .set(settings, { merge: true })

    return NextResponse.json({
      success: true,
      ...settings
    })
  } catch (error) {
    console.error('Erro ao salvar configurações da página inicial:', error)

    return NextResponse.json(
      { error: 'Não foi possível salvar as configurações.' },
      { status: 500 }
    )
  }
}
