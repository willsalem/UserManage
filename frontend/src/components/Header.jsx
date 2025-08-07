import React from "react";
import { Sun, Moon, User } from "lucide-react";

const Header = ({ toggleDark, darkMode, onLogout, username }) => {
  return (
    <header className="bg-white dark:bg-[#2a2a3c] shadow p-4 flex items-center justify-between">
      <h1 className="text-2xl font-bold" style={{ color: "#1d4dd4" }}>
  USER MANAGER
</h1>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleDark}
          className="p-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
          title="Basculer mode sombre"
        >
          {darkMode ? <Sun className="text-yellow-400" /> : <Moon className="text-gray-800" />}
        </button>
        <div className="relative group">
          <button
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
            title="Compte utilisateur"
          >
            <User className="text-blue-800 dark:text-sky-400" />
          </button>
          <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity z-20">
            <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-200 border-b dark:border-gray-700">
              {username || "Utilisateur"}
            </div>
            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
