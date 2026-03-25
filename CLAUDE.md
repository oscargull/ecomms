# Project Amazin App

> Persist project context and utility references to Obsidian Vault via the Obisidan MCP

## Vault Entry Point

**Obsidian MCP** look for AMAZIN.md via the MCP
**Filepath:** ~/Documents/Obsidian/main/Amazin/AMAZIN.md

## Context Rules
- **Project ID:** `amazin` (use in all tags)
- **Note Type Prefixes:** `dec-`, `rsc-`, `idea-`, `bug-`
- **Atomic Limit:** 500 words max per note
- **Required Frontmatter:** `project`, `type`, `status`, `date-created`
- **Link Policy:** Always link new notes back to AMAZIN.md index
- **Tag Taxonomy:** `#project/amazin`, `#type/decision`, `#status/active`

## Vault Persistence Protocol

When creating or modifying notes in Obsidian:

2. **Naming Convention**
   - Format: `{type}-{seq}-{slug}.md`
   - Examples: `dec-001-react-choice.md`, `tsk-2026-03-04-sync.md`
   - Sequence numbers are per-project, per-type

   types: task (tsk), decision (dec), resource (rsc), idea (idea), bug (bug)

3. **Link Requirements**
   - First line of content must link back: `> Parent: [[AMAZIN]]`
   - Use `[[filename|display text]]` for readability

4. **Tagging Strategy**
   - Always include: `#project/{project-id}`, `#type/{note-type}`
   - Status tags: `#status/active`, `#status/archived`
   - Context tags: `#needs-review`, `#synthesized`, `#raw-input`

5. **Atomicity Check**
   - Before saving: "Does this note contain more than one concept?"
   - If yes, split into `note-001a.md` and `note-001b.md`
   - Create a hub note if splitting: `note-001-index.md`

6. **Entry Point Maintenance**
   - Update AMAZIN.md "Current State" section after significant changes
   - Add new notes to appropriate index section in AMAZIN.md
   - Archive (don't delete) obsolete notes with `#status/archive
