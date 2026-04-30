import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../components/TopBar";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const defaultTaskForm = {
  title: "",
  description: "",
  assignedTo: "",
  dueDate: "",
};

export default function ProjectPage() {
  const { projectId } = useParams();
  const { token, user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState(defaultTaskForm);
  const [error, setError] = useState("");

  const project = useMemo(
    () => projects.find((entry) => entry._id === projectId),
    [projects, projectId]
  );

  const loadData = async () => {
    const [projectList, projectTasks] = await Promise.all([
      apiRequest("/projects", { token }),
      apiRequest(`/projects/${projectId}/tasks`, { token }),
    ]);
    setProjects(projectList);
    setTasks(projectTasks);
  };

  useEffect(() => {
    loadData().catch((err) => setError(err.message));
  }, [projectId, token]);

  const createTask = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await apiRequest(`/projects/${projectId}/tasks`, {
        method: "POST",
        token,
        body: taskForm,
      });
      setTaskForm(defaultTaskForm);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (taskId, status) => {
    try {
      await apiRequest(`/tasks/${taskId}`, {
        method: "PATCH",
        token,
        body: { status },
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page-wrap">
      <TopBar />
      <p><Link to="/dashboard">Back to dashboard</Link></p>
      {error && <p className="error">{error}</p>}

      <section className="card">
        <h2>{project?.name || "Project"}</h2>
        <p className="muted">{project?.description || "No description"}</p>
      </section>

      <section className="card">
        <h3>Tasks</h3>
        {tasks.length === 0 ? (
          <p className="muted">No tasks in this project yet.</p>
        ) : (
          <ul>
            {tasks.map((task) => (
              <li key={task._id} className="task-row">
                <div>
                  <strong>{task.title}</strong> - {task.assignedTo?.name}
                  <p className="muted">
                    {task.status} | due {new Date(task.dueDate).toLocaleDateString()}
                    {task.isOverdue ? " (overdue)" : ""}
                  </p>
                </div>
                <select value={task.status} onChange={(e) => updateStatus(task._id, e.target.value)}>
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h3>Create task</h3>
        <form onSubmit={createTask} className="task-form">
          <input
            placeholder="Task title"
            value={taskForm.title}
            onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))}
            required
          />
          <input
            placeholder="Description"
            value={taskForm.description}
            onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))}
          />
          <select
            value={taskForm.assignedTo}
            onChange={(e) => setTaskForm((prev) => ({ ...prev, assignedTo: e.target.value }))}
            required
          >
            <option value="">Assign to...</option>
            {project?.members?.map((member) => (
              <option key={member._id} value={member._id}>
                {member.name} ({member.email})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={taskForm.dueDate}
            onChange={(e) => setTaskForm((prev) => ({ ...prev, dueDate: e.target.value }))}
            required
          />
          <button>Create task</button>
        </form>
        {user?.role !== "admin" && <p className="muted">Members can also create tasks in joined projects.</p>}
      </section>
    </main>
  );
}
