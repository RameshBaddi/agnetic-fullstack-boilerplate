---
name: issue-resolution-log
description: Every time you encounter an issue and successfully resolve it, append an entry to the appropriate section below using the template. Do not delete or rewrite existing entries — only append. Keep entries concise and actionable so future agents can reuse the fix.
---
# SKILL.md — Issue Resolution Log

> **Agent Instruction:** Every time you encounter an issue and successfully resolve it, append an entry to the appropriate section below using the template. Do not delete or rewrite existing entries — only append. Keep entries concise and actionable so future agents can reuse the fix.
>
> **Section selection guide:**
> - If the fix is specific to **macOS** → add to **macOS Issues & Resolutions**.
> - If the fix is specific to **Windows** → add to **Windows Issues & Resolutions**.
> - If the fix applies to **both platforms** → add to **Cross-Platform Issues & Resolutions** (do not duplicate into OS sections).

---

## Table of Contents

1. [How to Add an Entry](#how-to-add-an-entry)
2. [Known Recurring Issues (Index)](#known-recurring-issues-index)
3. [Cross-Platform Issues & Resolutions](#cross-platform-issues--resolutions)
4. [macOS Issues & Resolutions](#macos-issues--resolutions)
5. [Windows Issues & Resolutions](#windows-issues--resolutions)

---

## How to Add an Entry

Use this template for every resolved issue:

```markdown
### [Short Issue Title]
- **Date:** YYYY-MM-DD
- **Context:** Where/when the issue occurred (tool, command, file, environment).
- **Symptom:** What the error or failure looked like (include error message if any).
- **Root Cause:** Why it happened (if known).
- **Resolution:** Exact steps or commands used to fix it.
- **Verification:** How you confirmed the fix worked.
- **Tags:** `#category` (e.g., `#build`, `#permissions`, `#path`, `#dependency`)