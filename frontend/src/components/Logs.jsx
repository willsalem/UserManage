import React, { useState, useEffect } from "react";
import { Search, Filter, Download, Calendar, User, Activity, Settings, Trash2, Edit, UserPlus, LogIn, Moon, Sun, ChevronDown, MoreHorizontal, Eye, Shield, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react";

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterUser, setFilterUser] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Détection du mode sombre depuis les classes CSS du document
  const [darkMode, setDarkMode] = useState(false);

  // Observer les changements de classe dark sur le document
  useEffect(() => {
    const checkDarkMode = () => {
      setDarkMode(document.documentElement.classList.contains('dark'));
    };

    // Vérification initiale
    checkDarkMode();

    // Observer les changements
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          checkDarkMode();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });

    return () => observer.disconnect();
  }, []);

  // Simulation de chargement de logs avec plus de données
  useEffect(() => {
    setTimeout(() => {
      const fakeLogs = [
        { 
          id: 1, 
          timestamp: "2025-08-04 14:30:15", 
          type: "Connexion", 
          action: "login",
          user: "admin@système", 
          target: "Interface d'administration",
          message: "Connexion réussie à l'interface d'administration",
          ip: "192.168.1.100",
          severity: "info",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 2, 
          timestamp: "2025-08-04 14:32:45", 
          type: "Ajout", 
          action: "create",
          user: "admin@système", 
          target: "Utilisateur 'marie.dupont'",
          message: "Nouvel utilisateur 'marie.dupont' créé avec succès",
          ip: "192.168.1.100",
          severity: "success",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 3, 
          timestamp: "2025-08-04 14:35:12", 
          type: "Modification", 
          action: "update",
          user: "admin@système", 
          target: "Utilisateur 'jean.martin'",
          message: "Permissions modifiées pour l'utilisateur 'jean.martin'",
          ip: "192.168.1.100",
          severity: "warning",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 4, 
          timestamp: "2025-08-04 14:38:20", 
          type: "Suppression", 
          action: "delete",
          user: "admin@système", 
          target: "Groupe 'temp_project'",
          message: "Groupe 'temp_project' supprimé définitivement",
          ip: "192.168.1.100",
          severity: "error",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 5, 
          timestamp: "2025-08-04 13:15:30", 
          type: "Connexion", 
          action: "login",
          user: "marie.dupont", 
          target: "Interface utilisateur",
          message: "Première connexion de l'utilisateur",
          ip: "192.168.1.105",
          severity: "info",
          userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"
        },
        { 
          id: 6, 
          timestamp: "2025-08-04 12:45:18", 
          type: "Modification", 
          action: "update",
          user: "admin@système", 
          target: "Paramètres système",
          message: "Configuration de sécurité mise à jour",
          ip: "192.168.1.100",
          severity: "warning",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 7, 
          timestamp: "2025-08-04 11:20:45", 
          type: "Ajout", 
          action: "create",
          user: "admin@système", 
          target: "Groupe 'developers'",
          message: "Nouveau groupe 'developers' créé",
          ip: "192.168.1.100",
          severity: "success",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        { 
          id: 8, 
          timestamp: "2025-08-04 10:15:30", 
          type: "Connexion", 
          action: "logout",
          user: "admin@système", 
          target: "Interface d'administration",
          message: "Déconnexion de l'interface d'administration",
          ip: "192.168.1.100",
          severity: "info",
          userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      ];
      setLogs(fakeLogs);
      setFilteredLogs(fakeLogs);
      setIsLoading(false);
    }, 1000);
  }, []);

  // Fonction de filtrage
  useEffect(() => {
    let filtered = logs;

    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.target.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== "all") {
      filtered = filtered.filter(log => log.type === filterType);
    }

    if (filterUser !== "all") {
      filtered = filtered.filter(log => log.user === filterUser);
    }

    if (dateRange !== "all") {
      const now = new Date();
      const cutoffDate = new Date();
      
      switch (dateRange) {
        case "today":
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          cutoffDate.setDate(now.getDate() - 7);
          break;
        case "month":
          cutoffDate.setMonth(now.getMonth() - 1);
          break;
      }
      
      filtered = filtered.filter(log => new Date(log.timestamp) >= cutoffDate);
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, filterType, filterUser, dateRange]);

  const exportToCSV = () => {
    const headers = ["Date/Heure", "Type", "Utilisateur", "Cible", "Message", "IP"];
    const csvContent = [
      headers.join(","),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.type,
        log.user,
        log.target,
        `"${log.message}"`,
        log.ip
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToPDF = () => {
    alert("Export PDF en cours de développement...");
  };

  const getActionIcon = (action, type) => {
    switch (action) {
      case "login":
        return <LogIn className="w-4 h-4" />;
      case "logout":
        return <LogIn className="w-4 h-4 rotate-180" />;
      case "create":
        return <UserPlus className="w-4 h-4" />;
      case "update":
        return <Edit className="w-4 h-4" />;
      case "delete":
        return <Trash2 className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case "success":
        return <CheckCircle className="w-4 h-4" />;
      case "warning":
        return <AlertTriangle className="w-4 h-4" />;
      case "error":
        return <XCircle className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      light: {
        success: "text-emerald-700 bg-emerald-50 border-emerald-200",
        warning: "text-amber-700 bg-amber-50 border-amber-200",
        error: "text-red-700 bg-red-50 border-red-200",
        info: "text-blue-700 bg-blue-50 border-blue-200"
      },
      dark: {
        success: "text-emerald-300 bg-emerald-900/30 border-emerald-700/50",
        warning: "text-amber-300 bg-amber-900/30 border-amber-700/50",
        error: "text-red-300 bg-red-900/30 border-red-700/50",
        info: "text-blue-300 bg-blue-900/30 border-blue-700/50"
      }
    };
    
    return colors[darkMode ? 'dark' : 'light'][severity] || colors[darkMode ? 'dark' : 'light'].info;
  };

  const uniqueUsers = [...new Set(logs.map(log => log.user))];

  const themeClasses = darkMode 
    ? "bg-gray-900 text-gray-100" 
    : "bg-gray-50 text-gray-900";

  const cardClasses = darkMode 
    ? "bg-gray-800 border-gray-700" 
    : "bg-white border-gray-200";

  const inputClasses = darkMode 
    ? "bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:border-blue-500" 
    : "bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500";

  return (
    <div className={`min-h-screen transition-colors duration-300`}>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-20"></div>
              <div className="relative p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-xl">
                <Activity className="w-8 h-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Activity Logs
              </h1>
              <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>
                Surveillance en temps réel des événements système
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards avec design glassmorphism */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "Événements totaux", value: logs.length, icon: Activity, color: "from-blue-500 to-cyan-500" },
            { label: "Connexions", value: logs.filter(log => log.type === "Connexion").length, icon: LogIn, color: "from-emerald-500 to-teal-500" },
            { label: "Modifications", value: logs.filter(log => log.type === "Modification").length, icon: Edit, color: "from-amber-500 to-orange-500" },
            { label: "Utilisateurs", value: uniqueUsers.length, icon: User, color: "from-purple-500 to-pink-500" }
          ].map((stat, index) => (
            <div key={index} className={`relative overflow-hidden rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg hover:shadow-xl transition-all duration-300`}>
              <div className="absolute inset-0 bg-gradient-to-br opacity-5" style={{backgroundImage: `linear-gradient(to bottom right, ${stat.color.split(' ')[1]}, ${stat.color.split(' ')[3]})`}}></div>
              <div className="relative p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold mt-1">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className={`rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg mb-8`}>
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search Bar */}
              <div className="flex-1 relative">
                <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                <input
                  type="text"
                  placeholder="Rechercher dans les logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                />
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl border transition-all duration-200 ${inputClasses} hover:border-blue-500`}
              >
                <Filter className="w-5 h-5" />
                Filtres
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>

              {/* Export Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={exportToCSV}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
                <button
                  onClick={exportToPDF}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-xl hover:from-red-700 hover:to-pink-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
              </div>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className={`px-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                  >
                    <option value="all">Tous les types</option>
                    <option value="Connexion">Connexions</option>
                    <option value="Ajout">Ajouts</option>
                    <option value="Modification">Modifications</option>
                    <option value="Suppression">Suppressions</option>
                  </select>

                  <select
                    value={filterUser}
                    onChange={(e) => setFilterUser(e.target.value)}
                    className={`px-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                  >
                    <option value="all">Tous les utilisateurs</option>
                    {uniqueUsers.map(user => (
                      <option key={user} value={user}>{user}</option>
                    ))}
                  </select>

                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className={`px-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                  >
                    <option value="all">Toutes les dates</option>
                    <option value="today">Aujourd'hui</option>
                    <option value="week">7 derniers jours</option>
                    <option value="month">30 derniers jours</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Logs Table */}
        <div className={`rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg overflow-hidden`}>
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-lg font-medium">Chargement des logs...</span>
              </div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
                <Activity className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Aucun log trouvé</h3>
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Aucune activité ne correspond à vos critères de recherche.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${darkMode ? 'bg-gray-700/50' : 'bg-gray-50'} border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold">État</th>
                    <th className="text-left py-4 px-6 font-semibold">Action</th>
                    <th className="text-left py-4 px-6 font-semibold">Utilisateur</th>
                    <th className="text-left py-4 px-6 font-semibold">Cible</th>
                    <th className="text-left py-4 px-6 font-semibold">Message</th>
                    <th className="text-left py-4 px-6 font-semibold">Heure</th>
                    <th className="text-left py-4 px-6 font-semibold">IP</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className={`hover:${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} transition-colors duration-150`}>
                      <td className="py-4 px-6">
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${getSeverityColor(log.severity)}`}>
                          {getSeverityIcon(log.severity)}
                          {log.type}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.action, log.type)}
                          <span className="font-medium">{log.action}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold shadow-lg`}>
                            {log.user.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold">{log.user.split('@')[0]}</div>
                            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {log.user.includes('@') ? log.user.split('@')[1] : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                          {log.target}
                        </span>
                      </td>
                      <td className="py-4 px-6 max-w-md">
                        <p className="truncate text-sm" title={log.message}>
                          {log.message}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-mono">{log.timestamp.split(' ')[1]}</span>
                        </div>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {log.timestamp.split(' ')[0]}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`font-mono text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {log.ip}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Footer */}
          {filteredLogs.length > 0 && (
            <div className={`px-6 py-4 border-t ${darkMode ? 'border-gray-700 bg-gray-700/30' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex items-center justify-between">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Affichage de <span className="font-semibold">{filteredLogs.length}</span> événement{filteredLogs.length > 1 ? 's' : ''} 
                  {filteredLogs.length !== logs.length && (
                    <span> sur <span className="font-semibold">{logs.length}</span> au total</span>
                  )}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  Mise à jour en temps réel
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Logs;