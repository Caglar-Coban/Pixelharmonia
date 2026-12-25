# Engine: adapted from Orchestra

`providers.py` comes from [Orchestra](https://github.com/poyrazpala/orchestra) by **Poyraz Pala** (`core/providers.py`, commit `a397f67`), used under the MIT License. Its full text is in [`LICENSE`](LICENSE). Two more files are adapted from the same project:

- `../konser.py`: the Chief loop and its instructions, from `core/agents.py`
- `../kullanim.py`: the quota readers, from `core/usage.py`

Changes made for Pixelharmonia:

- Stopping an agent closes its whole process tree on Windows, and work can start again afterwards.
- `.cmd` wrappers are replaced by the real program, and session ids work for command names with an extension.
- Runs without `/tmp`, and checks the command line length before starting.
- On Windows, Claude gets no shell tool. Antigravity gets no write or command tools; Pixelharmonia writes its edits instead.
- The image role runs outside plan mode so it can call the image tool.
