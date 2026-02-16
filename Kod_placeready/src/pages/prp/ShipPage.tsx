import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "../../components/ui/card";
import { isTestChecklistComplete } from "../../utils/testChecklistStorage";
import { Lock, CheckCircle } from "lucide-react";

export function ShipPage() {
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    setComplete(isTestChecklistComplete());
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">Ship</h1>
          <Link
            to="/prp/07-test"
            className="text-sm font-medium text-primary hover:opacity-90"
          >
            ← Back to Test Checklist
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Shipping Lock</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {complete ? (
              <div className="flex flex-col items-center py-6 text-center">
                <CheckCircle className="h-12 w-12 text-primary mb-4" aria-hidden />
                <p className="text-lg font-medium text-gray-900">
                  System validated. Safe to ship.
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  All 10 tests are complete.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center py-6 text-center">
                <Lock className="h-12 w-12 text-gray-400 mb-4" aria-hidden />
                <p className="text-lg font-medium text-gray-900">
                  Complete all tests before shipping.
                </p>
                <p className="mt-1 text-sm text-gray-600">
                  Finish the checklist at Test Checklist to unlock.
                </p>
                <Link
                  to="/prp/07-test"
                  className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                  Go to Test Checklist
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
