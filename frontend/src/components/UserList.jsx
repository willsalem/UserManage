import React, { useEffect, useState } from "react";
import { Pie, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement } from "chart.js";
import { Users, UserCheck, UserX, Terminal, Search, Filter, Plus, Trash2, LogOut, PieChart, TrendingUp, User, Shield, Activity, Calendar, AlertCircle, RefreshCw } from "lucide-react";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

// Configuration de l'API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fonction pour récupérer les utilisateurs depuis l'API
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`); // Ajout de /api/
      const data = await response.json();
      
      // Vérification de la structure de la réponse
      if (!data.success && !data.users) {
        throw new Error('Format de réponse invalide');
      }

      // Transformation des données en format attendu
      const transformedUsers = data.users.map(user => ({
        fullName: user.fullName || user.username,
        username: user.username,
        primaryGroup: user.primaryGroup,
        secondaryGroups: Array.isArray(user.secondaryGroups) ? user.secondaryGroups : [],
        shell: user.shell || '/bin/bash',
        homeDirectory: user.homeDirectory || `/home/${user.username}`,
        status: user.status?.toLowerCase() === 'actif' ? 'actif' : 'inactif',
        lastModified: user.lastLogin || 'Jamais',
        role: user.role || (user.primaryGroup === 'sudo' || (user.secondaryGroups || []).includes('sudo') ? 'Admin' : 'Utilisateur'),
        initials: getInitials(user.fullName || user.username)
      }));

      // Filtrer les utilisateurs système
      const filteredUsers = transformedUsers.filter(user => {
        const systemUsers = ['root', 'daemon', 'bin', 'sys', 'sync', 'games'];
        return !systemUsers.includes(user.username) && !user.shell.includes('nologin');
      });

      setUsers(filteredUsers);
    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour générer les initiales
  const getInitials = (name) => {
    if (!name) return "??";
    const nameParts = name.split(' ');
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return nameParts[0].substring(0, 2).toUpperCase();
  };

  // Fonction pour supprimer un utilisateur
  const handleDelete = async (username) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${username} ?`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/users/${username}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          remove_home: true,
          remove_group: false,
          force: false
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        alert(`Utilisateur ${username} supprimé avec succès`);
        // Recharger la liste des utilisateurs
        await fetchUsers();
      } else {
        throw new Error(data.error || 'Erreur lors de la suppression');
      }
    } catch (err) {
      console.error('Erreur lors de la suppression:', err);
      alert(`Erreur lors de la suppression de ${username}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour déconnecter/désactiver un utilisateur
  const handleLogout = (username) => {
    // Cette fonctionnalité nécessiterait une API endpoint supplémentaire
    alert(`Fonctionnalité de déconnexion pour ${username} à implémenter`);
  };

  // Charger les utilisateurs au montage du composant
  useEffect(() => {
    fetchUsers();
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter(u => u.status === 'actif').length;
  const inactiveUsers = users.filter(u => u.status === 'inactif').length;
  const bashUsers = users.filter(u => u.shell === '/bin/bash').length;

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
                  Gestion et supervision des comptes ({filteredUsers.length} utilisateur{filteredUsers.length > 1 ? 's' : ''})
                </p>
              </div>
            </div>
            
            {/* Bouton de rafraîchissement et filtres */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={fetchUsers}
                disabled={loading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl font-medium transition-all duration-200 transform hover:scale-105 disabled:scale-100"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Chargement...' : 'Actualiser'}
              </button>
              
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
          
          {/* Affichage des erreurs */}
          {error && (
            <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-xl flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <div>
                <p className="font-medium">Erreur de chargement</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Liste des utilisateurs */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-gray-500 dark:text-gray-400">Chargement des utilisateurs...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500 dark:text-gray-400">
                {users.length === 0 ? "Aucun utilisateur trouvé" : "Aucun utilisateur ne correspond aux filtres"}
              </p>
            </div>
          ) : (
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
                  <tr key={`${user.username}-${index}`} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200">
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
                          disabled={loading}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                          <Trash2 className="w-3 h-3" />
                          Supprimer
                        </button>
                        <button 
                          onClick={() => handleLogout(user.username)} 
                          disabled={loading}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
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
          )}
        </div>
      </div>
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

export default UserList;