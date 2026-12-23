# renovate-config

Keeps the [rondodevs](https://github.com/rondodevs) sites up to date. It opens pull requests;
you read them and press **Merge**; Coolify deploys. Nothing is merged on its own.

> Public only so it can run from a single place. Not a general-purpose preset.

## What arrives

| When | What |
|---|---|
| First Monday of the month | One pull request per site: Craft, plugins and PHP on backends, npm packages on frontends |
| Within a day of an advisory | A separate pull request labelled `security` |
| Never on its own | Major versions (e.g. Craft 5 → 6): tick them in the repo's *Dependency Dashboard* issue |

Frontends run a `Build` check on every pull request. Red check: don't merge.

`nuxt-layers` is a library, not a site: it uses the [`nuxt.json5`](nuxt.json5) preset from
its own `renovate.json`, with separate pull requests and automatic merges once CI passes.
Don't use that preset on sites.

## Doing it

1. Open <https://github.com/pulls?q=is%3Aopen+is%3Apr+label%3Adependencies%2Csecurity+user%3Arondodevs>.
2. Read the pull request, check that `Build` is green on frontends, press **Merge**.
3. Wait for Coolify, then look at the site (and log in to the CMS for backends).
4. Something wrong? In Coolify open the app, *Rollback*, and pick the previous image,
   or press *Revert* on the pull request. A Craft update may change the database: in
   that case also restore last night's backup from Coolify.

**Urgent PHP fix:** run *Build image* in `rondodevs/craft-php`, then *Renovate* here with
"Open every pending update now", then merge.

## Adding or removing a site

Add or remove the GitHub topic `renovate` on its repo. The rules are all in [`config.js`](config.js).

## The token

The workflow needs a `RENOVATE_TOKEN` secret: a classic personal access token with the
`repo` scope. **When it expires everything stops**: put the date in your calendar.
Runs are listed under *Actions*; red means nothing is being updated.

Logs stay at `warn` level because Actions logs of a public repo are public. The *dry run*
option logs repo names and planned updates: use it sparingly.
