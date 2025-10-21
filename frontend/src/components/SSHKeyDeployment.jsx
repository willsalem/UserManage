import React, { useState } from 'react';
import { Send, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SSHKeyDeployment = () => {
  const navigate = useNavigate();
  const [keyDeployed, setKeyDeployed] = useState(false);
  const [deployForm, setDeployForm] = useState({
    username: '',
    targetHost: '',
    password: '' // Nécessaire uniquement pour le déploiement initial
  });
  const [status, setStatus] = useState(null);

  const handleDeploy = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', message: 'Déploiement en cours...' });

    try {
      console.log('Sending request to:', `${API_BASE_URL}/ansible/deploy-key`); // Debug log
      
      const response = await fetch(`${API_BASE_URL}/ansible/deploy-key`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Add this if using sessions
        body: JSON.stringify({
          username: deployForm.username,
          targetHost: deployForm.targetHost,
          password: deployForm.password
        })
      });

      const data = await response.json();
      
      if (data.status === 'success') {  // Vérifie le statut retourné par le backend
        setStatus({
          type: 'success',
          message: data.message || 'Clé SSH déployée avec succès!'
        });
        setKeyDeployed(true);
      } else {
        throw new Error(data.error || 'Erreur lors du déploiement');
      }
    } catch (error) {
      console.error('Deploy error:', error); // Debug log
      setStatus({
        type: 'error',
        message: `Erreur lors du déploiement: ${error.message}`
      });
    }
  };

  const handleContinue = () => {
    navigate('/ansible-users');  // ou utilisez la route appropriée
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Configuration préalable</h2>
        
        {!keyDeployed ? (
          <>
            <p className="mb-4 text-gray-600">
              Avant de pouvoir créer des utilisateurs, vous devez déployer votre clé SSH sur les machines cibles.
            </p>
            
            <form onSubmit={handleDeploy} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Utilisateur Distant
                </label>
                <input
                  type="text"
                  value={deployForm.username}
                  onChange={(e) => setDeployForm({
                    ...deployForm,
                    username: e.target.value
                  })}
                  className="w-full p-2 border rounded"
                  placeholder="exemple: admin"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Hôte Cible
                </label>
                <input
                  type="text"
                  value={deployForm.targetHost}
                  onChange={(e) => setDeployForm({
                    ...deployForm,
                    targetHost: e.target.value
                  })}
                  className="w-full p-2 border rounded"
                  placeholder="exemple: 192.168.1.100"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Mot de passe
                  <span className="text-xs text-gray-500 ml-1">
                    (uniquement pour le déploiement initial)
                  </span>
                </label>
                <input
                  type="password"
                  value={deployForm.password}
                  onChange={(e) => setDeployForm({
                    ...deployForm,
                    password: e.target.value
                  })}
                  className="w-full p-2 border rounded"
                  required
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                <Send className="w-4 h-4" />
                Déployer la clé
              </button>
            </form>
          </>
        ) : (
          <div className="text-center py-4">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <p className="text-lg font-medium text-green-700">
              Clé SSH déployée avec succès !
            </p>
            <p className="text-gray-600 mt-2">
              Vous pouvez maintenant gérer les utilisateurs sur cette machine.
            </p>
            <button
              onClick={handleContinue}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg"
            >
              Continuer vers la gestion des utilisateurs
            </button>
          </div>
        )}

        {status && (
          <div className={`mt-4 p-4 rounded flex items-center gap-2 ${
            status.type === 'success' ? 'bg-green-50 text-green-700' :
            status.type === 'error' ? 'bg-red-50 text-red-700' :
            'bg-blue-50 text-blue-700'
          }`}>
            {status.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : status.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : null}
            {status.message}
          </div>
        )}
      </div>
    </div>
  );
};

export default SSHKeyDeployment;