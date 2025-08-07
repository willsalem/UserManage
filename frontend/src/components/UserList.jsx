import React, { useEffect, useState } from "react";
import { Pie, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from "chart.js";
import { Users, UserCheck, UserX, Terminal, Search, Filter, Plus, Trash2, LogOut, PieChart, TrendingUp, User, Shield, Activity, Calendar, AlertCircle } from "lucide-react";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fakeUsers = [
      { 
        fullName: "Jean Dupont", 
        username: "jdupont", 
        primaryGroup: "dev", 
        secondaryGroups: ["test", "users"], 
        shell: "/bin/bash", 
        homeDirectory: "/home/jdupont",
        status: "actif", 
        lastModified: "2024-01-15",
        role: "Utilisateur",
        initials: "JD"
      },
      { 
        fullName: "Marie Bossé", 
        username: "admin01", 
        primaryGroup: "sudo", 
        secondaryGroups: ["admin", "wheel"], 
        shell: "/bin/zsh", 
        homeDirectory: "/home/admin01",
        status: "inactif", 
        lastModified: "2024-01-10",
        role: "Admin",
        initials: "MB"
      },
      { 
        fullName: "Will Smith", 
        username: "will", 
        primaryGroup: "sudo", 
        secondaryGroups: ["docker", "www-data"], 
        shell: "/bin/bash", 
        homeDirectory: "/home/will",
        status: "actif", 
        lastModified: "2024-01-20",
        role: "Admin",
        initials: "WS"
      },
      { 
        fullName: "Alice Developer", 
        username: "alice", 
        primaryGroup: "users", 
        secondaryGroups: ["git", "node"], 
        shell: "/bin/bash", 
        homeDirectory: "/home/alice",
        status: "actif", 
        lastModified: "2024-01-18",
        role: "Utilisateur",
        initials: "AD"
      },
    ];
    setUsers(fakeUsers);
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === "actif").length;
  const inactiveUsers = totalUsers - activeUsers;
  const bashUsers = users.filter((u) => u.shell === "/bin/bash").length;

  const handleDelete = (username) => {
    alert(`Suppression de l'utilisateur : ${username}`);
  };

  const handleLogout = (username) => {
    alert(`Fermeture de session pour : ${username}`);
  };

  // Filtrage des utilisateurs
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = statusFilter === "all" || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 space-y-8">
      <style jsx>{`
        @keyframes slideIn {
          to {
            transform: translateX(0);
          }
        }
      `}</style>
      {/* Section Statistiques */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <PremiumStatCard 
          title="Utilisateurs totaux" 
          value={totalUsers} 
          change="+12.5%" 
          icon={Users} 
          isPrimary={true}
          color="blue"
          subtitle="Comptes système"
        />
        <PremiumStatCard 
          title="Utilisateurs actifs" 
          value={activeUsers} 
          change="+8.0%" 
          icon={UserCheck} 
          color="emerald"
          subtitle="Connectés récemment"
        />
        <PremiumStatCard 
          title="Utilisateurs inactifs" 
          value={inactiveUsers} 
          change="-4.2%" 
          icon={UserX} 
          color="slate"
          subtitle="Sessions fermées"
        />
        <PremiumStatCard 
          title="Shell Bash" 
          value={bashUsers} 
          change="+2.1%" 
          icon={Terminal} 
          color="amber"
          subtitle="Environnement par défaut"
        />
      </section>

      {/* Section Gestion des Utilisateurs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        {/* En-tête avec filtres */}
        <div className="border-b border-gray-200 dark:border-gray-700 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                  Liste des utilisateurs
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Gestion et supervision des comptes
                </p>
              </div>
            </div>
            
            {/* Barre de recherche et filtres */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 w-full sm:w-64"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-gray-400" />
                </div>
              </div>
              
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              >
                <option value="all">Tous les rôles</option>
                <option value="Admin">Admin</option>
                <option value="Utilisateur">Utilisateur</option>
              </select>
              
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              >
                <option value="all">Tous les états</option>
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
              
            </div>
          </div>
        </div>

        {/* Liste des utilisateurs */}
        <div className="overflow-x-auto">
          <table className="min-w-full table-fixed">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="w-1/5 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Nom d'utilisateur
                </th>
                <th className="w-1/5 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Nom complet
                </th>
                <th className="w-1/6 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Rôle
                </th>
                <th className="w-1/4 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Groupes
                </th>
                <th className="w-1/6 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  État
                </th>
                <th className="w-1/6 px-4 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map((user, index) => (
                <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-semibold text-sm shadow-md flex-shrink-0">
                        {user.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {user.username}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 truncate">
                          <Terminal className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{user.homeDirectory}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-4 py-4">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{user.fullName}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                        <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0"></div>
                        <span className="truncate">{user.shell}</span>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ${
                      user.role === 'Admin' 
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800' 
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                    }`}>
                      {user.role === 'Admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      {user.role}
                    </span>
                  </td>
                  
                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {user.primaryGroup}
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {user.secondaryGroups.slice(0, 2).map((group, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200 dark:border-blue-800 truncate">
                            {group}
                          </span>
                        ))}
                        {user.secondaryGroups.length > 2 && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400 border border-gray-200 dark:border-gray-600">
                            +{user.secondaryGroups.length - 2}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-4 py-4">
                    <div className="space-y-2">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg ${
                        user.status === "actif" 
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border border-green-200 dark:border-green-800" 
                          : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border border-red-200 dark:border-red-800"
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${user.status === "actif" ? "bg-green-600" : "bg-red-600"}`}></div>
                        {user.status === "actif" ? "Actif" : "Inactif"}
                      </span>
                      <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{user.lastModified}</span>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-4 py-4">
                    <div className="space-y-2">
                      <button 
                        onClick={() => handleDelete(user.username)} 
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 transform hover:scale-105"
                      >
                        <Trash2 className="w-3 h-3" />
                        Supprimer
                      </button>
                      <button 
                        onClick={() => handleLogout(user.username)} 
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-200 transform hover:scale-105"
                      >
                        <LogOut className="w-3 h-3" />
                        Désactiver
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section Graphiques */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Répartition des Shells */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 xl:col-span-5">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md">
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  Distribution des Shells
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Répartition par type de shell
                </p>
              </div>
            </div>
          </div>
          
          <div className="h-64 w-full flex items-center justify-center">
            <Pie
              data={{
                labels: ['/bin/bash', '/bin/zsh', 'Autres'],
                datasets: [
                  {
                    label: 'Shells',
                    data: [
                      users.filter((u) => u.shell === "/bin/bash").length,
                      users.filter((u) => u.shell === "/bin/zsh").length,
                      users.filter((u) => u.shell !== "/bin/bash" && u.shell !== "/bin/zsh").length,
                    ],
                    backgroundColor: [
                      'rgba(37, 99, 235, 0.8)',
                      'rgba(37, 99, 235, 0.6)', 
                      'rgba(37, 99, 235, 0.4)'
                    ],
                    borderColor: [
                      'rgb(37, 99, 235)',
                      'rgb(37, 99, 235)', 
                      'rgb(37, 99, 235)'
                    ],
                    borderWidth: 2,
                    hoverOffset: 6,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { 
                  legend: { 
                    position: 'bottom',
                    labels: {
                      padding: 20,
                      font: { size: 12, weight: '500' },
                      color: '#6B7280'
                    }
                  },
                  tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                  }
                },
              }}
            />
          </div>
        </div>

        {/* Évolution mensuelle */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6 xl:col-span-7">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                  Croissance Utilisateurs
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Évolution sur les 6 derniers mois
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-600"></div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Utilisateurs ajoutés</span>
            </div>
          </div>
          
          <div className="h-72">
            <Line
              data={{
                labels: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin'],
                datasets: [
                  {
                    label: 'Utilisateurs ajoutés',
                    data: [1, 2, 2, 3, 5, 4],
                    fill: true,
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderColor: 'rgb(37, 99, 235)',
                    borderWidth: 3,
                    tension: 0.4,
                    pointRadius: 6,
                    pointBackgroundColor: 'rgb(37, 99, 235)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 3,
                    pointHoverRadius: 8,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                  intersect: false,
                  mode: 'index',
                },
                plugins: { 
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: false,
                  }
                },
                scales: {
                  x: { 
                    grid: { display: false },
                    border: { display: false },
                    ticks: {
                      color: '#6B7280',
                      font: { size: 12, weight: '500' }
                    }
                  },
                  y: { 
                    grid: { 
                      color: 'rgba(156, 163, 175, 0.1)',
                      drawBorder: false,
                    },
                    border: { display: false },
                    ticks: {
                      color: '#6B7280',
                      font: { size: 12, weight: '500' }
                    }
                  },
                },
              }}
            />
          </div>
          
          {/* Statistiques en bas */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">17</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total ajoutés</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">+41%</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">vs mois dernier</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">2.8</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Moyenne/mois</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Premium StatCard avec design Apple-level
const PremiumStatCard = ({ title, value, change, icon: Icon, isPrimary = false, color = "blue", subtitle }) => {
  const colorVariants = {
    blue: {
      bg: isPrimary ? 'from-blue-600 via-blue-700 to-blue-800' : 'from-blue-50 to-blue-100 dark:from-blue-950/50 dark:to-blue-900/30',
      text: isPrimary ? 'text-white' : 'text-blue-900 dark:text-blue-100',
      accent: isPrimary ? 'text-blue-100' : 'text-blue-600 dark:text-blue-400',
      iconBg: isPrimary ? 'bg-white/20 backdrop-blur-sm' : 'bg-blue-500/10 dark:bg-blue-400/10',
      iconText: isPrimary ? 'text-white' : 'text-blue-600 dark:text-blue-400',
      changeBg: isPrimary ? 'bg-white/15' : 'bg-blue-500/10 dark:bg-blue-400/10',
      changeText: isPrimary ? 'text-white' : 'text-blue-700 dark:text-blue-300',
      border: isPrimary ? 'border-blue-500/20' : 'border-blue-200/50 dark:border-blue-800/50',
      glow: isPrimary ? 'shadow-blue-500/25 dark:shadow-blue-400/20' : '',
    },
    emerald: {
      bg: 'from-emerald-50 to-emerald-100 dark:from-emerald-950/50 dark:to-emerald-900/30',
      text: 'text-emerald-900 dark:text-emerald-100',
      accent: 'text-emerald-600 dark:text-emerald-400',
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
      iconText: 'text-emerald-600 dark:text-emerald-400',
      changeBg: 'bg-emerald-500/10 dark:bg-emerald-400/10',
      changeText: 'text-emerald-700 dark:text-emerald-300',
      border: 'border-emerald-200/50 dark:border-emerald-800/50',
      glow: '',
    },
    slate: {
      bg: 'from-slate-50 to-slate-100 dark:from-slate-950/50 dark:to-slate-900/30',
      text: 'text-slate-900 dark:text-slate-100',
      accent: 'text-slate-600 dark:text-slate-400',
      iconBg: 'bg-slate-500/10 dark:bg-slate-400/10',
      iconText: 'text-slate-600 dark:text-slate-400',
      changeBg: 'bg-slate-500/10 dark:bg-slate-400/10',
      changeText: 'text-slate-700 dark:text-slate-300',
      border: 'border-slate-200/50 dark:border-slate-800/50',
      glow: '',
    },
    amber: {
      bg: 'from-amber-50 to-amber-100 dark:from-amber-950/50 dark:to-amber-900/30',
      text: 'text-amber-900 dark:text-amber-100',
      accent: 'text-amber-600 dark:text-amber-400',
      iconBg: 'bg-amber-500/10 dark:bg-amber-400/10',
      iconText: 'text-amber-600 dark:text-amber-400',
      changeBg: 'bg-amber-500/10 dark:bg-amber-400/10',
      changeText: 'text-amber-700 dark:text-amber-300',
      border: 'border-amber-200/50 dark:border-amber-800/50',
      glow: '',
    }
  };

  const colors = colorVariants[color];
  const isPositive = !change.startsWith('-');

  return (
    <div className={`group relative overflow-hidden rounded-2xl border ${colors.border} 
      bg-gradient-to-br ${colors.bg} backdrop-blur-xl
      transition-all duration-500 ease-out
      hover:scale-[1.02] hover:-translate-y-1
      ${isPrimary ? `shadow-2xl ${colors.glow}` : 'shadow-lg hover:shadow-xl'}
      ${isPrimary ? 'ring-1 ring-white/10' : ''}
    `}>
      {/* Arrière-plan décoratif */}
      <div className="absolute inset-0 opacity-40">
        <div className={`absolute top-0 right-0 w-32 h-32 ${isPrimary ? 'bg-white/5' : 'bg-gradient-to-br from-white/20 to-transparent dark:from-white/5'} rounded-full blur-2xl transform translate-x-16 -translate-y-16 group-hover:scale-150 transition-transform duration-700`}></div>
        <div className={`absolute bottom-0 left-0 w-24 h-24 ${isPrimary ? 'bg-white/5' : 'bg-gradient-to-tr from-white/10 to-transparent dark:from-white/3'} rounded-full blur-xl transform -translate-x-12 translate-y-12 group-hover:scale-125 transition-transform duration-500`}></div>
      </div>

      <div className="relative z-10 p-6">
        {/* En-tête avec icône */}
        <div className="flex items-start justify-between mb-6">
          <div className="space-y-1">
            <p className={`text-sm font-medium uppercase tracking-wider ${isPrimary ? 'text-white/80' : colors.accent}`}>
              {title}
            </p>
            <p className={`text-xs ${isPrimary ? 'text-white/60' : colors.accent} opacity-80`}>
              {subtitle}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${colors.iconBg} ${colors.iconText} 
            group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>

        {/* Valeur principale */}
        <div className="mb-4">
          <div className={`text-4xl font-bold ${colors.text} 
            group-hover:scale-105 transition-transform duration-300 origin-left`}>
            {value}
          </div>
        </div>

        {/* Tendance et progression */}
        <div className="flex items-center justify-between">
          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${colors.changeBg} backdrop-blur-sm`}>
            <div className={`flex items-center gap-1 ${colors.changeText}`}>
              <div className={`w-2 h-2 rounded-full ${isPositive ? (isPrimary ? 'bg-green-400' : 'bg-green-500') : (isPrimary ? 'bg-red-400' : 'bg-red-500')} 
                ${isPositive ? 'animate-pulse' : ''}`}></div>
              <TrendingUp className={`w-3 h-3 ${!isPositive ? 'rotate-180' : ''} transition-transform duration-300`} />
              <span className="text-sm font-semibold">{change}</span>
            </div>
          </div>
          
          <div className={`text-xs ${isPrimary ? 'text-white/60' : colors.accent} opacity-75`}>
            ce mois
          </div>
        </div>

        {/* Barre de progression subtile */}
        <div className="mt-4 relative">
          <div className={`h-1 rounded-full ${isPrimary ? 'bg-white/10' : 'bg-black/5 dark:bg-white/5'} overflow-hidden`}>
            <div 
              className={`h-full rounded-full transition-all duration-1000 ease-out ${
                isPrimary ? 'bg-white/30' : (isPositive ? 'bg-green-400/60' : 'bg-red-400/60')
              }`}
              style={{ 
                width: `${Math.min(Math.abs(parseFloat(change)) * 10, 100)}%`,
                transform: 'translateX(-100%)',
                animation: 'slideIn 1.5s ease-out 0.5s forwards'
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Reflet subtil sur le bord */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
    </div>
  );
};

// StatCard moderne unifié avec le design sidebar (gardé pour compatibilité)
const ModernStatCard = ({ title, value, change, icon: Icon, isMain = false }) => (
  <div className={`rounded-xl shadow-lg border p-6 transition-all duration-200 transform hover:scale-[1.02] ${
    isMain 
      ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white border-blue-600 shadow-blue-200 dark:shadow-blue-900/20' 
      : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-white border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/10 hover:border-blue-200 dark:hover:border-blue-800'
  }`}>
    <div className="flex items-center justify-between mb-4">
      <div className={`text-xs font-semibold uppercase tracking-wider ${
        isMain ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
      }`}>
        {title}
      </div>
      <div className={`p-2 rounded-xl ${
        isMain 
          ? 'bg-white/20 backdrop-blur-sm text-white' 
          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
      }`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
    
    <div className="text-3xl font-bold mb-2">
      {value}
    </div>
    
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
        isMain 
          ? 'bg-white/20 backdrop-blur-sm text-white'
          : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
      }`}>
        <TrendingUp className="w-3 h-3" />
        {change}
      </div>
      <span className={`text-xs ${
        isMain ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
      }`}>
        vs mois dernier
      </span>
    </div>
  </div>
);

export default UserList;