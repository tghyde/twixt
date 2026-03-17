# TwiXt Game

I would like you to help me create a local two player game which runs in a web browser. The game is called TwiXt. The game is played on an $n \times n$ grid for some $n$. For now, we will allow two sizes, $n = 12$ or $n = 24$.

## Game description
The game board is a grid of $n \times n$ dots with the 4 corner dots missing. There is a square border which cuts off the outer rows and columns from the rest of the board. One pair of opposite sides of this border are colored blue, the other pair colored red (please choose a soft blue and red). These lines are the **goal lines** and the dots behind goal lines of a given color are that player's **goal dots**. The game will be in a panel floating in the middle of the browser window. At the top will be the following ASCII art title.
 ███████████                  ███              ███████████
░█░░░███░░░█                 ░░░              ░█░░░███░░░█
░   ░███  ░  █████ ███ █████ ████  █████ █████░   ░███  ░ 
    ░███    ░░███ ░███░░███ ░░███ ░░███ ░░███     ░███    
    ░███     ░███ ░███ ░███  ░███  ░░░█████░      ░███    
    ░███     ░░███████████   ░███   ███░░░███     ░███    
    █████     ░░████░████    █████ █████ █████    █████   
   ░░░░░       ░░░░ ░░░░    ░░░░░ ░░░░░ ░░░░░    ░░░░░    

When the game first launches or a new game starts, the use wll be prompted to select between the two board sizes. After this the board is displayed and it is blue's turn first. The panel behind the game board should be colored with the color of the player whose turn it currently is. There is a "new game" button located below the board which resets the game, starting with the prompt about board size.

On a player's turn, they select a pair of dots which are a knight's move apart from one another. A player can select a dot which is either unoccupied or is their color, but may not select a dot which is the opponents color. A player may not select a goal dot of another player, but may select goal dots of their own. Once a player clicks one dot, the possible second dots they can select should be highlighted. A second dot cannot be selected if there is a bridge of either player's color which the line segment connecting the two dots would pass through. When highlighting potential second points, take this constraint into account. If a player clicks the first point again, remove the highlighting and return back to the state where the program is waiting for the first click. Clicking on invalid options should simply do nothing. Once a player has chosen a valid second second point, change the color of both points and make them slightly larger, and place a line segment of the player's color connecting the two points. This segment will be referred to as a **bridge**. Once a bridge has successfully been placed, it switches to the other player's turn.

Players alternate taking turns until one player has built a chain of bridges that connects their goal points on opposite sides of the board. The first player to do this wins and the game ends. When a player wins, change the panel to their color and play a celebratory noise.

## Implementaion

I would like this game to run in a web browser, to be played locally between two players. So ideally it will be html, css, and javascript.