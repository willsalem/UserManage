import React, { useState } from "react";
import { 
  Home, 
  Plus, 
  Edit, 
  SortAsc, 
  FileText, 
  Terminal,
  User,
  Users,
  AlignLeft,
  Calendar,
  UserPlus,
  UserCog,
  ChevronDown,
  ChevronRight,
  UserMinus,
  Shield,
  Key,
  Settings,
  Trash2,
  UserCheck,
  Play
} from "lucide-react";

const Sidebar = ({ setView }) => {
  const [openMenu, setOpenMenu] = useState(null);

  const toggleMenu = (menu) => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  // Générateur de sous-menus avec style unifié
  const renderSubMenu = (items) =>
    items.map(({ label, view, icon: Icon }) => (
      <button
        key={view}
        onClick={() => setView(view)}
        className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-sm 
          text-gray-600 dark:text-gray-300 rounded-lg 
          hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 
          dark:hover:from-blue-900/20 dark:hover:to-indigo-900/20
          hover:text-blue-700 dark:hover:text-blue-300
          transition-all duration-300 transform hover:translate-x-2 hover:scale-[1.02]
          border border-transparent hover:border-blue-200/50 dark:hover:border-blue-700/50
          group"
      >
        {Icon && (
          <div className="p-1 rounded-md bg-gray-100 dark:bg-gray-700 group-hover:bg-blue-100 dark:group-hover:bg-blue-800/30 transition-colors duration-300">
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
        <span className="font-medium">{label}</span>
      </button>
    ));

  const menuItems = [
    {
      id: "accueil",
      label: "Accueil",
      icon: Home,
      action: () => setView("accueil"),
      isActive: false
    },
    {
      id: "user",
      label: "Utilisateur",
      icon: User,
      hasSubmenu: true,
      submenu: [
        { label: "Créer un utilisateur", view: "creer_utilisateur", icon: UserPlus },
        { label: "Modifier", view: "modifier_utilisateur", icon: Edit },
        { label: "Supprimer", view: "supprimer_utilisateur", icon: UserMinus },
        { label: "Ajouter à un groupe", view: "ajouter_groupe_utilisateur", icon: UserCheck },
        { label: "Attribution de rôles", view: "attribution_roles", icon: Shield },
        { label: "Définir permissions", view: "definir_permissions", icon: Key },
      ]
    },
    {
      id: "group",
      label: "Groupe",
      icon: Users,
      hasSubmenu: true,
      submenu: [
        { label: "Créer un groupe", view: "creer_groupe", icon: Plus },
        { label: "Modifier", view: "modifier_groupe", icon: Settings },
        { label: "Supprimer", view: "supprimer_groupe", icon: Trash2 },
      ]
    },
    {
      id: "permissions",
      label: "Permissions", 
      icon: Key,
      action: () => setView("permissions")
   },
    {
      id: "logs",
      label: "Logs",
      icon: FileText,
      action: () => setView("logs")
    },
    {
      id: "console",
      label: "Console",
      icon: Terminal,
      action: () => setView("console")
    },
    {
      id: "ansible",
      label: "Ansible",
      icon: Play,
      action: () => setView("ansible")
    },
      {
    id: "automation",
    label: "Automatisation",
    icon: Calendar,
    hasSubmenu: true,
    submenu: [
      { label: "Planifier des tâches", view: "automation", icon: Plus },
      { label: "Tâches planifiées", view: "scheduled_tasks", icon: AlignLeft }
    ]
  }
  ];

  return (
    <aside className="w-72 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-xl">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 text-white shadow-lg">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              User Manager
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Administration avancée
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-3 overflow-y-auto h-full">
        {menuItems.map((item) => (
          <div key={item.id} className="space-y-2">
            <button
              onClick={item.hasSubmenu ? () => toggleMenu(item.id) : item.action}
              className={`flex items-center justify-between w-full text-left px-4 py-3.5 
                ${item.id === "accueil" 
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg border-blue-500" 
                  : `text-gray-700 dark:text-gray-300 
                     ${(item.id === "user" || item.id === "group") 
                       ? "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-200 dark:border-emerald-700 hover:from-emerald-100 hover:to-teal-100 dark:hover:from-emerald-800/30 dark:hover:to-teal-800/30" 
                       : "hover:bg-gradient-to-r hover:from-gray-50 hover:to-slate-50 dark:hover:from-gray-800/50 dark:hover:to-slate-800/50"
                     }`
                }
                rounded-xl transition-all duration-300 transform hover:scale-[1.02]
                focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2
                border ${item.id === "accueil" ? "border-blue-600" : "border-gray-200 dark:border-gray-700"}
                shadow-sm hover:shadow-md`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg transition-all duration-300 ${
                  item.id === "accueil" 
                    ? "bg-white/20" 
                    : (item.id === "user" || item.id === "group")
                      ? "bg-emerald-200/50 dark:bg-emerald-700/30"
                      : "bg-gray-100 dark:bg-gray-700"
                }`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-semibold">{item.label}</span>
              </div>
              {item.hasSubmenu && (
                <div className="transition-transform duration-300">
                  {openMenu === item.id ? 
                    <ChevronDown className="w-4 h-4" /> : 
                    <ChevronRight className="w-4 h-4" />
                  }
                </div>
              )}
            </button>

            {/* Submenu */}
            {item.hasSubmenu && openMenu === item.id && (
              <div className="ml-2 mt-2 space-y-1 animate-in slide-in-from-top-2 duration-300 
                border-l-2 border-gradient-to-b from-blue-300 to-indigo-300 dark:from-blue-600 dark:to-indigo-600 
                pl-4 bg-gradient-to-r from-gray-50/50 to-white dark:from-gray-800/30 dark:to-gray-900/30
                rounded-r-xl py-2">
                {renderSubMenu(item.submenu)}
              </div>
            )}
          </div>
        ))}

        {/* Divider */}
        <div className="border-t border-gradient-to-r from-transparent via-gray-300 to-transparent dark:via-gray-600 my-6"></div>

        {/* Footer Info */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 
          border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 
              flex items-center justify-center text-white text-sm font-bold shadow-md">
              A
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">Administrateur</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Session active</p>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span className="font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md">v2.1.0</span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-sm"></div>
              <span className="font-medium">En ligne</span>
            </div>
          </div>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;