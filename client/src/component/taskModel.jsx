import { useState, useEffect } from 'react';

const TaskModal = ({
  isOpen,
  onClose,
  onSave,
  initialTask,
  saving,
  isAdmin,
  users = [],
  currentUserId,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const createdById =
    initialTask?.createdBy?._id ||
    initialTask?.createdBy?.id ||
    initialTask?.createdBy;
  const isStatusOnly = Boolean(
    initialTask && !isAdmin && String(createdById) !== String(currentUserId)
  );

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setNotes(initialTask.description || '');
      setStatus(initialTask.status || 'todo');
      setPriority(initialTask.priority || 'medium');
      setDueDate(initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : '');
      setAssignee(
          initialTask.assignee?.id ||
          initialTask.assignee ||
          ''
      );
    } else {
      setTitle('');
      setDescription('');
      setNotes('')
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
      setAssignee(users[0]?.id || '');
    }
    setError('');
  }, [initialTask, isOpen, users]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isStatusOnly) {
      onSave({ status });
      return;
    }

    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }

    if (isAdmin && !assignee) {
      setError('Please select an assignee.');
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      notes:notes.trim(),
      status,
      priority,
      ...(dueDate ? { dueDate } : {}),
      ...(isAdmin ? { assignee } : {}),
    });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ background: '#fff', padding: '16px', width: '400px' }}>
        <h3>{initialTask ? (isStatusOnly ? 'Update Status' : 'Edit Task') : 'New Task'}</h3>
        {error && <p style={{ color: 'red' }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isStatusOnly}
            required
          />

          <textarea
            placeholder="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <textarea
            placeholder="Notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div style={{ display: 'flex', gap: '8px' }}>
            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ flex: 1 }}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            <select value={priority} onChange={(e) => setPriority(e.target.value)} disabled={isStatusOnly} style={{ flex: 1 }}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <input
            type="date"
            value={dueDate}
            min={!initialTask ? today : undefined}
            max="2100-12-31"
            onChange={(e) => setDueDate(e.target.value)}
            disabled={isStatusOnly}
          />

          {isAdmin && (
            <select value={assignee} onChange={(e) => setAssignee(e.target.value)} required>
              <option value="">Select Assignee</option>
              {users.map((u) => {
                const uid = u.id || u._id;
                return (
                  <option key={uid} value={uid}>
                    {u.name} ({u.email})
                  </option>
                );
              })}
            </select>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button type="button" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;