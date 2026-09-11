import React from 'react';
import { useGameStore } from '../store/gameStore.js';
import { Link } from 'react-router-dom';
import { HexagonLogo } from './HexagonLogo.js';
import { 
  Crown, 
  Coins, 
  Leaf, 
  Truck, 
  ArrowRight, 
  Shield, 
  Radio, 
  Globe2, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Handshake, 
  Lock, 
  Sparkles,
  Award,
  ChevronRight,
  Flame,
  CheckCircle2
} from 'lucide-react';

const COUNTRIES = [
  { id: 'team_nordic', name: 'Nordic Federation', flag: '❄️', zone: 'Boreal Arctic', strength: 'Clean Energy & High Welfare' },
  { id: 'team_pacifica', name: 'Pacifica Union', flag: '🌊', zone: 'Maritime Coast', strength: 'Deep Ports & Maritime Logistics' },
  { id: 'team_solaris', name: 'Solaris Republic', flag: '☀️', zone: 'Solar Basin', strength: 'Energy Generation & Heavy Industry' },
  { id: 'team_zephyr', name: 'Zephyr Archipelago', flag: '🦅', zone: 'Oceanic Islands', strength: 'Aeronautics & Financial Exchange' },
  { id: 'team_verdant', name: 'Verdant Heartland', flag: '🌾', zone: 'Continental Plains', strength: 'Agricultural Breadbasket & Food Security' },
  { id: 'team_caspian', name: 'Caspian League', flag: '🛡️', zone: 'Mineral Plateau', strength: 'Strategic Minerals & Steel Production' },
  { id: 'team_equatoria', name: 'Equatoria State', flag: '🌿', zone: 'Equatorial Canopy', strength: 'Biotechnology & Ecological Reserves' },
  { id: 'team_ironland', name: 'Ironland Commonwealth', flag: '⚙️', zone: 'Industrial Valley', strength: 'Machinery & Grid Infrastructure' },
  { id: 'team_aurelia', name: 'Aurelia Dominion', flag: '👑', zone: 'Metropolitan Core', strength: 'Sovereign Treasury & International Banking' },
  { id: 'team_oakhaven', name: 'Oakhaven Sovereign', flag: '🌲', zone: 'Highland Forest', strength: 'Hydro-Power & Sustainable Forestry' },
];

const ROLES = [
  {
    role: 'PRIME_MINISTER',
    title: 'Prime Minister',
    icon: Crown,
    portfolio: 'Supreme Executive Authority',
    mandate: 'National macro-strategy, cabinet decree coordination, bilateral treaty ratification, and casting votes in the Global Council.',
    powers: ['Cabinet Decree Ratification', 'Bilateral Treaties', 'World Council Voting', 'State of Emergency'],
  },
  {
    role: 'FINANCE_MINISTER',
    title: 'Finance Minister',
    icon: Coins,
    portfolio: 'Macroeconomics & National Treasury',
    mandate: 'Preserving treasury reserves, guiding GDP growth, setting taxation policy, managing sovereign credit, and funding foreign trade.',
    powers: ['Treasury Allocation', 'GDP Expansion Directives', 'Trade Financing', 'Economic Emergency Relief'],
  },
  {
    role: 'HEALTH_ENVIRONMENT_MINISTER',
    title: 'Health & Environment Minister',
    icon: Leaf,
    portfolio: 'Biological Security & Food Resilience',
    mandate: 'Securing grain supplies, combating biological pathogens, reinforcing clean water infrastructure, and ecological protection.',
    powers: ['Food Reserve Deployment', 'Epidemic Containment', 'Water Basin Protection', 'Ecological Restoration'],
  },
  {
    role: 'INFRASTRUCTURE_TRANSPORT_MINISTER',
    title: 'Infrastructure & Transport Minister',
    icon: Truck,
    portfolio: 'Power Grids & Logistical Output',
    mandate: 'Operating nationwide electric grids, maritime cargo terminals, industrial manufacturing complexes, and disaster logistics.',
    powers: ['Power Grid Fortification', 'Maritime Shipping Logistics', 'Industrial Output Boost', 'Disaster Repair Crews'],
  },
];

const GAME_PHASES = [
  {
    phase: 'Stage I',
    name: 'National Development',
    duration: '20 Mins',
    desc: 'Establish baseline reserves. Ministers enact infrastructure reforms, agricultural subsidies, and technological R&D.',
  },
  {
    phase: 'Stage II',
    name: 'National Crisis',
    duration: '50 Mins',
    desc: 'Systemic domestic shocks strike individual nations. Cabinets must rapidly allocate treasury and action points to contain damage.',
  },
  {
    phase: 'Stage III',
    name: 'Regional Crisis',
    duration: '45 Mins',
    desc: 'Transnational catastrophes spill across continental borders. Requires cross-border aid pacts and regional treaties.',
  },
  {
    phase: 'Stage IV',
    name: 'Global Threat',
    duration: '45 Mins',
    desc: 'Existential planetary crisis. The Global Council convenes to pool emergency funds and pass world-saving resolutions.',
  },
  {
    phase: 'Stage V',
    name: 'Final Evaluation',
    duration: '20 Mins',
    desc: 'Comprehensive multi-pillar evaluation. Tournament adjudicators rank nations by GDP, resilience, aid given, and crisis mitigation.',
  },
];

export const LandingPage: React.FC = () => {
  const { navigateTo, setLeaderboardOpen, teams, nationsSummary } = useGameStore();

  const isMatchRunning = nationsSummary?.isLocked ?? false;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-[#8b93a6] flex flex-col font-sans selection:bg-[#c9a227] selection:text-[#0a0a0f] relative overflow-x-hidden">
      
      {/* Background Starfield & Subtle Glows */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(201,162,39,0.07),_transparent_65%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(20,28,52,0.35),_transparent_60%)] pointer-events-none" />

      {/* Top Navigation */}
      <nav className="border-b border-[#1a1c27] bg-[#0a0a0f]/80 backdrop-blur sticky top-0 z-30 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HexagonLogo size={28} color="#c9a227" />
          <div className="flex items-baseline gap-2">
            <span className="font-serif tracking-widest text-base text-[#f3f4f6] font-bold">
              CHAINQUEST
            </span>
            <span className="text-[10px] uppercase font-mono text-[#c9a227] tracking-wider hidden sm:inline">
              Sovereign Governance Protocol
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setLeaderboardOpen(true)}
            className="text-xs uppercase tracking-widest text-[#8a93aa] hover:text-[#c9a227] transition-colors px-3 py-1.5 rounded-lg border border-[#1e2130] hover:border-[#c9a227]/30 hidden sm:flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Leaderboard</span>
          </button>

          <Link
            to="/admin/login"
            className="text-xs uppercase tracking-widest text-[#666d82] hover:text-[#c9a227] transition-colors px-3 py-1.5 rounded-lg border border-[#1e2130] flex items-center gap-1.5"
          >
            <Lock className="w-3 h-3" />
            <span>Game Master</span>
          </Link>

          <Link
            to="/login"
            className="px-4 py-1.5 bg-gradient-to-r from-[#c9a227] to-[#e4be42] text-[#0a0a0f] font-semibold text-xs rounded-lg hover:brightness-110 active:brightness-95 transition-all shadow-md shadow-[#c9a227]/10 flex items-center gap-1.5"
          >
            <span>Enter Summit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center flex flex-col items-center">
        
        {/* Emblem Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#141624] border border-[#272b40] text-[#c9a227] text-xs font-mono mb-6 shadow-lg">
          <Sparkles className="w-3.5 h-3.5" />
          <span>GLOBAL CRISIS SIMULATION • DYNAMIC SOVEREIGN NATIONS • 4-MINISTER CABINETS</span>
        </div>

        {/* Display Title */}
        <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold text-[#f3f4f6] tracking-tight max-w-4xl leading-[1.1]">
          Govern Your Sovereign Nation. Survive The Crisis.
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-sm sm:text-base text-[#919bb3] max-w-2xl leading-relaxed">
          ChainQuest is an elite multiplayer nation-building and geopolitical crisis-management summit.
          Lead your sovereign cabinet, cultivate strategic reserves, face escalating planetary catastrophes, and forge historic treaties.
        </p>

        {/* Primary Action Group */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Link
            to="/login"
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#c9a227] via-[#d4af37] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-xl hover:brightness-110 active:brightness-95 transition-all flex items-center justify-center gap-2.5 shadow-xl shadow-[#c9a227]/15"
          >
            <Shield className="w-4 h-4" />
            <span>Join Sovereign Delegation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            to="/admin/login"
            className="w-full sm:w-auto px-6 py-3.5 bg-[#12141f] hover:bg-[#181a29] border border-[#25283d] hover:border-[#c9a227]/40 text-[#d1d5db] font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4 text-[#c9a227]" />
            <span>Game Master / Event Controller</span>
          </Link>
        </div>

        {/* Sub-hero Feature Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-[#737b92] font-mono">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#c9a227]" />
            <span>Authoritative Slot Allocation</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#c9a227]" />
            <span>Real-time WebSocket Governance</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#c9a227]" />
            <span>Deterministic Crisis Engine</span>
          </div>
        </div>
      </header>

      {/* Game Progression Flow Timeline */}
      <section className="relative z-10 border-y border-[#1a1c27] bg-[#0c0d15] py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold">
              CRISIS ESCALATION TIMELINE
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3f4f6] mt-1.5">
              The 5-Stage Tournament Journey
            </h2>
            <p className="text-xs text-[#7a839a] mt-1">
              Development → National Crisis → Regional Crisis → Global Threat → Final Evaluation
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {GAME_PHASES.map((p, idx) => (
              <div 
                key={p.phase}
                className="bg-[#10121c] border border-[#222538] rounded-xl p-5 relative overflow-hidden flex flex-col justify-between"
              >
                {/* Stage number marker */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-[#181a28] text-[#c9a227] border border-[#292d42]">
                    {p.phase}
                  </span>
                  <span className="text-[10px] text-[#636b80] font-mono">
                    {p.duration}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-base font-bold text-[#e1e4ed] mb-1.5">
                    {p.name}
                  </h3>
                  <p className="text-xs text-[#7e879e] leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                {idx < GAME_PHASES.length - 1 && (
                  <div className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 text-[#3a3f57]">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillar Concept Sections */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* Concept 1 & 2: Build Your Nation + Manage Government */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Build Your Nation */}
          <div className="bg-[#10121b] border border-[#222536] rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-xl bg-[#171928] text-[#c9a227] mb-4 border border-[#292d42]">
                <TrendingUp className="w-6 h-6" />
              </div>
              <span className="block text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold mb-1">
                Pillar I: Strategic Economy
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#f3f4f6] mb-3">
                Build Your Nation
              </h3>
              <p className="text-xs text-[#8d96b0] leading-relaxed mb-6">
                Cultivate your nation's 8 core strategic reserves: Treasury ($B), GDP, Population, Food Security, Energy Grids, Technological R&D, Infrastructure, and Citizen Happiness. Strategic reforms and prudent investments protect your citizens from shocks.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                {[
                  { label: 'Treasury ($B)', desc: 'Fiscal Reserves' },
                  { label: 'Food Security', desc: 'Resilience Index' },
                  { label: 'Energy Grids', desc: 'Power Supply' },
                  { label: 'Happiness', desc: 'Citizen Well-being' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-[#0b0c13] border border-[#1c1f2e] p-2.5 rounded-lg text-center">
                    <div className="text-[11px] font-semibold text-[#e1e4ed]">{stat.label}</div>
                    <div className="text-[9px] text-[#636b80] font-mono">{stat.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1a1c29] text-[11px] text-[#687085] flex items-center gap-1.5 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#c9a227]" />
              <span>Directives consume Action Points and National Treasury</span>
            </div>
          </div>

          {/* Manage Your Government */}
          <div className="bg-[#10121b] border border-[#222536] rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-xl bg-[#171928] text-[#c9a227] mb-4 border border-[#292d42]">
                <Users className="w-6 h-6" />
              </div>
              <span className="block text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold mb-1">
                Pillar II: Cabinet Coordination
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#f3f4f6] mb-3">
                Manage Your Government
              </h3>
              <p className="text-xs text-[#8d96b0] leading-relaxed mb-6">
                Every sovereign country is governed by 4 ministerial portfolios with distinct mandates. No individual minister can rule alone. The Prime Minister directs overall diplomacy and macro budget, while specialized ministers defend biological, industrial, and financial sovereignty.
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                {[
                  { role: 'Prime Minister', text: 'Supreme governance & diplomacy' },
                  { role: 'Finance Minister', text: 'Reserves & GDP expansion' },
                  { role: 'Health & Env Minister', text: 'Bio-security & food reserves' },
                  { role: 'Infra & Transport Minister', text: 'Power grids & cargo logistics' },
                ].map((m) => (
                  <div key={m.role} className="bg-[#0b0c13] border border-[#1c1f2e] p-2.5 rounded-lg">
                    <div className="text-[11px] font-semibold text-[#c9a227]">{m.role}</div>
                    <div className="text-[10px] text-[#7e879f]">{m.text}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#1a1c29] text-[11px] text-[#687085] flex items-center gap-1.5 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#c9a227]" />
              <span>Authoritative allocation ensures balanced 4-player cabinets</span>
            </div>
          </div>
        </div>

        {/* The 4 Ministerial Portfolios Detailed Showcase */}
        <section className="bg-[#0e1019] border border-[#1f2233] rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-8">
            <span className="text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold">
              NATIONAL GOVERNANCE ARCHITECTURE
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3f4f6] mt-1">
              The 4 Cabinet Portfolios
            </h2>
            <p className="text-xs text-[#7c859d] mt-1 max-w-xl mx-auto">
              Every country seat is allocated by the tournament system to maintain fairness and complete cabinets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROLES.map((r) => {
              const RoleIcon = r.icon;
              return (
                <div 
                  key={r.role}
                  className="bg-[#121420] border border-[#24283c] rounded-xl p-5 flex flex-col justify-between hover:border-[#c9a227]/40 transition-all"
                >
                  <div>
                    <div className="p-2.5 rounded-lg bg-[#181b29] text-[#c9a227] inline-block mb-3 border border-[#2a2f47]">
                      <RoleIcon className="w-5 h-5" />
                    </div>
                    <h4 className="font-serif text-lg font-bold text-[#f3f4f6]">
                      {r.title}
                    </h4>
                    <div className="text-[10px] text-[#c9a227] font-mono uppercase tracking-wider mb-2">
                      {r.portfolio}
                    </div>
                    <p className="text-xs text-[#848ea6] leading-relaxed mb-4">
                      {r.mandate}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1c1f2f]">
                    <div className="text-[10px] uppercase font-mono text-[#5c6479] mb-1.5">
                      Core Powers
                    </div>
                    <ul className="space-y-1 text-[11px] text-[#b0b8cc]">
                      {r.powers.map((p) => (
                        <li key={p} className="flex items-center gap-1.5">
                          <div className="w-1 h-1 rounded-full bg-[#c9a227]" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Concept 3, 4, 5: Survive Crises + Trade & Cooperate + Save the World */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Survive Crises */}
          <div className="bg-[#10121b] border border-[#222536] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-xl bg-[#171928] text-[#c9a227] mb-4 border border-[#292d42]">
                <Flame className="w-6 h-6" />
              </div>
              <span className="block text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold mb-1">
                Pillar III: Incident Containment
              </span>
              <h3 className="font-serif text-xl font-bold text-[#f3f4f6] mb-2.5">
                Survive Crises
              </h3>
              <p className="text-xs text-[#8d96b0] leading-relaxed mb-4">
                Escalating crises strike without warning: grid blackouts, hyperinflation, industrial fires, and biological pathogens. Ministers must commit treasury and choose between rapid mitigation, systemic recovery, or emergency containment.
              </p>
            </div>
            <div className="p-3 bg-[#0b0c13] border border-[#1b1e2c] rounded-lg text-xs text-[#a0a9bf]">
              <span className="text-[#e2e8f0] font-semibold">Unresolved Crises:</span> Compound each turn, inflicting cumulative GDP and happiness decay.
            </div>
          </div>

          {/* Trade & Cooperate */}
          <div className="bg-[#10121b] border border-[#222536] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-xl bg-[#171928] text-[#c9a227] mb-4 border border-[#292d42]">
                <Handshake className="w-6 h-6" />
              </div>
              <span className="block text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold mb-1">
                Pillar IV: Bilateral Treaties
              </span>
              <h3 className="font-serif text-xl font-bold text-[#f3f4f6] mb-2.5">
                Trade & Cooperate
              </h3>
              <p className="text-xs text-[#8d96b0] leading-relaxed mb-4">
                No country has total self-sufficiency. Verdant Heartland produces grain; Solaris Republic controls energy; Pacifica Union dominates sea freight. Negotiate trade pacts, transfer emergency relief aid, and forge mutual assistance treaties.
              </p>
            </div>
            <div className="p-3 bg-[#0b0c13] border border-[#1b1e2c] rounded-lg text-xs text-[#a0a9bf]">
              <span className="text-[#e2e8f0] font-semibold">Foreign Aid:</span> Generates immense soft power diplomatic rating points on final tournament evaluation.
            </div>
          </div>

          {/* Save the World */}
          <div className="bg-[#10121b] border border-[#222536] rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex p-3 rounded-xl bg-[#171928] text-[#c9a227] mb-4 border border-[#292d42]">
                <Globe2 className="w-6 h-6" />
              </div>
              <span className="block text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold mb-1">
                Pillar V: United Global Council
              </span>
              <h3 className="font-serif text-xl font-bold text-[#f3f4f6] mb-2.5">
                Save The World
              </h3>
              <p className="text-xs text-[#8d96b0] leading-relaxed mb-4">
                During the Planetary Crisis stage, an existential threat challenges all sovereign nations. The United Global Council convenes. Nations must contribute to the Global Threat Fund and vote on universal planetary resolutions to save civilization.
              </p>
            </div>
            <div className="p-3 bg-[#0b0c13] border border-[#1b1e2c] rounded-lg text-xs text-[#a0a9bf]">
              <span className="text-[#e2e8f0] font-semibold">Global Threat Meter:</span> Reaching 100% triggers total planetary failure and score collapses for all teams.
            </div>
          </div>

        </div>

        {/* The Dynamic Sovereign Nations Assembly */}
        <section className="bg-[#0e1019] border border-[#1f2233] rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#c9a227] font-mono font-semibold">
                THE GEOPOLITICAL THEATRE
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#f3f4f6] mt-1">
                Sovereign Nations Assembly ({teams.length} Registered)
              </h2>
            </div>
            <div className="text-xs text-[#6e7790] font-mono">
              Open Sovereign Registration • No Team Limit
            </div>
          </div>

          {teams.length === 0 ? (
            <div className="p-8 text-center bg-[#121420] border border-[#23273c] rounded-xl space-y-3">
              <Crown className="w-10 h-10 text-[#c9a227] mx-auto opacity-70" />
              <div className="text-sm font-bold text-slate-100 font-serif">
                No Sovereign Nations Provisioned Yet
              </div>
              <p className="text-xs text-[#858fa6] max-w-md mx-auto">
                Sovereign nations are provisioned by the Game Master prior to the summit. Please wait for the event controller to initialize the geopolitical theatre.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {teams.map((c) => {
                const filledSeats = Object.values(c.players).filter(p => !!p).length;
                return (
                  <div 
                    key={c.id}
                    className="p-3.5 rounded-xl bg-[#121420] border border-[#23273c] hover:border-[#c9a227]/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{c.emblem || '🏛️'}</span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#181a28] text-[#c9a227] border border-[#292d42]">
                          {c.code}
                        </span>
                      </div>
                      <div className="font-serif text-sm font-bold text-[#f3f4f6] mb-1 truncate">
                        {c.name}
                      </div>
                      <p className="text-[11px] text-[#858fa6] leading-snug">
                        Zone: {c.zoneName || 'Global Grid'}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-[#1c1f30] flex items-center justify-between text-[10px] font-mono">
                      <span className="text-[#6d758c]">{filledSeats}/4 Seats</span>
                      <span className={c.isReady ? 'text-emerald-400 font-medium' : 'text-amber-400'}>
                        {c.isReady ? 'Ready' : 'Assembling'}
                      </span>
                    </div>
                  </div>
                );
              })}


            </div>
          )}
        </section>

        {/* Call to Action Banner */}
        <section className="bg-gradient-to-r from-[#171928] via-[#1b1e30] to-[#171928] border border-[#2e334a] rounded-2xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#c9a227] to-transparent" />

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#f3f4f6] mb-3">
            Your Sovereign Cabinet Awaits
          </h2>
          <p className="text-xs sm:text-sm text-[#929cb5] max-w-xl mx-auto mb-8 leading-relaxed">
            Credential with the Sovereign Event Protocol to receive your assigned nation and ministerial portfolio.
            Convene with your cabinet ministers and prepare for the national summit.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#c9a227] via-[#d4af37] to-[#e4be42] text-[#0a0a0f] font-semibold text-sm rounded-xl hover:brightness-110 active:brightness-95 transition-all shadow-xl shadow-[#c9a227]/15 flex items-center justify-center gap-2"
            >
              <span>Enter ChainQuest</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/admin/login"
              className="w-full sm:w-auto px-6 py-3.5 bg-[#0e1018] hover:bg-[#141624] border border-[#262a40] text-[#cfd4e3] font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4 text-[#c9a227]" />
              <span>Game Master Access</span>
            </Link>
          </div>
        </section>

      </main>

      {/* Sovereign Simulation Footer */}
      <footer className="border-t border-[#1a1c27] bg-[#07080d] py-6 px-4 sm:px-8 text-center text-xs text-[#52596d] font-mono flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <HexagonLogo size={18} color="#c9a227" />
          <span>ChainQuest Event Engine • 2026 Sovereign Governance Edition</span>
        </div>

        <div>
          Deterministic Resolution Engine • Authoritative Port 3000
        </div>
      </footer>

    </div>
  );
};
