export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    signal,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const isJson = response.headers.get('Content-Type')?.includes('application/json')
  if (!response.ok) {
    const error = isJson ? await response.json() : null
    throw new ApiError(response.status, error?.message)
  }

  if (response.status === 204) return
  if (!isJson) throw new Error('API nije vratio JSON odgovor.')
  return response.json()
}
