import { LogOut, User } from "lucide-react";
import { adminLogout } from "../api/electionApi";

export default function Header() {
  const handleLogout = () => {
    adminLogout();
    window.location.href = "/";
  };

  return (
    <div className="flex justify-between items-center px-6 py-3 bg-white border-b">
      <div className="font-semibold text-lg">
        Voting System <span className="text-gray-400">| Admin Dashboard</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          className="text-xs text-gray-600 hover:text-gray-900 border px-3 py-1.5 rounded-lg flex items-center gap-1.5">
          <LogOut size={14} />
          Logout
        </button>
        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white">
          <User size={18} />
        </div>
      </div>
    </div>
  );
}
