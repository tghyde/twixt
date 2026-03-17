# TwiXt Game - Version 2

A local two-player board game played on a grid, implemented with HTML, CSS, and JavaScript.

## How to Run
1. Open `index.html` in any modern web browser.
2. Select the board size (12x12 or 24x24).
3. Blue starts first.

## Rules
- Players alternate placing pegs and bridges.
- A bridge can be placed between two pegs of the same color that are a knight's move apart.
- Bridges cannot cross other bridges (of either color).
- The goal is to create a continuous chain of bridges connecting your two opposite goal lines.
- Blue connects Top and Bottom goal lines.
- Red connects Left and Right goal lines.

## Features
- Dynamic background colors based on current turn.
- Knight's move highlighting.
- Automatic win detection with pathfinding.
- Celebratory sound upon winning.
- Responsive floating panel UI.
