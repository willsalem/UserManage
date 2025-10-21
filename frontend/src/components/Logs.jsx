import React, { useState, useEffect } from "react";
import { Search, Filter, Download, Calendar, User, Activity, Settings, Trash2, Edit, UserPlus, LogIn, Moon, Sun, ChevronDown, MoreHorizontal, Eye, Shield, AlertTriangle, CheckCircle, XCircle, Clock } from "lucide-react";

const Logs = () => {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLevel, setFilterLevel] = useState("all");
  const [filterModule, setFilterModule] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState({
    total: 0,
    app_logs_count: 0,
    error_logs_count: 0,
    by_level: {},
    by_module: {}
  });

  // Détection du mode sombre
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setDarkMode(document.documentElement.classList.contains('dark'));
    };

    checkDarkMode();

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

  // Fonction pour charger les logs depuis l'API Flask
  const fetchLogs = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Construire l'URL pour les logs système
      const params = new URLSearchParams();
      params.append('limit', '200');

      const response = await fetch(`http://localhost:5000/api/logs/system?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const formattedLogs = data.data.logs.map(log => ({
          id: log.id,
          timestamp: log.timestamp,
          level: log.level || "INFO",
          module: log.module || "system",
          message: log.message,
          rawLine: log.raw_line
        }));

        setLogs(formattedLogs);
        setFilteredLogs(formattedLogs);
        
        // Calculer les statistiques
        calculateStats(formattedLogs, data.data);
      } else {
        throw new Error(data.error || "Erreur lors du chargement des logs");
      }
    } catch (err) {
      console.error('Erreur lors du chargement des logs:', err);
      setError(err.message);
      setLogs([]);
      setFilteredLogs([]);
      setStats({
        total: 0,
        app_logs_count: 0,
        error_logs_count: 0,
        by_level: {},
        by_module: {}
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calculer les statistiques
  const calculateStats = (logsData, apiData) => {
    const by_level = {};
    const by_module = {};

    logsData.forEach(log => {
      by_level[log.level] = (by_level[log.level] || 0) + 1;
      by_module[log.module] = (by_module[log.module] || 0) + 1;
    });

    setStats({
      total: apiData.total_count || logsData.length,
      app_logs_count: apiData.app_logs_count || 0,
      error_logs_count: apiData.error_logs_count || 0,
      by_level,
      by_module
    });
  };

  // Charger les logs au montage et configurer le rafraîchissement automatique
  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 30000); // Rafraîchir toutes les 30 secondes
    return () => clearInterval(interval);
  }, []);

  // Fonction de filtrage côté client
  useEffect(() => {
    let filtered = logs;

    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.level.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterLevel !== "all") {
      filtered = filtered.filter(log => log.level === filterLevel);
    }

    if (filterModule !== "all") {
      filtered = filtered.filter(log => log.module === filterModule);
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
      
      filtered = filtered.filter(log => {
        try {
          const logDate = new Date(log.timestamp);
          return logDate >= cutoffDate;
        } catch {
          return true; // Garder les logs avec timestamp invalide
        }
      });
    }

    setFilteredLogs(filtered);
  }, [logs, searchTerm, filterLevel, filterModule, dateRange]);

  const exportToCSV = () => {
    const headers = ["Timestamp", "Level", "Module", "Message"];
    const csvContent = [
      headers.join(","),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.level,
        log.module,
        `"${log.message.replace(/"/g, '""')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `system_logs_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToPDF = () => {
    alert("Export PDF en cours de développement...");
  };

  const getLevelIcon = (level) => {
    switch (level.toUpperCase()) {
      case "ERROR":
        return <XCircle className="w-4 h-4" />;
      case "WARNING":
        return <AlertTriangle className="w-4 h-4" />;
      case "INFO":
        return <CheckCircle className="w-4 h-4" />;
      case "DEBUG":
        return <Eye className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  const getLevelColor = (level) => {
    const colors = {
      light: {
        ERROR: "text-red-700 bg-red-50 border-red-200",
        WARNING: "text-amber-700 bg-amber-50 border-amber-200",
        INFO: "text-emerald-700 bg-emerald-50 border-emerald-200",
        DEBUG: "text-blue-700 bg-blue-50 border-blue-200"
      },
      dark: {
        ERROR: "text-red-300 bg-red-900/30 border-red-700/50",
        WARNING: "text-amber-300 bg-amber-900/30 border-amber-700/50",
        INFO: "text-emerald-300 bg-emerald-900/30 border-emerald-700/50",
        DEBUG: "text-blue-300 bg-blue-900/30 border-blue-700/50"
      }
    };
    
    const defaultColor = darkMode 
      ? "text-gray-300 bg-gray-900/30 border-gray-700/50"
      : "text-gray-700 bg-gray-50 border-gray-200";
    
    return colors[darkMode ? 'dark' : 'light'][level.toUpperCase()] || defaultColor;
  };

  // Générer les options de filtres dynamiquement depuis les statistiques
  const availableLevels = Object.keys(stats.by_level || {});
  const availableModules = Object.keys(stats.by_module || {});

  // Calculer les statistiques pour les cartes
  const totalLogs = stats.total || 0;
  const errorLogs = stats.by_level?.ERROR || 0;
  const warningLogs = stats.by_level?.WARNING || 0;
  const infoLogs = stats.by_level?.INFO || 0;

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
                System Logs
              </h1>
              <p className={`text-lg ${darkMode ? 'text-gray-400' : 'text-gray-600'} font-medium`}>
                Surveillance en temps réel des logs système
              </p>
              {error && (
                <p className="text-red-500 text-sm mt-1">
                  ⚠️ Erreur de connexion à l'API: {error}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className={`relative overflow-hidden rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg hover:shadow-xl transition-all duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-500 opacity-5"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Logs totaux
                  </p>
                  <p className="text-3xl font-bold mt-1">{totalLogs}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 shadow-lg`}>
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className={`relative overflow-hidden rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg hover:shadow-xl transition-all duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-teal-500 opacity-5"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Info
                  </p>
                  <p className="text-3xl font-bold mt-1">{infoLogs}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg`}>
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className={`relative overflow-hidden rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg hover:shadow-xl transition-all duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-500 opacity-5"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Warnings
                  </p>
                  <p className="text-3xl font-bold mt-1">{warningLogs}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 shadow-lg`}>
                  <AlertTriangle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className={`relative overflow-hidden rounded-2xl border backdrop-blur-sm ${cardClasses} shadow-lg hover:shadow-xl transition-all duration-300`}>
            <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-pink-500 opacity-5"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Erreurs
                  </p>
                  <p className="text-3xl font-bold mt-1">{errorLogs}</p>
                </div>
                <div className={`p-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 shadow-lg`}>
                  <XCircle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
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

              {/* Refresh Button */}
              <button
                onClick={fetchLogs}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
              >
                <Activity className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? 'Chargement...' : 'Actualiser'}
              </button>

              {/* Export Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={exportToCSV}
                  disabled={filteredLogs.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  CSV
                </button>
              </div>
            </div>

            {/* Expanded Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(e.target.value)}
                    className={`px-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                  >
                    <option value="all">Tous les niveaux</option>
                    {availableLevels.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>

                  <select
                    value={filterModule}
                    onChange={(e) => setFilterModule(e.target.value)}
                    className={`px-4 py-3 rounded-xl border transition-all duration-200 ${inputClasses} focus:ring-2 focus:ring-blue-500/20 focus:outline-none`}
                  >
                    <option value="all">Tous les modules</option>
                    {availableModules.map(module => (
                      <option key={module} value={module}>{module}</option>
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
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="p-4 bg-red-100 dark:bg-red-900/30 rounded-full mb-4">
                <AlertTriangle className="w-12 h-12 text-red-500" />
              </div>
              <h3 className="text-xl font-semibold mb-2 text-red-600">Erreur de connexion</h3>
              <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center mb-4`}>
                Impossible de charger les logs depuis l'API.
              </p>
              <button
                onClick={fetchLogs}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <Activity className="w-4 h-4" />
                Réessayer
              </button>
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
                    <th className="text-left py-4 px-6 font-semibold">Niveau</th>
                    <th className="text-left py-4 px-6 font-semibold">Module</th>
                    <th className="text-left py-4 px-6 font-semibold">Message</th>
                    <th className="text-left py-4 px-6 font-semibold">Timestamp</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className={`hover:${darkMode ? 'bg-gray-700/30' : 'bg-gray-50'} transition-colors duration-150`}>
                      <td className="py-4 px-6">
                        <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${getLevelColor(log.level)}`}>
                          {getLevelIcon(log.level)}
                          {log.level}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-medium">{log.module}</span>
                      </td>
                      <td className="py-4 px-6 max-w-md">
                        <p className="truncate text-sm" title={log.message}>
                          {log.message}
                        </p>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-mono">{log.timestamp}</span>
                        </div>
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
                  Affichage de <span className="font-semibold">{filteredLogs.length}</span> log{filteredLogs.length > 1 ? 's' : ''} 
                  {filteredLogs.length !== logs.length && (
                    <span> sur <span className="font-semibold">{logs.length}</span> au total</span>
                  )}
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className={`w-2 h-2 ${error ? 'bg-red-500' : 'bg-emerald-500'} rounded-full ${error ? '' : 'animate-pulse'}`}></div>
                  {error ? 'Hors ligne' : 'En ligne'}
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