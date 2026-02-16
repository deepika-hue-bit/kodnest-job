import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { Dashboard } from "./pages/dashboard/Dashboard";
import { Practice } from "./pages/dashboard/Practice";
import { Assessments } from "./pages/dashboard/Assessments";
import { Resources } from "./pages/dashboard/Resources";
import { Profile } from "./pages/dashboard/Profile";
import { AnalyzeJD } from "./pages/dashboard/AnalyzeJD";
import { Results } from "./pages/dashboard/Results";
import { History } from "./pages/dashboard/History";
import { TestChecklistPage } from "./pages/prp/TestChecklistPage";
import { ShipPage } from "./pages/prp/ShipPage";
import { ProofPage } from "./pages/prp/ProofPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/prp/07-test" element={<TestChecklistPage />} />
        <Route path="/prp/08-ship" element={<ShipPage />} />
        <Route path="/prp/proof" element={<ProofPage />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="practice" element={<Practice />} />
          <Route path="assessments" element={<Assessments />} />
          <Route path="resources" element={<Resources />} />
          <Route path="profile" element={<Profile />} />
          <Route path="analyze" element={<AnalyzeJD />} />
          <Route path="results" element={<Results />} />
          <Route path="history" element={<History />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
