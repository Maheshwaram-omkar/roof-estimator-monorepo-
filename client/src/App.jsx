import { Link, Route, Routes } from "react-router-dom";
import EstimatorPage from "./pages/EstimatorPage";
import OwnerLoginPage from "./pages/OwnerLoginPage";
import OwnerPanelPage from "./pages/OwnerPanelPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<EstimatorPage />} />
      <Route path="/owner/login" element={<OwnerLoginPage />} />
      <Route path="/owner" element={<OwnerPanelPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function NotFound() {
  return (
    <main className="min-h-screen bg-slate-950 text-white grid place-items-center p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <Link className="mt-4 inline-block text-amber-300 underline" to="/">Back to estimator</Link>
      </div>
    </main>
  );
}
