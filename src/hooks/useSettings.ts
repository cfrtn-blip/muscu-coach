import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';

// Lecture réactive des paramètres — jamais d'écriture ici (interdit dans un
// contexte liveQuery par Dexie). Les paramètres sont initialisés une fois au
// démarrage de l'application (voir main.tsx), donc ils existent toujours ici.
export function useSettings() {
  return useLiveQuery(() => db.settings.get('settings'));
}
