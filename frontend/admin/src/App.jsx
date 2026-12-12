import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import CreateElection from "./pages/CreateElection";
import ElectionDetail from "./pages/ElectionDetail";
import Results from "./pages/Results";
import Login from "./pages/Login";
import RegisterPage from "./pages/RegisterPage";
import VotePage from "./pages/VotePage";
import ResultPage from "./pages/ResultPage";
import { getAdminMe, getAdminToken } from "./api/electionApi";

function AdminGate({ children }) {
  const [checking, setChecking] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setChecking(false);
      return;
    }

    getAdminMe()
      .then((data) => setAdminUser(data.username))
      .catch(() => setAdminUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 text-sm">
        Checking admin session...
      </div>
    );
  }

  if (!adminUser) {
    return <Login onSuccess={(username) => setAdminUser(username)} />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Voter & Spectator Routes */}
        <Route path="/register/:id" element={<RegisterPage />} />
        <Route path="/vote/:id" element={<VotePage />} />
        <Route path="/result/:id" element={<ResultPage />} />

        {/* Protected Admin Routes */}
        <Route
          path="/"
          element={
            <AdminGate>
              <Dashboard />
            </AdminGate>
          }
        />
        <Route
          path="/create"
          element={
            <AdminGate>
              <CreateElection />
            </AdminGate>
          }
        />
        <Route
          path="/election/:id"
          element={
            <AdminGate>
              <ElectionDetail />
            </AdminGate>
          }
        />
        <Route
          path="/election/:id/results"
          element={
            <AdminGate>
              <Results />
            </AdminGate>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
