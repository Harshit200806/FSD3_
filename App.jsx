import { useEffect, useMemo, useState } from 'react';
import { Check, CheckCheck, Circle, ClipboardList, LogOut, Plus, Search, Trash2, X, Zap } from 'lucide-react';
import { request } from './api';

const emptyForm = { title: '', description: '', priority: 'Medium', dueDate: '' };

export default function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('taskflow-session')) || null; } catch { return null; }
  });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [auth, setAuth] = useState({ name: '', email: '', password: '' });
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadTasks() {
    if (!session?.token) return;
    setLoading(true);
    try { setTasks(await request('/tasks', { token: session.token })); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTasks(); }, [session?.token]);

  function saveSession(data) {
    const next = { token: data.token, user: data.user };
    localStorage.setItem('taskflow-session', JSON.stringify(next));
    setSession(next);
  }
  async function handleAuth(e) {
    e.preventDefault(); setError('');
    try {
      const data = await request(`/auth/${authMode}`, { method: 'POST', body: JSON.stringify(auth) });
      saveSession(data);
    } catch (e) { setError(e.message); }
  }
  function logout() {
    localStorage.removeItem('taskflow-session'); setSession(null); setTasks([]);
  }
  function openCreate() { setEditing(null); setForm(emptyForm); setShowForm(true); setError(''); }
  function openEdit(task) {
    setEditing(task._id);
    setForm({ title: task.title, description: task.description || '', priority: task.priority, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' });
    setShowForm(true); setError('');
  }
  async function saveTask(e) {
    e.preventDefault(); setError('');
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editing) await request(`/tasks/${editing}`, { token: session.token, method: 'PUT', body: JSON.stringify(payload) });
      else await request('/tasks', { token: session.token, method: 'POST', body: JSON.stringify(payload) });
      setShowForm(false); setForm(emptyForm); setNotice(editing ? 'Task updated.' : 'Task added.');
      await loadTasks();
    } catch (e) { setError(e.message); }
  }
  async function toggleTask(task) {
    try {
      const updated = await request(`/tasks/${task._id}`, { token: session.token, method: 'PUT', body: JSON.stringify({ completed: !task.completed }) });
      setTasks(old => old.map(item => item._id === updated._id ? updated : item));
    } catch (e) { setError(e.message); }
  }
  async function deleteTask(id) {
    if (!window.confirm('Delete this task?')) return;
    try { await request(`/tasks/${id}`, { token: session.token, method: 'DELETE' }); setTasks(old => old.filter(t => t._id !== id)); setNotice('Task deleted.'); }
    catch (e) { setError(e.message); }
  }

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;
  const visible = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === 'All' || (filter === 'Completed' ? task.completed : !task.completed);
    const term = search.toLowerCase();
    return matchesFilter && `${task.title} ${task.description}`.toLowerCase().includes(term);
  }), [tasks, filter, search]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!session) return <main className="auth-page">
    <section className="auth-card">
      <div className="brand-mark"><Zap size={23} fill="currentColor" /></div>
      <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
      <h1>Make room for<br/><span>great work.</span></h1>
      <p className="muted">Plan your day, keep your focus, and make progress one task at a time.</p>
      <div className="auth-tabs"><button className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setError(''); }}>Log in</button><button className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setError(''); }}>Create account</button></div>
      <form onSubmit={handleAuth} className="stack">
        {authMode === 'register' && <label>Your name<input required value={auth.name} onChange={e => setAuth({...auth, name:e.target.value})} placeholder="Alex Morgan"/></label>}
        <label>Email address<input required type="email" value={auth.email} onChange={e => setAuth({...auth, email:e.target.value})} placeholder="you@example.com"/></label>
        <label>Password<input required type="password" minLength="8" value={auth.password} onChange={e => setAuth({...auth, password:e.target.value})} placeholder="At least 8 characters"/></label>
        {error && <p className="error">{error}</p>}
        <button className="primary full" type="submit">{authMode === 'login' ? 'Log in to TaskFlow' : 'Create my account'}</button>
      </form>
      <p className="auth-foot">Built to help you do your best work.</p>
    </section>
  </main>;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark small"><Zap size={18} fill="currentColor"/></div><span>taskflow</span></div>
      <div className="side-label">WORKSPACE</div>
      <button className="side-link selected"><ClipboardList size={18}/> My tasks <span>{pending}</span></button>
      <div className="side-bottom"><div className="avatar">{session.user.name?.[0]?.toUpperCase()}</div><div className="profile"><b>{session.user.name}</b><small>{session.user.email}</small></div><button className="icon-btn" title="Log out" onClick={logout}><LogOut size={17}/></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><p className="eyebrow">PERSONAL DASHBOARD</p><h1>Good work starts <span>here.</span></h1></div><button className="primary" onClick={openCreate}><Plus size={18}/> New task</button></header>
      <section className="welcome"><div><div className="welcome-tag"><Zap size={14}/> YOUR DAILY MOMENTUM</div><h2>Small steps. <em>Real progress.</em></h2><p>Keep your priorities clear and move forward with confidence.</p></div><div className="welcome-art"><div className="art-ring ring-one"></div><div className="art-ring ring-two"></div><CheckCheck size={52}/></div></section>
      <section className="stats">
        <div className="stat-card"><span className="stat-icon"><ClipboardList size={18}/></span><div><small>Total tasks</small><strong>{tasks.length}</strong></div></div>
        <div className="stat-card"><span className="stat-icon amber"><Circle size={18}/></span><div><small>In progress</small><strong>{pending}</strong></div></div>
        <div className="stat-card"><span className="stat-icon green"><Check size={18}/></span><div><small>Completed</small><strong>{completed}</strong></div></div>
      </section>
      <section className="tasks-section">
        <div className="section-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your tasks <span>({visible.length})</span></h2></div><div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..."/></div></div>
        <div className="filters">{['All','Pending','Completed'].map(item => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'filter active' : 'filter'}>{item}</button>)}</div>
        {error && <div className="error-banner">{error}<button onClick={() => setError('')}><X size={16}/></button></div>}
        {notice && <div className="notice">{notice}</div>}
        {loading ? <div className="empty">Loading your tasks...</div> : visible.length === 0 ? <div className="empty"><div className="empty-icon"><ClipboardList size={24}/></div><h3>{tasks.length ? 'No matching tasks' : 'A clear space to begin'}</h3><p>{tasks.length ? 'Try another filter or search term.' : 'Add your first task and build some momentum.'}</p>{!tasks.length && <button className="primary" onClick={openCreate}><Plus size={17}/> Add a task</button>}</div> : <div className="task-list">{visible.map(task => <article className={`task-card ${task.completed ? 'is-done' : ''}`} key={task._id}>
          <button className="check-btn" onClick={() => toggleTask(task)} title={task.completed ? 'Mark pending' : 'Mark completed'}>{task.completed ? <Check size={17}/> : <Circle size={19}/>}</button>
          <div className="task-content"><div className="task-title-row"><h3>{task.title}</h3><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div>{task.description && <p>{task.description}</p>}<small>{task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No due date'}</small></div>
          <div className="task-actions"><button className="icon-btn" onClick={() => openEdit(task)} title="Edit task">Edit</button><button className="icon-btn danger" onClick={() => deleteTask(task._id)} title="Delete task"><Trash2 size={17}/></button></div>
        </article>)}</div>}
      </section>
      <footer>TaskFlow <span>·</span> Make progress at your own pace.</footer>
    </main>
    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><form className="task-modal" onSubmit={saveTask}>
      <div className="modal-head"><div><p className="eyebrow">{editing ? 'REFINE YOUR PLAN' : 'MAKE IT HAPPEN'}</p><h2>{editing ? 'Edit task' : 'Create a task'}</h2></div><button type="button" className="icon-btn" onClick={() => setShowForm(false)}><X/></button></div>
      <label>Task title<input autoFocus required maxLength="120" value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="What needs to get done?"/></label>
      <label>Description <span className="optional">· optional</span><textarea maxLength="500" rows="3" value={form.description} onChange={e => setForm({...form,description:e.target.value})} placeholder="Add a little context..."/></label>
      <div className="form-row"><label>Priority<select value={form.priority} onChange={e => setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({...form,dueDate:e.target.value})}/></label></div>
      {error && <p className="error">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" type="submit">{editing ? 'Save changes' : 'Create task'}</button></div>
    </form></div>}
  </div>;
}
