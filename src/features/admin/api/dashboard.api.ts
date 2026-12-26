import { apiRequest, isUsingMockApi, mockStore } from '../../../lib/api/client';
export interface DashboardSummary { pendingAccounts: number; partners: number; listings: number; availableListings: number; collectedRequests: number }
export async function getDashboardApi(signal?: AbortSignal): Promise<DashboardSummary> {
  if (isUsingMockApi()) {
    const partners = mockStore.accounts.filter(a => a.role === 'business' || a.role === 'receiving_organization');
    return { pendingAccounts: partners.filter(a => a.accountStatus === 'pending').length, partners: partners.length, listings: mockStore.listings.length, availableListings: mockStore.listings.filter(l => l.status === 'available').length, collectedRequests: mockStore.requests.filter(r => r.status === 'collected').length };
  }
  return (await apiRequest<{data: DashboardSummary}>('/admin/dashboard', {signal, cache:'no-store'})).data;
}
