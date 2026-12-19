
import { useEffect, useRef, useState } from "react";
import "./TaskReminders.css";

function TaskReminders({ tasks = [] }) {
  const [permission, setPermission] = useState(
    typeof Notification !== "undefined"
      ? Notification.permission
      : "unsupported"
  );

  const notifiedTasks = useRef(new Set());

  // Keep only active tasks with valid due dates
  const activeTasks = tasks.filter((task) => {
    if (task.status === "Completed" || !task.dueDate) {
      return false;
    }

    const dueDate = new Date(task.dueDate);

    return !Number.isNaN(dueDate.getTime());
  });

  const now = new Date();

  const tomorrow = new Date(
    now.getTime() + 24 * 60 * 60 * 1000
  );

  const overdueTasks = activeTasks.filter(
    (task) => new Date(task.dueDate) < now
  );

  const upcomingTasks = activeTasks.filter((task) => {
    const dueDate = new Date(task.dueDate);

    return dueDate >= now && dueDate <= tomorrow;
  });

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
  };

  useEffect(() => {
    if (permission !== "granted") return;

    [...overdueTasks, ...upcomingTasks].forEach((task) => {
      const taskId = String(task._id);

      if (!notifiedTasks.current.has(taskId)) {
        const isOverdue = overdueTasks.some(
          (item) => String(item._id) === taskId
        );

        new Notification(
          isOverdue ? "Overdue Task!" : "Upcoming Task",
          {
            body: `${task.title} - Due: ${new Date(
              task.dueDate
            ).toLocaleString()}`,
          }
        );

        notifiedTasks.current.add(taskId);
      }
    });
  }, [tasks, permission]);

  return (
    <section className="reminder-section">
      <div className="reminder-header">
        <div>
          <h2>Task Reminders</h2>
          <p>Keep track of your important deadlines.</p>
        </div>

        <button
          className="notification-btn"
          onClick={requestPermission}
          disabled={permission === "granted"}
        >
          {permission === "granted"
            ? "Notifications Enabled"
            : "Enable Notifications"}
        </button>
      </div>

      <div className="reminder-stats">
        <div className="reminder-card overdue">
          <h3>{overdueTasks.length}</h3>
          <p>Overdue Tasks</p>
        </div>

        <div className="reminder-card upcoming">
          <h3>{upcomingTasks.length}</h3>
          <p>Due Within 24 Hours</p>
        </div>
      </div>

      <div className="reminder-list">
        <h3>Upcoming & Overdue Tasks</h3>

        {[...overdueTasks, ...upcomingTasks].length === 0 ? (
          <p className="no-reminders">
            No upcoming or overdue tasks. Great work!
          </p>
        ) : (
          [...overdueTasks, ...upcomingTasks].map((task) => {
            const isOverdue = new Date(task.dueDate) < now;

            return (
              <div
                className="reminder-item"
                key={task._id}
              >
                <div>
                  <strong>{task.title}</strong>
                  <p>
                    Due: {new Date(task.dueDate).toLocaleString()}
                  </p>
                </div>

                <span
                  className={
                    isOverdue
                      ? "overdue-label"
                      : "upcoming-label"
                  }
                >
                  {isOverdue ? "Overdue" : "Upcoming"}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

export default TaskReminders;
