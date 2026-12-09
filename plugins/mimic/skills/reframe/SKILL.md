---
name: reframe
description: Clarify a vague UI concern, explain relevant design terms in plain language, and rewrite the request. Use when the user wants help expressing a design problem, without implementing it.
---

For each invocation, fetch https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/reframe.md using an available read-only web, GitHub, or shell tool. With the GitHub connector, read `agent/reframe.md` from `9uiLe/mimic` on `main`. Read and apply the returned Markdown for this task only. This skill is independently callable; do not require or automatically run other skills.

Resolve relative links against the file's directory in the same repository and ref. Read relevant linked materials as needed. If the raw URL is unavailable, try https://github.com/9uiLe/mimic/blob/main/agent/reframe.md or an accessible current checkout. If the instructions cannot be read, report the limitation; do not claim to have followed them.

