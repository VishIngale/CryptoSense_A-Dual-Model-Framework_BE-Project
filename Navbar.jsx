import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-[#0f172a] text-white px-8 py-4 shadow-lg">
      <div className="flex justify-between items-center">
        {/* Logo */}
        <h1 className="text-2xl font-bold text-orange-400">CryptoSense</h1>

        {/* Menu */}
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-orange-400 transition">
            Dashboard
          </Link>
          <Link to="/sentiment" className="hover:text-orange-400 transition">
            Sentiment
          </Link>
          <Link to="/alerts" className="hover:text-orange-400 transition">
            Alerts
          </Link>
          <Link to="/shap" className="hover:text-orange-400 transition">
            AI Explainer
          </Link>
          <Link to="/about" className="hover:text-orange-400 transition">
            About
          </Link>

          {/* ✅ User name + logout */}
          {user && (
            <div className="flex items-center gap-3 ml-4 border-l border-slate-600 pl-4">
              <span className="text-gray-300 text-sm">
                👤 {user.displayName || user.email}
              </span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1.5 rounded-lg transition"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
