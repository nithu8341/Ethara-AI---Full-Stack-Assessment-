import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api/client";

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    memberIds: [],
  });
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      const [dashboardData, projectsData] = await Promise.all([
        apiRequest("/dashboard/me", { token }),
        apiRequest("/projects", { token }),
      ]);
      setDashboard(dashboardData);
      setProjects(projectsData);

      if (user?.role === "admin") {
        const usersData = await apiRequest("/users", { token });
        setUsers(usersData);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [token, user?.role]);

  const handleProjectMemberChange = (memberId) => {
    setProjectForm((prev) => {
      const selected = new Set(prev.memberIds);
      if (selected.has(memberId)) {
        selected.delete(memberId);
      } else {
        selected.add(memberId);
      }
      return { ...prev, memberIds: Array.from(selected) };
    });
  };

  const createProject = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await apiRequest("/projects", {
        method: "POST",
        token,
        body: projectForm,
      });
      setProjectForm({
        name: "",
        description: "",
        memberIds: [],
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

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

          {user?.role === "admin" && (
            <section className="card">
              <h3>Create project</h3>
              <form onSubmit={createProject} className="task-form">
                <input
                  placeholder="Project name"
                  value={projectForm.name}
                  onChange={(e) =>
                    setProjectForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                />
                <input
                  placeholder="Short description"
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
                <div className="checkbox-list">
                  <p className="muted">Select initial members (optional)</p>
                  {users.length === 0 ? (
                    <p className="muted">No users found yet.</p>
                  ) : (
                    users
                      .filter((entry) => entry._id !== user.id)
                      .map((entry) => (
                        <label key={entry._id} className="checkbox-row">
                          <input
                            type="checkbox"
                            checked={projectForm.memberIds.includes(entry._id)}
                            onChange={() => handleProjectMemberChange(entry._id)}
                          />
                          <span>
                            {entry.name} ({entry.email})
                          </span>
                        </label>
                      ))
                  )}
                </div>
                <button>Create project</button>
              </form>
            </section>
          )}
        </>
      )}
    </main>
  );
}
