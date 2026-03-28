import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/options'
import { createLead, getLeads } from '@/lib/data'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const lead = createLead({
    tenant_id: session.user.tenant_id,
    rep_id: session.user.rep_id || session.user.tenant_id,
    owner_board: 'rep',
    name: body.name,
    phone: body.phone,
    address: body.address,
    reason: body.reason,
    interest: body.interest,
    followup_days: body.followup_days,
    status: 'new_lead',
  })

  return NextResponse.json(lead)
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const ownerBoard = searchParams.get('ownerBoard') as 'rep' | 'company' | undefined

  const leads = getLeads(
    session.user.tenant_id,
    session.user.rep_id || undefined,
    ownerBoard || undefined
  )

  return NextResponse.json(leads)
}
