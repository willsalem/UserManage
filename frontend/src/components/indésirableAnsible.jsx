import React, { useState } from 'react';
import {
  Server,
  Play,
  FileText,
  Activity,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  Search,
  Terminal,
  Zap,
  Clock,
  Users,
  Database,
  Settings,
  Eye,
  Download,
  Upload,
  Pause,
  RotateCcw
} from 'lucide-react';

// --- Gestion de l'inventaire ---
const GestionInventaire = ({ onSuccess }) => {
  const [hostName, setHostName] = useState('');
  const [hostIP, setHostIP] = useState('');
  const [groupName, setGroupName] = useState('');
  const [sshUser, setSshUser] = useState('');
  const [sshKey, setSshKey] = useState('');
  const [notification, setNotification] = useState(null);

  // Simulation d'hôtes existants
  const [hosts] = useState([
    { name: 'web-server-01', ip: '192.168.1.10', group: 'webservers', status: 'active' },
    { name: 'db-server-01', ip: '192.168.1.20', group: 'databases', status: 'active' },
    { name: 'load-balancer', ip: '192.168.1.5', group: 'loadbalancers', status: 'inactive' }
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hostName.trim() || !hostIP.trim()) {
      setNotification({ message: "Le nom d'hôte et l'IP sont requis.", type: "error" });
      return;
    }
    // Simulation de la commande: ansible-inventory --list
    setNotification({ message: `Hôte "${hostName}" ajouté à l'inventaire avec succès.`, type: "success" });
    setHostName('');
    setHostIP('');
    setGroupName('');
    setSshUser('');
    setSshKey('');
    if (onSuccess) onSuccess();
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
          <Server className="w-6 h-6 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Gestion de l'inventaire</h2>
          <p className="text-gray-600 dark:text-gray-400">Gérez vos hôtes et groupes Ansible (<code>ansible-inventory</code>)</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulaire d'ajout */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Ajouter un hôte</h3>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom de l'hôte *
              </label>
              <input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: web-server-02"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Adresse IP *
              </label>
              <input
                type="text"
                value={hostIP}
                onChange={(e) => setHostIP(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: 192.168.1.30"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Groupe
              </label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: webservers"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Utilisateur SSH
              </label>
              <input
                type="text"
                value={sshUser}
                onChange={(e) => setSshUser(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: ubuntu"
              />
            </div>
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Ajouter l'hôte
              </button>
              <button
                type="button"
                onClick={() => { setHostName(''); setHostIP(''); setGroupName(''); setSshUser(''); }}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
                Effacer
              </button>
            </div>
          </form>
        </div>

        {/* Liste des hôtes */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Hôtes configurés</h3>
          <div className="space-y-3">
            {hosts.map((host, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div>
                  <div className="font-medium text-gray-800 dark:text-white">{host.name}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{host.ip} • {host.group}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    host.status === 'active' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                  }`}>
                    {host.status}
                  </span>
                  <button className="p-2 text-gray-500 hover:text-slate-600 transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-500 hover:text-red-600 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {notification && (
        <div className={`mt-6 p-4 rounded-lg flex items-center gap-2 ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{notification.message}</span>
        </div>
      )}
    </div>
  );
};

// --- Exécution de Playbooks ---
const ExecutionPlaybooks = () => {
  const [selectedPlaybook, setSelectedPlaybook] = useState('');
  const [selectedHosts, setSelectedHosts] = useState([]);
  const [extraVars, setExtraVars] = useState('');
  const [dryRun, setDryRun] = useState(false);
  const [notification, setNotification] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState('');

  // Simulation des playbooks disponibles
  const playbooks = [
    { name: 'setup-webserver.yml', description: 'Configuration serveur web' },
    { name: 'deploy-app.yml', description: 'Déploiement application' },
    { name: 'backup-database.yml', description: 'Sauvegarde base de données' },
    { name: 'update-packages.yml', description: 'Mise à jour des paquets' }
  ];

  const hosts = ['web-server-01', 'web-server-02', 'db-server-01', 'load-balancer'];

  const handleExecution = () => {
    if (!selectedPlaybook) {
      setNotification({ message: "Sélectionnez un playbook à exécuter.", type: "error" });
      return;
    }
    
    setIsRunning(true);
    setOutput('PLAY [Configuration] *********************************************************\n');
    
    // Simulation de l'exécution
    setTimeout(() => {
      setOutput(prev => prev + 'TASK [Gathering Facts] *******************************************************\n');
      setTimeout(() => {
        setOutput(prev => prev + 'ok: [web-server-01]\n');
        setTimeout(() => {
          setOutput(prev => prev + 'PLAY RECAP *******************************************************************\n');
          setOutput(prev => prev + 'web-server-01              : ok=3    changed=1    unreachable=0    failed=0\n');
          setIsRunning(false);
          setNotification({ message: `Playbook "${selectedPlaybook}" exécuté avec succès.`, type: "success" });
        }, 1500);
      }, 1000);
    }, 800);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
          <Play className="w-6 h-6 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Exécution de Playbooks</h2>
          <p className="text-gray-600 dark:text-gray-400">Lancez vos automatisations Ansible (<code>ansible-playbook</code>)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Configuration</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Playbook *
                </label>
                <select
                  value={selectedPlaybook}
                  onChange={(e) => setSelectedPlaybook(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="">-- Sélectionner --</option>
                  {playbooks.map((playbook, index) => (
                    <option key={index} value={playbook.name}>
                      {playbook.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Hôtes cibles
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {hosts.map((host, index) => (
                    <label key={index} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        value={host}
                        checked={selectedHosts.includes(host)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedHosts([...selectedHosts, host]);
                          } else {
                            setSelectedHosts(selectedHosts.filter(h => h !== host));
                          }
                        }}
                        className="w-4 h-4 text-slate-600 rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{host}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Variables supplémentaires
                </label>
                <textarea
                  value={extraVars}
                  onChange={(e) => setExtraVars(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                  placeholder="user=admin env=production"
                  rows="3"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={dryRun}
                  onChange={(e) => setDryRun(e.target.checked)}
                  className="w-4 h-4 text-slate-600 rounded"
                />
                <label className="text-sm text-gray-700 dark:text-gray-300">
                  Mode test (--check)
                </label>
              </div>

              <button
                onClick={handleExecution}
                disabled={isRunning || !selectedPlaybook}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isRunning ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                    Exécution...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Exécuter
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Sortie en temps réel */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Sortie console</h3>
            <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto">
              <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                {output || 'En attente d\'exécution...'}
              </pre>
            </div>
          </div>
        </div>
      </div>

      {notification && (
        <div className={`mt-6 p-4 rounded-lg flex items-center gap-2 ${
          notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{notification.message}</span>
        </div>
      )}
    </div>
  );
};

// --- Gestion des modules ---
const GestionModules = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedModule, setSelectedModule] = useState(null);
  const [moduleParams, setModuleParams] = useState({});

  // Simulation des modules populaires
  const modules = [
    {
      name: 'copy',
      category: 'Files',
      description: 'Copie des fichiers vers des hôtes distants',
      params: [
        { name: 'src', required: true, description: 'Fichier source' },
        { name: 'dest', required: true, description: 'Destination' },
        { name: 'mode', required: false, description: 'Permissions (ex: 0644)' }
      ]
    },
    {
      name: 'service',
      category: 'System',
      description: 'Gère les services système',
      params: [
        { name: 'name', required: true, description: 'Nom du service' },
        { name: 'state', required: true, description: 'started, stopped, restarted' },
        { name: 'enabled', required: false, description: 'true/false pour démarrage auto' }
      ]
    },
    {
      name: 'apt',
      category: 'Packaging',
      description: 'Gère les paquets APT (Debian/Ubuntu)',
      params: [
        { name: 'name', required: true, description: 'Nom du paquet' },
        { name: 'state', required: true, description: 'present, absent, latest' },
        { name: 'update_cache', required: false, description: 'Mise à jour du cache' }
      ]
    },
    {
      name: 'user',
      category: 'System',
      description: 'Gère les comptes utilisateurs',
      params: [
        { name: 'name', required: true, description: 'Nom utilisateur' },
        { name: 'state', required: true, description: 'present, absent' },
        { name: 'groups', required: false, description: 'Groupes (séparés par virgules)' }
      ]
    },
    {
      name: 'shell',
      category: 'Commands',
      description: 'Exécute des commandes shell',
      params: [
        { name: 'cmd', required: true, description: 'Commande à exécuter' },
        { name: 'chdir', required: false, description: 'Répertoire de travail' }
      ]
    }
  ];

  const categories = ['all', 'Files', 'System', 'Packaging', 'Commands'];

  const filteredModules = modules.filter(module => {
    const matchesSearch = module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || module.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const generateCommand = () => {
    if (!selectedModule) return '';
    
    let command = `ansible all -m ${selectedModule.name}`;
    const params = Object.entries(moduleParams)
      .filter(([_, value]) => value.trim())
      .map(([key, value]) => `${key}=${value}`)
      .join(' ');
    
    if (params) {
      command += ` -a "${params}"`;
    }
    
    return command;
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
          <Zap className="w-6 h-6 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modules Ansible</h2>
          <p className="text-gray-600 dark:text-gray-400">Explorez et utilisez les modules Ansible (<code>ansible -m</code>)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recherche et filtres */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Rechercher un module
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                  placeholder="copy, service, apt..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Catégorie
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'Toutes les catégories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Modules trouvés ({filteredModules.length})
              </h3>
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredModules.map((module, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSelectedModule(module);
                      setModuleParams({});
                    }}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      selectedModule?.name === module.name
                        ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                        : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-800 dark:text-white">{module.name}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">{module.category}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{module.description}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Configuration du module */}
        <div className="lg:col-span-2 space-y-6">
          {selectedModule ? (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Module: {selectedModule.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">{selectedModule.description}</p>

                <div className="space-y-4">
                  <h4 className="font-medium text-gray-800 dark:text-white">Paramètres</h4>
                  {selectedModule.params.map((param, index) => (
                    <div key={index}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {param.name}
                        {param.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                      <input
                        type="text"
                        value={moduleParams[param.name] || ''}
                        onChange={(e) => setModuleParams({
                          ...moduleParams,
                          [param.name]: e.target.value
                        })}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
                        placeholder={param.description}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Commande générée</h4>
                <div className="bg-gray-900 rounded-lg p-4">
                  <pre className="text-green-400 text-sm font-mono whitespace-pre-wrap">
                    {generateCommand()}
                  </pre>
                </div>
                <div className="flex gap-4 mt-4">
                  <button className="flex items-center gap-2 px-6 py-3 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors">
                    <Play className="w-5 h-5" />
                    Exécuter
                  </button>
                  <button className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <FileText className="w-5 h-5" />
                    Copier
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg text-center py-12">
              <Zap className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                Sélectionnez un module
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Choisissez un module dans la liste pour configurer ses paramètres
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Monitoring des tâches ---
const MonitoringTaches = () => {
  const [jobs] = useState([
    {
      id: 'job-001',
      playbook: 'setup-webserver.yml',
      hosts: ['web-server-01', 'web-server-02'],
      status: 'completed',
      startTime: '2024-08-09 14:30:15',
      endTime: '2024-08-09 14:35:42',
      duration: '5m 27s',
      user: 'admin',
      success: 2,
      failed: 0
    },
    {
      id: 'job-002',
      playbook: 'deploy-app.yml',
      hosts: ['web-server-01'],
      status: 'running',
      startTime: '2024-08-09 14:45:10',
      endTime: null,
      duration: '2m 15s',
      user: 'devops',
      success: 0,
      failed: 0
    },
    {
      id: 'job-003',
      playbook: 'backup-database.yml',
      hosts: ['db-server-01'],
      status: 'failed',
      startTime: '2024-08-09 13:15:30',
      endTime: '2024-08-09 13:16:45',
      duration: '1m 15s',
      user: 'admin',
      success: 0,
      failed: 1
    },
    {
      id: 'job-004',
      playbook: 'update-packages.yml',
      hosts: ['web-server-01', 'web-server-02', 'db-server-01'],
      status: 'scheduled',
      startTime: '2024-08-09 16:00:00',
      endTime: null,
      duration: null,
      user: 'system',
      success: 0,
      failed: 0
    }
  ]);

  const [selectedJob, setSelectedJob] = useState(null);
  const [filter, setFilter] = useState('all');

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'running':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'scheduled':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'running':
        return <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4" />;
      case 'scheduled':
        return <Clock className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const filteredJobs = jobs.filter(job => 
    filter === 'all' || job.status === filter
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
          <Activity className="w-6 h-6 text-slate-600 dark:text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Monitoring des tâches</h2>
          <p className="text-gray-600 dark:text-gray-400">Suivez l'exécution de vos playbooks et jobs Ansible</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Statistiques */}
        <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {jobs.filter(j => j.status === 'completed').length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Terminées</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="animate-spin w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full" />
              <div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {jobs.filter(j => j.status === 'running').length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">En cours</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-600" />
              <div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {jobs.filter(j => j.status === 'failed').length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Échouées</div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">
                  {jobs.filter(j => j.status === 'scheduled').length}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Planifiées</div>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des jobs */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Historique des tâches</h3>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-slate-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">Tous les statuts</option>
                <option value="completed">Terminées</option>
                <option value="running">En cours</option>
                <option value="failed">Échouées</option>
                <option value="scheduled">Planifiées</option>
              </select>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredJobs.map((job, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedJob(job)}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 text-xs rounded-full flex items-center gap-1 ${getStatusColor(job.status)}`}>
                        {getStatusIcon(job.status)}
                        {job.status}
                      </span>
                      <span className="font-medium text-gray-800 dark:text-white">{job.id}</span>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{job.user}</span>
                  </div>
                  
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <strong>Playbook:</strong> {job.playbook}
                  </div>
                  
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    <strong>Hôtes:</strong> {job.hosts.join(', ')}
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                    <span>Début: {job.startTime}</span>
                    {job.duration && <span>Durée: {job.duration}</span>}
                  </div>
                  
                  {(job.success > 0 || job.failed > 0) && (
                    <div className="flex gap-4 mt-2 text-xs">
                      <span className="text-green-600">✓ {job.success} succès</span>
                      <span className="text-red-600">✗ {job.failed} échecs</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Détails du job sélectionné */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            {selectedJob ? (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  Détails de la tâche
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">ID</label>
                    <div className="text-sm text-gray-800 dark:text-white">{selectedJob.id}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Statut</label>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${getStatusColor(selectedJob.status)}`}>
                      {getStatusIcon(selectedJob.status)}
                      {selectedJob.status}
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Playbook</label>
                    <div className="text-sm text-gray-800 dark:text-white">{selectedJob.playbook}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Hôtes cibles</label>
                    <div className="text-sm text-gray-800 dark:text-white">{selectedJob.hosts.join(', ')}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Utilisateur</label>
                    <div className="text-sm text-gray-800 dark:text-white">{selectedJob.user}</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Début</label>
                    <div className="text-sm text-gray-800 dark:text-white">{selectedJob.startTime}</div>
                  </div>
                  
                  {selectedJob.endTime && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Fin</label>
                      <div className="text-sm text-gray-800 dark:text-white">{selectedJob.endTime}</div>
                    </div>
                  )}
                  
                  {selectedJob.duration && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Durée</label>
                      <div className="text-sm text-gray-800 dark:text-white">{selectedJob.duration}</div>
                    </div>
                  )}
                  
                  <div className="flex gap-2 pt-4">
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-600 text-white text-sm rounded-lg hover:bg-slate-700 transition-colors">
                      <Eye className="w-4 h-4" />
                      Logs
                    </button>
                    {selectedJob.status === 'running' && (
                      <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors">
                        <Pause className="w-4 h-4" />
                        Arrêter
                      </button>
                    )}
                    {selectedJob.status === 'failed' && (
                      <button className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors">
                        <RotateCcw className="w-4 h-4" />
                        Relancer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-sm font-medium text-gray-800 dark:text-white mb-2">
                  Sélectionnez une tâche
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Cliquez sur une tâche pour voir ses détails
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Vue par défaut ---
const DefaultView = () => (
  <div className="max-w-4xl mx-auto p-6">
    <div className="text-center py-12">
      <div className="flex justify-center mb-6">
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
          <Terminal className="w-20 h-20 text-slate-600 dark:text-slate-400" />
        </div>
      </div>
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">Interface Ansible</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
        Gérez votre infrastructure avec Ansible. Automatisez vos déploiements, configurez vos serveurs et surveillez vos opérations.
      </p>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <Server className="w-8 h-8 text-slate-600 dark:text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Inventaire</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Gérez vos hôtes</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <Play className="w-8 h-8 text-slate-600 dark:text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Playbooks</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Exécutez vos scripts</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <Zap className="w-8 h-8 text-slate-600 dark:text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Modules</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Explorez les modules</p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <Activity className="w-8 h-8 text-slate-600 dark:text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Monitoring</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Suivez les tâches</p>
        </div>
      </div>
    </div>
  </div>
);

// --- Interface principale avec navigation ---
const AnsibleInterface = () => {
  const [currentView, setCurrentView] = useState('default');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation rapide */}
      {currentView === 'default' && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
                <Terminal className="w-16 h-16 text-slate-600 dark:text-slate-400" />
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">Interface Ansible</h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Gérez votre infrastructure avec Ansible à travers cette interface moderne et intuitive
            </p>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              onClick={() => setCurrentView('gestion_inventaire')}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
            >
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit mx-auto mb-4 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                <Server className="w-8 h-8 text-slate-600 dark:text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Inventaire</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Gérez vos hôtes et groupes</p>
            </button>
            
            <button
              onClick={() => setCurrentView('execution_playbooks')}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
            >
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit mx-auto mb-4 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                <Play className="w-8 h-8 text-slate-600 dark:text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Playbooks</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Exécutez vos automatisations</p>
            </button>
            
            <button
              onClick={() => setCurrentView('gestion_modules')}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
            >
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit mx-auto mb-4 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                <Zap className="w-8 h-8 text-slate-600 dark:text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Modules</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Explorez les modules disponibles</p>
            </button>
            
            <button
              onClick={() => setCurrentView('monitoring_taches')}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
            >
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit mx-auto mb-4 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 transition-colors">
                <Activity className="w-8 h-8 text-slate-600 dark:text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Monitoring</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Suivez l'exécution des tâches</p>
            </button>
          </div>

          {/* Statistiques rapides */}
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 text-center">Aperçu rapide</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <Server className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800 dark:text-white">12</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Hôtes actifs</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <FileText className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800 dark:text-white">8</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Playbooks</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800 dark:text-white">24</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Tâches réussies</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-800 dark:text-white">3</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Tâches en cours</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contenu des sections */}
      {currentView !== 'default' && (
        <div>
          {/* Header de navigation */}
          <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                    <Terminal className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-800 dark:text-white">Interface Ansible</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Administration avancée</p>
                  </div>
                </div>
                
                <button
                  onClick={() => setCurrentView('default')}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                  Retour
                </button>
              </div>
            </div>
          </div>
          
          <AnsibleContent view={currentView} />
        </div>
      )}
    </div>
  );
};

// --- Rendu principal ---
const AnsibleContent = ({ view }) => {
  switch (view) {
    case 'gestion_inventaire':
      return <GestionInventaire />;
    case 'execution_playbooks':
      return <ExecutionPlaybooks />;
    case 'gestion_modules':
      return <GestionModules />;
    case 'monitoring_taches':
      return <MonitoringTaches />;
    default:
      return <DefaultView />;
  }
};

export default AnsibleInterface;