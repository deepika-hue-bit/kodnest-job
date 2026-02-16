import { Link } from "react-router-dom";
import { Code2, Video, TrendingUp } from "lucide-react";

const features = [
  {
    icon: Code2,
    title: "Practice Problems",
    description: "Solve curated technical challenges",
  },
  {
    icon: Video,
    title: "Mock Interviews",
    description: "Simulate real interview scenarios",
  },
  {
    icon: TrendingUp,
    title: "Track Progress",
    description: "Monitor your improvement over time",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 flex flex-col justify-center px-6 py-16 sm:py-24">
        <section className="max-w-3xl mx-auto text-center space-y-8">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Ace Your Placement
          </h1>
          <p className="text-xl text-gray-600">
            Practice, assess, and prepare for your dream job
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-medium text-white hover:opacity-90 transition-opacity"
          >
            Get Started
          </Link>
        </section>

        <section className="max-w-5xl mx-auto w-full mt-24 sm:mt-32 px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex justify-center mb-4">
                  <div className="rounded-lg bg-primary/10 p-3">
                    <Icon className="h-6 w-6 text-primary" aria-hidden />
                  </div>
                </div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  {title}
                </h2>
                <p className="text-gray-600">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="py-6 text-center text-sm text-gray-500 border-t border-gray-200">
        © {new Date().getFullYear()} Placement Readiness Platform. All rights reserved.
      </footer>
    </div>
  );
}
