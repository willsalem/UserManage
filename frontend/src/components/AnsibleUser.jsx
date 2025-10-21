import React, { useState } from 'react';
import { Plus, UserCog } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SimplifiedAnsibleUserManager = () => {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    target_host: '',
    connection_user: '',
    new_username: '',
    groups: '',
    sudo_access: false
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      console.log('Sending data:', formData); // Debug log

      const response = await fetch(`${API_BASE_URL}/ansible/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          hosts: [{
            ip: formData.target_host,
            username: formData.connection_user
          }],
          users: [{
            name: formData.new_username,
            groups: formData.groups ? formData.groups.split(',').map(g => g.trim()) : [],
            sudo: formData.sudo_access
          }],
          group_name: 'managed_hosts'
        })
      });

      const data = await response.json();
      console.log('Response:', data); // Debug log

      if (data.status === 'success') {
        setShowForm(false);
        setFormData({
          target_host: '',
          connection_user: '',
          new_username: '',
          groups: '',
          sudo_access: false
        });
      } else {
        throw new Error(data.message || 'Erreur lors de la création de l\'utilisateur');
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
          <UserCog className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Gestion simplifiée des utilisateurs distants
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Créez et gérez facilement des utilisateurs sur vos machines distantes
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h1m0 0h1m-1 0V8m0 8v4m-6 0h6m-6 0a2 2 0 01-2-2v-4a2 2 0 012-2h6a2 2 0 012 2v4a2 2 0 01-2 2H7z" />
          </svg>
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
            {showForm ? 'Créer un nouvel utilisateur' : 'Utilisateur créé avec succès'}
          </h3>
          
          {showForm ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Hôte cible
                </label>
                <input
                  type="text"
                  value={formData.target_host}
                  onChange={(e) => setFormData({...formData, target_host: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="192.168.1.100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Utilisateur de connexion
                </label>
                <input
                  type="text"
                  value={formData.connection_user}
                  onChange={(e) => setFormData({...formData, connection_user: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="root"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Nom du nouvel utilisateur
                </label>
                <input
                  type="text"
                  value={formData.new_username}
                  onChange={(e) => setFormData({...formData, new_username: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="john_doe"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Groupes
                </label>
                <input
                  type="text"
                  value={formData.groups}
                  onChange={(e) => setFormData({...formData, groups: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="users,docker (séparés par des virgules)"
                />
              </div>

              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  checked={formData.sudo_access}
                  onChange={(e) => setFormData({...formData, sudo_access: e.target.checked})}
                  className="rounded"
                />
                <span className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Accès sudo
                </span>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 mr-3"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Création en cours...' : 'Créer l\'utilisateur'}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 mx-auto mb-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2l4-4m2 10a9 9 0 11-18 0a9 9 0 0118 0z" />
              </svg>
              <p className="text-lg font-medium text-gray-800 dark:text-white mb-4">
                Utilisateur créé avec succès !
              </p>
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Créer un autre utilisateur
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SimplifiedAnsibleUserManager;