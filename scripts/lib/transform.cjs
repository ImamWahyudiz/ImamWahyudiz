const byDateDesc = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

function toPR(raw) {
  const merged = raw.state === 'merged';
  return {
    title: raw.title,
    url: raw.url,
    repo: raw.repository.nameWithOwner,
    state: merged ? 'merged' : 'open',
    date: (merged ? raw.closedAt : raw.createdAt) || raw.createdAt,
  };
}

function transformPRs(prs, { self, denylist = [], hackweekRepo, collab = [] }) {
  const lc = (x) => x.toLowerCase();
  const collabOwners = new Set(collab.map(lc));
  const orgMap = new Map();
  const collabMap = new Map();
  const hackweek = { prs: [], mergedCount: 0 };

  for (const raw of prs) {
    if (raw.state !== 'merged' && raw.state !== 'open') continue;
    const repo = raw.repository.nameWithOwner;
    if (denylist.includes(repo)) continue;
    const pr = toPR(raw);
    const owner = repo.split('/')[0];

    if (lc(owner) === lc(self)) {
      if (lc(repo) === lc(hackweekRepo) && pr.state === 'merged') hackweek.prs.push(pr);
      continue;
    }
    const map = collabOwners.has(lc(owner)) ? collabMap : orgMap;
    const key = lc(owner);
    if (!map.has(key)) map.set(key, { name: owner, merged: 0, open: 0, prs: [] });
    const org = map.get(key);
    org[pr.state] += 1;
    org.prs.push(pr);
  }

  const orgs = [...orgMap.values()];
  const collabs = [...collabMap.values()];
  for (const org of [...orgs, ...collabs]) {
    org.prs.sort((a, b) => (a.state === b.state ? byDateDesc(a, b) : a.state === 'merged' ? -1 : 1));
  }
  const byMerged = (a, b) => b.merged - a.merged || a.name.localeCompare(b.name, 'en');
  orgs.sort(byMerged);
  collabs.sort(byMerged);
  hackweek.prs.sort(byDateDesc);
  hackweek.mergedCount = hackweek.prs.length;

  return {
    orgs,
    collab: collabs,
    hackweek,
    stats: {
      merged: orgs.reduce((n, o) => n + o.merged, 0),
      open: orgs.reduce((n, o) => n + o.open, 0),
      orgs: orgs.length,
    },
  };
}

module.exports = { transformPRs };
