# usage-band

A Claude Code mod that shows your plan limits beside the prompt box: how much of the
5-hour window and the weekly limit you have used, and when each resets.

```
5h    46%  1:00 pm
Week  41%  Sun
```

- Percentages are green under 50%, yellow from 50% to 80%, red above 80%.
- The limits sit on a solid dark panel with a thin border, so they stay readable over
  any background or theme. Where the space is narrow, the border and reset times are
  dropped and the panel keeps its background.
- It shows in the desktop app's Code tab and in the terminal's fullscreen layout.
- Values come straight from Claude Code. Plan limits are only reported on Pro, Max and
  Ultra plans, after Claude's first reply in a session; until then nothing is shown.

## Install

At the prompt of a terminal session:

```
/plugin install usage-band --marketplace groupfyp68-sys/usage-band
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install usage-band --marketplace groupfyp68-sys/usage-band
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then
Plugins, Add marketplace with `groupfyp68-sys/usage-band`, then Add plugin.
