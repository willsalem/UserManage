import React from "react";
import Logs from './Logs';
import Console from './Console';
import UserList from './UserList';
import UserManagementContent from "./UserManagementContent";
import GroupManagementContent from "./GroupManagementContent";
import AnsibleContent from "./AnsibleContent";
import AutomationContent from "./AutomationContent"; // Ajout de l'import
import ScheduledTasksContent from "./ScheduledTasksContent";
import PermissionsContent from "./permissions";


// Ce composant ne doit contenir que la logique de routage des vues
const Content = ({ view }) => {
  if (view === "ajouter_utilisateur") return <UserManagementContent view="creer_utilisateur" />;
  if (view === "ajouter_groupe") return <GroupManagementContent view="creer_groupe" />;
  if (view === "logs") return <Logs />;
  if (view === "console") return <Console />;
  if (view === "accueil" || view === null) return <UserList />;
  if (view === "permissions") return <PermissionsContent />;
  if (view === "automation") return <AutomationContent />; // Ajout de la route automation
  if (view === "scheduled_tasks") return <ScheduledTasksContent />;
  if (["creer_groupe", "modifier_groupe", "supprimer_groupe"].includes(view)) {
    return <GroupManagementContent view={view} />;
  }
  if (
    [
      "creer_utilisateur",
      "modifier_utilisateur",
      "supprimer_utilisateur",
      "ajouter_groupe_utilisateur",
      "attribution_roles",
      "definir_permissions"
    ].includes(view)
  ) {
    return <UserManagementContent view={view} />;
  };
  if (view === "ansible") return <AnsibleContent />;
  // Vue par défaut si rien ne correspond
  return (
    <div className="border border-dashed border-gray-400 dark:border-gray-600 p-6 rounded text-center">
      <span className="text-gray-500 dark:text-gray-400">Sélectionnez une action dans le menu latéral.</span>
    </div>
  );
};

export default Content;
