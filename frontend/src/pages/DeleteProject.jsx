import { useState } from 'react'
import { apiRequest } from '../api.js'
import ConfirmationDialog from './ConfirmationDialog.jsx'

export default function DeleteProject({ project, onCancel, onDeleted, onSessionExpired }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState('')

  async function confirmDelete() {
    if (isDeleting) return
    setError('')
    setIsDeleting(true)
    try {
      await apiRequest(`/projects/${project.id}`, { method: 'DELETE' })
      onDeleted(project.id)
    } catch (requestError) {
      if (requestError.status === 401) {
        onSessionExpired()
      } else {
        setError(requestError.status === 404 ? 'Projekat više nije dostupan.' : 'Brisanje nije uspjelo. Pokušajte ponovo.')
      }
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <ConfirmationDialog title="Obrisati projekat?" item={project.name}
      message="Projekat i svi njegovi zadaci bit će trajno obrisani."
      confirmLabel="Obriši projekat" pendingLabel="Brisanje…" isPending={isDeleting}
      error={error} onCancel={onCancel} onConfirm={confirmDelete} />
  )
}
