import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Shield, Plus, Minus, Filter, UserCheck, X, Key, Users, Folder, Server, Loader2, Settings, FileText, Lock, Terminal, Search, ChevronRight, User, Crown, Zap } from 'lucide-react';

const PermissionsContent = () => {
  // États existants...
  const [activeTab, setActiveTab] = useState('rbac');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statistics, setStatistics] = useState({});
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [roleFormData, setRoleFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });

  // NOUVEAU : État pour les permissions disponibles
  const [availablePermissions, setAvailablePermissions] = useState([]);
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  /**
   * NOUVELLE FONCTION : Récupérer les permissions disponibles depuis l'API
   */
  const fetchAvailablePermissions = useCallback(async () => {
    setPermissionsLoading(true);
    try {
      console.log('🔄 Chargement des permissions disponibles...');
      
      // Option 1: Endpoint dédié aux permissions (recommandé)
      const response = await fetch('http://localhost:5000/api/rbac/permissions', {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('📋 Permissions reçues:', data);
        
        if (data.permissions && Array.isArray(data.permissions)) {
          setAvailablePermissions(data.permissions);
          console.log(`✅ Chargé ${data.permissions.length} permissions`);
          return data.permissions;
        }
      }
      
      // Option 2: Fallback - Extraire les permissions des rôles existants
      console.log('⚠️ Endpoint permissions non disponible, extraction depuis les rôles...');
      const rolesResponse = await fetch('http://localhost:5000/api/rbac/roles', {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (rolesResponse.ok) {
        const rolesData = await rolesResponse.json();
        const extractedPermissions = new Set();
        
        // Extraire toutes les permissions uniques des rôles existants
        if (rolesData.roles && typeof rolesData.roles === 'object') {
          Object.values(rolesData.roles).forEach(roleData => {
            if (roleData.permissions && Array.isArray(roleData.permissions)) {
              roleData.permissions.forEach(permission => {
                extractedPermissions.add(permission);
              });
            }
          });
        }
        
        const permissionsArray = Array.from(extractedPermissions).sort();
        setAvailablePermissions(permissionsArray);
        console.log(`✅ Extrait ${permissionsArray.length} permissions des rôles:`, permissionsArray);
        return permissionsArray;
      }
      
      // Option 3: Permissions par défaut comme backup
      console.log('⚠️ Utilisation des permissions par défaut comme backup');
      const defaultPermissions = [
        'user:create', 'user:read', 'user:update', 'user:delete',
        'role:create', 'role:read', 'role:update', 'role:delete',
        'file:read', 'file:write', 'file:execute',
        'system:admin', 'system:monitor', 'system:backup'
      ];
      setAvailablePermissions(defaultPermissions);
      return defaultPermissions;
      
    } catch (err) {
      console.error('❌ Erreur lors du chargement des permissions:', err);
      
      // Utiliser les permissions par défaut en cas d'erreur
      const defaultPermissions = [
        'user:create', 'user:read', 'user:update', 'user:delete',
        'role:create', 'role:read', 'role:update', 'role:delete',
        'file:read', 'file:write', 'file:execute',
        'system:admin', 'system:monitor', 'system:backup'
      ];
      setAvailablePermissions(defaultPermissions);
      return defaultPermissions;
    } finally {
      setPermissionsLoading(false);
    }
  }, []);

  /**
   * FONCTION MODIFIÉE : Grouper les permissions par catégorie pour une meilleure UX
   */
  const getPermissionsByCategory = useMemo(() => {
    const categories = {
      user: { label: 'Utilisateurs', permissions: [] },
      role: { label: 'Rôles', permissions: [] },
      file: { label: 'Fichiers', permissions: [] },
      system: { label: 'Système', permissions: [] },
      other: { label: 'Autres', permissions: [] }
    };

    availablePermissions.forEach(permission => {
      const [category] = permission.split(':');
      if (categories[category]) {
        categories[category].permissions.push(permission);
      } else {
        categories.other.permissions.push(permission);
      }
    });

    // Filtrer les catégories vides
    return Object.entries(categories).filter(([_, cat]) => cat.permissions.length > 0);
  }, [availablePermissions]);

  // [Fonctions existantes fetchUsers, fetchRoles, etc. restent identiques]
  const fetchUsers = async () => {
    // ... code existant identique
    try {
      console.log('Chargement des utilisateurs avec filtrage UID >= 1000...');
      
      const response = await fetch('http://localhost:5000/api/users', {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        const usersWithUID = [];
        
        for (const user of data.users) {
          try {
            const userInfoResponse = await fetch(`http://localhost:5000/api/users/${user.username}/info`, {
              headers: { 'X-Test-User': 'sami' }
            });
            
            if (userInfoResponse.ok) {
              const userInfo = await userInfoResponse.json();
              
              if (userInfo.uid >= 1000) {
                let userRoles = [];
                try {
                  const roleResponse = await fetch(`http://localhost:5000/api/rbac/users/${user.username}`, {
                    headers: { 'X-Test-User': 'sami' }
                  });
                  if (roleResponse.ok) {
                    const roleData = await roleResponse.json();
                    userRoles = roleData.roles || [];
                  }
                } catch (roleErr) {
                  console.warn(`Impossible de charger les rôles RBAC pour ${user.username}`);
                }
                
                const formattedUser = {
                  username: user.username,
                  uid: userInfo.uid,
                  gid: userInfo.gid,
                  fullName: user.fullName,
                  currentRoles: userRoles,
                  rolesCount: userRoles.length,
                  permissionsCount: 0,
                  homeDirectory: userInfo.home || user.homeDirectory,
                  shell: userInfo.shell || user.shell,
                  primaryGroup: user.primaryGroup,
                  secondaryGroups: user.secondaryGroups || [],
                  status: user.status,
                  isAdmin: user.role === 'Admin' || user.secondaryGroups?.includes('sudo'),
                  hasRbacRoles: userRoles.length > 0
                };
                
                usersWithUID.push(formattedUser);
                console.log(`✅ Utilisateur ajouté: ${user.username} (UID: ${userInfo.uid})`);
              } else {
                console.log(`⏭️ Utilisateur ignoré (UID < 1000): ${user.username} (UID: ${userInfo.uid})`);
              }
            }
          } catch (err) {
            console.warn(`Erreur lors du traitement de ${user.username}:`, err);
          }
        }
        
        usersWithUID.sort((a, b) => a.uid - b.uid);
        setUsers(usersWithUID);
        
        const stats = {
          total: usersWithUID.length,
          active: usersWithUID.filter(u => u.status === 'Actif').length,
          admins: usersWithUID.filter(u => u.isAdmin).length,
          rbac_enabled: usersWithUID.filter(u => u.hasRbacRoles).length
        };
        setStatistics(stats);
        
        console.log(`✅ Chargé ${usersWithUID.length} utilisateurs avec UID >= 1000`);
      } else {
        throw new Error(data.error || 'Erreur inconnue lors du chargement des utilisateurs');
      }
    } catch (err) {
      console.error('❌ Erreur fetch users:', err);
      setError(`Impossible de charger les utilisateurs: ${err.message}`);
    }
  };

  const fetchRoles = useCallback(async () => {
    try {
      console.log('🔄 Chargement des rôles RBAC...');
      
      const response = await fetch('http://localhost:5000/api/rbac/roles', {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (!response.ok) throw new Error('Erreur lors de la récupération des rôles');
      
      const data = await response.json();
      console.log('📊 Données rôles reçues:', data);
      
      const formattedRoles = [];
      
      if (data.roles && typeof data.roles === 'object') {
        Object.entries(data.roles).forEach(([name, roleData]) => {
          const formattedRole = {
            name: name,
            display: roleData.description || name.replace(/_/g, ' '),
            category: getCategoryFromName(name),
            description: roleData.description || `Rôle ${name}`,
            permissions: Array.isArray(roleData.permissions) ? roleData.permissions : [],
            permissionCount: Array.isArray(roleData.permissions) ? roleData.permissions.length : 0
          };
          
          formattedRoles.push(formattedRole);
        });
      }
      
      formattedRoles.sort((a, b) => a.name.localeCompare(b.name));
      setRoles(formattedRoles);
      console.log(`✅ Chargé ${formattedRoles.length} rôles RBAC:`, formattedRoles.map(r => r.name));
      
      return formattedRoles;
    } catch (err) {
      console.error('❌ Erreur fetch roles:', err);
      setError(`Impossible de charger les rôles: ${err.message}`);
      return [];
    }
  }, []);

  const getCategoryFromName = (roleName) => {
    if (roleName.includes('admin') || roleName.includes('super')) return 'system';
    if (roleName.includes('manager')) return 'management';
    if (roleName.includes('file')) return 'files';
    if (roleName.includes('operator')) return 'operations';
    return 'basic';
  };

  const fetchUserDetails = async (username) => {
    if (!username) return;
    
    try {
      const userInfoResponse = await fetch(`http://localhost:5000/api/users/${username}/info`, {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (!userInfoResponse.ok) return;
      
      const userInfo = await userInfoResponse.json();
      
      if (userInfo.uid < 1000) return;
      
      const roleResponse = await fetch(`http://localhost:5000/api/rbac/users/${username}`, {
        headers: { 'X-Test-User': 'sami' }
      });
      
      if (roleResponse.ok) {
        const roleData = await roleResponse.json();
        
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.username === username 
              ? { 
                  ...user, 
                  currentRoles: roleData.roles || [],
                  rolesCount: roleData.roles?.length || 0,
                  hasRbacRoles: (roleData.roles?.length || 0) > 0,
                  uid: userInfo.uid,
                  gid: userInfo.gid
                }
              : user
          )
        );
      }
    } catch (err) {
      console.error(`❌ Erreur fetch user details pour ${username}:`, err);
    }
  };

  const handleCreateRole = useCallback(async () => {
    if (!roleFormData.name.trim() || !roleFormData.description.trim()) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (roleFormData.permissions.length === 0) {
      alert('Veuillez sélectionner au moins une permission');
      return;
    }

    setCreateLoading(true);
    try {
      console.log('🔄 Création du rôle:', roleFormData);
      
      const response = await fetch('http://localhost:5000/api/rbac/roles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Test-User': 'sami'
        },
        body: JSON.stringify({
          role_name: roleFormData.name.toLowerCase().replace(/\s+/g, '_'),
          description: roleFormData.description,
          permissions: roleFormData.permissions
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création du rôle');
      }

      const result = await response.json();
      console.log('✅ Rôle créé avec succès:', result);

      alert(`Rôle "${roleFormData.name}" créé avec succès !`);
      
      setShowCreateRoleModal(false);
      setRoleFormData({ name: '', description: '', permissions: [] });
      
      // Recharger toutes les données
      console.log('🔄 Actualisation des données...');
      await Promise.all([
        fetchRoles(),
        fetchUsers(),
        fetchAvailablePermissions() // Recharger aussi les permissions
      ]);
      console.log('✅ Données actualisées');
      
    } catch (error) {
      console.error('❌ Erreur création rôle:', error);
      alert(`Erreur lors de la création du rôle: ${error.message}`);
    } finally {
      setCreateLoading(false);
    }
  }, [roleFormData, fetchRoles, fetchAvailablePermissions]);

  const handlePermissionToggle = useCallback((permission) => {
    setRoleFormData(prevData => {
      const newPermissions = prevData.permissions.includes(permission)
        ? prevData.permissions.filter(p => p !== permission)
        : [...prevData.permissions, permission];
      
      return {
        ...prevData,
        permissions: newPermissions
      };
    });
  }, []);

  const updateRoleField = useCallback((field, value) => {
    setRoleFormData(prevData => ({
      ...prevData,
      [field]: value
    }));
  }, []);

  const resetRoleForm = useCallback(() => {
    setRoleFormData({ name: '', description: '', permissions: [] });
  }, []);

  // EFFET MODIFIÉ : Charger les permissions en plus des autres données
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log('🚀 Chargement initial des données...');
        await Promise.all([
          fetchUsers(),
          fetchRoles(),
          fetchAvailablePermissions() // Ajout du chargement des permissions
        ]);
        console.log('✅ Chargement initial terminé');
      } catch (err) {
        setError('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchRoles, fetchAvailablePermissions]);

  useEffect(() => {
    if (selectedUser) {
      fetchUserDetails(selectedUser);
    }
  }, [selectedUser]);

  /**
   * MODAL MODIFIÉ : Utiliser les permissions dynamiques avec groupement par catégorie
   */
  const CreateRoleModal = () => {
    if (!showCreateRoleModal) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <Plus className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Créer un nouveau rôle
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Définissez un nouveau rôle RBAC avec ses permissions ({availablePermissions.length} disponibles)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCreateRoleModal(false);
                  resetRoleForm();
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); handleCreateRole(); }}>
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <label htmlFor="role-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nom du rôle *
                  </label>
                  <input
                    id="role-name"
                    type="text"
                    value={roleFormData.name}
                    onChange={(e) => updateRoleField('name', e.target.value)}
                    placeholder="Ex: Gestionnaire de projet"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                    autoComplete="off"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Sera converti en: {roleFormData.name ? roleFormData.name.toLowerCase().replace(/\s+/g, '_') : 'nom_du_role'}
                  </p>
                </div>

                <div>
                  <label htmlFor="role-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description *
                  </label>
                  <textarea
                    id="role-description"
                    value={roleFormData.description}
                    onChange={(e) => updateRoleField('description', e.target.value)}
                    placeholder="Décrivez les responsabilités de ce rôle..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white resize-none"
                    autoComplete="off"
                  />
                </div>

                {/* SECTION PERMISSIONS AMÉLIORÉE */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Permissions * ({roleFormData.permissions.length} sélectionnées sur {availablePermissions.length})
                  </label>
                  
                  {permissionsLoading ? (
                    <div className="flex items-center justify-center p-8">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                      <span className="ml-2 text-gray-600 dark:text-gray-400">Chargement des permissions...</span>
                    </div>
                  ) : (
                    <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 max-h-80 overflow-y-auto">
                      {getPermissionsByCategory.length > 0 ? (
                        <div className="space-y-4">
                          {getPermissionsByCategory.map(([categoryKey, category]) => (
                            <div key={categoryKey}>
                              <h4 className="font-medium text-gray-900 dark:text-white mb-2 text-sm">
                                {category.label} ({category.permissions.length})
                              </h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-4">
                                {category.permissions.map((permission) => (
                                  <label
                                    key={permission}
                                    className="flex items-center p-2 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg cursor-pointer transition-colors"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={roleFormData.permissions.includes(permission)}
                                      onChange={() => handlePermissionToggle(permission)}
                                      className="mr-3 text-blue-600 focus:ring-blue-500 rounded"
                                    />
                                    <div>
                                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        {permission}
                                      </div>
                                      <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {permission.split(':')[1]} sur {permission.split(':')[0]}
                                      </div>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                          Aucune permission disponible
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {roleFormData.permissions.length > 0 && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Permissions sélectionnées ({roleFormData.permissions.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {roleFormData.permissions.map((permission) => (
                        <span
                          key={permission}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-800/50 text-blue-800 dark:text-blue-200 rounded text-xs font-medium"
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700">
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={createLoading || !roleFormData.name.trim() || !roleFormData.description.trim() || roleFormData.permissions.length === 0}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold"
                >
                  {createLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Shield className="w-5 h-5" />
                  )}
                  {createLoading ? 'Création...' : 'Créer le rôle'}
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateRoleModal(false);
                    resetRoleForm();
                  }}
                  disabled={createLoading}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 font-semibold"
                >
                  Annuler
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // [Reste du code identique - RBACContent, ACLContent, etc.]
  
  const tabs = [
    {
      id: 'rbac',
      name: 'RBAC',
      icon: Shield,
      description: 'Contrôle d\'accès basé sur les rôles'
    },
    {
      id: 'acl',
      name: 'ACL',
      icon: Lock,
      description: 'Listes de contrôle d\'accès'
    },
    {
      id: 'unix',
      name: 'Autorisations Unix',
      icon: Terminal,
      description: 'Permissions système traditionnelles'
    }
  ];

  // [RBACContent reste identique]
  const RBACContent = () => {
    // ... code identique au précédent
    const categories = [
      { value: 'all', label: 'Tous les rôles', icon: Shield },
      { value: 'system', label: 'Système', icon: Server },
      { value: 'management', label: 'Gestion', icon: Users },
      { value: 'files', label: 'Fichiers', icon: Folder },
      { value: 'operations', label: 'Opérations', icon: Settings },
      { value: 'basic', label: 'Basique', icon: User }
    ];

    const filteredRoles = roles.filter(role => {
      const categoryMatch = filterCategory === 'all' || role.category === filterCategory;
      const searchMatch = searchTerm === '' || 
        role.display.toLowerCase().includes(searchTerm.toLowerCase()) ||
        role.name.toLowerCase().includes(searchTerm.toLowerCase());
      return categoryMatch && searchMatch;
    });

    const currentUser = users.find(u => u.username === selectedUser);
    const currentUserRoles = currentUser?.currentRoles || [];

    const handleRoleToggle = (roleName) => {
      setSelectedRoles(prev => 
        prev.includes(roleName) 
          ? prev.filter(r => r !== roleName)
          : [...prev, roleName]
      );
    };

    const handleSubmit = async () => {
      if (!selectedUser || selectedRoles.length === 0) {
        alert('Veuillez sélectionner un utilisateur et au moins un rôle');
        return;
      }

      setLoading(true);
      try {
        for (const roleName of selectedRoles) {
          const response = await fetch(`http://localhost:5000/api/rbac/users/${selectedUser}/roles`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-Test-User': 'sami'
            },
            body: JSON.stringify({ role: roleName })
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `Erreur lors de l'assignation du rôle ${roleName}`);
          }
        }

        alert(`Rôles attribués à ${selectedUser} avec succès !`);
        setSelectedRoles([]);
        await fetchUserDetails(selectedUser);
        await fetchUsers();
        
      } catch (error) {
        console.error('❌ Erreur attribution rôles:', error);
        alert(`Erreur lors de l'attribution des rôles: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="space-y-6">
        {/* Section Utilisateurs - identique */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="bg-gradient-to-r from-blue-400 to-purple-400 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="w-6 h-6" />
                <div>
                  <h3 className="text-lg font-semibold">Utilisateurs Système ({users.length})</h3>
                  <p className="text-blue-100 text-sm">UID ≥ 1000</p>
                </div>
              </div>
              
              <div className="flex-1 max-w-md ml-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher un utilisateur..."
                    className="w-full pl-10 pr-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg border border-white/30 focus:ring-2 focus:ring-white/50 focus:border-white/50 text-white placeholder-blue-200 text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
              {users
                .filter(user => 
                  searchTerm === '' || 
                  user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  user.fullName.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map(user => (
                <div
                  key={user.username}
                  onClick={() => setSelectedUser(user.username)}
                  className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
                    selectedUser === user.username 
                      ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 shadow-md' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 bg-white dark:bg-gray-800/50'
                  }`}
                >
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-lg font-bold text-white mx-auto mb-2">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <h4 className="font-medium text-gray-900 dark:text-white text-xs truncate">
                        {user.username}
                      </h4>
                      {user.isAdmin && <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />}
                      {user.hasRbacRoles && <Zap className="w-3 h-3 text-blue-500 flex-shrink-0" />}
                    </div>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                      UID: {user.uid}
                    </p>
                    
                    <p className="text-xs text-gray-600 dark:text-gray-300 font-medium truncate">
                      {user.fullName}
                    </p>
                    
                    {user.rolesCount > 0 && (
                      <div className="mt-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium">
                        {user.rolesCount} rôle{user.rolesCount > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedUser && currentUser && (
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {currentUser.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{currentUser.fullName}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">@{currentUser.username} • UID: {currentUser.uid}</p>
                  </div>
                  <div className="ml-auto">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      currentUser.status === 'Actif' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                    }`}>
                      {currentUser.status}
                    </span>
                  </div>
                </div>

                {currentUserRoles.length > 0 && (
                  <div>
                    <h5 className="font-medium text-gray-900 dark:text-white mb-2 text-sm">
                      Rôles RBAC actuels ({currentUserRoles.length})
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {currentUserRoles.map(roleName => {
                        const role = roles.find(r => r.name === roleName);
                        return (
                          <span
                            key={roleName}
                            className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-xs font-medium flex items-center gap-1"
                          >
                            <Shield className="w-3 h-3" />
                            {role?.display?.split(' - ')[0] || roleName.replace('_', ' ')}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Section Rôles - identique sauf le bouton */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Rôles Disponibles
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                  {filteredRoles.length} rôles • Sélectionnez pour attribuer à {selectedUser || 'un utilisateur'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    resetRoleForm();
                    setShowCreateRoleModal(true);
                  }}
                  disabled={permissionsLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 font-medium shadow-sm disabled:opacity-50"
                >
                  {permissionsLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Nouveau rôle
                </button>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {selectedUser ? (
            <div className="p-4">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredRoles.map(role => {
                  const isCurrentRole = currentUserRoles.includes(role.name);
                  const isSelected = selectedRoles.includes(role.name);
                  
                  return (
                    <div
                      key={role.name}
                      className={`group p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-md ${
                        isCurrentRole
                          ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20 shadow-sm'
                          : isSelected
                            ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 shadow-md'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800/50'
                      }`}
                      onClick={() => !isCurrentRole && handleRoleToggle(role.name)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isCurrentRole ? 'bg-blue-500' : isSelected ? 'bg-blue-400' : 'bg-gray-200 dark:bg-gray-700 group-hover:bg-gray-300'
                        } transition-colors`}>
                          <Shield className={`w-4 h-4 ${
                            isCurrentRole || isSelected ? 'text-white' : 'text-gray-600 dark:text-gray-300'
                          }`} />
                        </div>
                        
                        <div className="ml-2">
                          {isCurrentRole ? (
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <UserCheck className="w-3 h-3 text-white" />
                            </div>
                          ) : isSelected ? (
                            <div className="w-5 h-5 bg-blue-400 rounded-full flex items-center justify-center">
                              <Minus className="w-3 h-3 text-white" />
                            </div>
                          ) : (
                            <div className="w-5 h-5 border-2 border-gray-300 rounded-full flex items-center justify-center group-hover:border-blue-400 transition-colors">
                              <Plus className="w-3 h-3 text-gray-400 group-hover:text-blue-400" />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                            {role.display?.split(' - ')[0] || role.name.replace('_', ' ')}
                          </h4>
                          {isCurrentRole && (
                            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full">
                              Actuel
                            </span>
                          )}
                        </div>
                        
                        <p className="text-gray-600 dark:text-gray-400 text-xs mb-2 line-clamp-2">
                          {role.display?.split(' - ')[1] || role.description}
                        </p>
                        
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                            <Key className="w-3 h-3" />
                            {role.permissionCount} permissions
                          </span>
                          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300 font-medium">
                            {role.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedRoles.length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    Attribution de rôles à {selectedUser} ({selectedRoles.length})
                  </h4>
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    {selectedRoles.map(roleName => {
                      const role = roles.find(r => r.name === roleName);
                      return (
                        <span
                          key={roleName}
                          className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm font-medium"
                        >
                          {role?.display?.split(' - ')[0] || roleName.replace('_', ' ')}
                        </span>
                      );
                    })}
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Shield className="w-4 h-4" />
                      )}
                      {loading ? 'Attribution...' : 'Attribuer les rôles'}
                    </button>
                    
                    <button
                      onClick={() => setSelectedRoles([])}
                      disabled={loading}
                      className="px-4 py-2 border border-gray-300 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 font-medium"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Sélectionnez un utilisateur
              </h3>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Choisissez un utilisateur système ci-dessus pour voir et modifier ses rôles RBAC
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  /**
     * Composant ACL - Gestion des listes de contrôle d'accès
     * Interface pour la configuration des permissions ACL avancées
     */
    const ACLContent = () => {
      const [selectedPath, setSelectedPath] = useState('');
      const [aclEntries, setAclEntries] = useState([]);
  
      return (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Panneau de configuration ACL */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Configuration ACL
            </h3>
            
            <div className="space-y-4">
              {/* Sélection du chemin */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Chemin du fichier/dossier
                </label>
                <input
                  type="text"
                  value={selectedPath}
                  onChange={(e) => setSelectedPath(e.target.value)}
                  placeholder="/srv/webapp/config"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              {/* Sélection utilisateur/groupe */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Utilisateur/Groupe
                </label>
                <select className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white">
                  <option value="">-- Sélectionner --</option>
                  <option value="user:alice">Utilisateur: alice</option>
                  <option value="user:bob">Utilisateur: bob</option>
                  <option value="group:developers">Groupe: developers</option>
                </select>
              </div>
              
              {/* Sélection des permissions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Permissions
                </label>
                <div className="flex gap-2">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    Lecture (r)
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    Écriture (w)
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    Exécution (x)
                  </label>
                </div>
              </div>
              
              <button className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Appliquer ACL
              </button>
            </div>
          </div>
          
          {/* Panneau des ACL existantes */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              ACL Existantes
            </h3>
            
            <div className="space-y-3">
              {/* Exemple d'ACL configurées */}
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="font-medium text-sm">/srv/webapp/config</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  user:alice:rw-, user:bob:r--
                </div>
              </div>
              
              <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="font-medium text-sm">/srv/webapp/src</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  group:developers:rwx
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    };
  
    /**
     * Composant Autorisations Unix - Gestion des permissions traditionnelles
     * Interface pour modifier les permissions Unix classiques (chmod, chown)
     */
    const UnixPermissionsContent = () => {
      const [selectedFile, setSelectedFile] = useState('');
  
      return (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Panneau de modification des permissions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <Terminal className="w-5 h-5" />
              Modifier Permissions Unix
            </h3>
            
            <div className="space-y-4">
              {/* Sélection du fichier */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Chemin du fichier
                </label>
                <input
                  type="text"
                  value={selectedFile}
                  onChange={(e) => setSelectedFile(e.target.value)}
                  placeholder="/home/user/document.txt"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              {/* Grille des permissions (Propriétaire, Groupe, Autres) */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Propriétaire
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Lecture (r)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Écriture (w)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Exécution (x)
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Groupe
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Lecture (r)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Écriture (w)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Exécution (x)
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Autres
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Lecture (r)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Écriture (w)
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      Exécution (x)
                    </label>
                  </div>
                </div>
              </div>
              
              {/* Configuration du propriétaire et groupe */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Propriétaire
                  </label>
                  <input
                    type="text"
                    placeholder="alice"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Groupe
                  </label>
                  <input
                    type="text"
                    placeholder="webapp"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>
              </div>
              
              <button className="w-full px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                Appliquer Permissions
              </button>
            </div>
          </div>
          
          {/* Panneau d'aperçu des permissions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              Aperçu Permissions
            </h3>
            
            <div className="space-y-4">
              {/* Affichage des modes numériques et symboliques */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="font-mono text-sm">
                  Mode numérique: <span className="font-bold">755</span>
                </div>
                <div className="font-mono text-sm mt-1">
                  Mode symbolique: <span className="font-bold">rwxr-xr-x</span>
                </div>
              </div>
              
              {/* Explication des permissions */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <h4 className="font-medium mb-2">Signification :</h4>
                <ul className="space-y-1">
                  <li>• <span className="font-mono">rwx</span> - Propriétaire : lecture, écriture, exécution</li>
                  <li>• <span className="font-mono">r-x</span> - Groupe : lecture, exécution</li>
                  <li>• <span className="font-mono">r-x</span> - Autres : lecture, exécution</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    };

  // [États de chargement et d'erreur identiques]
  if (loading && users.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-6 h-6 text-gray-600 dark:text-gray-400 animate-spin" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Chargement des données
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Récupération des utilisateurs, rôles et permissions...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-xl flex items-center justify-center mx-auto mb-4">
            <X className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 text-center">
            Erreur de chargement
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
            {error}
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => window.location.reload()}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Recharger
            </button>
            <button
              onClick={() => {setError(null); fetchUsers(); fetchRoles(); fetchAvailablePermissions();}}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
            >
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <CreateRoleModal />
      
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
              <Key className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Gestion des Permissions
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Contrôle d'accès complet et moderne • {availablePermissions.length} permissions disponibles
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
          <nav className="flex justify-center space-x-16">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-6 border-b-2 font-medium text-sm transition-colors duration-200 min-w-[200px] ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5" />
                      <span className="font-semibold">{tab.name}</span>
                    </div>
                    <p className="text-xs opacity-75 text-center">
                      {tab.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          {activeTab === 'rbac' && <RBACContent />}
          {activeTab === 'acl' && <ACLContent />}
          {activeTab === 'unix' && <UnixPermissionsContent />}
        </div>
      </div>
    </div>
  );
};

export default PermissionsContent;
