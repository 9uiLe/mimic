---
name: mode
description: Work on design tasks in the Mimic style, choosing relevant principles and independent skills for the user's request. Use when the user asks to use Mimic mode or wants a common entry point for Mimic's design assistance.
---

For each invocation, fetch https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/mode.md using an available read-only web, GitHub, or shell tool. With the GitHub connector, read `agent/mode.md` from `9uiLe/mimic` on `main`. Read and apply the returned Markdown. Select only the work requested; do not run all skills in sequence. This mode does not authorize knowledge-contribution PRs by itself.

Resolve relative links against the file's directory in the same repository and ref. Read relevant linked instructions and principles before applying them. If the raw URL is unavailable, try https://github.com/9uiLe/mimic/blob/main/agent/mode.md or an accessible current checkout. If the instructions cannot be read, report the limitation; do not claim to have followed them.
