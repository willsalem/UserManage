import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Content from "../components/Content";

const Dashboard = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [view, setView] = useState("accueil");
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Récupérer les données utilisateur sans redirection (App.js s'en charge)
    const userData = localStorage.getItem('user');
    
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch (error) {
        console.error('Erreur lors de la lecture des données utilisateur:', error);
        setUser({ username: 'Utilisateur', isAdmin: false });
      }
    } else {
      setUser({ username: 'Utilisateur', isAdmin: false });
    }
  }, []);

  useEffect(() => {
    // Gestion du mode sombre
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Fonction pour basculer l'état de la sidebar
  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    window.location.href = '/login'; // Rechargement complet pour éviter les problèmes de cache
  };

  return (
    <div className="h-screen w-full bg-white dark:bg-[#1e1e2f] dark:text-white">
      {/* HEADER FIXE */}
      <div className="fixed top-0 left-0 right-0 z-10">
        <Header 
          toggleDark={() => setDarkMode(!darkMode)} 
          darkMode={darkMode} 
          username={user?.username}
          onLogout={handleLogout}
          onToggleSidebar={handleToggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
        />
      </div>

      <div className="flex h-screen pt-16">
        {/* SIDEBAR FIXE */}
        <div className={`fixed top-16 left-0 ${sidebarCollapsed ? 'w-20' : 'w-72'} h-[calc(100vh-4rem)] z-9 transition-all duration-300`}>
          <Sidebar setView={setView} user={user} />
        </div>

        {/* MAIN CONTENT SCROLLABLE */}
        <main className={`${sidebarCollapsed ? 'ml-20' : 'ml-72'} flex-1 p-6 overflow-y-auto h-[calc(100vh-4rem)] transition-all duration-300`}>
          <Content view={view} user={user} />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;