import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";

export default function DashboardPage() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [dashboardData, projectsData] = await Promise.all([
          apiRequest("/dashboard/me", { token }),
          apiRequest("/projects", { token }),
        ]);
        setDashboard(dashboardData);
        setProjects(projectsData);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [token]);

  return (
    <main className="page-wrap">
      <TopBar />
      {error && <p className="error">{error}</p>}

      {!dashboard ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          <section className="stats-grid">
            <article className="card"><h3>Total</h3><p>{dashboard.stats.total}</p></article>
            <article className="card"><h3>Completed</h3><p>{dashboard.stats.completed}</p></article>
            <article className="card"><h3>Pending</h3><p>{dashboard.stats.pending}</p></article>
            <article className="card"><h3>Overdue</h3><p>{dashboard.stats.overdue}</p></article>
          </section>

          <section className="card">
            <h3>Overdue tasks</h3>
            {dashboard.overdueTasks.length === 0 ? (
              <p className="muted">No overdue tasks right now.</p>
            ) : (
              <ul>
                {dashboard.overdueTasks.map((task) => (
                  <li key={task._id}>
                    <strong>{task.title}</strong> in {task.project?.name} (due {new Date(task.dueDate).toLocaleDateString()})
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card">
            <h3>Your projects</h3>
            {projects.length === 0 ? (
              <p className="muted">You are not part of any project yet.</p>
            ) : (
              <ul>
                {projects.map((project) => (
                  <li key={project._id}>
                    <Link to={`/projects/${project._id}`}>{project.name}</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
