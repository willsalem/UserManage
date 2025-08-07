import React, { useState } from 'react';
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
  Calendar
} from 'lucide-react';

// --- Créer un groupe ---
const CreerGroupe = ({ onSuccess }) => {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [notification, setNotification] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setNotification({ message: "Le nom du groupe est requis.", type: "error" });
      return;
    }
    // Ici, on simule la commande: sudo groupadd groupName
    setNotification({ message: `Groupe "${groupName}" créé avec succès.`, type: "success" });
    setGroupName('');
    setDescription('');
    if (onSuccess) onSuccess();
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
      <form className="space-y-6 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg" onSubmit={handleSubmit}>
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
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Description (optionnelle)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: Groupe des développeurs"
          />
        </div>
        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Save className="w-5 h-5" />
            Créer le groupe
          </button>
          <button
            type="button"
            onClick={() => { setGroupName(''); setDescription(''); }}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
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
      </form>
    </div>
  );
};

// --- Modifier un groupe ---
const ModifierGroupe = () => {
  const [selectedGroup, setSelectedGroup] = useState('');
  const [newName, setNewName] = useState('');
  const [description, setDescription] = useState('');
  const [notification, setNotification] = useState(null);

  // Simuler liste des groupes (Ubuntu: /etc/group)
  const groups = [
    { name: 'devops', description: 'Développeurs', members: 5 },
    { name: 'docker', description: 'Accès Docker', members: 3 },
    { name: 'www-data', description: 'Serveur web', members: 2 }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedGroup) {
      setNotification({ message: "Sélectionnez un groupe à modifier.", type: "error" });
      return;
    }
    // Ubuntu: sudo groupmod pour changer le nom, sudo gpasswd pour la description
    setNotification({ message: `Groupe "${selectedGroup}" modifié avec succès.`, type: "success" });
    setSelectedGroup('');
    setNewName('');
    setDescription('');
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
          <Edit className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modifier un groupe</h2>
          <p className="text-gray-600 dark:text-gray-400">Change le nom ou la description (<code>groupmod</code>, <code>gpasswd</code>)</p>
        </div>
      </div>
      <form className="space-y-6 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Sélectionner un groupe *
          </label>
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            required
          >
            <option value="">-- Choisir un groupe --</option>
            {groups.map(group => (
              <option key={group.name} value={group.name}>
                {group.name} ({group.members} membres)
              </option>
            ))}
          </select>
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
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nouvelle description (optionnelle)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="ex: Groupe des développeurs"
          />
        </div>
        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-5 h-5" />
            Modifier le groupe
          </button>
          <button
            type="button"
            onClick={() => { setSelectedGroup(''); setNewName(''); setDescription(''); }}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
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
      </form>
    </div>
  );
};

// --- Supprimer un groupe ---
const SupprimerGroupe = () => {
  const [selectedGroup, setSelectedGroup] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notification, setNotification] = useState(null);

  // Simuler liste des groupes
  const groups = [
    { name: 'devops', members: 5 },
    { name: 'docker', members: 3 },
    { name: 'www-data', members: 2 }
  ];

  const handleDelete = () => {
    if (!selectedGroup || !confirmDelete) {
      setNotification({ message: "Sélectionnez un groupe et confirmez la suppression.", type: "error" });
      return;
    }
    // Ubuntu: sudo groupdel groupName
    setNotification({ message: `Groupe "${selectedGroup}" supprimé.`, type: "success" });
    setSelectedGroup('');
    setConfirmDelete(false);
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
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="">-- Choisir un groupe --</option>
            {groups.map(group => (
              <option key={group.name} value={group.name}>
                {group.name} ({group.members} membres)
              </option>
            ))}
          </select>
        </div>
        {selectedGroup && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-800 dark:text-red-200">Attention</h3>
            </div>
            <p className="text-red-700 dark:text-red-300 mt-2">
              La suppression d'un groupe est irréversible. Les utilisateurs membres ne seront pas supprimés.
            </p>
            <label className="flex items-center gap-3 mt-4">
              <input
                type="checkbox"
                checked={confirmDelete}
                onChange={(e) => setConfirmDelete(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded"
              />
              <span className="text-gray-700 dark:text-gray-300">
                Je confirme vouloir supprimer le groupe <strong>{selectedGroup}</strong>
              </span>
            </label>
          </div>
        )}
        <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleDelete}
            disabled={!selectedGroup || !confirmDelete}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Trash2 className="w-5 h-5" />
            Supprimer le groupe
          </button>
          <button
            type="button"
            onClick={() => { setSelectedGroup(''); setConfirmDelete(false); }}
            className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
            Annuler
          </button>
        </div>
        {notification && (
          <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
            notification.type === 'success' ? 'bg-red-500 text-white' : 'bg-red-500 text-white'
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
    default:
      return <DefaultView />;
  }
};

export default GroupManagementContent;