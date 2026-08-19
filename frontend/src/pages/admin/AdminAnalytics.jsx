import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { getAnalytics } from "../../api/analytics";

const inkColor = "#1B2430";
const amberColor = "#F2A93B";
const sageColor = "#4C9A6A";
const coralColor = "#E15554";

const formatDay = (iso) => {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const ChartCard = ({ title, children }) => (
  <div className="rounded-xl border border-ink/10 bg-paper p-5">
    <p className="font-body text-sm font-600 text-ink">{title}</p>
    <div className="mt-4 h-56">{children}</div>
  </div>
);

const EmptyState = ({ label }) => (
  <div className="flex h-full items-center justify-center font-body text-xs text-charcoal-60">{label}</div>
);

export default function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getAnalytics();
        setAnalytics(data.analytics);
      } catch (err) {
        setError(err.response?.data?.message || "Couldn't load analytics.");
      }
    })();
  }, []);

  if (error) {
    return (
      <div className="px-8 py-8">
        <p className="rounded-md border border-coral/30 bg-coral/10 px-4 py-3 font-body text-sm text-coral">{error}</p>
      </div>
    );
  }

  if (!analytics) {
    return <div className="px-8 py-8 font-mono text-sm text-charcoal-60">Loading…</div>;
  }

  const attemptsData = analytics.attemptsOverTime.map((d) => ({ ...d, label: formatDay(d.date) }));
  const registrationsData = analytics.registrationsOverTime.map((d) => ({ ...d, label: formatDay(d.date) }));
  const passFailData = [
    { name: "Passed", value: analytics.passFailRatio.passed },
    { name: "Failed", value: analytics.passFailRatio.failed },
  ];
  const hasPassFailData = analytics.passFailRatio.passed + analytics.passFailRatio.failed > 0;

  return (
    <div className="px-8 py-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-charcoal-60">Insights</p>
      <h1 className="mt-2 font-display text-2xl font-700 text-ink">Analytics</h1>
      <p className="mt-1 font-body text-sm text-charcoal-60">Last 14 days, computed live from the database.</p>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Quiz attempts over time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={attemptsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1B243015" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={2} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke={inkColor} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Student registrations over time">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={registrationsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1B243015" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={2} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke={amberColor} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Pass / fail ratio">
          {hasPassFailData ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={passFailData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75}>
                  <Cell fill={sageColor} />
                  <Cell fill={coralColor} />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState label="No completed attempts yet" />
          )}
        </ChartCard>

        <ChartCard title="Most popular quizzes">
          {analytics.mostPopularQuizzes.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.mostPopularQuizzes} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="title" tick={{ fontSize: 10 }} width={100} />
                <Tooltip />
                <Bar dataKey="attempts" fill={inkColor} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState label="No attempts yet" />
          )}
        </ChartCard>

        <ChartCard title="Most popular categories">
          {analytics.mostPopularCategories.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.mostPopularCategories} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={100} />
                <Tooltip />
                <Bar dataKey="attempts" fill={amberColor} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState label="No categorized attempts yet" />
          )}
        </ChartCard>
      </div>
    </div>
  );
}
