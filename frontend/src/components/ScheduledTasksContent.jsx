import React, { useState, useEffect } from "react";
import { 
  AlertCircle, 
  CheckCircle, 
  RefreshCw, 
  StopCircle, 
  Play,
  Terminal
} from "lucide-react";

const ScheduledTasksContent = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showLogs, setShowLogs] = useState(false);

  // Simuler des données de test
  useEffect(() => {
    setTasks([
      {
        id: 1,
        type: "create_user",
        target: "john.doe",
        scheduledFor: "2025-09-22T10:00:00",
        status: "running",
        lastRun: "2025-09-22T10:00:00",
        logs: ["Démarrage de la création...", "Vérification des paramètres...", "Utilisateur créé avec succès"],
        progress: 65
      },
      // ... autres tâches
    ]);
  }, []);

  // Fonction pour gérer l'annulation d'une tâche
  const handleCancelTask = (taskId) => {
    // TODO: Appel API pour annuler la tâche
    console.log("Annulation de la tâche:", taskId);
  };

  // Fonction pour relancer une tâche
  const handleRetryTask = (taskId) => {
    // TODO: Appel API pour relancer la tâche
    console.log("Relance de la tâche:", taskId);
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Tableau de bord des tâches</h1>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-sm text-gray-600">Scheduler actif</span>
          </span>
        </div>
      </div>

      {/* Résumé des tâches */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">En attente</h3>
            <span className="text-yellow-500 text-2xl font-bold">5</span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">En cours</h3>
            <span className="text-blue-500 text-2xl font-bold">2</span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Terminées</h3>
            <span className="text-green-500 text-2xl font-bold">12</span>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Erreurs</h3>
            <span className="text-red-500 text-2xl font-bold">1</span>
          </div>
        </div>
      </div>

      {/* Liste des tâches */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                <th className="px-4 py-3 text-left">Tâche</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Progression</th>
                <th className="px-4 py-3 text-left">Dernière exécution</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-t">
                  <td className="px-4 py-3">
                    <div>
                      <div className="font-medium">{task.type}</div>
                      <div className="text-sm text-gray-500">{task.target}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${task.status === 'running' ? 'bg-blue-100 text-blue-800' :
                        task.status === 'completed' ? 'bg-green-100 text-green-800' :
                        task.status === 'error' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'}`}>
                      {task.status === 'running' && <RefreshCw className="w-3 h-3 mr-1 animate-spin" />}
                      {task.status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                      {task.status === 'error' && <AlertCircle className="w-3 h-3 mr-1" />}
                      {task.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="w-full h-2 bg-gray-200 rounded">
                      <div 
                        className="h-2 bg-blue-500 rounded" 
                        style={{ width: `${task.progress}%` }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {new Date(task.lastRun).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setShowLogs(true)}
                        className="p-1 hover:text-blue-600"
                        title="Voir les logs"
                      >
                        <Terminal className="w-4 h-4" />
                      </button>
                      {task.status !== 'completed' && (
                        <>
                          <button
                            onClick={() => handleCancelTask(task.id)}
                            className="p-1 hover:text-red-600"
                            title="Annuler"
                          >
                            <StopCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRetryTask(task.id)}
                            className="p-1 hover:text-green-600"
                            title="Relancer"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal des logs */}
      {showLogs && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-medium">Logs de la tâche</h3>
              <button 
                onClick={() => setShowLogs(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto font-mono text-sm">
              {selectedTask?.logs.map((log, index) => (
                <div key={index} className="py-1">
                  <span className="text-gray-500">[{new Date().toISOString()}]</span> {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScheduledTasksContent;