import { GamePhase, Role } from '../types.js';
import { 
  Compass, 
  Flame, 
  Globe2, 
  Radio, 
  Trophy,
  LucideIcon 
} from 'lucide-react';

export interface PhaseDirectiveInfo {
  phase: GamePhase;
  romanNumeral: string;
  name: string;
  subtitle: string;
  imperialMandate: string;
  durationLabel: string;
  durationMinutes: number;
  badgeColor: string;
  accentBorder: string;
  glowColor: string;
  icon: LucideIcon;
  corePriorities: string[];
  roleDirectives: Record<string, string>;
}

export const PHASE_DIRECTIVES: Record<GamePhase, PhaseDirectiveInfo> = {
  SETUP: {
    phase: 'SETUP',
    romanNumeral: 'PHASE 0',
    name: 'Sovereign Mobilization & Strategic Development',
    subtitle: 'Domestic Resource Calibration & Cabinet Ratification',
    durationLabel: '20 Minutes Allotted',
    durationMinutes: 20,
    badgeColor: 'text-amber-300 border-amber-500/40 bg-amber-950/40',
    accentBorder: 'border-[#c9a227]',
    glowColor: 'from-[#c9a227]/25',
    icon: Compass,
    imperialMandate:
      'The Multilateral Summit is convened. All Sovereign Delegations must evaluate demographic balances, calibrate taxation policies, mobilize industrial capacity, and establish strategic raw material stockpiles before global crises emerge.',
    corePriorities: [
      'Calibrate national taxation and safeguard treasury liquidity for future emergencies.',
      'Deploy industrial infrastructure and agricultural food programs to stabilize happiness.',
      'Prime Ministers must verify and ratify all cabinet ministerial delegations.',
    ],
    roleDirectives: {
      PRIME_MINISTER:
        'Convene your national cabinet, ratify ministerial applicants, and allocate opening Action Points to vital state programs.',
      FINANCE_MINISTER:
        'Audit national treasury reserves, set sustainable tax rates, and invest in foundational GDP expansion.',
      INFRASTRUCTURE_TRANSPORT_MINISTER:
        'Reinforce the domestic energy power grid, expand transport logistics, and prepare industrial manufacturing reserves.',
      HEALTH_ENVIRONMENT_MINISTER:
        'Build agricultural food security buffers, upgrade bio-monitoring stations, and maintain high citizen happiness.',
      DEFAULT:
        'Collaborate closely with your Prime Minister and review opening economic indicators.',
    },
  },

  GENERAL_CRISIS: {
    phase: 'GENERAL_CRISIS',
    romanNumeral: 'PHASE I',
    name: 'National Crises Escalation',
    subtitle: 'Domestic Emergency Protocol & Urgent Remediation',
    durationLabel: '50 Minutes Allotted',
    durationMinutes: 50,
    badgeColor: 'text-rose-300 border-rose-500/40 bg-rose-950/40',
    accentBorder: 'border-rose-600',
    glowColor: 'from-rose-600/25',
    icon: Flame,
    imperialMandate:
      'Urgent Domestic Emergency Declared. Destabilizing national crises have erupted across sovereign territories. Ministers must execute targeted counter-directives and negotiate bilateral aid before systemic economic collapse.',
    corePriorities: [
      'Deploy specialized ministerial counter-operations to mitigate active crisis penalties.',
      'Prioritize Action Point expenditure on high-drag economic and citizen welfare deficits.',
      'Initiate emergency bilateral resource transfers with allied summit partners.',
    ],
    roleDirectives: {
      PRIME_MINISTER:
        'Issue emergency state decrees, allocate scarce Action Points to critical sectors, and coordinate international aid.',
      FINANCE_MINISTER:
        'Deploy emergency fiscal reserves to prevent runaway inflation and keep vital public services funded.',
      INFRASTRUCTURE_TRANSPORT_MINISTER:
        'Execute rapid power grid repairs and maintain transport supply routes against operational paralysis.',
      HEALTH_ENVIRONMENT_MINISTER:
        'Distribute emergency food grain reserves, contain epidemic outbreaks, and stabilize public morale.',
      DEFAULT:
        'Coordinate closely with your cabinet to deploy counter-measures against active domestic emergencies.',
    },
  },

  ZONAL_CRISIS: {
    phase: 'ZONAL_CRISIS',
    romanNumeral: 'PHASE II',
    name: 'Zonal Geopolitical & Trade Shock',
    subtitle: 'Cross-Border Contagion & Regional Alliance Mobilization',
    durationLabel: '45 Minutes Allotted',
    durationMinutes: 45,
    badgeColor: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/40',
    accentBorder: 'border-cyan-500',
    glowColor: 'from-cyan-500/25',
    icon: Globe2,
    imperialMandate:
      'Regional Contagion Warning. Trans-national economic shocks and geopolitical frictions have crossed borders. Sovereign states must collaborate within their regional zones or suffer compounding regional decline.',
    corePriorities: [
      'Coordinate mitigation with zone partner nations to eliminate shared regional vulnerabilities.',
      'Execute bilateral trade pacts to overcome critical supply chain disruptions.',
      'Provide mutual aid and technology sharing to elevate aggregate zonal resilience.',
    ],
    roleDirectives: {
      PRIME_MINISTER:
        'Lead multilateral negotiations with zone counterparts to formulate unified regional defense pacts.',
      FINANCE_MINISTER:
        'Manage foreign exchange reserves, counteract trade tariffs, and finance regional relief funds.',
      INFRASTRUCTURE_TRANSPORT_MINISTER:
        'Interconnect continental energy corridors and prevent regional power grid cascading failures.',
      HEALTH_ENVIRONMENT_MINISTER:
        'Coordinate trans-boundary quarantine protocols and share ecological stabilization data.',
      DEFAULT:
        'Engage with regional partners in your geopolitical zone to resolve systemic shocks.',
    },
  },

  WORLD_THREAT: {
    phase: 'WORLD_THREAT',
    romanNumeral: 'PHASE III',
    name: 'Planetary Existential Threat',
    subtitle: 'United Nations Council & Global Survival Defense Fund',
    durationLabel: '45 Minutes Allotted',
    durationMinutes: 45,
    badgeColor: 'text-purple-300 border-purple-500/40 bg-purple-950/40',
    accentBorder: 'border-purple-500',
    glowColor: 'from-purple-600/30',
    icon: Radio,
    imperialMandate:
      'Existential Extinction Threshold. A planetary-scale catastrophe threatens the survival of all civilization. The UN General Assembly is convened; nations must commit reserves to the Global Defense Fund and enact emergency resolutions.',
    corePriorities: [
      'Pledge national Treasury, Technology, and Energy to the UN Global Defense Fund to lower the Threat Meter.',
      'Sponsor, debate, and cast votes on binding General Assembly multilateral resolutions.',
      'Balance sovereign territorial resilience against planetary survival — global failure spares no nation.',
    ],
    roleDirectives: {
      PRIME_MINISTER:
        'Cast sovereign votes in the UN Council and commit national budget reserves to the planetary shield.',
      FINANCE_MINISTER:
        'Release capital surpluses into the Global Defense Fund while protecting minimum domestic solvency.',
      INFRASTRUCTURE_TRANSPORT_MINISTER:
        'Direct excess sovereign power megawatts into planetary shield generators and defense networks.',
      HEALTH_ENVIRONMENT_MINISTER:
        'Contribute advanced scientific data and bio-restoration capabilities to global mitigation initiatives.',
      DEFAULT:
        'Mobilize all surplus national assets toward global existential threat countermeasures.',
    },
  },

  FINAL_SCORING: {
    phase: 'FINAL_SCORING',
    romanNumeral: 'PHASE IV',
    name: 'Official Geopolitical Evaluation & Summit Concluded',
    subtitle: 'Authoritative Statecraft Audits & Laurels Bestowed',
    durationLabel: '20 Minutes Allotted',
    durationMinutes: 20,
    badgeColor: 'text-amber-200 border-amber-400/50 bg-amber-950/50',
    accentBorder: 'border-[#dfb743]',
    glowColor: 'from-[#c9a227]/30',
    icon: Trophy,
    imperialMandate:
      'The Summit Clocks have expired. Authoritative statecraft audits have concluded. Official national scores, historical classifications, and geopolitical laureate honors are hereby proclaimed to the world.',
    corePriorities: [
      'Inspect comprehensive score breakdowns across Domestic, Crisis, Diplomatic, and Global metrics.',
      'Review prestigious Sovereign Laurels and Geopolitical Awards bestowed by the Secretariat.',
      'Convene a final cabinet debriefing to review the strategic lessons of your sovereign administration.',
    ],
    roleDirectives: {
      PRIME_MINISTER:
        'Review your state’s overall sovereign standing, historical legacy, and diplomatic leadership rank.',
      FINANCE_MINISTER:
        'Audit your final GDP standing, treasury efficiency, and economic crisis survival performance.',
      INFRASTRUCTURE_TRANSPORT_MINISTER:
        'Evaluate power grid uptime, infrastructure preservation, and industrial resilience under crisis.',
      HEALTH_ENVIRONMENT_MINISTER:
        'Review citizen happiness preservation, bio-security effectiveness, and food stability outcomes.',
      DEFAULT:
        'Celebrate your sovereign delegation’s survival and diplomatic accomplishments.',
    },
  },
};
