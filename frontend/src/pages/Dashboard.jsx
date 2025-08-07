import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Content from "../components/Content";

const Dashboard = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [view, setView] = useState("accueil"); // ✅ Bien placé ici

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  return (
    <div className="h-screen w-full bg-white dark:bg-[#1e1e2f] dark:text-white">
      {/* HEADER FIXE */}
      <div className="fixed top-0 left-0 right-0 z-10">
        <Header toggleDark={() => setDarkMode(!darkMode)} darkMode={darkMode} />
      </div>

      <div className="flex h-screen pt-16"> {/* pt-16 = hauteur du header */}
        {/* SIDEBAR FIXE */}
        <div className="fixed top-16 left-0 w-64 h-[calc(100vh-4rem)] z-9">
          <Sidebar setView={setView} />
        </div>

        {/* MAIN CONTENT SCROLLABLE */}
        <main className="ml-64 flex-1 p-6 overflow-y-auto h-[calc(100vh-4rem)]">
          <Content view={view} />
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
