import { Team, ScoreBreakdown, FinalAwards } from '../types.js';

export function calculateTeamScores(teams: Team[]): ScoreBreakdown[] {
  if (!teams || teams.length === 0) return [];

  // Calculate maximums to normalize if needed, or use absolute benchmarks
  const maxGdp = Math.max(...teams.map((t) => t.stats.gdp), 1000);
  const maxTreasury = Math.max(...teams.map((t) => t.stats.treasury), 200);

  const breakdowns: ScoreBreakdown[] = teams.map((team) => {
    // 1. GDP (20%): scale 0-100 based on GDP benchmark
    const rawGdpRatio = Math.min(100, Math.max(0, (team.stats.gdp / maxGdp) * 100));
    const gdpScore = Number((rawGdpRatio * 0.20).toFixed(1));

    // 2. Crisis Management (20%): based on resolved crises and active mitigation
    const crisisBase = team.activeCrisis
      ? team.activeCrisis.mitigationRate
      : (team.crisisMitigatedCount > 0 ? 80 : 70);
    const crisisBonus = Math.min(100, crisisBase + team.crisisMitigatedCount * 10);
    const crisisScore = Number((crisisBonus * 0.20).toFixed(1));

    // 3. Happiness (15%): current citizen happiness (0-100)
    const happinessNormalized = Math.min(100, Math.max(0, team.stats.happiness));
    const happinessScore = Number((happinessNormalized * 0.15).toFixed(1));

    // 4. Infrastructure (10%): current infrastructure (0-100)
    const infraNormalized = Math.min(100, Math.max(0, team.stats.infrastructure));
    const infrastructureScore = Number((infraNormalized * 0.10).toFixed(1));

    // 5. Economic Stability (10%): Treasury solvency and liquid buffer
    const treasuryNormalized = Math.min(100, Math.max(0, (team.stats.treasury / maxTreasury) * 100));
    const economicStabilityScore = Number((treasuryNormalized * 0.10).toFixed(1));

    // 6. Diplomacy (10%): successful trades & bilateral aid sent
    const rawDiplomacy = Math.min(100, (team.successfulTradesCount * 25) + (team.aidGiven * 1.5) + (team.appliedActionIds.length * 5));
    const diplomacyScore = Number((rawDiplomacy * 0.10).toFixed(1));

    // 7. Zonal Cooperation (5%): mutual support within the geographic zone
    const rawZonal = Math.min(100, 50 + (team.aidGiven * 2) + (team.successfulTradesCount * 15));
    const zonalCooperationScore = Number((rawZonal * 0.05).toFixed(1));

    // 8. Global Cooperation (10%): contribution to World Threat Global Fund
    const rawGlobal = Math.min(100, (team.globalFundContribution / 50) * 100);
    const globalCooperationScore = Number((rawGlobal * 0.10).toFixed(1));

    const totalScore = Number(
      (
        gdpScore +
        crisisScore +
        happinessScore +
        infrastructureScore +
        economicStabilityScore +
        diplomacyScore +
        zonalCooperationScore +
        globalCooperationScore
      ).toFixed(1)
    );

    return {
      teamId: team.id,
      teamName: team.name,
      totalScore,
      rank: 0,
      gdpScore,
      crisisScore,
      happinessScore,
      infrastructureScore,
      economicStabilityScore,
      diplomacyScore,
      zonalCooperationScore,
      globalCooperationScore,
    };
  });

  // Sort descending by totalScore
  breakdowns.sort((a, b) => b.totalScore - a.totalScore);
  breakdowns.forEach((item, index) => {
    item.rank = index + 1;
  });

  return breakdowns;
}

export function computeFinalAwards(teams: Team[], breakdowns: ScoreBreakdown[]): FinalAwards {
  if (!teams || teams.length === 0) {
    const fallback = { teamId: '', teamName: 'Pending', reason: 'TBD' };
    return {
      bestNation: fallback,
      economicPowerhouse: fallback,
      peoplesGovernment: fallback,
      bestDiplomat: fallback,
      globalHero: fallback,
      bestPrimeMinister: { ...fallback, pmName: 'Pending' },
    };
  }

  // 1. Best Nation
  const topTeamScore = breakdowns[0];
  const bestNation = {
    teamId: topTeamScore.teamId,
    teamName: topTeamScore.teamName,
    reason: `Highest overall composite governance score of ${topTeamScore.totalScore}/100 across all 8 crisis sectors.`,
  };

  // 2. Economic Powerhouse
  const ecoRanked = [...teams].sort(
    (a, b) => (b.stats.gdp + b.stats.treasury * 2) - (a.stats.gdp + a.stats.treasury * 2)
  );
  const ecoWinner = ecoRanked[0];
  const economicPowerhouse = {
    teamId: ecoWinner.id,
    teamName: ecoWinner.name,
    reason: `Dominant economic performance with $${ecoWinner.stats.gdp}B GDP and $${ecoWinner.stats.treasury}B Treasury reserves.`,
  };

  // 3. People's Government
  const peopleRanked = [...teams].sort(
    (a, b) => (b.stats.happiness * 1.5 + b.stats.food + b.stats.technology) - (a.stats.happiness * 1.5 + a.stats.food + a.stats.technology)
  );
  const peopleWinner = peopleRanked[0];
  const peoplesGovernment = {
    teamId: peopleWinner.id,
    teamName: peopleWinner.name,
    reason: `Unmatched public welfare standards with Citizen Happiness of ${peopleWinner.stats.happiness}/100 and Food Security of ${peopleWinner.stats.food}/100.`,
  };

  // 4. Best Diplomat
  const diplomatRanked = [...teams].sort(
    (a, b) => (b.successfulTradesCount * 30 + b.aidGiven) - (a.successfulTradesCount * 30 + a.aidGiven)
  );
  const diplomatWinner = diplomatRanked[0];
  const bestDiplomat = {
    teamId: diplomatWinner.id,
    teamName: diplomatWinner.name,
    reason: `Exemplary cross-border statesmanship with ${diplomatWinner.successfulTradesCount} successful trade treaties and $${diplomatWinner.aidGiven}B in emergency mutual aid.`,
  };

  // 5. Global Hero
  const heroRanked = [...teams].sort(
    (a, b) => b.globalFundContribution - a.globalFundContribution
  );
  const heroWinner = heroRanked[0];
  const globalHero = {
    teamId: heroWinner.id,
    teamName: heroWinner.name,
    reason: `Committed the largest share to existential survival with $${heroWinner.globalFundContribution}B invested in the World Threat Global Fund.`,
  };

  // 6. Best Prime Minister
  const topPMTeam = teams.find((t) => t.id === topTeamScore.teamId) || teams[0];
  const pmPlayer = topPMTeam.players.PRIME_MINISTER;
  const pmName = pmPlayer ? pmPlayer.name : `${topPMTeam.name} Prime Minister`;
  const bestPrimeMinister = {
    teamId: topPMTeam.id,
    teamName: topPMTeam.name,
    pmName,
    reason: `Masterful strategic direction leading ${topPMTeam.name} to #1 rank through balanced fiscal, defensive, and council votes.`,
  };

  return {
    bestNation,
    economicPowerhouse,
    peoplesGovernment,
    bestDiplomat,
    globalHero,
    bestPrimeMinister,
  };
}
