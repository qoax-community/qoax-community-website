# Agent instructions

## Agent skills

`skills-lock.json` pins the skills in `.agents/skills`, and `.claude/skills` has
a symbolic link to each one. Do not edit a skill from
[qoax-community/qoax-agent-skills](https://github.com/qoax-community/qoax-agent-skills)
here. Change it in that repository.

Eight pull request skills start only when a person names them: `babysit-pr`,
`council`, `file-pr`, `full-send`, `full-stop`, `modernize`, `sol-loop` and
`takeover`. In Claude Code, type `/file-pr`. In Codex, type `$file-pr`.

To update the skills, change them in qoax-agent-skills first. Then run this
command in the root of this repository, on a computer that has a `~/.claude`
directory, and commit the changes in `.agents/skills` and `skills-lock.json`:

```sh
DISABLE_TELEMETRY=1 npx skills@1.7.3 update -p -y
```

Without `DISABLE_TELEMETRY=1`, the skills CLI sends usage data to skills.sh.

On Windows, turn on Developer Mode, then clone with
`git clone -c core.symlinks=true URL`. Without symbolic links, Claude Code loads
none of the skills. To repair a clone, run `git config core.symlinks true`,
`rm -r .claude/skills` and `git checkout -- .claude/skills`.

### Web guidance

The `modern-web-guidance` skill runs its CLI with npx. It needs Node 22 or later
and access to registry.npmjs.org. Use the version of the CLI that the skill
names. Do not run these commands of the CLI: `install`, `update`, `uninstall`,
`set-baseline`, `set-allow-origin-trials` and `set-allow-volatile-features`. Do
not install a `modern-web-guidance` plugin from another marketplace for this
repository.

**Browser Support:** Chrome 111, Edge 111, Firefox 111 and Safari 16.4 or later.
These are the Next.js 16 default targets, because the site has no browserslist.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
