import React, { useState } from 'react';
import { LogIn, Lock, User, AlertCircle, Shield, Zap, Globe } from 'lucide-react';

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/auth/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password
        })
      });

      const data = await response.json();
      console.log('Réponse auth:', data);

      if (response.ok && data.success) {
        if (typeof window !== 'undefined') {
          window.localStorage?.setItem('authToken', data.token || 'authenticated');
          window.localStorage?.setItem('user', JSON.stringify({
            username: credentials.username,
            isAdmin: data.is_admin,
            loginTime: new Date().toISOString()
          }));
        }
        
        console.log('Connexion réussie, redirection...');
        
        if (typeof window !== 'undefined' && window.location) {
          window.location.href = '/';
        }
      } else {
        setError(data.message || 'Identifiants invalides');
      }
    } catch (err) {
      console.error('Erreur auth:', err);
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden">
      {/* Partie gauche - Hero Section Apple-style */}
      <div className="hidden lg:flex lg:w-3/5 relative bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 overflow-hidden">
        {/* Arrière-plan avec formes géométriques subtiles */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-400 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-cyan-400 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative z-10 flex flex-col justify-center px-12 py-8 max-w-2xl h-full">
          {/* Titre principal */}
          <div className="mb-10">
            <h1 className="text-5xl font-bold text-white mb-4 tracking-tight leading-tight">
              RootEase
              <br />
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Linux
              </span>
            </h1>
            <p className="text-xl text-slate-300 font-light leading-relaxed">
              Gérez vos utilisateurs système avec simplicité et élégance
            </p>
          </div>

          {/* Features avec design Apple */}
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Sécurité renforcée</h3>
                <p className="text-slate-400 font-light text-sm leading-relaxed">
                  Authentification système intégrée avec des protocoles de sécurité avancés
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Performance optimale</h3>
                <p className="text-slate-400 font-light text-sm leading-relaxed">
                  Interface moderne et réactive pour une gestion efficace en temps réel
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/10">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Contrôle centralisé</h3>
                <p className="text-slate-400 font-light text-sm leading-relaxed">
                  Une plateforme unique pour administrer tous vos utilisateurs système
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Partie droite - Formulaire Apple-style */}
      <div className="w-full lg:w-2/5 flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-6 py-8">
        <div className="w-full max-w-md">
          {/* En-tête du formulaire */}
          <div className="text-center mb-8">
            <div className="lg:hidden inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-6">
              <User className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 tracking-tight">
              Connexion
            </h2>
            <p className="text-base text-gray-500 dark:text-gray-400 font-light">
              Accédez à votre espace d'administration
            </p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-red-100 dark:bg-red-800/30 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-red-800 dark:text-red-300 text-sm mb-0.5">Erreur de connexion</h4>
                  <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Formulaire */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border border-gray-200 dark:border-gray-700 backdrop-blur-sm">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Nom d'utilisateur
                </label>
                <div className="relative group">
                  <input
                    type="text"
                    value={credentials.username}
                    onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                    className="w-full h-12 px-5 pl-12 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-0 focus:border-blue-600 dark:text-white placeholder-gray-400 text-sm font-medium transition-all duration-300 group-hover:border-gray-300"
                    placeholder="Votre nom d'utilisateur"
                    required
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-gray-300 dark:bg-gray-500 rounded-lg flex items-center justify-center transition-colors duration-300 group-focus-within:bg-blue-600">
                    <User className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Mot de passe
                </label>
                <div className="relative group">
                  <input
                    type="password"
                    value={credentials.password}
                    onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                    className="w-full h-12 px-5 pl-12 bg-gray-50 dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-0 focus:border-blue-600 dark:text-white placeholder-gray-400 text-sm font-medium transition-all duration-300 group-hover:border-gray-300"
                    placeholder="Votre mot de passe"
                    required
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-6 h-6 bg-gray-300 dark:bg-gray-500 rounded-lg flex items-center justify-center transition-colors duration-300 group-focus-within:bg-blue-500">
                    <Lock className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Se connecter
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">
              Administration système sécurisée
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;