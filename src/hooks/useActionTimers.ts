import { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { ActiveOperationData } from '../types.js';

export function useActionTimers(actionId: string) {
  const { getCurrentTeam } = useGameStore();
  const currentTeam = getCurrentTeam();

  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);

  // Check if this action is currently being built/constructed by the sovereign team
  const activeOp = currentTeam?.activeProjects?.find(
    (op) => op.actionId === actionId
  );

  const isBuilding = !!activeOp;
  const buildingRemaining = activeOp ? Math.max(0, activeOp.remainingSeconds) : 0;
  const buildingProgress = activeOp ? Math.min(100, Math.max(0, 100 - (activeOp.remainingSeconds / activeOp.durationSeconds) * 100)) : 0;

  useEffect(() => {
    setCooldownRemaining(0);
  }, [actionId]);

  return {
    isBuilding,
    buildingRemaining,
    buildingProgress,
    activeOp,
    cooldownRemaining,
    canExecute: !isBuilding && cooldownRemaining === 0,
  };
}
