import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { CircularProgress } from "../../components/CircularProgress";
import { ProgressBar } from "../../components/ProgressBar";

const SKILL_DATA = [
  { subject: "DSA", value: 75, fullMark: 100 },
  { subject: "System Design", value: 60, fullMark: 100 },
  { subject: "Communication", value: 80, fullMark: 100 },
  { subject: "Resume", value: 85, fullMark: 100 },
  { subject: "Aptitude", value: 70, fullMark: 100 },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ACTIVE_DAYS_INDEXES = [0, 1, 2, 4]; // Mock: 4 days filled

const UPCOMING_ITEMS = [
  { title: "DSA Mock Test", time: "Tomorrow, 10:00 AM" },
  { title: "System Design Review", time: "Wed, 2:00 PM" },
  { title: "HR Interview Prep", time: "Friday, 11:00 AM" },
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Dashboard</h2>
        <p className="mt-1 text-gray-600">
          Your overview and progress at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Overall Readiness */}
        <Card>
          <CardHeader>
            <CardTitle>Overall Readiness</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-2 pb-8">
            <CircularProgress value={72} max={100} size={180} strokeWidth={12} />
            <p className="mt-4 text-sm text-gray-600">Readiness Score</p>
          </CardContent>
        </Card>

        {/* 2. Skill Breakdown (Radar Chart) */}
        <Card>
          <CardHeader>
            <CardTitle>Skill Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={SKILL_DATA} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: "#9ca3af", fontSize: 10 }}
                  />
                  <Radar
                    name="Skills"
                    dataKey="value"
                    stroke="hsl(245, 58%, 51%)"
                    fill="hsl(245, 58%, 51%)"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* 3. Continue Practice */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Practice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-900 font-medium">Dynamic Programming</p>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">3 / 10 completed</p>
              <ProgressBar value={3} max={10} />
            </div>
            <button
              type="button"
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity"
            >
              Continue
            </button>
          </CardContent>
        </Card>

        {/* 4. Weekly Goals */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Goals</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <p className="text-sm text-gray-700">Problems Solved: 12/20 this week</p>
              <ProgressBar value={12} max={20} />
            </div>
            <div className="flex items-center justify-between gap-2">
              {WEEKDAYS.map((day, i) => (
                <div
                  key={day}
                  className="flex flex-col items-center gap-1.5 flex-1 min-w-0"
                >
                  <div
                    className={`h-8 w-8 rounded-full border-2 flex-shrink-0 ${
                      ACTIVE_DAYS_INDEXES.includes(i)
                        ? "border-primary bg-primary"
                        : "border-gray-200 bg-white"
                    }`}
                    aria-hidden
                  />
                  <span className="text-xs text-gray-500 truncate w-full text-center">
                    {day}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 5. Upcoming Assessments - span 2 cols on desktop when in 2-col grid */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Assessments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-gray-100">
              {UPCOMING_ITEMS.map((item, i) => (
                <li
                  key={item.title}
                  className={`py-4 ${i === 0 ? "pt-0" : ""} ${i === UPCOMING_ITEMS.length - 1 ? "pb-0" : ""}`}
                >
                  <p className="font-medium text-gray-900">{item.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{item.time}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
