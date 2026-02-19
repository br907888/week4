# Process Reflection

## What I Built

I built a Model Context Protocol (MCP) server called `dev-notes` that lets users save, list, read, and delete markdown notes directly through Claude Code. The server leverages four untique tools: `save_note`, `list_notes`, `read_note`, and `delete_note' The server then stores notes as markdown .md files in a local `note-home/` folder. This specific folder helped to clean up my code and allowed for a streamlined storing/retreiving process. One key design feature that was implemented was the slugifying of note titles into safe filenames for storage. For example, the note Task List would be slugified into the file name of task-list.md This ensures that the file system is clean without requiring users to think about naming conventions. I also wanted to customize the server and include the ability to delete notes by referencing their name.

## How Claude Code Helped

Claude Code was icnrediby useful in not only assisting with the heavy lifitng of development, but it also provided me with needed context that actively explained what I was doing and why I needed to proceed in a specific way. For example, I was a little confused with some of the definitions, libraries, and module specifications, so I asked claude to take my CodeTour file and restructure the leanring approach. I asked Claude to "Verify and update the CodeTour file (`.tours/mcp-server-walkthrough.tour`) to match actual code line numbers and add more detailed explanations to the tour file for better understanding." I specifically asked this "detailed undertstanding to be in the form of easy to read bullet points complete with an individual summary of each notable step."

When I finished with the intial tutorial developing the server, I knew I wanted to take my undertsanding further and include a delete tool for my notes. I then prompted Claude to "Add another tool to the server titled delete_notes. Give it the ability for users to delete a selected note from the notes folder." The notes folder was the inital name of my note-home folder, and I asked Claude to implement this change to ensure consitency with my custom storage setup. Claude walked me through the process and gave me detailed descriptions explaining how the delete_notes tool would be added into the current tool lineup, complete with an added test to ensure its effectiveness.

## Debugging Process

One of the first challenges I encountered was figuring out how the server should handle unconventional cases and input. Early on, I wanted to account for instances in which the server passed a title made up entirely of special characters — something like `"!!!"`  — and the slugify function reduced it to an empty string, which would have created a file named `.md` with no actual name. This would have silently broken the file system in a hard-to-trace way. To address this, I asked Claude to assist in debugging. It provided guidance in implementing a `validateTitle` helper. This then checks whether the resulting slug has any length before proceeding, and returns an error message if not.

A second edge case came up with `read_note` and `delete_note`. If a user referenced a note that did not exist, the initial implementation would throw an unhandled Node.js file system error that was not meaningful to Claude or the user. I asked Claude to debug, and it wrapped the file operations in `try/catch` blocks so that a missing note returned a clear message as opposed to crashing or returning a cryptic trace.

The overwrite behavior in `save_note` also required deliberate handling. Without a check, saving a note with the same title as an existing one would silently replace it. Claude assisted with this bug by running a file existence check using `fs.access` before writing, so the server could distinguish between a new save and an overwrite and report accordingly.

Testing these cases required Claude to deliberately trigger each failure path. This included submitting blank titles, reading notes that didn't exist, and saving duplicate titles. Along with this, I had Claude verify that the returned messages were clear and that the server remained stable throughout.

## How MCP Works

MCP (Model Context Protocol) is a standardized method that allows for AI models to successfully communicate with external sources, tools, and data systems that negates the need for AI to call an API randomly. The structure makes the experience cleaner and simpler to utlize.

MCP structure is divided into three major components.

1. Client
This is the specific AI system, for example, like Claude Code and ChatGPT. The model does not have direct access to the data system or filebase, but it facilitates the dialogue with the user and sends structured requests through the MCP.

2. MCP Server
The MCP Server is the intermediary between the Client and Tools. The MCP server makes sure that tools are reigstered, requests are validated, and controlled permissions being sent back to the model.

3. Tools/Sources
This final level relates to file system access, database queries, repos, and internal business systems. These tools are then safely exposed to the AI model for use.


## What I'd Do Differently

If I had to make any changes, upon a redesign, I would definitely want to implement the delete tool at the same time as the other tool as opposed to later. It didn't hinder my workflow too much, but I did notice that not consolidating the tools greatly taxed my token usage, so I think combining the two would be able to save on token space.

I would also look to include a more robsut and mutli-layered filing system that would allow users to save notes into unique subdirectories as opposed to a set flat folder.
