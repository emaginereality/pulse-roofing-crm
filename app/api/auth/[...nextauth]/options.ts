import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'

const users = [
  { id: '1', email: 'admin@pulseroofing.com', password: 'demo1234', name: 'Pulse Admin', role: 'admin', tenant_id: 'pulse', rep_id: null },
  { id: '2', email: 'field@pulseroofing.com', password: 'demo1234', name: 'Pulse Field Rep', role: 'field', tenant_id: 'pulse', rep_id: 'rep-pulse-01' },
  { id: '3', email: 'admin@telgiroofing.com', password: 'demo1234', name: 'Telgi Admin', role: 'admin', tenant_id: 'telgi', rep_id: null },
  { id: '4', email: 'field@telgiroofing.com', password: 'demo1234', name: 'Telgi Field Rep', role: 'field', tenant_id: 'telgi', rep_id: 'rep-telgi-01' },
]

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const user = users.find(
          (u) => u.email === credentials?.email && u.password === credentials?.password
        )
        if (!user) return null
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tenant_id: user.tenant_id,
          rep_id: user.rep_id,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.tenant_id = (user as any).tenant_id
        token.rep_id = (user as any).rep_id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).id = token.sub || '';
        ;(session.user as any).role = token.role;
        ;(session.user as any).tenant_id = token.tenant_id;
        ;(session.user as any).rep_id = token.rep_id;
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
}
