import { useEffect, useId, useRef } from 'react'

export default function ConfirmationDialog({
  title, item, message, confirmLabel, pendingLabel, isPending, error, onCancel, onConfirm,
}) {
  const ref = useRef(null)
  const cancelButton = useRef(null)
  const titleId = useId()
  const messageId = useId()

  useEffect(() => {
    const dialog = ref.current
    // Modalni dijalog blokira pozadinu, a fokus ide na odustajanje.
    dialog.showModal()
    cancelButton.current.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} className="confirmation-dialog" aria-labelledby={titleId} aria-describedby={messageId}
      aria-busy={isPending} onCancel={(event) => {
        event.preventDefault()
        if (!isPending) onCancel()
      }}>
      <h2 id={titleId}>{title}</h2>
      <strong>{item}</strong>
      <p id={messageId}>{message}</p>
      {error && <p className="login-error" role="alert">{error}</p>}
      <div className="new-project-actions">
        <button ref={cancelButton} className="theme-button" type="button" disabled={isPending} onClick={onCancel}>Odustani</button>
        <button className="theme-button task-danger" type="button" disabled={isPending} onClick={onConfirm}>
          {isPending ? pendingLabel : confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
