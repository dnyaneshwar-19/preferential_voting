import { User } from "lucide-react";

export default function Header() {
  return (
    <div className="flex justify-between items-center px-6 py-3 bg-white border-b">
      <div className="font-semibold text-lg">
        Voting System <span className="text-gray-400">| Admin Dashboard</span>
      </div>

      <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white">
        <User size={18} />
      </div>
    </div>
  );
}
