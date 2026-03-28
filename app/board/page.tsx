'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type Lead = {
  id: string
  tenant_id: string
  rep_id: string
  owner_board: 'rep' | 'company'
  name: string
  phone: string
  address: string
  reason: string
  interest: 'Hot' | 'Warm' | 'Cold'
  followup_days: number
  status: 'new_lead' | 'roof_analysis' | 'claim_filed' | 'approved' | 'complete'
  rating?: number
  handed_off_at?: string
  created_at: string
}

const COLUMNS = [
  { id: 'new_lead', label: 'New Lead' },
  { id: 'roof_analysis', label: 'Roof Analysis' },
  { id: 'claim_filed', label: 'Claim Filed' },
  { id: 'approved', label: 'Approved' },
  { id: 'complete', label: 'Complete' },
] as const

const INTEREST_COLORS: Record<string, string> = {
  Hot: 'bg-red-100 text-red-700',
  Warm: 'bg-amber-100 text-amber-700',
  Cold: 'bg-blue-100 text-blue-700',
}

const TENANT_NAMES: Record<string, string> = {
  pulse: 'Pulse Roofing',
  telgi: 'Telgi Roofing',
}

const TENANT_MODELS: Record<string, 'shared' | 'independent'> = {
  pulse: 'shared',
  telgi: 'independent',
}

export default function BoardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [leads, setLeads] = useState<Lead[]>([])
  const [draggedLead, setDraggedLead] = useState<Lead | null>(null)
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null)
  const [reviewModal, setReviewModal] = useState<Lead | null>(null)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)

  const tenantModel = session?.user ? TENANT_MODELS[session.user.tenant_id] : 'shared'
  const isIndependentRep = tenantModel === 'independent' && session?.user?.role === 'field'

  const fetchLeads = useCallback(async () => {
    if (!session) return
    const boardType = isIndependentRep ? 'rep' : 'company'
    const res = await fetch(`/api/leads?ownerBoard=${boardType}`)
    const data = await res.json()
    setLeads(data)
  }, [session, isIndependentRep])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
    if (status === 'authenticated') {
      fetchLeads()
    }
  }, [status, router, fetchLeads])

  function handleDragStart(e: React.DragEvent, lead: Lead) {
    setDraggedLead(lead)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', lead.id)
  }

  function handleDragOver(e: React.DragEvent, columnId: string) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverColumn(columnId)
  }

  function handleDragLeave() {
    setDragOverColumn(null)
  }

  async function handleDrop(e: React.DragEvent, targetStatus: string) {
    e.preventDefault()
    setDragOverColumn(null)

    if (!draggedLead || draggedLead.status === targetStatus) {
      setDraggedLead(null)
      return
    }

    if (targetStatus === 'complete') {
      setReviewModal(draggedLead)
      setDraggedLead(null)
      return
    }

    setLeads((prev) =>
      prev.map((l) =>
        l.id === draggedLead.id ? { ...l, status: targetStatus as Lead['status'] } : l
      )
    )

    await fetch(`/api/leads/${draggedLead.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: targetStatus }),
    })

    setDraggedLead(null)
  }

  async function handleReviewConfirm() {
    if (!reviewModal || rating === 0) return

    setLeads((prev) =>
      prev.map((l) =>
        l.id === reviewModal.id ? { ...l, status: 'complete', rating } : l
      )
    )

    await fetch(`/api/leads/${reviewModal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'complete', rating }),
    })

    setReviewModal(null)
    setRating(0)
    setHoverRating(0)
  }

  function handleReviewCancel() {
    setReviewModal(null)
    setRating(0)
    setHoverRating(0)
  }

  async function handleHandoff(leadId: string) {
    setLeads((prev) => prev.filter((l) => l.id !== leadId))

    await fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'handoff' }),
    })
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    )
  }

  if (!session) return null

  const tenantName = TENANT_NAMES[session.user.tenant_id] || session.user.tenant_id

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-[#185FA5] text-white px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">{tenantName}</h1>
          <span className="text-sm bg-white/20 px-2 py-0.5 rounded">
            {session.user.role === 'admin' ? 'Admin' : 'Field Rep'}
          </span>
          {isIndependentRep && (
            <span className="text-sm bg-amber-400/30 px-2 py-0.5 rounded">My Board</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm">{session.user.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-sm bg-white/20 hover:bg-white/30 px-3 py-1 rounded transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex gap-4 min-w-max h-full">
          {COLUMNS.map((column) => {
            const columnLeads = leads.filter((l) => l.status === column.id)
            const isOver = dragOverColumn === column.id
            return (
              <div
                key={column.id}
                className={`w-72 rounded-lg flex flex-col shrink-0 transition-colors ${
                  isOver ? 'bg-blue-100 ring-2 ring-[#185FA5]' : 'bg-gray-200'
                }`}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.id)}
              >
                {/* Column Header */}
                <div className="px-3 py-2 flex items-center justify-between border-b border-gray-300">
                  <h2 className="font-semibold text-gray-700 text-sm">{column.label}</h2>
                  <span className="bg-gray-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                    {columnLeads.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="p-2 flex-1 overflow-y-auto space-y-2 min-h-[200px]">
                  {columnLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead)}
                      className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold text-gray-900 text-sm">{lead.name}</h3>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ml-2 ${
                            INTEREST_COLORS[lead.interest]
                          }`}
                        >
                          {lead.interest}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{lead.address}</p>
                      <p className="text-xs text-gray-400 mt-1">{lead.reason}</p>
                      <div className="flex items-center justify-between mt-2">
                        {lead.owner_board === 'rep' && (
                          <span className="text-xs bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded">
                            Rep board
                          </span>
                        )}
                        <span className="text-xs text-gray-400 ml-auto">
                          {new Date(lead.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {isIndependentRep && column.id === 'approved' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleHandoff(lead.id)
                          }}
                          className="mt-2 w-full bg-[#185FA5] text-white text-xs py-1.5 rounded hover:bg-[#14508a] transition-colors"
                        >
                          Ready for Crew
                        </button>
                      )}
                    </div>
                  ))}
                  {columnLeads.length === 0 && (
                    <div className="text-center text-gray-400 text-xs py-8">
                      Drop leads here
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {reviewModal.name} &mdash; mark as complete
            </h2>

            <div className="flex justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="text-4xl transition-colors"
                >
                  <span
                    className={
                      star <= (hoverRating || rating) ? 'text-amber-400' : 'text-gray-300'
                    }
                  >
                    ★
                  </span>
                </button>
              ))}
            </div>

            {rating > 0 && rating <= 3 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg mb-4 text-sm">
                Internal alert will be sent to management.
              </div>
            )}
            {rating > 3 && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4 text-sm">
                Google review SMS will be sent to client.
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleReviewCancel}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReviewConfirm}
                disabled={rating === 0}
                className="flex-1 px-4 py-2 bg-[#185FA5] text-white rounded-lg hover:bg-[#14508a] disabled:opacity-50 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
