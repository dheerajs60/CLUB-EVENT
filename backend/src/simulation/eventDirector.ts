import { GameState, Team, GameNotification } from '../../../shared/types.js';
import crypto from 'crypto';
import { broadcast } from '../server.js'; // Assuming we export broadcast

export interface GlobalEvent {
  id: string;
  title: string;
  description: string;
  effect: (teams: Team[], gameState: GameState) => void;
  minPhase?: string;
}

export const EVENT_POOL: GlobalEvent[] = [
  {
    id: 'evt_iron_shortage',
    title: 'Global Iron Ore Shortage',
    description: 'A massive strike at major global mining conglomerates has crippled iron production. Iron production efficiency is halved worldwide.',
    effect: (teams: Team[], gameState: GameState) => {
      for (const team of teams) {
        if (team.stats.resources['iron']) {
          // Permanently drops base production by 20%
          team.stats.resources['iron'].production = Math.floor(team.stats.resources['iron'].production * 0.8);
        }
      }
    }
  },
  {
    id: 'evt_tech_breakthrough',
    title: 'Global Computing Breakthrough',
    description: 'An open-source breakthrough in quantum algorithms has made tech infrastructure easier to deploy.',
    effect: (teams: Team[], gameState: GameState) => {
      // Future effect: reduce AP cost of tech projects
    }
  },
  {
    id: 'evt_energy_crisis',
    title: 'Winter Freeze Energy Spike',
    description: 'An unprecedented polar vortex has caused civilian energy demand to spike. Energy consumption will increase drastically.',
    effect: (teams: Team[], gameState: GameState) => {
      for (const team of teams) {
        if (team.stats.resources['energy']) {
          // Increase baseline consumption
          team.stats.resources['energy'].consumption += 200;
        }
      }
    }
  }
];

export function runEventDirector(gameState: GameState, teams: Team[], chatMessages: GameNotification[]) {
  // Only trigger random events rarely (e.g. 5% chance every minute, but we check every tick)
  if (Math.random() < 0.05) {
    const randomEvent = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
    
    // Apply event
    randomEvent.effect(teams, gameState);
    
    // Log event
    const notif: GameNotification = {
      id: `evt_${Date.now()}`,
      type: 'WORLD_EVENT',
      title: randomEvent.title,
      message: randomEvent.description,
      severity: 'CRITICAL',
      timestamp: Date.now()
    };
    
    // We would need a global notifications array in server, but for now we just broadcast it
    broadcast('GLOBAL_NOTIFICATION', notif);
  }
}
