import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/authContext';
import useDebounce from '../hooks/debounce';
import Navbar from '../component/navbar';
import TaskModal from '../component/taskModel';

const Dashboard = () => {
  //using authcontext
  const { user } = useAuth();
  //checkign the role
  const isAdmin = user?.role === 'admin';

  const currentUserId = user?.id;

  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  //debounce and delay
  const debouncedSearch = useDebounce(search, 400);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  //sort by created at newest first
  const [sortBy, setSortBy] = useState('-createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    api
      .get('/users')
      .then(({ data }) => setUsers(data.data || []))
      .catch((err) => console.error('Failed to load users:', err));
  },
  //whenever isadmin changes this useeffect reruns 
  [isAdmin]);


  //dashboard tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        sort: sortBy,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(priorityFilter ? { priority: priorityFilter } : {}),
      };

      const { data } = await api.get('/tasks', { params });
      const payload = data.data || data;

      setTasks(Array.isArray(payload) ? payload : payload.tasks || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, 
  // whenever these values changes useffect makes react rerun entire thing
  [page, debouncedSearch, statusFilter, priorityFilter, sortBy]);

  //to fetch tasks
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  //to set search and filter and show first page
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, priorityFilter, sortBy]);


  //to save an created task
  const handleSaveTask = async (payload) => {
    setSaving(true);
    setError('');
    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id || editingTask.id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      setModalOpen(false);
      setEditingTask(null);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };


  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  return (
    <div>
      <Navbar />
      <main style={{ maxWidth: '800px', margin: '20px auto', padding: '0 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>{isAdmin ? 'All Tasks' : 'My Tasks'}</h2>
          <button onClick={() => { setEditingTask(null); setModalOpen(true); }}>+ New Task</button>
        </div>

        <div style={{ display: 'flex', gap: '8px', margin: '12px 0' }}>
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="-createdAt">Newest</option>
            <option value="createdAt">Oldest</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>

        {error && <p style={{ color: 'red' }}>{error}</p>}

        {loading ? (
          <p>Loading...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tasks.map((task) => {
              const id = task.id;
              const createdById = task.createdBy?.id || task.createdBy;
              const canDelete = isAdmin || String(createdById) === String(currentUserId);

              return (
                <div
                  key={id}
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #ccc', padding: '10px' }}
                >
                  <div>
                    <strong>{task.title}</strong>
                    {task.description && <p style={{ margin: '4px 0' }}>{task.description}</p>}
                    {task.notes && <p style={{ margin: '4px 0' }}>{task.notes}</p>}
                    <small>
                      Status: {task.status} | Priority: {task.priority}
                      {task.assignee?.name ? ` | Assignee: ${task.assignee.name}` : ''}
                      {task.dueDate ? ` | Due: ${new Date(task.dueDate).toLocaleDateString()}` : ''}
                    </small>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => { setEditingTask(task); setModalOpen(true); }}>
                      {canDelete ? 'Edit' : 'Status'}
                    </button>
                    {canDelete && <button onClick={() => handleDeleteTask(id)}>Delete</button>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '16px' }}>
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Prev</button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</button>
          </div>
        )}
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTask}
        initialTask={editingTask}
        saving={saving}
        isAdmin={isAdmin}
        users={users}
        currentUserId={currentUserId}
      />
    </div>
  );
};
// task modal atlast is an popup form used to create edit task

export default Dashboard;