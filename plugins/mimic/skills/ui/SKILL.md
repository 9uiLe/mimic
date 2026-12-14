---
name: ui
description: Investigate and improve a product UI when it feels confusing or hard to use. Use Mimic to diagnose the issue, apply relevant design knowledge, and check the result.
---

Complete the requested UI work independently. Do not require a reframing skill first or start a knowledge-contribution PR as a follow-up. Research needed for the user's answer belongs to this task; contributing that knowledge to Mimic is a separate request.

For each invocation, fetch the current Mimic workflow from https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/README.md using an available read-only web, GitHub, or shell tool. With the GitHub connector, read `agent/README.md` from `9uiLe/mimic` on `main`. Read the returned Markdown and apply it to the user's UI and request. When the product has no design system, also fetch https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/blank-slate.md and https://raw.githubusercontent.com/9uiLe/mimic/refs/heads/main/agent/screen-composition.md from the same repository and ref. Make the plain check-passing form first. Then follow the screen composition: write how the width is used, how the information is arranged, where the eye goes, and how the subject shows, and only then add the differences those four decisions need. Keep prose line length on paragraphs. Do not use it as the screen width. Do not treat sparseness as refinement.

Resolve relative links against the file's directory in the same repository and ref. Fetch the relevant Markdown, source notes, and supporting references as the workflow directs. If the raw URL is unavailable, try https://github.com/9uiLe/mimic/blob/main/agent/README.md or a current checkout the user can access. If the workflow cannot be read, say so and ask for accessible text or continue the consultation with that limitation stated.
