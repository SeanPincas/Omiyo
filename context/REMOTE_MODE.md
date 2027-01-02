# Remote mode

**State: ON** (switched on by Sean on 2026-12-31, 21:19)

Only Sean switches it, with "remote on" or "remote off" in the chat. How it works is in his
`remote-workflow` skill.

| For Omiyo | |
|---|---|
| Live page | http://localhost:5173, in Sean's Chrome on the laptop |
| Browser permission | Given by Sean on 2026-12-29, for localhost:5173 only: open it in a new tab, look, take pictures, close the tab |
| Not included | Typing passwords, logging in or out, the social login buttons, saving or deleting his real words, other sites |
| Needs to be open | Claude desktop app, Docker Desktop, Chrome logged in to Omiyo |
| Git | Given by Sean on 2026-12-29: add, commit, push and pull. Save points go on a branch, not on `main`. The repository is public, so check for keys before every commit |
| Restarts | Given by Sean on 2026-12-29: restarting the backend and the frontend, and commands that belong to it, such as database updates. Claude cannot run Docker commands from the chat, but saving a file restarts both, and the backend then updates its tables by itself |
