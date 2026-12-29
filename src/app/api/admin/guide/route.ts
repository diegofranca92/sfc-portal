import { NextRequest, NextResponse } from 'next/server'

import { getApiAdminAccess } from '@/lib/auth/admin-api'
import { adminDb } from '@/lib/firebase/firebase-admin'
import {
  GUIDE_RESOURCES,
  isGuideResource
} from '@/lib/guide/guide-config'

import type { GuideResource } from '@/types/resident-guide'

export async function GET(request: NextRequest) {
  try {
    const resource = request.nextUrl.searchParams.get(
      'resource'
    )

    if (!resource || !isGuideResource(resource)) {
      return NextResponse.json(
        { error: 'Informe uma área válida do Guia.' },
        { status: 400 }
      )
    }

    const config = GUIDE_RESOURCES[resource]

    const access = await getApiAdminAccess(
      config.permission.view
    )

    if (!access.authorized) {
      return NextResponse.json(
        { error: access.error },
        { status: access.status }
      )
    }

    const snapshot = await adminDb
      .collection(config.collection)
      .get()

    const records: Record<string, unknown>[] =
      snapshot.docs.map(document => ({
        id: document.id,
        ...document.data()
      }))

    records.sort(
      (a, b) =>
        Number(a.order ?? 0) -
        Number(b.order ?? 0)
    )

    return NextResponse.json({
      resource: resource as GuideResource,
      records
    })
  } catch (error) {
    console.error(
      'Erro ao carregar registros do Guia:',
      error
    )

    return NextResponse.json(
      { error: 'Não foi possível carregar os registros.' },
      { status: 500 }
    )
  }
}