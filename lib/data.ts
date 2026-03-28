import { sendReviewRequest, sendInternalAlert } from './sms'

export type Lead = {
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

export type Tenant = {
  id: string
  name: string
  model: 'shared' | 'independent'
}

const tenants: Tenant[] = [
  { id: 'pulse', name: 'Pulse Roofing', model: 'shared' },
  { id: 'telgi', name: 'Telgi Roofing', model: 'independent' },
]

const leads: Lead[] = [
  { id: '1', tenant_id: 'pulse', rep_id: 'rep-pulse-01', owner_board: 'company', name: 'Marcus Webb', phone: '7135550101', address: '4821 Fallbrook Dr, Houston TX 77018', reason: 'Storm damage concern', interest: 'Hot', followup_days: 3, status: 'claim_filed', created_at: '2025-03-20' },
  { id: '2', tenant_id: 'pulse', rep_id: 'rep-pulse-01', owner_board: 'company', name: 'Sandra Okafor', phone: '7135550102', address: '3310 Westheimer Rd, Houston TX 77081', reason: 'Neighbor referral', interest: 'Warm', followup_days: 7, status: 'roof_analysis', created_at: '2025-03-22' },
  { id: '3', tenant_id: 'pulse', rep_id: 'rep-pulse-01', owner_board: 'company', name: 'Terry Blanchard', phone: '7135550103', address: '7744 Almeda Rd, Houston TX 77096', reason: 'Free quote requested', interest: 'Cold', followup_days: 14, status: 'new_lead', created_at: '2025-03-25' },
  { id: '4', tenant_id: 'pulse', rep_id: 'rep-pulse-01', owner_board: 'company', name: 'Diane Fuentes', phone: '7135550104', address: '2201 Kirby Dr, Houston TX 77019', reason: 'Visible roof damage', interest: 'Hot', followup_days: 1, status: 'approved', created_at: '2025-03-18' },
  { id: '5', tenant_id: 'pulse', rep_id: 'rep-pulse-01', owner_board: 'company', name: 'Kevin Tran', phone: '7135550105', address: '5533 Bellaire Blvd, Houston TX 77081', reason: 'Storm damage concern', interest: 'Warm', followup_days: 3, status: 'new_lead', created_at: '2025-03-26' },
  { id: '6', tenant_id: 'telgi', rep_id: 'rep-telgi-01', owner_board: 'rep', name: 'Alicia Monroe', phone: '7135550106', address: '8812 Bissonnet St, Houston TX 77074', reason: 'Neighbor referral', interest: 'Hot', followup_days: 1, status: 'roof_analysis', created_at: '2025-03-24' },
  { id: '7', tenant_id: 'telgi', rep_id: 'rep-telgi-01', owner_board: 'rep', name: 'Darnell Price', phone: '7135550107', address: '3301 Gulf Fwy, Houston TX 77003', reason: 'Visible roof damage', interest: 'Warm', followup_days: 3, status: 'new_lead', created_at: '2025-03-27' },
]

// Supabase: supabase.from('tenants').select('*').eq('id', id).single()
export function getTenant(id: string): Tenant | undefined {
  return tenants.find((t) => t.id === id)
}

// Supabase: supabase.from('leads').select('*').eq('tenant_id', tenantId).eq('rep_id', repId).eq('owner_board', ownerBoard)
export function getLeads(tenantId: string, repId?: string, ownerBoard?: 'rep' | 'company'): Lead[] {
  return leads.filter((lead) => {
    if (lead.tenant_id !== tenantId) return false
    if (repId && lead.rep_id !== repId) return false
    if (ownerBoard && lead.owner_board !== ownerBoard) return false
    return true
  })
}

// Supabase: supabase.from('leads').insert(data).select().single()
export function createLead(data: Omit<Lead, 'id' | 'created_at' | 'handed_off_at' | 'rating'>): Lead {
  const newLead: Lead = {
    ...data,
    id: Date.now().toString(),
    owner_board: 'rep',
    created_at: new Date().toISOString(),
  }
  leads.push(newLead)
  return newLead
}

// Supabase: supabase.from('leads').update({ status }).eq('id', id).select().single()
export function updateLeadStatus(id: string, status: Lead['status']): Lead | null {
  const lead = leads.find((l) => l.id === id)
  if (!lead) return null
  lead.status = status
  return lead
}

// Supabase: supabase.from('leads').update({ owner_board: 'company', handed_off_at: new Date().toISOString() }).eq('id', id).select().single()
export function handOffToCompany(id: string): Lead | null {
  const lead = leads.find((l) => l.id === id)
  if (!lead) return null
  lead.owner_board = 'company'
  lead.handed_off_at = new Date().toISOString()
  return lead
}

// Supabase: supabase.from('leads').update({ rating }).eq('id', leadId).select().single()
export function triggerReviewFlow(leadId: string, rating: number): Lead | null {
  const lead = leads.find((l) => l.id === leadId)
  if (!lead) return null
  lead.rating = rating
  lead.status = 'complete'

  if (rating >= 4) {
    sendReviewRequest(lead.phone, lead.name)
  } else {
    sendInternalAlert('7135550000', lead.name, rating)
  }

  return lead
}
