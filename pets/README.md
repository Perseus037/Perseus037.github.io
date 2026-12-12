# Pixel pets

A standalone, unofficial browser adaptation of [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism) by **RMvdesi**, based on [the original mascot rig](https://github.com/RMvdesi/obsidian-prism/blob/6a8919d/dual-mascot-rig.js). Copyright (C) 2026 RMvdesi. Adapted 2026-12-12. This component is distributed under [GPL-3.0-only](LICENSE). See [NOTICE](NOTICE) and [third-party credits](THIRD_PARTY_NOTICES.md), including the original pixel mascot foundation by 0DNANCY.

## Playing with the pets

- Tap a pet for a reaction. Tap again for more reactions, hold to pet it, or drag and release to toss or stack it.
- Right-click a pet to offer a donut. Alt-click to offer coffee.
- Tap the crystal for the next performance. Hold or right-click the crystal to choose a pet and an action. The available actions depend on the pet.
- With a pet focused, press Enter or Space to interact, D for a donut, or C for coffee. On the crystal, press the down arrow to open the chooser. Escape closes it.

## Source

This directory contains the complete source for the standalone frame. Serve these files as static files and open index.html in this directory. No build step is required.

The desktop canvas rig adds a playPose method for the chooser. The bond core is unchanged. The stage and styles adapt the original editor layout and interactions to a narrow browser viewport. The stage uses temporary in-memory state. No editor, account, local configuration or desktop service is required.
