const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { transformPRs } = require('./lib/transform.cjs');

const USER = 'ImamWahyudiz';
const OUT = path.join(__dirname, '..', 'src', 'data', 'github.json');

// --visibility public: local builds run as the logged-in user and would otherwise leak private repos/PRs into the bundle.
const gh = (args) =>
  JSON.parse(execFileSync('gh', args, { encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'pipe'] }));

try {
  const prs = gh([
    'search', 'prs', '--author', USER, '--limit', '100', '--visibility', 'public',
    '--json', 'repository,title,state,url,createdAt,closedAt',
  ]);
  const rawRepos = gh([
    'repo', 'list', USER, '--limit', '100', '--visibility', 'public',
    '--json', 'name,description,primaryLanguage,stargazerCount,url,pushedAt,isFork,isArchived',
  ]);

  if (prs.length === 0) throw new Error('empty PR search result');
  const { orgs, collab, hackweek, stats } = transformPRs(prs, {
    self: USER,
    denylist: ['kubernetes-sigs/contributor-playground'],
    hackweekRepo: `${USER}/docbuild-llms-eval`,
    collab: ['IndahCodee'],
  });
  const repos = rawRepos
    .filter((r) => !r.isArchived)
    .map((r) => ({
      name: r.name,
      description: r.description,
      language: r.primaryLanguage ? r.primaryLanguage.name : null,
      stars: r.stargazerCount,
      url: r.url,
      pushedAt: r.pushedAt,
      isFork: r.isFork,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  // A merged PR cannot un-merge, so a lower count means a bad fetch.
  if (fs.existsSync(OUT)) {
    const prev = JSON.parse(fs.readFileSync(OUT, 'utf8'));
    if (prev.stats && stats.merged < prev.stats.merged) {
      throw new Error(`merged count dropped (${prev.stats.merged} -> ${stats.merged})`);
    }
  }

  const data = { orgs, collab, hackweek, stats, repos };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log('github.json updated', JSON.stringify(stats), 'hackweek', hackweek.mergedCount);
} catch (err) {
  console.warn('[fetch-github] skipped, keeping existing github.json:', err.message.split('\n')[0]);
  if (process.argv.includes('--strict') || process.env.FETCH_STRICT === '1') process.exit(1);
}
process.exit(0);
