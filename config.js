// Self-hosted Renovate for the rondodevs sites. Not meant for general use.
//
// Which repos: rondodevs repos with the GitHub topic "renovate".
// What you get, once a month: one pull request per site, never merged automatically.
//   *-backend   Craft, plugins and the PHP base image
//   *-frontend  every npm package within the ranges in package.json
// Security fixes come at once, in their own pull request.
// Everything else (major versions) waits in the repo's "Dependency Dashboard" issue.
module.exports = {
  platform: 'github',
  autodiscover: true,
  autodiscoverFilter: ['rondodevs/*'],
  autodiscoverTopics: ['renovate'],
  onboarding: false,
  requireConfig: 'optional',
  gitAuthor: 'Renovate Bot <renovate@plcd.nl>',

  extends: ['config:recommended', ':dependencyDashboard'],
  timezone: 'Europe/Rome',
  schedule: ['* 0-8 1-7 * 1'], // first Monday of the month, before 9am
  labels: ['dependencies'],
  automerge: false,

  enabledManagers: ['composer', 'npm', 'custom.regex'],
  // Update the lock file only; version ranges stay as they are.
  rangeStrategy: 'update-lockfile',
  postUpdateOptions: ['composerWithAll'],
  // Resolve Composer packages for the oldest PHP the sites run on; without this
  // Renovate uses the newest PHP and the lock file can't be updated.
  constraints: { php: '8.4.*' },

  // PHP: docker-compose.yaml names the weekly build of ghcr.io/rondodevs/craft-php it uses.
  customManagers: ['8.4', '8.5'].map(php => ({
    customType: 'regex',
    managerFilePatterns: ['/^docker-compose\\.ya?ml$/'],
    matchStrings: [`php_version=${php.replace('.', '\\.')}\\s+- base_date=(?<currentValue>\\d{8})`],
    depNameTemplate: `PHP ${php} base image`,
    packageNameTemplate: 'ghcr.io/rondodevs/craft-php',
    datasourceTemplate: 'docker',
    extractVersionTemplate: `^${php.replace('.', '\\.')}-(?<version>\\d{8})-web$`,
    versioningTemplate: 'regex:^(?<patch>\\d{8})$',
  })),

  packageRules: [
    {
      description: 'Our own plugins installed from local path repositories (not on Packagist)',
      matchPackageNames: ['plcdnl/*'],
      enabled: false,
    },
    {
      description: 'Backends: one pull request with Craft, plugins and PHP',
      matchManagers: ['composer', 'custom.regex'],
      matchUpdateTypes: ['minor', 'patch'],
      groupName: 'Craft, plugins and PHP',
      groupSlug: 'craft-minor-patch',
    },
    {
      description: 'Frontends: the monthly lock file update covers these; security fixes still come on their own',
      matchManagers: ['npm'],
      matchRepositories: ['/frontend$/'],
      matchUpdateTypes: ['minor', 'patch', 'pin', 'digest'],
      dependencyDashboardApproval: true,
    },
    {
      description: 'Backends: npm is only used to build assets',
      matchManagers: ['npm'],
      matchRepositories: ['/backend$/'],
      enabled: false,
    },
    {
      description: 'Major versions (e.g. Craft 5 → 6) only on demand from the Dependency Dashboard',
      matchUpdateTypes: ['major'],
      dependencyDashboardApproval: true,
    },
    {
      description: 'Backends: the pull request above is enough',
      matchManagers: ['composer'],
      matchUpdateTypes: ['lockFileMaintenance'],
      enabled: false,
    },
  ],

  lockFileMaintenance: {
    enabled: true,
    schedule: ['* 0-8 1-7 * 1'],
    commitMessageAction: 'Update npm packages',
  },

  vulnerabilityAlerts: {
    enabled: true,
    labels: ['security'],
    // One pull request per site instead of one per package.
    groupName: 'Security fixes',
    groupSlug: 'security',
    schedule: ['at any time'],
  },
  osvVulnerabilityAlerts: true,
};
