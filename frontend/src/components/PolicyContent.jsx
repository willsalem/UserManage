import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Check, 
  X,
  AlertCircle 
} from "lucide-react";

const PolicyContent = () => {
  const [policies, setPolicies] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    conditionType: '',
    conditionValue: '',
    action: '',
    actionParams: {},
    isActive: true
  });

  const conditionTypes = [
    { value: 'file_import', label: 'Import de fichier' },
    { value: 'date', label: 'Date spécifique' },
    { value: 'inactivity', label: 'Inactivité utilisateur' },
    { value: 'group_membership', label: 'Appartenance groupe' }
  ];

  const actionTypes = [
    { value: 'create_user', label: 'Créer utilisateur' },
    { value: 'modify_user', label: 'Modifier utilisateur' },
    { value: 'delete_user', label: 'Supprimer utilisateur' }
  ];

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const response = await automationApi.getPolicies();
        setPolicies(response.data);
      } catch (error) {
        console.error('Erreur lors du chargement des politiques:', error);
      }
    };
    fetchPolicies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPolicy) {
        await automationApi.updatePolicy(editingPolicy.id, formData);
      } else {
        await automationApi.createPolicy(formData);
      }
      setShowForm(false);
      // Recharger les politiques
      const response = await automationApi.getPolicies();
      setPolicies(response.data);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Politiques d'automatisation</h2>
        <button
          onClick={() => {
            setEditingPolicy(null);
            setFormData({
              name: '',
              description: '',
              conditionType: '',
              conditionValue: '',
              action: '',
              actionParams: {},
              isActive: true
            });
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          Nouvelle politique
        </button>
      </div>

      {/* Formulaire de création/édition */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingPolicy ? 'Modifier la politique' : 'Nouvelle politique'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full p-2 border rounded"
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Type de condition</label>
                <select
                  value={formData.conditionType}
                  onChange={(e) => setFormData({...formData, conditionType: e.target.value})}
                  className="w-full p-2 border rounded"
                  required
                >
                  <option value="">Sélectionner un type</option>
                  {conditionTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Champs spécifiques selon le type de condition */}
              {formData.conditionType === 'file_import' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Chemin du fichier</label>
                  <input
                    type="text"
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({...formData, conditionValue: e.target.value})}
                    className="w-full p-2 border rounded"
                    placeholder="/chemin/vers/fichier.csv"
                  />
                </div>
              )}

              {formData.conditionType === 'inactivity' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Durée d'inactivité (jours)</label>
                  <input
                    type="number"
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({...formData, conditionValue: e.target.value})}
                    className="w-full p-2 border rounded"
                    min="1"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Action</label>
                <select
                  value={formData.action}
                  onChange={(e) => setFormData({...formData, action: e.target.value})}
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
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                    className="rounded"
                  />
                  <span className="text-sm">Politique active</span>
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
                  {editingPolicy ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liste des politiques */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">Nom</th>
                <th className="text-left p-4">Condition</th>
                <th className="text-left p-4">Action</th>
                <th className="text-left p-4">Statut</th>
                <th className="text-left p-4">Dernière exécution</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {policies.map(policy => (
                <tr key={policy.id} className="border-b">
                  <td className="p-4">
                    <div>
                      <div className="font-medium">{policy.name}</div>
                      <div className="text-sm text-gray-500">{policy.description}</div>
                    </div>
                  </td>
                  <td className="p-4">{policy.conditionType}</td>
                  <td className="p-4">{policy.action}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      policy.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {policy.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    {policy.lastRun ? (
                      <div>
                        <div>{new Date(policy.lastRun.date).toLocaleString()}</div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${
                          policy.lastRun.success 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {policy.lastRun.success ? (
                            <Check className="w-3 h-3 mr-1" />
                          ) : (
                            <X className="w-3 h-3 mr-1" />
                          )}
                          {policy.lastRun.success ? 'Succès' : 'Échec'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-500">Jamais exécutée</span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          setEditingPolicy(policy);
                          setFormData(policy);
                          setShowForm(true);
                        }}
                        className="p-1 hover:text-blue-600"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {/* TODO: Implémenter la suppression */}}
                        className="p-1 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PolicyContent;