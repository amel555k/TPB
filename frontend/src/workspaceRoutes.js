import { useSyncExternalStore } from 'react'

export const projectsUrl = '#/projekti'
export const projectUrl = (projectId) => `${projectsUrl}/${projectId}`
export const taskUrl = (projectId, taskId) => `${projectUrl(projectId)}/zadaci/${taskId}`
export const membersUrl = (projectId) => `${projectUrl(projectId)}/clanovi`

function subscribe(onChange) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function getHash() {
  return window.location.hash
}

export function useWorkspaceRoute() {
  // Putanja iza # čuva otvoreni ekran pri osvježavanju i navigaciji kroz historiju preglednika.
  const hash = useSyncExternalStore(subscribe, getHash)
  const match = /^#\/projekti\/([1-9]\d*)(?:\/(clanovi)|\/zadaci\/([1-9]\d*|novi))?\/?$/.exec(hash)
  return { projectId: match?.[1], showMembers: Boolean(match?.[2]), taskRoute: match?.[3] }
}
