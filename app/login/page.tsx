'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    if (result?.error) {
      setError('Invalid email or password')
      setLoading(false)
    } else {
      router.push('/')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-[#185FA5] text-white py-4 px-6">
        <h1 className="text-xl font-bold">Pulse Roofing CRM</h1>
      </div>
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Sign In</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-md text-sm">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none text-lg"
                  placeholder="you@company.com"
                  required
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#185FA5] focus:border-transparent outline-none text-lg"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#185FA5] text-white py-3 px-4 rounded-md text-lg font-medium hover:bg-[#14508a] disabled:opacity-50 transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <p className="text-sm font-medium text-gray-600 mb-3">Demo Credentials</p>
            <div className="space-y-2 text-sm text-gray-500">
              <div className="flex justify-between">
                <span className="font-mono">admin@pulseroofing.com</span>
                <span className="text-gray-400">demo1234</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono">field@pulseroofing.com</span>
                <span className="text-gray-400">demo1234</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono">admin@telgiroofing.com</span>
                <span className="text-gray-400">demo1234</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono">field@telgiroofing.com</span>
                <span className="text-gray-400">demo1234</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
