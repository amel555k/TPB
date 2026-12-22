import { useSyncExternalStore } from 'react'

export const projectsUrl = '#/projekti'
export const projectUrl = (projectId) => `${projectsUrl}/${projectId}`
export const taskUrl = (projectId, taskId) => `${projectUrl(projectId)}/zadaci/${taskId}`

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() {
  return window.location.hash
}

export function useWorkspaceRoute() {
  const hash = useSyncExternalStore(subscribe, getHash)
  const match = /^#\/projekti\/([1-9]\d*)(?:\/zadaci\/([1-9]\d*|novi))?\/?$/.exec(hash)
  return { projectId: match?.[1], taskRoute: match?.[2] }
}
