
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";

import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Report from "./pages/Report";
import Confirmation from "./pages/Confirmation";
import MyReports from "./pages/MyReports";
import IssueMap from "./pages/IssueMap";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import Insights from "./pages/Insights";
import ReportDetails from "./pages/ReportDetails";
import TrackReport from "./pages/TrackReport";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/report" element={<Report />} />
        <Route path="/confirmation" element={<Confirmation />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/report-details/:id" element={<ReportDetails />} />
        <Route path="/track-report" element={<TrackReport />} />
        <Route path="/issue-map" element={<IssueMap />} />
        <Route path="/insights" element={<Insights />} />

        {/* Admin Login */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <Admin />
            </ProtectedAdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </BrowserRouter>
  );
}

export default App;
