import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/options'
import { redirect } from 'next/navigation'

export async function requireAuth() {
  const session = await getServerSession(authOptions)
  if (!session) {
    redirect('/login')
  }
  return session
}

export async function requireRole(role: 'admin' | 'field') {
  const session = await requireAuth()
  if (session.user.role !== role) {
    redirect(session.user.role === 'admin' ? '/board' : '/capture')
  }
  return session
}
