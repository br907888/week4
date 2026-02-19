# dev-notes-server

My first Model Context Protocol (MCP) server, that gives users the ability to write and save markdown notes. The user can then read the notes back, list the current notes cureently stoed in the note-home folder, and delete selected notes. The server allows users to oversee and manage their developer notes without having to use another app, and allows for direct communication with your Claude Code Assistant. This makes for a very intuitive and responsive tool that negates circuitous use of ther platforms.

## What It Does

The server gives Claude Code access to four unique tools:

save_note | Save or overweite a markdown note file by title and content

list_notes | List all of the saved notes along with last modified dates

read_note | Read the contents of a note based on the title

delete_note | Delete a note by its title

Notes are stored as `.md` files in a folder called `note-home/` inside the project directory. Titles are automatically converted to slug-style filenames (e.g. `"Project Ideas"` → `project-ideas.md`).

## Installation

**Prerequisites:** Node.js 18 or later

1. Clone or download this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Add the server to your Claude Code MCP configuration. Open (or create) `~/.claude/mcp.json` and add the following, replacing the path with the actual path to your `index.js`:
   ```json
   {
     "mcpServers": {
       "dev-notes": {
         "command": "node",
         "args": ["/absolute/path/to/dev-notes-server/index.js"]
       }
     }
   }
   ```
4. Restart Claude Code. The `dev-notes` tools will now be available in your session.

## Usage Examples

**Example 1 — Saving a note for a meeting**

> "Save a note called Meeting Notes with the content: Discuss site redesign on Thursday"

Claude will then call `save_note`, then slugify and store the content as `meeting-notes.md` in `note-home/`.

**Example 2 — Listing and reading meeting notes**

> "List all my notes."

Claude returns every `.md` file in `note-home/` along with when each was last modified.

> "Read my Meeting Notes."

Claude reads `meeting-notes.md` and returns its full content.

**Example 3 — Deleting the meeting note after the meeting**

> "Delete my Meeting Notes."

Claude calls `delete_note`, removes `meeting-notes.md`, and confirms the deletion.

## Limitations & Known Issues

- **No search.** There is currently no tool to search for note contents beyond knowing the title of the desired note.

- **Title collisions.** Two different titles that slugify to the same string (e.g. `"My Note"` and `"my--note"`) will map to the same file and overwrite each other, and the tool will give the user a warning that the note has been overwritten.

- **Local storage only.** Notes are saved to the local filesystem. They are not accessible from other machines, or backed up to them.

- **No folders or tags.** All notes live in a single flat directory; there is currently no subfolder organization yet.
