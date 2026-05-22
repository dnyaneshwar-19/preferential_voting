import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import CreateElection from "./pages/CreateElection";
import ElectionDetail from "./pages/ElectionDetail";
import Results from "./pages/Results";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/election/:id" element={<ElectionDetail />} />
        <Route path="/create" element={<CreateElection />} />
        <Route path="/election/:id/results" element={<Results />} />
      </Routes>
    </BrowserRouter>
  );
}
