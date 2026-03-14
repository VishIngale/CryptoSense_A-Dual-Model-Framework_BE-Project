import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Dashboard from "./pages/Dashboard";
import Sentiment from "./pages/Sentiment";
import Alerts from "./pages/Alerts";
import About from "./pages/About";
import Shap from "./pages/Shap";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CryptoProvider } from "./context/CryptoContext";

// ✅ Separate component to handle auth check
const AppContent = () => {
  const { user, authLoading } = useAuth();

  // ✅ While checking if user is logged in — show nothing
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <h3 className="text-xl animate-pulse">Loading...</h3>
      </div>
    );
  }

  // ✅ Not logged in — show login page only
  if (!user) {
    return <Login />;
  }

  // ✅ Logged in — show full app, everything unchanged
  return (
    <CryptoProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sentiment" element={<Sentiment />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/about" element={<About />} />
          <Route path="/shap" element={<Shap />} />
        </Routes>
      </BrowserRouter>
    </CryptoProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
