import { TOURNAMENT_BYE_TEAM_ID } from '../../types/TournamentTypes';

type RoundRobinFixture = {
  teamAId: string;
  teamBId: string;
  roundLabel: string;
  groupId: string | null;
};

function pairsRoundRobin(teamIds: string[]): [string, string][] {
  const ids = teamIds.filter(Boolean);
  const pairs: [string, string][] = [];
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      pairs.push([ids[i], ids[j]]);
    }
  }
  return pairs;
}

export function generateRoundRobinFixtures({
  teamIds,
  groupId = null,
  roundPrefix = 'League',
}: {
  teamIds: string[];
  groupId?: string | null;
  roundPrefix?: string;
}): RoundRobinFixture[] {
  const unique = Array.from(new Set(teamIds));
  const pairs = pairsRoundRobin(unique);
  return pairs.map(([a, b], idx) => ({
    teamAId: a,
    teamBId: b,
    roundLabel: `${roundPrefix} Match ${idx + 1}`,
    groupId,
  }));
}

export function generateKnockoutFixtures({
  teamIds,
  roundPrefix = 'Knockout',
}: {
  teamIds: string[];
  roundPrefix?: string;
}): RoundRobinFixture[] {
  // Minimal single-elimination: pair teams outer-in (top seed vs bottom seed).
  // If the count is odd, the leftover middle team gets a bye fixture (it is
  // recorded and auto-advanced) rather than being silently dropped.
  const unique = Array.from(new Set(teamIds));
  const fixtures: RoundRobinFixture[] = [];
  let lo = 0;
  let hi = unique.length - 1;
  while (lo < hi) {
    fixtures.push({
      teamAId: unique[lo],
      teamBId: unique[hi],
      roundLabel: `${roundPrefix} Round 1`,
      groupId: null,
    });
    lo += 1;
    hi -= 1;
  }
  if (lo === hi) {
    fixtures.push({
      teamAId: unique[lo],
      teamBId: TOURNAMENT_BYE_TEAM_ID,
      roundLabel: `${roundPrefix} Round 1 (Bye)`,
      groupId: null,
    });
  }
  return fixtures;
}

