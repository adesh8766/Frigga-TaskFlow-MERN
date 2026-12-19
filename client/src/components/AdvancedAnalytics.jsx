
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

import "./AdvancedAnalytics.css";

function AdvancedAnalytics({ tasks = [] }) {
  // Task status data
  const statusData = [
    {
      name: "Pending",
      value: tasks.filter((task) => task.status === "Pending").length,
    },
    {
      name: "In Progress",
      value: tasks.filter((task) => task.status === "In Progress").length,
    },
    {
      name: "Completed",
      value: tasks.filter((task) => task.status === "Completed").length,
    },
  ];

  // Weekly task data (last 7 days)
  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    const completed = tasks.filter((task) => {
      if (task.status !== "Completed" || !task.updatedAt) return false;

      const updatedDate = new Date(task.updatedAt);

      return updatedDate >= date && updatedDate < nextDay;
    }).length;

    return {
      day: date.toLocaleDateString("en-IN", { weekday: "short" }),
      completed,
    };
  });

  // Monthly task data (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const year = date.getFullYear();
    const month = date.getMonth();

    const created = tasks.filter((task) => {
      if (!task.createdAt) return false;

      const taskDate = new Date(task.createdAt);

      return (
        taskDate.getFullYear() === year &&
        taskDate.getMonth() === month
      );
    }).length;

    return {
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      created,
    };
  });

  const COLORS = ["#f59e0b", "#3b82f6", "#10b981"];

  return (
    <section className="advanced-analytics">
      <div className="advanced-analytics-header">
        <h2>Advanced Analytics</h2>
        <p>Understand your productivity and task performance.</p>
      </div>

      <div className="advanced-analytics-grid">

        {/* Weekly Chart */}
        <div className="advanced-chart-card">
          <h3>Weekly Completed Tasks</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="completed"
                name="Completed Tasks"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Chart */}
        <div className="advanced-chart-card">
          <h3>Monthly Created Tasks</h3>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="created"
                name="Created Tasks"
                stroke="#3b82f6"
                strokeWidth={3}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Chart */}
        <div className="advanced-chart-card">
          <h3>Task Status Distribution</h3>

          {tasks.length === 0 ? (
            <p className="analytics-empty">
              Create tasks to view analytics.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {statusData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

      </div>
    </section>
  );
}

export default AdvancedAnalytics;
