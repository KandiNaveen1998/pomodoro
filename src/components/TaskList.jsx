import { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';

export function TaskList({
  tasks,
  activeTaskId,
  onAddTask,
  onToggleTask,
  onSelectTask,
  onUpdateTask,
  onDeleteTask,
  onClearCompleted,
}) {
  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState(1);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editEstimate, setEditEstimate] = useState(1);

  const completedCount = tasks.filter((t) => t.completed).length;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask(trimmed, Math.max(1, Math.min(20, Number(estimate) || 1)));
    setTitle('');
    setEstimate(1);
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditEstimate(task.estimate);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditTitle('');
    setEditEstimate(1);
  }

  function saveEditing(id) {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    onUpdateTask(id, {
      title: trimmed,
      estimate: Math.max(1, Math.min(20, Number(editEstimate) || 1)),
    });
    cancelEditing();
  }

  return (
    <section className="tasks-card" aria-label="Task list">
      <div className="tasks-header">
        <div>
          <h2>Tasks</h2>
          <p className="tasks-meta">
            {tasks.length === 0
              ? 'No tasks yet'
              : `${completedCount} of ${tasks.length} done`}
          </p>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            className="text-btn"
            onClick={onClearCompleted}
          >
            Clear completed
          </button>
        )}
      </div>

      <form className="task-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="task-input"
          placeholder="What are you working on?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          aria-label="New task title"
        />
        <label className="estimate-field" title="Estimated focus sessions">
          <span className="sr-only">Estimated sessions</span>
          <input
            type="number"
            min="1"
            max="20"
            value={estimate}
            onChange={(e) => setEstimate(e.target.value)}
          />
          <span className="estimate-unit">est</span>
        </label>
        <button type="submit" className="add-btn" aria-label="Add task">
          <Plus size={18} />
          <span>Add</span>
        </button>
      </form>

      {tasks.length === 0 ? (
        <div className="empty-tasks">
          Add a task and click it to link your focus sessions.
        </div>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => {
            const isActive = task.id === activeTaskId && !task.completed;
            const isEditing = editingId === task.id;

            if (isEditing) {
              return (
                <li key={task.id} className="task-item editing">
                  <input
                    type="text"
                    className="task-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEditing(task.id);
                      if (e.key === 'Escape') cancelEditing();
                    }}
                    autoFocus
                    maxLength={120}
                  />
                  <input
                    type="number"
                    className="edit-estimate"
                    min="1"
                    max="20"
                    value={editEstimate}
                    onChange={(e) => setEditEstimate(e.target.value)}
                    aria-label="Edit estimated sessions"
                  />
                  <button
                    type="button"
                    className="mini-btn save"
                    onClick={() => saveEditing(task.id)}
                    aria-label="Save task"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={cancelEditing}
                    aria-label="Cancel editing"
                  >
                    <X size={16} />
                  </button>
                </li>
              );
            }

            return (
              <li
                key={task.id}
                className={`task-item ${task.completed ? 'completed' : ''} ${isActive ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className={`check-btn ${task.completed ? 'checked' : ''}`}
                  onClick={() => onToggleTask(task.id)}
                  aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                >
                  {task.completed && <Check size={14} strokeWidth={3} />}
                </button>

                <button
                  type="button"
                  className="task-body"
                  onClick={() => !task.completed && onSelectTask(isActive ? null : task.id)}
                  title={task.completed ? '' : 'Click to set as active task'}
                >
                  <span className="task-title">{task.title}</span>
                  <span className="task-count" title="Completed / Estimated sessions">
                    {task.completedPomodoros}/{task.estimate}
                  </span>
                </button>

                <div className="task-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => startEditing(task)}
                    aria-label="Edit task"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="mini-btn danger"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
