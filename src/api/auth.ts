import http from './http'

export interface LoginResponse {
  token: string
  uuid: string
  userId: string
  client: string
}

export const authApi = {
  login(userId: string, client: string, password: string): Promise<LoginResponse> {
    return http.post<LoginResponse>('/auth/login', { userId, client, password })
      .then((r) => r.data)
  },
}
