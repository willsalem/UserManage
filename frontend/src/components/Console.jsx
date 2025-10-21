import React, { useState, useRef, useEffect } from "react";
import { 
  Terminal, 
  Play, 
  Trash2, 
  Download, 
  Copy, 
  Settings,
  Clock,
  User,
  ChevronRight,
  Maximize2,
  Minimize2,
  Power,
  RefreshCw,
  Wifi,
  WifiOff
} from "lucide-react";
import { io } from 'socket.io-client';

const Console = () => {
  // États de base
  const [command, setCommand] = useState("");
  const [output, setOutput] = useState([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isMaximized, setIsMaximized] = useState(false);
  
  // États pour la session terminal
  const [sessionId, setSessionId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [terminalReady, setTerminalReady] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // disconnected, connecting, connected
  
  // États pour les sessions actives
  const [activeSessions, setActiveSessions] = useState([]);
  const [currentUser] = useState('admin'); // À remplacer par l'utilisateur authentifié
  
  // Refs
  const terminalRef = useRef(null);
  const inputRef = useRef(null);
  const socketRef = useRef(null);

  // Initialisation de la connexion WebSocket
  useEffect(() => {
    initializeWebSocket();
    loadActiveSessions();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const initializeWebSocket = () => {
    setConnectionStatus('connecting');
    
    // Connexion au serveur WebSocket
    socketRef.current = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });

    // Événements de connexion
    socketRef.current.on('connect', () => {
      console.log('WebSocket connecté');
      setIsConnected(true);
      setConnectionStatus('connected');
    });

    socketRef.current.on('disconnect', () => {
      console.log('WebSocket déconnecté');
      setIsConnected(false);
      setConnectionStatus('disconnected');
      setTerminalReady(false);
    });

    // Événements de terminal
    socketRef.current.on('terminal_started', (data) => {
      if (data.success) {
        setSessionId(data.session_id);
        setTerminalReady(true);
        addToOutput(`Terminal session ${data.session_id} started successfully`, 'system');
        loadActiveSessions();
      } else {
        addToOutput(`Failed to start terminal: ${data.error}`, 'error');
      }
    });

    socketRef.current.on('terminal_reconnected', (data) => {
      if (data.success) {
        setSessionId(data.session_id);
        setTerminalReady(true);
        addToOutput(`Reconnected to existing session ${data.session_id}`, 'system');
        loadActiveSessions();
      }
    });

    socketRef.current.on('terminal_output', (data) => {
      if (data.session_id === sessionId) {
        addToOutput(data.output, 'output');
      }
    });

    socketRef.current.on('terminal_error', (data) => {
      addToOutput(`Terminal Error: ${data.error}`, 'error');
      setIsExecuting(false);
    });

    socketRef.current.on('console_joined', (data) => {
      console.log('Joined console room:', data.session_id);
    });

    // Gestion des erreurs de connexion
    socketRef.current.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      setConnectionStatus('disconnected');
      setIsConnected(false);
    });
  };

  // Auto-focus sur l'input au chargement
  useEffect(() => {
    if (inputRef.current && terminalReady) {
      inputRef.current.focus();
    }
  }, [terminalReady]);

  // Scroll automatique vers le bas
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  // Charger les sessions actives depuis l'API
  const loadActiveSessions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/console/sessions');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setActiveSessions(data.sessions);
        }
      }
    } catch (error) {
      console.error('Error loading active sessions:', error);
    }
  };

  // Démarrer une nouvelle session terminal
  const startTerminalSession = () => {
    if (!isConnected) {
      addToOutput('Not connected to server. Please check your connection.', 'error');
      return;
    }

    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    socketRef.current.emit('start_terminal', {
      session_id: newSessionId,
      user_id: currentUser
    });

    // Rejoindre la room de la session
    socketRef.current.emit('join_console', {
      session_id: newSessionId
    });
  };

  // Se connecter à une session existante
  const connectToSession = (existingSessionId) => {
    if (!isConnected) return;

    socketRef.current.emit('start_terminal', {
      session_id: existingSessionId,
      user_id: currentUser
    });

    socketRef.current.emit('join_console', {
      session_id: existingSessionId
    });
  };

  // Ajouter du contenu à l'output
  const addToOutput = (content, type = 'output') => {
    const timestamp = new Date().toLocaleTimeString();
    setOutput(prev => [...prev, { 
      type, 
      content, 
      timestamp,
      id: Date.now() + Math.random()
    }]);
  };

  // Exécuter une commande via le terminal interactif
  const handleExecuteTerminal = () => {
    if (!command.trim() || !terminalReady || !sessionId) return;

    setIsExecuting(true);

    // Ajouter à l'historique
    const newHistory = [...history, command];
    setHistory(newHistory);
    setHistoryIndex(-1);

    // Envoyer la commande au terminal
    socketRef.current.emit('terminal_input', {
      session_id: sessionId,
      command: command + '\n'
    });

    setCommand("");
    
    // Reset du statut d'exécution après un délai
    setTimeout(() => setIsExecuting(false), 1000);
  };

  // Exécuter une commande directe via l'API REST
  const handleExecuteDirect = async () => {
    if (!command.trim()) return;

    setIsExecuting(true);

    // Ajouter à l'historique
    const newHistory = [...history, command];
    setHistory(newHistory);
    setHistoryIndex(-1);

    // Afficher la commande
    addToOutput(`$ ${command}`, 'command');

    try {
      const response = await fetch('http://localhost:5000/api/console/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          command: command,
          timeout: 30,
          cwd: '/home/user'
        })
      });

      const data = await response.json();

      if (data.success) {
        // Afficher stdout
        if (data.stdout) {
          addToOutput(data.stdout, 'output');
        }
        
        // Afficher stderr si présent
        if (data.stderr) {
          addToOutput(data.stderr, 'error');
        }

        // Afficher des infos sur l'exécution
        if (data.returncode !== 0) {
          addToOutput(`Command exited with code: ${data.returncode}`, 'error');
        }

        addToOutput(`Execution time: ${data.execution_time.toFixed(2)}s`, 'system');
      } else {
        addToOutput(`Error: ${data.error}`, 'error');
      }
    } catch (error) {
      addToOutput(`Network Error: ${error.message}`, 'error');
    }

    setCommand("");
    setIsExecuting(false);
  };

  // Gestion des événements clavier
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.ctrlKey) {
        handleExecuteDirect(); // Ctrl+Enter pour exécution directe
      } else {
        terminalReady ? handleExecuteTerminal() : handleExecuteDirect();
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCommand(history[newIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= history.length) {
          setHistoryIndex(-1);
          setCommand("");
        } else {
          setHistoryIndex(newIndex);
          setCommand(history[newIndex]);
        }
      }
    }
  };

  // Vider la console
  const handleClear = () => {
    setOutput([]);
  };

  // Terminer la session courante
  const terminateCurrentSession = async () => {
    if (!sessionId) return;

    try {
      const response = await fetch(`http://localhost:5000/api/console/session/${sessionId}/kill`, {
        method: 'POST'
      });

      if (response.ok) {
        setSessionId(null);
        setTerminalReady(false);
        addToOutput('Terminal session terminated', 'system');
        loadActiveSessions();
      }
    } catch (error) {
      console.error('Error terminating session:', error);
    }
  };

  // Télécharger les logs
  const handleDownload = () => {
    const content = output.map(item => 
      `[${item.timestamp}] ${item.type.toUpperCase()}: ${item.content}`
    ).join("\n");
    
    const blob = new Blob([content], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `console-session-${sessionId || 'direct'}-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Copier le contenu
  const handleCopy = async () => {
    const content = output.map(item => item.content).join("\n");
    try {
      await navigator.clipboard.writeText(content);
    } catch (err) {
      console.error('Error copying to clipboard:', err);
    }
  };

  // Obtenir la couleur selon le type de sortie
  const getOutputColor = (type) => {
    switch (type) {
      case 'command': return 'text-cyan-400';
      case 'output': return 'text-green-400';
      case 'error': return 'text-red-400';
      case 'system': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  // Indicateur de statut de connexion
  const getConnectionIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <Wifi className="w-4 h-4 text-green-500" />;
      case 'connecting': return <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />;
      default: return <WifiOff className="w-4 h-4 text-red-500" />;
    }
  };

  const getConnectionText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected';
      case 'connecting': return 'Connecting...';
      default: return 'Disconnected';
    }
  };

  return (
    <div className={`flex flex-col h-full ${isMaximized ? 'fixed inset-0 z-50 bg-gray-50 dark:bg-gray-900 p-4' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
            <Terminal className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Console Dynamique</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {terminalReady ? `Session: ${sessionId}` : 'Mode commandes directes'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Connection Status */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800">
            {getConnectionIcon()}
            <span className="text-sm font-medium">{getConnectionText()}</span>
          </div>

          {/* Active Sessions Count */}
          {activeSessions.length > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
              <Terminal className="w-3 h-3" />
              <span className="text-xs">{activeSessions.length}</span>
            </div>
          )}

          <button
            onClick={() => setIsMaximized(!isMaximized)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Control Panel */}
      <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg flex-shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          {!terminalReady ? (
            <button
              onClick={startTerminalSession}
              disabled={!isConnected}
              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm"
            >
              <Power className="w-4 h-4" />
              Démarrer Terminal
            </button>
          ) : (
            <button
              onClick={terminateCurrentSession}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
            >
              <Power className="w-4 h-4" />
              Arrêter Session
            </button>
          )}

          <button
            onClick={loadActiveSessions}
            disabled={!isConnected}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Actualiser
          </button>

          {!isConnected && (
            <button
              onClick={initializeWebSocket}
              className="flex items-center gap-2 px-3 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
            >
              <Wifi className="w-4 h-4" />
              Reconnecter
            </button>
          )}

          {/* Mode d'exécution */}
          <div className="ml-auto flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <span>Mode:</span>
            <span className={`px-2 py-1 rounded ${terminalReady ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {terminalReady ? 'Terminal Interactif' : 'Commandes Directes'}
            </span>
          </div>
        </div>

        {/* Active Sessions */}
        {activeSessions.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Sessions actives:</div>
            <div className="flex gap-1 flex-wrap">
              {activeSessions.map(session => (
                <button
                  key={session.session_id}
                  onClick={() => connectToSession(session.session_id)}
                  disabled={session.session_id === sessionId}
                  className={`px-2 py-1 rounded text-xs transition-colors ${
                    session.session_id === sessionId
                      ? 'bg-green-200 text-green-800'
                      : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500'
                  }`}
                >
                  {session.session_id.split('_')[1]} ({session.commands_count} cmd)
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Terminal */}
      <div className="flex-1 bg-gray-900 rounded-xl shadow-lg overflow-hidden border border-gray-700 flex flex-col min-h-0">
        {/* Terminal Header */}
        <div className="bg-gray-800 px-4 py-2 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <span className="text-gray-300 text-sm font-medium ml-4">
              {terminalReady ? `Terminal Session ${sessionId}` : 'Direct Commands'}
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              className="p-1 rounded hover:bg-gray-700 transition-colors"
              title="Copier le contenu"
            >
              <Copy className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
            <button
              onClick={handleClear}
              className="p-1 rounded hover:bg-gray-700 transition-colors"
              title="Vider la console"
            >
              <Trash2 className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
            <button
              onClick={handleDownload}
              className="p-1 rounded hover:bg-gray-700 transition-colors"
              title="Télécharger les logs"
            >
              <Download className="w-4 h-4 text-gray-400 hover:text-white" />
            </button>
          </div>
        </div>

        {/* Terminal Content */}
        <div 
          ref={terminalRef}
          className="p-4 font-mono text-sm flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800 min-h-0"
        >
          {/* Welcome message */}
          {output.length === 0 && (
            <div className="text-green-400 mb-4">
              <div className="text-cyan-400">╭─ Console Dynamique ─╮</div>
              <div className="text-gray-400">│ Terminal connecté   │</div>
              <div className="text-cyan-400">╰─────────────────────╯</div>
              <div className="mt-2 text-yellow-400">
                💡 {terminalReady ? 'Terminal interactif prêt' : 'Mode commandes directes actif'}
              </div>
              <div className="text-green-400 mt-1">
                🔍 Enter: Exécuter | Ctrl+Enter: Commande directe | ↑/↓: Historique
              </div>
            </div>
          )}

          {/* Output */}
          {output.map((item) => (
            <div key={item.id} className="mb-1">
              <div className={`${getOutputColor(item.type)} whitespace-pre-wrap font-mono`}>
                {item.type === 'command' && <span className="text-cyan-400 mr-2">[{item.timestamp}]</span>}
                {item.content}
              </div>
            </div>
          ))}

          {/* Current prompt */}
          <div className="flex items-center mt-2">
            <span className="text-cyan-400 mr-2">
              [{new Date().toLocaleTimeString()}] {currentUser}@console:~$
            </span>
            <div className="flex-1 flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isExecuting}
                className="bg-transparent text-green-400 outline-none flex-1 font-mono"
                placeholder={isExecuting ? "Executing..." : "Type your command..."}
                autoComplete="off"
                spellCheck="false"
              />
              {isExecuting && (
                <div className="text-yellow-400 ml-2">
                  <div className="animate-spin w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-4 flex flex-wrap gap-2 justify-between items-center flex-shrink-0 text-sm text-gray-600 dark:text-gray-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Terminal className="w-4 h-4" />
            <span>Commands: {history.length}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>Output lines: {output.length}</span>
          </div>
          {terminalReady && (
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>Session: {sessionId?.split('_')[1] || 'N/A'}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs">
            {terminalReady ? 'Enter: Terminal' : 'Enter: Direct'} | Ctrl+Enter: {terminalReady ? 'Direct' : 'N/A'}
          </span>
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
        </div>
      </div>
    </div>
  );
};

export default Console;