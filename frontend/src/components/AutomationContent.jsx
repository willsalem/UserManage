import React, { useState, useEffect } from "react";
import { Timer, Upload, Download, Plus, Search, Edit2, Trash2, RefreshCw } from "lucide-react";
import PolicyContent from "./PolicyContent"; 


const AutomationContent = () => {
  // États existants
  const [activeTab, setActiveTab] = useState('tasks');
  const [scheduledTasks, setScheduledTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  
  // Ajout des états manquants
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    actionType: '',
    username: '',
    scheduledFor: '',
    sudoAccess: false
  });

  // Calcul de la pagination
  const tasksPerPage = 5;
  const pageCount = Math.ceil(scheduledTasks.length / tasksPerPage);
  const paginatedTasks = scheduledTasks.slice(
    (currentPage - 1) * tasksPerPage,
    currentPage * tasksPerPage
  );

  // Charger les tâches
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await automationApi.getTasks();
        setScheduledTasks(response.data);
      } catch (error) {
        console.error('Erreur lors du chargement des tâches:', error);
      }
    };
    fetchTasks();
  }, []);

  // Créer une tâche
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await automationApi.createTask(formData);
      setShowForm(false);
      // Recharger les tâches
      const response = await automationApi.getTasks();
      setScheduledTasks(response.data);
    } catch (error) {
      console.error('Erreur lors de la création:', error);
    }
  };

  // Modifiez la fonction handleTemplateDownload
  const handleTemplateDownload = () => {
    const filePath = '/src/files/task_template_with_lists.xlsx';
    
    fetch(filePath)
      .then(response => response.blob())
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'task_template.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      })
      .catch(error => {
        console.error('Erreur lors du téléchargement du template:', error);
      });
  };

  // Supprimer une tâche
  const handleDeleteTask = async (taskId) => {
    try {
      await automationApi.deleteTask(taskId);
      // Recharger les tâches
      const response = await automationApi.getTasks();
      setScheduledTasks(response.data);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  // Nouveaux états pour l'import
  const [previewData, setPreviewData] = useState(null);
  const [importHistory, setImportHistory] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);

  const actionTypes = [
    { value: 'create', label: 'Création utilisateur' },
    { value: 'modify', label: 'Modification utilisateur' },
    { value: 'delete', label: 'Suppression utilisateur' }
  ];

  // Fonction de validation des données
  const validateData = (data) => {
    const errors = [];
    data.forEach((row, index) => {
      if (!row.username) {
        errors.push(`Ligne ${index + 1}: Nom d'utilisateur manquant`);
      }
      if (!row.scheduled_for || !Date.parse(row.scheduled_for)) {
        errors.push(`Ligne ${index + 1}: Date invalide`);
      }
    });
    return errors;
  };

  // Amélioration de la fonction handleFileUpload existante
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Vérifier que c'est bien un CSV
    if (!file.name.endsWith('.csv')) {
      setValidationErrors(['Veuillez importer un fichier CSV (exportez votre fichier Excel en CSV)']);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const rows = e.target.result.split('\n');
        const headers = rows[0].split(',');
        const data = rows.slice(1)
          .filter(row => row.trim())
          .map(row => {
            const values = row.split(',');
            return headers.reduce((obj, header, index) => {
              obj[header.trim()] = values[index]?.trim() || '';
              return obj;
            }, {});
          });

        const errors = validateData(data);
        setValidationErrors(errors);
        if (errors.length === 0) {
          setPreviewData(data);
        }
      } catch (error) {
        setValidationErrors(['Format de fichier invalide']);
      }
    };
    reader.readAsText(file);
  };

  // Ajout de la fonction de confirmation d'import
  const handleImportConfirm = async () => {
    if (!previewData || validationErrors.length > 0) return;

    try {
      // TODO: Implémenter l'appel API pour sauvegarder les tâches
      console.log('Données à importer:', previewData);
      
      // Mise à jour de l'historique
      setImportHistory(prev => [{
        date: new Date(),
        filename: 'import_tasks.csv',
        processedUsers: previewData.length,
        success: true
      }, ...prev]);

      // Réinitialisation
      setPreviewData(null);
      setValidationErrors([]);
    } catch (error) {
      setValidationErrors([error.message]);
    }
  };

  return (
    <div className="p-6">
      {/* Onglets */}
      <div className="border-b mb-6">
        <nav className="flex gap-4">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`py-2 px-1 -mb-px ${
              activeTab === 'tasks'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Tâches planifiées
          </button>
          <button
            onClick={() => setActiveTab('policies')}
            className={`py-2 px-1 -mb-px ${
              activeTab === 'policies'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Politiques
          </button>
        </nav>
      </div>

      {/* Contenu des onglets */}
      {activeTab === 'tasks' ? (
        <>
          {/* Section des erreurs de validation */}
          {validationErrors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
              <h3 className="text-red-800 font-medium mb-2">Erreurs de validation</h3>
              <ul className="list-disc list-inside text-red-700">
                {validationErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Aperçu des données importées */}
          {previewData && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-medium">Aperçu de l'import</h2>
                <button 
                  onClick={handleImportConfirm}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Confirmer l'import
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr>
                      {previewData[0] && Object.keys(previewData[0]).map(header => (
                        <th key={header} className="px-4 py-2 text-left">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.map((row, index) => (
                      <tr key={index}>
                        {Object.values(row).map((value, i) => (
                          <td key={i} className="px-4 py-2">{value}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-semibold">Automatisation des tâches</h1>
            <div className="flex gap-2">
              {/* Bouton télécharger template */}
              <button
                onClick={handleTemplateDownload}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                <Download className="w-4 h-4" />
                Télécharger Template du CSV
              </button>

              {/* Bouton importer CSV */}
              <label className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 cursor-pointer">
                <Upload className="w-4 h-4" />
                Importer CSV
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>

              {/* Bouton nouvelle tâche */}
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                Nouvelle tâche
              </button>
            </div>
          </div>

          {/* Formulaire de création de tâche */}
          {showForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-semibold mb-4">Planifier une tâche</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Type d'action</label>
                    <select
                      value={formData.actionType}
                      onChange={(e) => setFormData({...formData, actionType: e.target.value})}
                      className="w-full p-2 border rounded"
                      required
                    >
                      <option value="">Sélectionner une action</option>
                      {actionTypes.map(type => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Nom d'utilisateur</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                      className="w-full p-2 border rounded"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Date et heure d'exécution</label>
                    <input
                      type="datetime-local"
                      value={formData.scheduledFor}
                      onChange={(e) => setFormData({...formData, scheduledFor: e.target.value})}
                      className="w-full p-2 border rounded"
                      required
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.sudoAccess}
                        onChange={(e) => setFormData({...formData, sudoAccess: e.target.checked})}
                        className="rounded"
                      />
                      <span className="text-sm">Accès sudo</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Planifier
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Recherche et liste des tâches */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher une tâche..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Type</th>
                    <th className="text-left p-2">Utilisateur</th>
                    <th className="text-left p-2">Date/Heure</th>
                    <th className="text-left p-2">Statut</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTasks.map(task => (
                    <tr key={task.id} className="border-b">
                      <td className="p-2">{task.actionType}</td>
                      <td className="p-2">{task.username}</td>
                      <td className="p-2">{new Date(task.scheduledFor).toLocaleString()}</td>
                      <td className="p-2">
                        <span className={`px-2 py-1 rounded text-sm ${
                          task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          task.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="p-2">
                        <div className="flex items-center gap-2">
                          <button className="p-1 hover:text-blue-600">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteTask(task.id)} 
                            className="p-1 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button className="p-1 hover:text-green-600">
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pageCount > 1 && (
              <div className="flex justify-center gap-2 mt-4">
                {[...Array(pageCount)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`px-3 py-1 rounded ${
                      currentPage === i + 1 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <PolicyContent />
      )}
    </div>
  );
};

export default AutomationContent;