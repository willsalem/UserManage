import React, { useState, useRef, useEffect } from "react";
import { Sun, Moon, User, PanelLeftClose, PanelLeftOpen } from "lucide-react";

const Header = ({ toggleDark, darkMode, onLogout, username, onToggleSidebar, sidebarCollapsed }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // Fermer le menu quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current && 
        buttonRef.current &&
        !menuRef.current.contains(event.target) && 
        !buttonRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    // Ajouter l'événement seulement si le menu est ouvert
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Nettoyer l'événement
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  // Basculer l'état du menu
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Gérer la déconnexion et fermer le menu
  const handleLogout = () => {
    setIsMenuOpen(false);
    onLogout();
  };

  return (
    <header className="bg-white dark:bg-[#2a2a3c] shadow p-4 flex items-center justify-between">
      <h1 className="text-2xl font-bold" style={{ color: "#1d4dd4" }}>
        ROOTEASE
      </h1>

      <div className="flex items-center gap-3">
        {/* Bouton mode sombre */}
        <button
          onClick={toggleDark}
          className="p-2 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          title="Basculer mode sombre"
        >
          {darkMode ? <Sun className="text-yellow-400" /> : <Moon className="text-gray-800" />}
        </button>

        {/* Menu utilisateur */}
        <div className="relative">
          <button
            ref={buttonRef}
            onClick={toggleMenu}
            className={`p-2 rounded-full transition-colors ${
              isMenuOpen 
                ? 'bg-blue-200 dark:bg-blue-700' 
                : 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600'
            }`}
            title="Compte utilisateur"
          >
            <User className="text-blue-800 dark:text-sky-400" />
          </button>

          {/* Menu déroulant */}
          {isMenuOpen && (
            <div 
              ref={menuRef}
              className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50"
            >
              {/* Informations utilisateur */}
              <div className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 border-b border-gray-200 dark:border-gray-700">
                <div className="font-medium">{username || "Utilisateur"}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Connecté
                </div>
              </div>

              {/* Bouton déconnexion */}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Se déconnecter
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;