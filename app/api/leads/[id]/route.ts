import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/options'
import { updateLeadStatus, handOffToCompany, triggerReviewFlow } from '@/lib/data'
import { notifyCompanyOfHandoff } from '@/lib/sms'

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()

  if (body.action === 'handoff') {
    const lead = handOffToCompany(params.id)
    if (lead) {
      notifyCompanyOfHandoff(session.user.tenant_id, lead)
    }
    return NextResponse.json(lead)
  }

  if (body.action === 'complete') {
    const lead = triggerReviewFlow(params.id, body.rating)
    return NextResponse.json(lead)
  }

  if (body.status) {
    const lead = updateLeadStatus(params.id, body.status)
    return NextResponse.json(lead)
  }

  return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
}
