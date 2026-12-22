export function taskWithStatus(task, status) {
  const { title, description, dueDate, assigneeId } = task
  return { title, description, dueDate, assigneeId, status }
}
