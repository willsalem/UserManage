import React, { useState, useEffect } from 'react';
import { 
  User, 
  UserPlus, 
  Edit, 
  UserMinus, 
  UserCheck, 
  Shield, 
  Key,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Home,
  Terminal,
  Lock,
  Unlock,
  Calendar,
  Settings,
  Users,
  Plus,
  Minus,
  Search,
  Filter
} from 'lucide-react';

const UserManagementContent = ({ view, setCurrentView }) => {
  // États pour les formulaires
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [notification, setNotification] = useState(null);

  // Fonction pour afficher les notifications
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Composant Créer un utilisateur
  const CreerUtilisateur = () => {
    const [userData, setUserData] = useState({
      username: '',
      fullName: '',
      password: '',
      confirmPassword: '',
      homeDirectory: '',
      shell: '/bin/bash',
      groups: [],
      sudoAccess: false,
      accountExpiry: '',  // Gardé mais optionnel
      description: ''
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      try {
        if (userData.password !== userData.confirmPassword) {
          showNotification('Les mots de passe ne correspondent pas', 'error');
          return;
        }

        // Préparation des données pour l'API
        const userDataToSend = {
          username: userData.username,
          password: userData.password,
          full_name: userData.fullName,
          home_directory: userData.homeDirectory || `/home/${userData.username}`,
          shell: userData.shell,
          secondary_groups: userData.sudoAccess ? ['sudo'] : [],
          // N'envoyer expire_date que s'il est défini
          ...(userData.accountExpiry && { expire_date: userData.accountExpiry })
        };

        // Appel à l'API
        const response = await fetch('http://localhost:5000/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userDataToSend)
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erreur lors de la création de l\'utilisateur');
        }

        showNotification(`Utilisateur ${userData.username} créé avec succès`, 'success');
        
        // Réinitialisation du formulaire
        setUserData({
          username: '',
          fullName: '',
          password: '',
          confirmPassword: '',
          homeDirectory: '',
          shell: '/bin/bash',
          groups: [],
          sudoAccess: false,
          accountExpiry: '',
          description: ''
        });

      } catch (error) {
        console.error('Erreur:', error);
        showNotification(error.message, 'error');
      }
    };

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
            <UserPlus className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Créer un utilisateur</h2>
            <p className="text-gray-600 dark:text-gray-400">Ajouter un nouvel utilisateur système</p>
          </div>
        </div>

        <div className="space-y-6 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          {/* Informations de base */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom d'utilisateur *
              </label>
              <input
                type="text"
                value={userData.username}
                onChange={(e) => setUserData({...userData, username: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: jdupont"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Utilisé pour la connexion système</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nom complet
              </label>
              <input
                type="text"
                value={userData.fullName}
                onChange={(e) => setUserData({...userData, fullName: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="ex: Jean Dupont"
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mot de passe *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={userData.password}
                  onChange={(e) => setUserData({...userData, password: e.target.value})}
                  className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirmer le mot de passe *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={userData.confirmPassword}
                onChange={(e) => setUserData({...userData, confirmPassword: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                required
              />
            </div>
          </div>

          {/* Configuration système */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Répertoire home
              </label>
              <div className="relative">
                <Home className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={userData.homeDirectory || `/home/${userData.username}`}
                  onChange={(e) => setUserData({...userData, homeDirectory: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="/home/username"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Shell par défaut
              </label>
              <div className="relative">
                <Terminal className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  value={userData.shell}
                  onChange={(e) => setUserData({...userData, shell: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="/bin/bash">Bash</option>
                  <option value="/bin/zsh">Zsh</option>
                  <option value="/bin/sh">Sh</option>
                  <option value="/usr/bin/fish">Fish</option>
                  <option value="/bin/false">Aucun shell</option>
                </select>
              </div>
            </div>
          </div>

          {/* Options avancées */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="sudoAccess"
                checked={userData.sudoAccess}
                onChange={(e) => setUserData({...userData, sudoAccess: e.target.checked})}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <label htmlFor="sudoAccess" className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <Shield className="w-5 h-5" />
                Accorder les privilèges sudo
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Date d'expiration du compte (optionnel)
              </label>
              <div className="relative">
                <Calendar className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="date"
                  value={userData.accountExpiry}
                  onChange={(e) => setUserData({...userData, accountExpiry: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={userData.description}
                onChange={(e) => setUserData({...userData, description: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                rows="3"
                placeholder="Description optionnelle de l'utilisateur"
              />
            </div>
          </div>

          {/* Boutons d'action */}
          <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Save className="w-5 h-5" />
              Créer l'utilisateur
            </button>
            <button
              type="button"
              className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Composant Modifier utilisateur
  const ModifierUtilisateur = () => {
    const [selectedUser, setSelectedUser] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState({
      fullName: '',
      shell: '/bin/bash',
      homeDirectory: '',
      groups: []
    });

    // Charger la liste des utilisateurs au montage du composant
    useEffect(() => {
      const fetchUsers = async () => {
        try {
          setLoading(true);
          const response = await fetch('http://localhost:5000/api/users');
          const data = await response.json();
          
          if (data.success && data.users) {
            setUsers(data.users);
          }
        } catch (error) {
          console.error('Erreur lors du chargement des utilisateurs:', error);
          showNotification('Erreur lors du chargement des utilisateurs', 'error');
        } finally {
          setLoading(false);
        }
      };

      fetchUsers();
    }, []);

    // Charger les informations de l'utilisateur sélectionné
    useEffect(() => {
      if (selectedUser) {
        const fetchUserInfo = async () => {
          try {
            const response = await fetch(`http://localhost:5000/api/users/${selectedUser}/info`);
            const data = await response.json();
            
            if (data.success && data.user) {
              setUserData({
                fullName: data.user.full_name || '',
                shell: data.user.shell || '/bin/bash',
                homeDirectory: data.user.home_directory || '',
                groups: data.user.secondary_groups || []
              });
            }
          } catch (error) {
            console.error('Erreur lors du chargement des informations:', error);
            showNotification('Erreur lors du chargement des informations', 'error');
          }
        };

        fetchUserInfo();
      }
    }, [selectedUser]);

    const handleModify = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/users/${selectedUser}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            full_name: userData.fullName,
            shell: userData.shell,
            home_directory: userData.homeDirectory,
            secondary_groups: userData.groups
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erreur lors de la modification');
        }

        showNotification(`Utilisateur ${selectedUser} modifié avec succès`, 'success');
      } catch (error) {
        console.error('Erreur:', error);
        showNotification(error.message, 'error');
      }
    };

    if (loading) {
      return <div>Chargement...</div>;
    }

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-900/30">
            <Edit className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Modifier un utilisateur</h2>
            <p className="text-gray-600 dark:text-gray-400">Modifier les paramètres d'un utilisateur existant</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Sélection utilisateur */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Sélectionner un utilisateur
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">-- Choisir un utilisateur --</option>
              {users.map(user => (
                <option key={user.username} value={user.username}>
                  {user.username} - {user.fullName} ({user.status})
                </option>
              ))}
            </select>
          </div>

          {/* Informations utilisateur */}
          {selectedUser && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Informations utilisateur</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    value={userData.fullName}
                    onChange={(e) => setUserData({...userData, fullName: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    placeholder="ex: Jean Dupont"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Shell par défaut
                  </label>
                  <div className="relative">
                    <Terminal className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <select
                      value={userData.shell}
                      onChange={(e) => setUserData({...userData, shell: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="/bin/bash">Bash</option>
                      <option value="/bin/zsh">Zsh</option>
                      <option value="/bin/sh">Sh</option>
                      <option value="/usr/bin/fish">Fish</option>
                      <option value="/bin/false">Aucun shell</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Répertoire home
                  </label>
                  <div className="relative">
                    <Home className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={userData.homeDirectory}
                      onChange={(e) => setUserData({...userData, homeDirectory: e.target.value})}
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                      placeholder="/home/username"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Groupes
                </label>
                <select
                  multiple
                  value={userData.groups}
                  onChange={(e) => setUserData({...userData, groups: Array.from(e.target.selectedOptions, option => option.value)})}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="sudo">sudo</option>
                  <option value="docker">docker</option>
                  <option value="www-data">www-data</option>
                  <option value="developers">developers</option>
                  <option value="backup">backup</option>
                  <option value="ftp">ftp</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">Utilisez Ctrl+clic pour sélectionner plusieurs groupes</p>
              </div>

              {/* Boutons d'action */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleModify}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Save className="w-5 h-5" />
                  Modifier l'utilisateur
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Composant Supprimer utilisateur
  const SupprimerUtilisateur = () => {
    const [selectedUser, setSelectedUser] = useState('');
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleteOptions, setDeleteOptions] = useState({
      removeHome: false,
      removeMail: false,
      backupFiles: true
    });

    // Charger la liste des utilisateurs au montage du composant
    useEffect(() => {
      const fetchUsers = async () => {
        try {
          setLoading(true);
          const response = await fetch('http://localhost:5000/api/users');
          const data = await response.json();
          
          if (data.success && data.users) {
            // Filtrer les utilisateurs système si nécessaire
            const filteredUsers = data.users.filter(user => 
              !user.username.startsWith('_') && 
              !user.shell.includes('nologin')
            );
            setUsers(filteredUsers);
          }
        } catch (error) {
          console.error('Erreur lors du chargement des utilisateurs:', error);
          showNotification('Erreur lors du chargement des utilisateurs', 'error');
        } finally {
          setLoading(false);
        }
      };

      fetchUsers();
    }, []);

    const handleDelete = async () => {
      if (!selectedUser || !confirmDelete) {
        return;
      }

      try {
        const response = await fetch(`http://localhost:5000/api/users/${selectedUser}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            remove_home: deleteOptions.removeHome,
            remove_mail: deleteOptions.removeMail,
            force: true
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Erreur lors de la suppression');
        }

        showNotification(`Utilisateur ${selectedUser} supprimé avec succès`, 'success');
        
        // Mettre à jour la liste des utilisateurs
        setUsers(users.filter(user => user.username !== selectedUser));
        setSelectedUser('');
        setConfirmDelete(false);
        setDeleteOptions({
          removeHome: false,
          removeMail: false,
          backupFiles: true
        });
      } catch (error) {
        console.error('Erreur:', error);
        showNotification(error.message, 'error');
      }
    };

    if (loading) {
      return <div>Chargement...</div>;
    }

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30">
            <UserMinus className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Supprimer un utilisateur</h2>
            <p className="text-gray-600 dark:text-gray-400">Supprimer définitivement un compte utilisateur</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg space-y-6">
          {/* Avertissement */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-800 dark:text-red-200">Attention</h3>
            </div>
            <p className="text-red-700 dark:text-red-300 mt-2">
              La suppression d'un utilisateur est une action irréversible. Assurez-vous d'avoir sauvegardé toutes les données importantes.
            </p>
          </div>

          {/* Sélection utilisateur */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Utilisateur à supprimer
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">-- Choisir un utilisateur --</option>
              {users.map(user => (
                <option key={user.username} value={user.username}>
                  {user.username} - {user.fullName}
                </option>
              ))}
            </select>
          </div>

          {/* Options de suppression */}
          {selectedUser && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Options de suppression</h3>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={deleteOptions.removeHome}
                    onChange={(e) => setDeleteOptions({...deleteOptions, removeHome: e.target.checked})}
                    className="w-5 h-5 text-red-600 rounded"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Supprimer le répertoire home (/home/{selectedUser})</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={deleteOptions.removeMail}
                    onChange={(e) => setDeleteOptions({...deleteOptions, removeMail: e.target.checked})}
                    className="w-5 h-5 text-red-600 rounded"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Supprimer la boîte mail</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={deleteOptions.backupFiles}
                    onChange={(e) => setDeleteOptions({...deleteOptions, backupFiles: e.target.checked})}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <span className="text-gray-700 dark:text-gray-300">Créer une sauvegarde avant suppression</span>
                </label>
              </div>

              {/* Confirmation */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={confirmDelete}
                    onChange={(e) => setConfirmDelete(e.target.checked)}
                    className="w-5 h-5 text-red-600 rounded"
                  />
                  <span className="text-gray-700 dark:text-gray-300">
                    Je confirme vouloir supprimer définitivement l'utilisateur <strong>{selectedUser}</strong>
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* Boutons d'action */}
          <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              disabled={!selectedUser || !confirmDelete}
              onClick={handleDelete}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <UserMinus className="w-5 h-5" />
              Supprimer l'utilisateur
            </button>
            <button
              type="button"
              className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  };

  // NOUVEAU COMPOSANT : Ajouter utilisateur à un groupe
  const AjouterGroupeUtilisateur = () => {
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedGroups, setSelectedGroups] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [users, setUsers] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(false);

    // Charger la liste des utilisateurs
    useEffect(() => {
      const fetchUsers = async () => {
        try {
          const response = await fetch('http://localhost:5000/api/users');
          const data = await response.json();
          if (data.success && data.users) {
            setUsers(data.users);
          }
        } catch (error) {
          console.error('Erreur lors du chargement des utilisateurs:', error);
          showNotification('Erreur lors du chargement des utilisateurs', 'error');
        }
      };
      fetchUsers();
    }, []);

    // Charger la liste des groupes
    useEffect(() => {
      const fetchGroups = async () => {
        try {
          const response = await fetch('http://localhost:5000/api/groups');
          const data = await response.json();
          if (data.groups) {
            setGroups(data.groups.map(groupName => ({
              name: groupName,
              description: `Groupe ${groupName}`,
              members: 0
            })));
          }
        } catch (error) {
          console.error('Erreur lors du chargement des groupes:', error);
          showNotification('Erreur lors du chargement des groupes', 'error');
        }
      };
      fetchGroups();
    }, []);

    const filteredGroups = groups.filter(group => 
      group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleGroupToggle = (groupName) => {
      setSelectedGroups(prev => 
        prev.includes(groupName) 
          ? prev.filter(g => g !== groupName)
          : [...prev, groupName]
      );
    };

    const handleSubmit = async () => {
      if (!selectedUser || selectedGroups.length === 0) {
        showNotification('Veuillez sélectionner un utilisateur et au moins un groupe', 'error');
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(`http://localhost:5000/api/users/${selectedUser}/groups`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            groups: selectedGroups
          })
        });

        const data = await response.json();

        if (response.ok) {
          showNotification(
            data.message || `Utilisateur ${selectedUser} ajouté aux groupes sélectionnés`,
            'success'
          );
          // Réinitialiser le formulaire
          setSelectedGroups([]);
          setSelectedUser('');
        } else {
          throw new Error(data.error || 'Erreur lors de l\'ajout aux groupes');
        }
      } catch (error) {
        console.error('Erreur:', error);
        showNotification(error.message, 'error');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/30">
            <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Ajouter utilisateur à un groupe</h2>
            <p className="text-gray-600 dark:text-gray-400">Gérer l'appartenance aux groupes système</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Sélection utilisateur */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Sélectionner un utilisateur
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">-- Choisir un utilisateur --</option>
              {users.map(user => (
                <option key={user.username} value={user.username}>
                  {user.username} - {user.fullName}
                </option>
              ))}
            </select>
          </div>

          {/* Sélection des groupes */}
          {selectedUser && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Groupes disponibles
                </h3>
                <div className="relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher un groupe..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {filteredGroups.map(group => (
                  <div
                    key={group.name}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedGroups.includes(group.name)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                        : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                    onClick={() => handleGroupToggle(group.name)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-800 dark:text-white">{group.name}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{group.description}</p>
                        <p className="text-xs text-gray-400 mt-1">{group.members} membre(s)</p>
                      </div>
                      <div className="flex items-center">
                        {selectedGroups.includes(group.name) ? (
                          <Minus className="w-5 h-5 text-purple-600" />
                        ) : (
                          <Plus className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedGroups.length > 0 && (
                <div className="mt-6 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <h4 className="font-medium text-purple-800 dark:text-purple-200 mb-2">
                    Groupes sélectionnés ({selectedGroups.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedGroups.map(groupName => (
                      <span
                        key={groupName}
                        className="px-3 py-1 bg-purple-200 dark:bg-purple-700 text-purple-800 dark:text-purple-200 rounded-full text-sm"
                      >
                        {groupName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Boutons d'action */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                <button
                  onClick={handleSubmit}
                  disabled={loading || !selectedUser || selectedGroups.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin">⌛</span>
                      Ajout en cours...
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      Ajouter aux groupes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {setSelectedGroups([]); setSelectedUser('');}}
                  className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // NOUVEAU COMPOSANT : Attribution de rôles
  const AttributionRoles = () => {
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedRoles, setSelectedRoles] = useState([]);
    const [filterCategory, setFilterCategory] = useState('all');

    const users = [
      { username: 'admin', fullName: 'Administrateur', currentRoles: ['admin', 'backup_operator'] },
      { username: 'jdupont', fullName: 'Jean Dupont', currentRoles: ['user'] },
      { username: 'marie', fullName: 'Marie Martin', currentRoles: ['user', 'developer'] },
      { username: 'pierre', fullName: 'Pierre Durand', currentRoles: ['user'] }
    ];

    const roles = [
      { 
        name: 'admin', 
        display: 'Administrateur système', 
        category: 'system', 
        description: 'Accès complet au système',
        permissions: ['Lecture/Écriture système', 'Gestion utilisateurs', 'Configuration réseau']
      },
      { 
        name: 'user', 
        display: 'Utilisateur standard', 
        category: 'system', 
        description: 'Accès utilisateur de base',
        permissions: ['Accès home directory', 'Exécution applications']
      },
      { 
        name: 'developer', 
        display: 'Développeur', 
        category: 'development', 
        description: 'Accès outils de développement',
        permissions: ['Git', 'Docker', 'Base de données dev']
      },
      { 
        name: 'backup_operator', 
        display: 'Opérateur sauvegarde', 
        category: 'operations', 
        description: 'Gestion des sauvegardes',
        permissions: ['Lecture système', 'Écriture backups', 'Restauration']
      },
      { 
        name: 'web_admin', 
        display: 'Administrateur web', 
        category: 'web', 
        description: 'Gestion serveur web',
        permissions: ['Configuration Apache/Nginx', 'SSL/TLS', 'Logs web']
      },
      { 
        name: 'database_admin', 
        display: 'Administrateur BDD', 
        category: 'database', 
        description: 'Gestion bases de données',
        permissions: ['MySQL/PostgreSQL', 'Backup DB', 'Optimisation']
      }
    ];

    const categories = [
      { value: 'all', label: 'Tous les rôles' },
      { value: 'system', label: 'Système' },
      { value: 'development', label: 'Développement' },
      { value: 'operations', label: 'Opérations' },
      { value: 'web', label: 'Web' },
      { value: 'database', label: 'Base de données' }
    ];

    const filteredRoles = filterCategory === 'all' 
      ? roles 
      : roles.filter(role => role.category === filterCategory);

    const currentUser = users.find(u => u.username === selectedUser);
    const currentUserRoles = currentUser?.currentRoles || [];

    const handleRoleToggle = (roleName) => {
      setSelectedRoles(prev => 
        prev.includes(roleName) 
          ? prev.filter(r => r !== roleName)
          : [...prev, roleName]
      );
    };

    const handleSubmit = () => {
      if (!selectedUser || selectedRoles.length === 0) {
        showNotification('Veuillez sélectionner un utilisateur et au moins un rôle', 'error');
        return;
      }
      console.log('Attribution rôles:', { user: selectedUser, roles: selectedRoles });
      showNotification(`Rôles attribués à ${selectedUser} avec succès`);
      setSelectedRoles([]);
    };

    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-indigo-100 dark:bg-indigo-900/30">
            <Shield className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Attribution de rôles</h2>
            <p className="text-gray-600 dark:text-gray-400">Gérer les rôles et privilèges des utilisateurs</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Sélection utilisateur */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Sélectionner un utilisateur
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">-- Choisir un utilisateur --</option>
              {users.map(user => (
                <option key={user.username} value={user.username}>
                  {user.username} - {user.fullName}
                </option>
              ))}
            </select>

            {/* Rôles actuels */}
            {selectedUser && currentUserRoles.length > 0 && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  Rôles actuels
                </h4>
                <div className="flex flex-wrap gap-2">
                  {currentUserRoles.map(roleName => {
                    const role = roles.find(r => r.name === roleName);
                    return (
                      <span
                        key={roleName}
                        className="px-3 py-1 bg-blue-200 dark:bg-blue-700 text-blue-800 dark:text-blue-200 rounded-full text-sm"
                      >
                        {role?.display || roleName}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Attribution des rôles */}
          {selectedUser && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
                  Attribuer des rôles
                </h3>
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-gray-400" />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredRoles.map(role => {
                  const isCurrentRole = currentUserRoles.includes(role.name);
                  const isSelected = selectedRoles.includes(role.name);
                  
                  return (
                    <div
                      key={role.name}
                      className={`p-4 border rounded-lg transition-colors ${
                        isCurrentRole
                          ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20'
                          : isSelected
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 cursor-pointer'
                            : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer'
                      }`}
                      onClick={() => !isCurrentRole && handleRoleToggle(role.name)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-800 dark:text-white flex items-center gap-2">
                            {role.display}
                            {isCurrentRole && (
                              <span className="text-xs bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                                Actuel
                              </span>
                            )}
                          </h4>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {role.description}
                          </p>
                          <div className="mt-2">
                            <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">
                              Permissions :
                            </p>
                            <ul className="text-xs text-gray-500 dark:text-gray-400">
                              {role.permissions.map((permission, index) => (
                                <li key={index}>• {permission}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div className="ml-2">
                          {isCurrentRole ? (
                            <UserCheck className="w-5 h-5 text-blue-600" />
                          ) : isSelected ? (
                            <Minus className="w-5 h-5 text-indigo-600" />
                          ) : (
                            <Plus className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Rôles sélectionnés */}
              {selectedRoles.length > 0 && (
                <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <h4 className="font-medium text-indigo-800 dark:text-indigo-200 mb-2">
                    Nouveaux rôles à attribuer ({selectedRoles.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedRoles.map(roleName => {
                      const role = roles.find(r => r.name === roleName);
                      return (
                        <span
                          key={roleName}
                          className="px-3 py-1 bg-indigo-200 dark:bg-indigo-700 text-indigo-800 dark:text-indigo-200 rounded-full text-sm"
                        >
                          {role?.display || roleName}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Boutons d'action */}
              <div className="flex gap-4 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                <button
                  onClick={handleSubmit}
                  disabled={!selectedUser || selectedRoles.length === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <Shield className="w-5 h-5" />
                  Attribuer les rôles
                </button>
                <button
                  type="button"
                  onClick={() => {setSelectedRoles([]); setSelectedUser('');}}
                  className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // NOUVEAU COMPOSANT : Définir permissions
  const DefinirPermissions = () => {
    const [selectedUser, setSelectedUser] = useState('');
    const [permissionSettings, setPermissionSettings] = useState({});
    const [activeTab, setActiveTab] = useState('files');

    const users = [
      { username: 'admin', fullName: 'Administrateur' },
      { username: 'jdupont', fullName: 'Jean Dupont' },
      { username: 'marie', fullName: 'Marie Martin' },
      { username: 'pierre', fullName: 'Pierre Durand' }
    ];

    const permissionCategories = {
      files: {
        title: 'Fichiers et dossiers',
        icon: Home,
        permissions: [
          { key: 'home_read', label: 'Lecture répertoire home', description: 'Accès en lecture au répertoire personnel' },
          { key: 'home_write', label: 'Écriture répertoire home', description: 'Modification fichiers personnels' },
          { key: 'tmp_access', label: 'Accès /tmp', description: 'Utilisation du répertoire temporaire' },
          { key: 'var_log_read', label: 'Lecture logs', description: 'Consultation des fichiers de log' },
          { key: 'etc_read', label: 'Lecture /etc', description: 'Accès aux fichiers de configuration' },
          { key: 'usr_execute', label: 'Exécution /usr/bin', description: 'Lancement des programmes système' }
        ]
      },
      system: {
        title: 'Système',
        icon: Settings,
        permissions: [
          { key: 'sudo_access', label: 'Privilèges sudo', description: 'Exécution de commandes administrateur' },
          { key: 'crontab_edit', label: 'Édition crontab', description: 'Modification des tâches planifiées' },
          { key: 'service_control', label: 'Contrôle services', description: 'Démarrage/arrêt des services' },
          { key: 'mount_devices', label: 'Montage périphériques', description: 'Montage/démontage de volumes' },
          { key: 'network_config', label: 'Configuration réseau', description: 'Modification paramètres réseau' },
          { key: 'user_management', label: 'Gestion utilisateurs', description: 'Création/modification utilisateurs' }
        ]
      },
      processes: {
        title: 'Processus',
        icon: Terminal,
        permissions: [
          { key: 'kill_own', label: 'Tuer ses processus', description: 'Arrêt des processus personnels' },
          { key: 'kill_others', label: 'Tuer processus tiers', description: 'Arrêt des processus d\'autres utilisateurs' },
          { key: 'nice_priority', label: 'Modifier priorité', description: 'Changement de priorité des processus' },
          { key: 'background_jobs', label: 'Tâches arrière-plan', description: 'Exécution de jobs en arrière-plan' },
          { key: 'process_info', label: 'Informations processus', description: 'Consultation détails des processus' }
        ]
      },
      security: {
        title: 'Sécurité',
        icon: Lock,
        permissions: [
          { key: 'ssh_access', label: 'Accès SSH', description: 'Connexion distante par SSH' },
          { key: 'password_change', label: 'Changer mot de passe', description: 'Modification du mot de passe' },
          { key: 'key_management', label: 'Gestion clés SSH', description: 'Ajout/suppression clés SSH' },
          { key: 'firewall_rules', label: 'Règles firewall', description: 'Configuration pare-feu' },
          { key: 'audit_logs', label: 'Logs d\'audit', description: 'Accès aux journaux de sécurité' }
        ]
      }
    };

    const handlePermissionChange = (category, permissionKey, value) => {
      setPermissionSettings(prev => ({
        ...prev,
        [`${category}_${permissionKey}`]: value
      }));
    };

    const handleSubmit = () => {
      if (!selectedUser) {
        showNotification('Veuillez sélectionner un utilisateur', 'error');
        return;
      }
      console.log('Permissions définies:', { user: selectedUser, permissions: permissionSettings });
      showNotification(`Permissions mises à jour pour ${selectedUser}`);
    };

    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-900/30">
            <Key className="w-6 h-6 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Définir permissions</h2>
            <p className="text-gray-600 dark:text-gray-400">Configuration détaillée des permissions utilisateur</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Sélection utilisateur */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Sélectionner un utilisateur
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">-- Choisir un utilisateur --</option>
              {users.map(user => (
                <option key={user.username} value={user.username}>
                  {user.username} - {user.fullName}
                </option>
              ))}
            </select>
          </div>

          {/* Configuration des permissions */}
          {selectedUser && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
              {/* Onglets */}
              <div className="flex border-b border-gray-200 dark:border-gray-700">
                {Object.entries(permissionCategories).map(([key, category]) => {
                  const IconComponent = category.icon;
                  return (
                    <button
                      key={key}
                      onClick={() => setActiveTab(key)}
                      className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                        activeTab === key
                          ? 'border-b-2 border-orange-500 text-orange-600 dark:text-orange-400'
                          : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                      }`}
                    >
                      <IconComponent className="w-5 h-5" />
                      {category.title}
                    </button>
                  );
                })}
              </div>

              {/* Contenu des onglets */}
              <div className="p-6">
                {Object.entries(permissionCategories).map(([categoryKey, category]) => (
                  activeTab === categoryKey && (
                    <div key={categoryKey} className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                        Permissions - {category.title}
                      </h3>
                      
                      <div className="space-y-4">
                        {category.permissions.map(permission => (
                          <div
                            key={permission.key}
                            className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg"
                          >
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-800 dark:text-white">
                                {permission.label}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {permission.description}
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`${categoryKey}_${permission.key}`}
                                  value="allow"
                                  checked={permissionSettings[`${categoryKey}_${permission.key}`] === 'allow'}
                                  onChange={(e) => handlePermissionChange(categoryKey, permission.key, e.target.value)}
                                  className="w-4 h-4 text-green-600"
                                />
                                <span className="text-sm text-green-600 dark:text-green-400">Autoriser</span>
                              </label>
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`${categoryKey}_${permission.key}`}
                                  value="deny"
                                  checked={permissionSettings[`${categoryKey}_${permission.key}`] === 'deny'}
                                  onChange={(e) => handlePermissionChange(categoryKey, permission.key, e.target.value)}
                                  className="w-4 h-4 text-red-600"
                                />
                                <span className="text-sm text-red-600 dark:text-red-400">Refuser</span>
                              </label>
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name={`${categoryKey}_${permission.key}`}
                                  value="inherit"
                                  checked={!permissionSettings[`${categoryKey}_${permission.key}`] || permissionSettings[`${categoryKey}_${permission.key}`] === 'inherit'}
                                  onChange={(e) => handlePermissionChange(categoryKey, permission.key, e.target.value)}
                                  className="w-4 h-4 text-gray-600"
                                />
                                <span className="text-sm text-gray-600 dark:text-gray-400">Hériter</span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>

              {/* Boutons d'action */}
              <div className="flex gap-4 p-6 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <Save className="w-5 h-5" />
                  Enregistrer les permissions
                </button>
                <button
                  type="button"
                  onClick={() => {setPermissionSettings({}); setSelectedUser('');}}
                  className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Composant par défaut si aucune vue spécifique
  const DefaultView = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center py-12">
        <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Gestion des utilisateurs</h2>
        <p className="text-gray-600 dark:text-gray-400">Sélectionnez une action dans le menu latéral</p>
      </div>
    </div>
  );

  // Rendu conditionnel selon la vue
  const renderContent = () => {
    switch(view) {
      case 'creer_utilisateur':
        return <CreerUtilisateur />;
      case 'modifier_utilisateur':
        return <ModifierUtilisateur />;
      case 'supprimer_utilisateur':
        return <SupprimerUtilisateur />;
      case 'ajouter_groupe_utilisateur':
        return <AjouterGroupeUtilisateur />;
      case 'attribution_roles':
        return <AttributionRoles />;
      case 'definir_permissions':
        return <DefinirPermissions />;
      default:
        return <DefaultView />;
    }
  };

  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {notification && (
        <div className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg flex items-center gap-2 z-50 ${
          notification.type === 'success' 
            ? 'bg-green-500 text-white' 
            : notification.type === 'error' 
              ? 'bg-red-500 text-white'
              : 'bg-blue-500 text-white'
        }`}>
          {notification.type === 'success' && <CheckCircle className="w-5 h-5" />}
          {notification.type === 'error' && <AlertCircle className="w-5 h-5" />}
          <span>{notification.message}</span>
        </div>
      )}
      {renderContent()}
    </div>
  );
};

export default UserManagementContent;