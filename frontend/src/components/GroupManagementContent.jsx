import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  Search,
  User,
  Settings,
  Calendar,
  Loader2
} from 'lucide-react';

// Configuration de l'API
const API_BASE_URL = 'http://localhost:5000/api'; // Ajustez selon votre configuration

// Fonctions utilitaires pour les appels API
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return { success: true, data };
  } catch (error) {
    console.error('API Error:', error);
    return { success: false, error: error.message };
  }
};

// Services API
const groupsAPI = {
  // Lister tous les groupes
  listGroups: () => apiCall('/groups'),
  
  // Créer un nouveau groupe
  createGroup: (groupName, gid = null) => 
    apiCall('/groups', {
      method: 'POST',
      body: JSON.stringify({ 
        group_name: groupName,
        gid: gid 
      })
    }),
  
  // Modifier un groupe
  modifyGroup: (groupName, newName = null, newGid = null) =>
    apiCall(`/groups/${groupName}`, {
      method: 'PUT',
      body: JSON.stringify({
        new_name: newName,
        new_gid: newGid
      })
    }),
  
  // Supprimer un groupe
  deleteGroup: (groupName, force = false) =>
    apiCall(`/groups/${groupName}`, {
      method: 'DELETE',
      body: JSON.stringify({ force })
    }),
  
  // Lister les membres d'un groupe
  listGroupMembers: (groupName) => apiCall(`/groups/${groupName}/members`),
  
  // Retirer un utilisateur d'un groupe
  removeUserFromGroup: (groupName, username) =>
    apiCall(`/groups/${groupName}/members/${username}`, {
      method: 'DELETE'
    })
};

// --- Créer un groupe ---
const CreerGroupe = ({ onSuccess }) => {
  const [groupName, setGroupName] = useState('');
  const [gid, setGid] = useState('');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!groupName.trim()) {
      setNotification({ message: "Le nom du groupe est requis.", type: "error" });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      const result = await groupsAPI.createGroup(groupName.trim(), gid || null);
      
      if (result.success) {
        setNotification({ 
          message: result.data.message || `Groupe "${groupName}" créé avec succès.`, 
          type: "success" 
        });
        setGroupName('');
        setGid('');
        if (onSuccess) onSuccess();
      } else {
        setNotification({ 
          message: result.error || "Erreur lors de la création du groupe", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur inattendue: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
          <Plus className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Créer un groupe</h2>
          <p className="text-gray-600 dark:text-gray-400">Ajoute un nouveau groupe système (Ubuntu: <code>groupadd</code>)</p>
        </div>
      </div>
      
      <div className="space-y-6 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nom du groupe *
          </label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: devops"
            disabled={loading}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            GID (optionnel)
          </label>
          <input
            type="number"
            value={gid}
            onChange={(e) => setGid(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: 1001"
            disabled={loading}
          />
        </div>
        
        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {loading ? 'Création...' : 'Créer le groupe'}
          </button>
          <button
            onClick={() => { setGroupName(''); setGid(''); }}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
        </div>
        
        {notification && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{notification.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Modifier un groupe ---
const ModifierGroupe = () => {
  const [selectedGroup, setSelectedGroup] = useState('');
  const [newName, setNewName] = useState('');
  const [newGid, setNewGid] = useState('');
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groups, setGroups] = useState([]);

  // Charger la liste des groupes au montage
  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    setLoadingGroups(true);
    try {
      const result = await groupsAPI.listGroups();
      if (result.success) {
        setGroups(result.data.groups || []);
      } else {
        setNotification({ 
          message: "Erreur lors du chargement des groupes", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoadingGroups(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedGroup) {
      setNotification({ message: "Sélectionnez un groupe à modifier.", type: "error" });
      return;
    }
    
    if (!newName.trim() && !newGid.trim()) {
      setNotification({ message: "Spécifiez au moins une modification.", type: "error" });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      const result = await groupsAPI.modifyGroup(
        selectedGroup, 
        newName.trim() || null, 
        newGid.trim() || null
      );
      
      if (result.success) {
        setNotification({ 
          message: result.data.message || `Groupe "${selectedGroup}" modifié avec succès.`, 
          type: "success" 
        });
        setSelectedGroup('');
        setNewName('');
        setNewGid('');
        // Recharger la liste des groupes
        loadGroups();
      } else {
        setNotification({ 
          message: result.error || "Erreur lors de la modification", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur inattendue: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
          <Edit className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modifier un groupe</h2>
          <p className="text-gray-600 dark:text-gray-400">Change le nom ou le GID (<code>groupmod</code>)</p>
        </div>
      </div>
      
      <div className="space-y-6 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Sélectionner un groupe *
          </label>
          {loadingGroups ? (
            <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Chargement des groupes...</span>
            </div>
          ) : (
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              disabled={loading}
            >
              <option value="">-- Choisir un groupe --</option>
              {groups.map(group => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          )}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nouveau nom (optionnel)
          </label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: devs"
            disabled={loading}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nouveau GID (optionnel)
          </label>
          <input
            type="number"
            value={newGid}
            onChange={(e) => setNewGid(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: 1002"
            disabled={loading}
          />
        </div>
        
        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleSubmit}
            disabled={loading || loadingGroups}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {loading ? 'Modification...' : 'Modifier le groupe'}
          </button>
          <button
            onClick={() => { setSelectedGroup(''); setNewName(''); setNewGid(''); }}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
        </div>
        
        {notification && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            notification.type === 'success' ? 'bg-blue-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{notification.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Supprimer un groupe ---
const SupprimerGroupe = () => {
  const [selectedGroup, setSelectedGroup] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [force, setForce] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groups, setGroups] = useState([]);
  const [groupMembers, setGroupMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  // Charger la liste des groupes au montage
  useEffect(() => {
    loadGroups();
  }, []);

  // Charger les membres du groupe sélectionné
  useEffect(() => {
    if (selectedGroup) {
      loadGroupMembers(selectedGroup);
    } else {
      setGroupMembers([]);
    }
  }, [selectedGroup]);

  const loadGroups = async () => {
    setLoadingGroups(true);
    try {
      const result = await groupsAPI.listGroups();
      if (result.success) {
        setGroups(result.data.groups || []);
      } else {
        setNotification({ 
          message: "Erreur lors du chargement des groupes", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoadingGroups(false);
    }
  };

  const loadGroupMembers = async (groupName) => {
    setLoadingMembers(true);
    try {
      const result = await groupsAPI.listGroupMembers(groupName);
      if (result.success) {
        setGroupMembers(result.data.members || []);
      } else {
        setGroupMembers([]);
      }
    } catch (error) {
      setGroupMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedGroup || !confirmDelete) {
      setNotification({ message: "Sélectionnez un groupe et confirmez la suppression.", type: "error" });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      const result = await groupsAPI.deleteGroup(selectedGroup, force);
      
      if (result.success) {
        setNotification({ 
          message: result.data.message || `Groupe "${selectedGroup}" supprimé.`, 
          type: "success" 
        });
        setSelectedGroup('');
        setConfirmDelete(false);
        setForce(false);
        // Recharger la liste des groupes
        loadGroups();
      } else {
        setNotification({ 
          message: result.error || "Erreur lors de la suppression", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur inattendue: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30">
          <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Supprimer un groupe</h2>
          <p className="text-gray-600 dark:text-gray-400">Supprime un groupe système (<code>groupdel</code>)</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Sélectionner un groupe à supprimer
          </label>
          {loadingGroups ? (
            <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Chargement des groupes...</span>
            </div>
          ) : (
            <select
              value={selectedGroup}
              onChange={(e) => {
                setSelectedGroup(e.target.value);
                setConfirmDelete(false);
              }}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white"
              disabled={loading}
            >
              <option value="">-- Choisir un groupe --</option>
              {groups.map(group => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          )}
        </div>

        {selectedGroup && (
          <div className="space-y-4">
            {/* Informations sur les membres */}
            <div className="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Membres du groupe</h3>
              {loadingMembers ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Chargement...</span>
                </div>
              ) : (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {groupMembers.length > 0 ? (
                    <span>{groupMembers.length} membre(s): {groupMembers.join(', ')}</span>
                  ) : (
                    <span>Aucun membre</span>
                  )}
                </div>
              )}
            </div>

            {/* Avertissement */}
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="font-semibold text-red-800 dark:text-red-200">Attention</h3>
              </div>
              <p className="text-red-700 dark:text-red-300 mt-2">
                La suppression d'un groupe est irréversible. Les utilisateurs membres ne seront pas supprimés.
              </p>
              
              {/* Option force */}
              <label className="flex items-center gap-3 mt-4">
                <input
                  type="checkbox"
                  checked={force}
                  onChange={(e) => setForce(e.target.checked)}
                  className="w-5 h-5 text-red-600 rounded"
                  disabled={loading}
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Forcer la suppression (même si c'est le groupe primaire d'utilisateurs)
                </span>
              </label>
              
              {/* Confirmation */}
              <label className="flex items-center gap-3 mt-4">
                <input
                  type="checkbox"
                  checked={confirmDelete}
                  onChange={(e) => setConfirmDelete(e.target.checked)}
                  className="w-5 h-5 text-red-600 rounded"
                  disabled={loading}
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Je confirme vouloir supprimer le groupe <strong>{selectedGroup}</strong>
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleDelete}
            disabled={!selectedGroup || !confirmDelete || loading}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
            {loading ? 'Suppression...' : 'Supprimer le groupe'}
          </button>
          <button
            onClick={() => { 
              setSelectedGroup(''); 
              setConfirmDelete(false); 
              setForce(false);
            }}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
        </div>
        
        {notification && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{notification.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Retirer un utilisateur d'un groupe ---
const RetirerUtilisateurGroupe = () => {
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [groups, setGroups] = useState([]);
  const [groupMembers, setGroupMembers] = useState([]);

  // Charger la liste des groupes au montage
  useEffect(() => {
    loadGroups();
  }, []);

  // Charger les membres du groupe sélectionné
  useEffect(() => {
    if (selectedGroup) {
      loadGroupMembers(selectedGroup);
    } else {
      setGroupMembers([]);
      setSelectedUser('');
    }
  }, [selectedGroup]);

  const loadGroups = async () => {
    setLoadingGroups(true);
    try {
      const result = await groupsAPI.listGroups();
      if (result.success) {
        setGroups(result.data.groups || []);
      } else {
        setNotification({ 
          message: "Erreur lors du chargement des groupes", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoadingGroups(false);
    }
  };

  const loadGroupMembers = async (groupName) => {
    setLoadingMembers(true);
    try {
      const result = await groupsAPI.listGroupMembers(groupName);
      if (result.success) {
        setGroupMembers(result.data.members || []);
      } else {
        setGroupMembers([]);
      }
    } catch (error) {
      setGroupMembers([]);
    } finally {
      setLoadingMembers(false);
    }
  };

  const handleRemove = async () => {
    if (!selectedGroup || !selectedUser || !confirmRemove) {
      setNotification({ 
        message: "Sélectionnez un groupe, un utilisateur et confirmez la suppression.", 
        type: "error" 
      });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      const result = await groupsAPI.removeUserFromGroup(selectedGroup, selectedUser);
      
      if (result.success) {
        setNotification({ 
          message: result.data.message || `Utilisateur "${selectedUser}" retiré du groupe "${selectedGroup}".`, 
          type: "success" 
        });
        setSelectedUser('');
        setConfirmRemove(false);
        // Recharger les membres du groupe
        loadGroupMembers(selectedGroup);
      } else {
        setNotification({ 
          message: result.error || "Erreur lors de la suppression", 
          type: "error" 
        });
      }
    } catch (error) {
      setNotification({ 
        message: `Erreur inattendue: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30">
          <User className="w-6 h-6 text-orange-600 dark:text-orange-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Retirer un utilisateur d'un groupe</h2>
          <p className="text-gray-600 dark:text-gray-400">Supprime un utilisateur d'un groupe spécifique</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg space-y-6">
        {/* Sélection du groupe */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Sélectionner un groupe *
          </label>
          {loadingGroups ? (
            <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Chargement des groupes...</span>
            </div>
          ) : (
            <select
              value={selectedGroup}
              onChange={(e) => {
                setSelectedGroup(e.target.value);
                setSelectedUser('');
                setConfirmRemove(false);
              }}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
              disabled={loading}
            >
              <option value="">-- Choisir un groupe --</option>
              {groups.map(group => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Sélection de l'utilisateur si groupe sélectionné */}
        {selectedGroup && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Sélectionner un utilisateur à retirer *
            </label>
            {loadingMembers ? (
              <div className="flex items-center gap-2 p-3 border border-gray-300 dark:border-gray-600 rounded-lg">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Chargement des membres...</span>
              </div>
            ) : groupMembers.length > 0 ? (
              <select
                value={selectedUser}
                onChange={(e) => {
                  setSelectedUser(e.target.value);
                  setConfirmRemove(false);
                }}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
                disabled={loading}
              >
                <option value="">-- Choisir un utilisateur --</option>
                {groupMembers.map(member => (
                  <option key={member} value={member}>
                    {member}
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-4 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-center">
                <User className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 dark:text-gray-400">Aucun membre dans ce groupe</p>
              </div>
            )}
          </div>
        )}

        {/* Informations et confirmation */}
        {selectedGroup && selectedUser && (
          <div className="space-y-4">
            {/* Informations sur l'opération */}
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-blue-800 dark:text-blue-200">Opération à effectuer</h3>
              </div>
              <p className="text-blue-700 dark:text-blue-300 mt-2">
                L'utilisateur <strong>{selectedUser}</strong> sera retiré du groupe <strong>{selectedGroup}</strong>.
              </p>
              <p className="text-blue-600 dark:text-blue-400 text-sm mt-1">
                L'utilisateur conservera ses autres groupes et ne sera pas supprimé du système.
              </p>
            </div>

            {/* Avertissement */}
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <h3 className="font-semibold text-orange-800 dark:text-orange-200">Attention</h3>
              </div>
              <p className="text-orange-700 dark:text-orange-300 mt-2">
                Cette action retirera les permissions associées à ce groupe pour cet utilisateur.
              </p>
              
              {/* Confirmation */}
              <label className="flex items-center gap-3 mt-4">
                <input
                  type="checkbox"
                  checked={confirmRemove}
                  onChange={(e) => setConfirmRemove(e.target.checked)}
                  className="w-5 h-5 text-orange-600 rounded"
                  disabled={loading}
                />
                <span className="text-gray-700 dark:text-gray-300">
                  Je confirme vouloir retirer <strong>{selectedUser}</strong> du groupe <strong>{selectedGroup}</strong>
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleRemove}
            disabled={!selectedGroup || !selectedUser || !confirmRemove || loading}
            className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <User className="w-5 h-5" />}
            {loading ? 'Suppression...' : 'Retirer l\'utilisateur'}
          </button>
          <button
            onClick={() => { 
              setSelectedGroup(''); 
              setSelectedUser('');
              setConfirmRemove(false);
            }}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
        </div>
        
        {notification && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {notification.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span>{notification.message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Vue par défaut ---
const DefaultView = () => (
  <div className="max-w-4xl mx-auto p-6">
    <div className="text-center py-12">
      <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Gestion des groupes</h2>
      <p className="text-gray-600 dark:text-gray-400">Sélectionnez une action dans le menu latéral</p>
    </div>
  </div>
);

// --- Rendu principal ---
const GroupManagementContent = ({ view }) => {
  switch (view) {
    case 'creer_groupe':
      return <CreerGroupe />;
    case 'modifier_groupe':
      return <ModifierGroupe />;
    case 'supprimer_groupe':
      return <SupprimerGroupe />;
    case 'retirer_utilisateur':
      return <RetirerUtilisateurGroupe />;
    default:
      return <DefaultView />;
  }
};

export default GroupManagementContent;