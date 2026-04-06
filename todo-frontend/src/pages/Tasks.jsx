import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { clearToken } from "../utils/auth";
import { getApiErrorMessage } from "../utils/errors";

export default function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState({
    title: "",
    description: "",
    completed: false,
  });
  const [error, setError] = useState("");
  const [task, setTask] = useState({
    title: "",
    description: "",
    completed: false,
  });

  const loadTasks = async () => {
    try {
      setError("");
      const res = await API.get("/tasks");
      setTasks(res.data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to load tasks."));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleTaskInput = (event) => {
    const { name, value } = event.target;
    setTask((prev) => ({ ...prev, [name]: value }));
  };

  const addTask = async () => {
    if (!task.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");
      await API.post("/tasks", task);
      setTask({ title: "", description: "", completed: false });
      await loadTasks();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to create task."));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleTask = async (currentTask) => {
    try {
      setError("");
      await API.put(`/tasks/${currentTask.id}`, {
        title: currentTask.title,
        description: currentTask.description,
        completed: !currentTask.completed,
      });
      await loadTasks();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update task."));
    }
  };

  const startEditTask = (currentTask) => {
    setError("");
    setEditingTaskId(currentTask.id);
    setEditingTask({
      title: currentTask.title,
      description: currentTask.description || "",
      completed: currentTask.completed,
    });
  };

  const cancelEditTask = () => {
    setEditingTaskId(null);
    setEditingTask({ title: "", description: "", completed: false });
  };

  const handleEditInput = (event) => {
    const { name, value, checked, type } = event.target;
    setEditingTask((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveTaskUpdate = async (id) => {
    if (!editingTask.title.trim()) {
      setError("Task title is required.");
      return;
    }

    try {
      setError("");
      await API.put(`/tasks/${id}`, {
        title: editingTask.title,
        description: editingTask.description,
        completed: editingTask.completed,
      });
      cancelEditTask();
      await loadTasks();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to update task."));
    }
  };

  const deleteTask = async (id) => {
    try {
      setError("");
      await API.delete(`/tasks/${id}`);
      await loadTasks();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to delete task."));
    }
  };

  const handleLogout = () => {
    clearToken();
    navigate("/", { replace: true });
  };

  return (
    <main className="page-shell">
      <section className="card tasks-card">
        <header className="tasks-header">
          <div>
            <h1>My Tasks</h1>
            <p className="muted">Plan, complete, and track your daily work.</p>
          </div>
          <div className="task-actions">
            <Link className="button-link secondary" to="/dashboard">
              Dashboard
            </Link>
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        <div className="task-form">
          <label className="field">
            <span>Title</span>
            <input
              name="title"
              value={task.title}
              onChange={handleTaskInput}
              placeholder="Write report"
            />
          </label>
          <label className="field">
            <span>Description</span>
            <input
              name="description"
              value={task.description}
              onChange={handleTaskInput}
              placeholder="Include monthly metrics"
            />
          </label>
          <button onClick={addTask} disabled={isSaving}>
            {isSaving ? "Adding..." : "Add Task"}
          </button>
        </div>

        {error ? <p className="message error">{error}</p> : null}

        {isLoading ? (
          <p className="muted">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks yet. Create your first task above.</p>
        ) : (
          <div className="task-list">
            {tasks.map((item) => (
              <article key={item.id} className="task-item">
                {editingTaskId === item.id ? (
                  <>
                    <div className="task-edit-grid">
                      <label className="field">
                        <span>Title</span>
                        <input
                          name="title"
                          value={editingTask.title}
                          onChange={handleEditInput}
                          placeholder="Task title"
                        />
                      </label>

                      <label className="field">
                        <span>Description</span>
                        <input
                          name="description"
                          value={editingTask.description}
                          onChange={handleEditInput}
                          placeholder="Task description"
                        />
                      </label>

                      <label className="check-field">
                        <input
                          type="checkbox"
                          name="completed"
                          checked={editingTask.completed}
                          onChange={handleEditInput}
                        />
                        <span>Completed</span>
                      </label>
                    </div>

                    <div className="task-actions">
                      <button onClick={() => saveTaskUpdate(item.id)}>Save</button>
                      <button className="secondary" onClick={cancelEditTask}>
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h2 className={item.completed ? "done" : ""}>{item.title}</h2>
                      <p className="muted">{item.description || "No description provided."}</p>
                    </div>
                    <div className="task-actions">
                      <button className="secondary" onClick={() => startEditTask(item)}>
                        Edit
                      </button>
                      <button className="secondary" onClick={() => toggleTask(item)}>
                        {item.completed ? "Mark Pending" : "Mark Done"}
                      </button>
                      <button className="danger" onClick={() => deleteTask(item.id)}>
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}