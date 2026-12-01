import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Card, Screen, SectionTitle } from '../components/ui';
import { getTemplateBySessionType } from '../data/program';
import { getActiveWorkoutSession, startWorkoutSession } from '../db/queries';
import { sessionTypeMeta } from '../lib/sessionTypeMeta';
import type { SessionType } from '../types';
import { RunLogger } from './RunLogger';
import { WorkoutSessionView } from './WorkoutSessionView';

interface Props {
  pendingStart: SessionType | null;
  onPendingConsumed: () => void;
}

const strengthTypes: Exclude<SessionType, 'course'>[] = ['push', 'pull', 'legs'];

export function TrainScreen({ pendingStart, onPendingConsumed }: Props) {
  const activeSession = useLiveQuery(() => getActiveWorkoutSession(), []);
  const [showRunLogger, setShowRunLogger] = useState(pendingStart === 'course');
  const consumedRef = useRef(false);

  useEffect(() => {
    if (consumedRef.current) return;
    if (!pendingStart) return;
    consumedRef.current = true;
    if (pendingStart === 'course') {
      setShowRunLogger(true);
      onPendingConsumed();
    } else if (activeSession === undefined) {
      // en attente du chargement de la requête — on retente au rendu suivant
      consumedRef.current = false;
    } else if (!activeSession) {
      void startWorkoutSession(pendingStart).then(() => onPendingConsumed());
    } else {
      onPendingConsumed();
    }
  }, [pendingStart, activeSession, onPendingConsumed]);

  if (activeSession === undefined) return null;

  if (activeSession) {
    return <WorkoutSessionView session={activeSession} onFinished={() => setShowRunLogger(false)} />;
  }

  if (showRunLogger) {
    return <RunLogger onDone={() => setShowRunLogger(false)} />;
  }

  return (
    <Screen title="Entraîner">
      <SectionTitle>Démarrer une séance</SectionTitle>
      <div className="flex flex-col gap-3">
        {strengthTypes.map((type) => (
          <button key={type} onClick={() => void startWorkoutSession(type)}>
            <Card
              className="flex items-center justify-between text-left"
              style={{ borderColor: sessionTypeMeta[type].color }}
            >
              <div>
                <p className="font-semibold" style={{ color: sessionTypeMeta[type].color }}>
                  {sessionTypeMeta[type].label}
                </p>
                <p className="text-xs text-[var(--text-dim)]">
                  {getTemplateBySessionType(type)?.estimatedTotalMinutes} min, échauffement compris
                </p>
              </div>
            </Card>
          </button>
        ))}
        <button onClick={() => setShowRunLogger(true)}>
          <Card className="flex items-center justify-between text-left" style={{ borderColor: sessionTypeMeta.course.color }}>
            <div>
              <p className="font-semibold" style={{ color: sessionTypeMeta.course.color }}>
                Course à pied
              </p>
              <p className="text-xs text-[var(--text-dim)]">Enregistrer une sortie</p>
            </div>
          </Card>
        </button>
      </div>
    </Screen>
  );
}
