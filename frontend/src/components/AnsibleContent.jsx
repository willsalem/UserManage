import React, { useState } from 'react';
import { Terminal } from 'lucide-react';
import AnsibleUserForm from './AnsibleUser';
import SSHKeyDeployment from './SSHKeyDeployment';

const AnsibleInterface = () => {
  const [currentView, setCurrentView] = useState('ansible_users');

  const renderContent = () => {
    switch(currentView) {
      case 'deploy_keys':
        return <SSHKeyDeployment />;
      case 'ansible_users':
        return <AnsibleUserForm />;
      case 'monitoring_taches':
        return <MonitoringTaches />;
      default:
        return <DefaultView />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Terminal className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            <div>
              <h1 className="text-xl font-bold text-gray-800 dark:text-white">
                Interface Ansible
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Gestion et automatisation
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-4 max-w-7xl mx-auto px-6 py-4">
        <button
          onClick={() => setCurrentView('ansible_users')}
          className={`px-4 py-2 rounded-lg ${
            currentView === 'ansible_users' 
              ? 'bg-blue-600 text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Gestion utilisateurs
        </button>
        <button
          onClick={() => setCurrentView('deploy_keys')}
          className={`px-4 py-2 rounded-lg ${
            currentView === 'deploy_keys' 
              ? 'bg-blue-600 text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Configuration SSH
        </button>
        <button
          onClick={() => setCurrentView('monitoring_taches')}
          className={`px-4 py-2 rounded-lg ${
            currentView === 'monitoring_taches' 
              ? 'bg-blue-600 text-white' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          Monitoring
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-4">
        {renderContent()}
      </div>
    </div>
  );
};

// Composants auxiliaires restent les mêmes mais déplacés dans des fichiers séparés
const DefaultView = () => (
  <div className="max-w-4xl mx-auto p-6">
    <div className="text-center py-12">
      <div className="flex justify-center mb-6">
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
          <Terminal className="w-20 h-20 text-slate-600 dark:text-slate-400" />
        </div>
      </div>
      <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-3">Pour la gestion par bulle</h2>
      <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
        Gérez votre infrastructure avec Ansible. Automatisez vos déploiements, configurez vos serveurs et surveillez vos opérations.
      </p>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <Activity className="w-8 h-8 text-slate-600 dark:text-slate-400 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Monitoring</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">Suivez les tâches</p>
        </div>
      </div>
    </div>
  </div>
);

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
                    <strong>Hôtes:</strong> {Array.isArray(job.hosts) ? job.hosts.join(', ') : job.hosts}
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

export default AnsibleInterface;