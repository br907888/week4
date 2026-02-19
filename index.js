// Import the MCP SDK classes we need:
// - McpServer: creates our server instance and lets us register tools
// - StdioServerTransport: handles communication over stdin/stdout (how Claude Code talks to our server)
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Import Node.js built-in modules for file system operations and path handling
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";

// The directory where all notes will be stored (./note-home/ in the project directory)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NOTES_DIR = path.join(__dirname, "note-home");

// Helper function: convert a title string into a filename-safe slug
// e.g. "Project Ideas" → "project-ideas"
function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // replace non-alphanumeric chars with hyphens
    .replace(/^-+|-+$/g, "");    // remove leading/trailing hyphens
}

// Helper function: validate a title and return the slug, or return an error response
function validateTitle(title) {
  const slug = slugify(title);
  if (slug.length === 0) {
    return {
      valid: false,
      error: {
        content: [
          {
            type: "text",
            text: `Invalid title "${title}". The title must contain at least one letter or number.`,
          },
        ],
        isError: true,
      },
    };
  }
  return { valid: true, slug };
}

// Create the MCP server instance with a name and version
const server = new McpServer({
  name: "dev-notes",
  version: "1.0.0",
});

// --- Tool 1: save_note ---
// Takes a title and content, saves the content as a markdown file in ./note-home/
server.tool(
  "save_note",
  "Save a note as a markdown file in the notes folder. The title is slugified for the filename.",
  {
    title: z.string().describe("The title of the note"),
    content: z.string().describe("The markdown content of the note"),
  },
  async ({ title, content }) => {
    // Validate the title produces a usable filename
    const result = validateTitle(title);
    if (!result.valid) return result.error;

    // Create the ./note-home/ directory if it doesn't exist yet
    await fs.mkdir(NOTES_DIR, { recursive: true });

    // Build the filename from the slugified title
    const filename = result.slug + ".md";
    const filepath = path.join(NOTES_DIR, filename);

    // Check if a note with this title already exists
    let overwritten = false;
    try {
      await fs.access(filepath);
      overwritten = true;
    } catch {
      // File doesn't exist yet — this is the normal case
    }

    // Write the content to the file
    await fs.writeFile(filepath, content, "utf-8");

    const message = overwritten
      ? `Note updated: ${filename} (overwritten) in ./note-home/`
      : `Note saved as ${filename} in ./note-home/`;

    return {
      content: [
        {
          type: "text",
          text: message,
        },
      ],
    };
  }
);

// --- Tool 2: list_notes ---
// Returns a list of all .md files in ./note-home/ with titles and last-modified dates
server.tool(
  "list_notes",
  "List all markdown notes in the notes folder with their titles and last-modified dates.",
  {},
  async () => {
    // Check if the notes directory exists
    try {
      await fs.access(NOTES_DIR);
    } catch {
      return {
        content: [
          {
            type: "text",
            text: "No notes found. The notes directory does not exist yet.",
          },
        ],
      };
    }

    // Read all files in the directory and filter for .md files
    const files = await fs.readdir(NOTES_DIR);
    const mdFiles = files.filter((f) => f.endsWith(".md"));

    if (mdFiles.length === 0) {
      return {
        content: [
          { type: "text", text: "No markdown notes found in the notes folder." },
        ],
      };
    }

    // Get file stats (last modified date) for each note
    const noteList = await Promise.all(
      mdFiles.map(async (file) => {
        const stats = await fs.stat(path.join(NOTES_DIR, file));
        const title = file.replace(".md", "").replace(/-/g, " "); // rough title from filename
        return `- ${title} (${file}) — last modified: ${stats.mtime.toLocaleString()}`;
      })
    );

    return {
      content: [
        {
          type: "text",
          text: `Notes in ./note-home/:\n${noteList.join("\n")}`,
        },
      ],
    };
  }
);

// --- Tool 3: read_note ---
// Takes a title, finds the matching .md file, and returns its contents
server.tool(
  "read_note",
  "Read the contents of a note from the notes folder by its title.",
  {
    title: z.string().describe("The title of the note to read"),
  },
  async ({ title }) => {
    // Validate the title produces a usable filename
    const result = validateTitle(title);
    if (!result.valid) return result.error;

    const filename = result.slug + ".md";
    const filepath = path.join(NOTES_DIR, filename);

    try {
      const content = await fs.readFile(filepath, "utf-8");
      return {
        content: [{ type: "text", text: content }],
      };
    } catch {
      return {
        content: [
          {
            type: "text",
            text: `Note "${title}" not found. Looked for ${filename} in ./note-home/.`,
          },
        ],
        isError: true,
      };
    }
  }
);

// --- Tool 4: delete_note ---
// Takes a title, finds the matching .md file, and deletes it
server.tool(
  "delete_note",
  "Delete a note from the notes folder by its title.",
  {
    title: z.string().describe("The title of the note to delete"),
  },
  async ({ title }) => {
    // Validate the title produces a usable filename
    const result = validateTitle(title);
    if (!result.valid) return result.error;

    const filename = result.slug + ".md";
    const filepath = path.join(NOTES_DIR, filename);

    try {
      await fs.unlink(filepath);
      return {
        content: [
          {
            type: "text",
            text: `Note "${title}" (${filename}) has been deleted from ./note-home/.`,
          },
        ],
      };
    } catch {
      return {
        content: [
          {
            type: "text",
            text: `Note "${title}" not found. Looked for ${filename} in ./note-home/.`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Start the server using stdio transport
// This connects the server to Claude Code's stdin/stdout communication channel
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Dev Notes MCP server running on stdio");
}

main().catch(console.error);
