import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { clearToken } from "../utils/auth";
import { getApiErrorMessage } from "../utils/errors";

export default function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setError("");
        const response = await API.get("/tasks");
        setTasks(response.data);
      } catch (requestError) {
        setError(getApiErrorMessage(requestError, "Unable to load dashboard."));
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const summary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((item) => item.completed).length;
    const pending = total - completed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, pending, completionRate };
  }, [tasks]);

  const recentTasks = useMemo(() => tasks.slice(0, 5), [tasks]);

  const handleLogout = () => {
    clearToken();
    navigate("/", { replace: true });
  };

  return (
    <main className="page-shell">
      <section className="card dashboard-card">
        <header className="tasks-header">
          <div>
            <h1>Dashboard</h1>
            <p className="muted">Track your progress and jump into task management.</p>
          </div>
          <div className="task-actions">
            <Link className="button-link secondary" to="/tasks">
              Open Tasks
            </Link>
            <button className="secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {error ? <p className="message error">{error}</p> : null}

        {isLoading ? (
          <p className="muted">Loading dashboard...</p>
        ) : (
          <>
            <section className="stats-grid">
              <article className="stat-card">
                <p className="muted">Total Tasks</p>
                <h2>{summary.total}</h2>
              </article>
              <article className="stat-card">
                <p className="muted">Completed</p>
                <h2>{summary.completed}</h2>
              </article>
              <article className="stat-card">
                <p className="muted">Pending</p>
                <h2>{summary.pending}</h2>
              </article>
              <article className="stat-card">
                <p className="muted">Completion Rate</p>
                <h2>{summary.completionRate}%</h2>
              </article>
            </section>

            <section className="progress-wrap">
              <div className="progress-head">
                <h2>Progress</h2>
                <p className="muted">{summary.completionRate}% complete</p>
              </div>
              <div className="progress-track" aria-hidden="true">
                <div
                  className="progress-fill"
                  style={{ width: `${summary.completionRate}%` }}
                />
              </div>
            </section>

            <section className="recent-wrap">
              <div className="progress-head">
                <h2>Recent Tasks</h2>
                <Link to="/tasks">Manage all</Link>
              </div>

              {recentTasks.length === 0 ? (
                <p className="muted">No tasks yet. Create your first task from the Tasks page.</p>
              ) : (
                <div className="recent-list">
                  {recentTasks.map((item) => (
                    <article key={item.id} className="recent-item">
                      <div>
                        <h3 className={item.completed ? "done" : ""}>{item.title}</h3>
                        <p className="muted">{item.description || "No description provided."}</p>
                      </div>
                      <span className={`chip ${item.completed ? "chip-done" : "chip-pending"}`}>
                        {item.completed ? "Completed" : "Pending"}
                      </span>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}
