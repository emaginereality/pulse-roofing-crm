import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      role: 'admin' | 'field'
      tenant_id: string
      rep_id: string | null
    }
  }

  interface User {
    role: string
    tenant_id: string
    rep_id: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string
    tenant_id: string
    rep_id: string | null
  }
}
