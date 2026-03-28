import http from './http'

// Generic list response wrapper matching backend ApiResponse<List<T>>
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export function listApi<T>(path: string) {
  return {
    getAll(client: string): Promise<T[]> {
      return http.get<ApiResponse<T[]>>(path, { params: { client } }).then((r) => r.data.data)
    },
    getById(uuid: string): Promise<T> {
      return http.get<ApiResponse<T>>(`${path}/${uuid}`).then((r) => r.data.data)
    },
    getDetail<D>(uuid: string): Promise<D> {
      return http.get<ApiResponse<D>>(`${path}/${uuid}/detail`).then((r) => r.data.data)
    },
    create(payload: Partial<T> | Record<string, unknown>): Promise<T> {
      return http.post<ApiResponse<T>>(path, payload).then((r) => r.data.data)
    },
    update(uuid: string, payload: Partial<T> | Record<string, unknown>): Promise<T> {
      return http.put<ApiResponse<T>>(`${path}/${uuid}`, payload).then((r) => r.data.data)
    },
    setStatus(uuid: string, status: number): Promise<void> {
      return http.put(`${path}/${uuid}/status/${status}`).then(() => undefined)
    },
  }
}

// Module APIs
export const purchaseContractApi = listApi('/logistics/purchaseContracts')
export const purchaseRequestApi = listApi('/logistics/purchaseRequests')
export const purchaseReturnOrderApi = listApi('/logistics/purchaseReturnOrders')
export const inquiryApi = listApi('/logistics/inquiries')
export const inboundDeliveryApi = listApi('/logistics/inboundDeliveries')
export const outboundDeliveryApi = listApi('/logistics/outboundDeliveries')
export const qualityInspectOrderApi = listApi('/logistics/qualityInspectOrders')
export const wasteProcessOrderApi = listApi('/logistics/wasteProcessOrders')
export const inventoryCheckOrderApi = listApi('/logistics/inventoryCheckOrders')
export const salesContractApi = listApi('/sales/salesContracts')
export const salesReturnOrderApi = listApi('/sales/salesReturnOrders')
export const productionOrderApi = listApi('/production/productionOrders')
export const productionPlanApi = listApi('/production/productionPlans')
export const billOfMaterialOrderApi = listApi('/production/billOfMaterialOrders')
export const finAccountApi = listApi('/finance/finAccounts')
