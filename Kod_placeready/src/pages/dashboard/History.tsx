import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { getHistory, getHistorySkippedCount } from "../../utils/storage";

export function History() {
  const navigate = useNavigate();
  const history = getHistory();
  const skippedCount = getHistorySkippedCount();

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Analysis History</h2>
        <p className="mt-1 text-gray-600">
          Past JD analyses. Click an entry to view full results.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Past analyses</CardTitle>
        </CardHeader>
        <CardContent>
          {skippedCount > 0 && (
            <p className="text-sm text-gray-500 py-2 mb-2">
              One saved entry couldn&apos;t be loaded. Create a new analysis.
            </p>
          )}
          {history.length === 0 ? (
            <p className="text-gray-500 py-4">No analyses yet. Analyze a JD from the Analyze JD page.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/results?id=${entry.id}`)}
                    className="w-full text-left py-4 flex flex-wrap items-center gap-x-6 gap-y-2 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <span className="text-sm text-gray-500 shrink-0">
                      {formatDate(entry.createdAt)}
                    </span>
                    <span className="font-medium text-gray-900">
                      {entry.company || "—"}
                    </span>
                    <span className="text-gray-600">
                      {entry.role || "—"}
                    </span>
                    <span className="text-primary font-medium shrink-0">
                      Score: {entry.finalScore}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
