# Fill or Bust Score Card

A single page PWA application using vanilla JavaScript/HTML and utilizing local storage. Responsive views with a condensed phone view and a more detailed horizontal tablet view.

## Features
- Three Game Modes
  - **Virtual Dice & Cards**: full featured game mode where virtual dice and cards are rolled and drawn.
  - **Virtual Cards**: Cards are handled virtually, but dice are manually rolled.
  - **Score Card**: Tracks the play of a physical game via manual input of dice & cards.
- *All modes*: Record scores for a game of Fill or Bust, tracking points scored from dice and bonus earned with cards, which card(s) they received and whether they successfully filled those cards, No Dice cards, Vengeances given/received, and points lost from busting, etc.
- A list of players, stored in local storage, with the date & time of games played, score position (with 1 being the winner), the score, the number of each type of card they received for that game, points lost to vengeances and points lost pushing their luck
- Full game details are recorded in local storage for the last X games, and after that turn specific details are removed but player and game summaries are preserved. 
- Utilize an Undo Stack to handle turn undoing 

### Game Screens
Should include at least:
#### New Game
On the new game screen you choose game options, players and player order.
- Top of screen is a list of players, remembered from previous game.
- Player list should be drag/drop sortable to alter player order.
- Allow user to select from a list of existing players or add a new player.
- Player list should have a favorites section at the top, then all players alphabetical below.
- New game screen lists game options:
  - Game Mode: Virtual Dice & Cards, Virtual Cards, Score Card Primary as dropdown, defaults to Score Card.
  - Target Score as an input field that allows any values, with buttons for 10k (default) and 5k. Field should be in 1000’s and allow decimals ex: [3.5] k
  - Optional game modes should be listed with check boxes, OK if the screen has to scroll to see all of them.
    - They should have an info (i) icon with a pop up explaining the rule.
    - The optional game rules should be in this order and default to:
      - Show Down - true
        - Play doesn’t end immediately upon the first person who reaches the target.
      - Add to Fill - true
        - Allow 1 & 4 and 2 & 3 combos act as a 5 when filling.
      - Must Bust Penalty - false
        - Points are deducted from your score when you bust, and also recorded as points lost.
      - Vengeance - No Quitters - false
        - If you accept a vengeance you must fill or bust, you cannot pass and bank points.
      - Vengeance - No Points - false
        - If you succeed at a vengeance you sacrifice your points that turn.
      - Vengeance - Steal Points - false
        - If you succeed, you steal the points from your opponent rather than the points you rolled.
      - Vengeance 5000 — Team Play Variant
        - If you’re playing Team Play, this doubles the vengeance penalties.
    - Optional rules should have an (i) info icon and a tool tip with the above descriptions.
    - 
      - Vengeance — No Points and Steal Points are mutually exclusive, toggling one on forces the other off.
  - Team mode is handled as if they are a single player, their name field has the team name.
  - List tournament rules on the rules page but don’t implement functionality for it.
  - Game options should be stored locally so future new games use the last settings.

#### Player details
On the player details screen there should be options for managing a player.
- Name can be edited but should be confirmed that you meant to. (Have an edit icon after the name and a confirmation after the change.)
- Checkbox to include in Favorites.
- Option to delete at the bottom, with a confirmation (Are you sure you want to delete this player?) before deleting. 
  - If there is game history a second confirmation with “are you really really sure, this will permanently remove all player history.” If history is removed, their stats are deleted but name stays in game history.
- List of all player games, with their score, place in the game (with a gold star icon for first place).
- Click on any game goes to Game Details for that game.

#### Game History
A list of all previous games.
- Game list should show a Date (Shortend to “Today” for same day) and game order based on time. (With 1 being the first game that day)
- Game list should Highlight the winner, then list the other players on a line below.
- Tapping on a game goes to game details.
- Should have a settings icon somewhere that sets how many games are stored. And an option to purge all history, or purge older than a time frame (1 month, 3 month, 6 months, 1 year). 
  - An estimate on how much memory is being used for storage and a max allocation.
  - Choose how many games to store full turn details. (Default 20).

#### Game Details
A game summery and list of all players
- At the top Winner name and final score.
- List of all cards successfully filled by all players.
- A list of each player (clickable to player game details) 

#### Player Game Details
Game stats for that player and each turn.
- Player name at the top, with finishing place and final score.
- List of all cards successfully filled this player. (Same as Game Details, show card icon and total)
- List of every turn, with card icon on left, card X’d out if it was not filled and score for that turn. (or greyed out and italic for points busted).
  - Turns should be indicated with a turn number before the first row for that turn. Additional rows as needed after a fill, so one row is one card plus up to six dice scored. Cards with more that one fill (double trouble and must bust) add more rows with no card icon before them.
  - Tapping on a row slides a box down showing the dice scored, grouped in sets by roll.
- Four score tallies for each player:
  - Points at Risk - Score from current turn before you’ve passed or busted.
  - Total Score - Current total points recorded (Not counting points at risk)
  - Points Lost - Total points lost from busting, Vengeance, and Must Bust (if playing in penalty mode)
  - Push your luck - Total points lost from pushing your luck when you didn’t have to. (Only tallies when you bust on cards that do not require you to fill, like bonus cards, or vengeance when not in No Quitters mode.)

#### Instructions
Display Game instructions MD file.

#### **Game Screens**:
##### Score Card Mode
Primary game screen for a physical game. Cards and Dice are manually entered.
- Start of turn, give a list of all the the available cards as graphic icons, tap on a card and it moves to the top of the screen, with six empty slots for dice that score. 
  - If a Vengeance is drawn, there should be pop up showing the card full size with an option to accept or discard before moving to the top screen. 
    - If the current player is in or tied for the lead, then accept is greyed out.
    - Discard goes back to the card selection screen.
  - If a No Dice is drawn it gives a pop up with the No Dice card and a single button for next player.
- Once a card is drawn the score input keyboard is displayed.
  - Tapping a score key records one or more dice as scoring, updating the points at risk, the dice are displayed in the top dice scored row, with sets of dice touching (ex 3 of a kind) and space between separate dice. A vertical line should separate each set of dice rolls.
  - Roll Button - locks the scored dice in, updates the number of available dice.
  - New Card Button - Reset the available dice to 6, display the card list to select the next card and repeat the process. Score stays as “Points at risk”.
  - Stop Button - Ends turn and records score.
  - Bust button - Ends turn and records lost points.
  - Undo button - For accidental button pressed, steps back to the last state: Removes dice scored, if Roll/Card button was pressed, it undoes that as well.

##### Virtual Cards & Real Dice Mode
In this mode the dice are manually entered but the cards are drawn from a randomly shuffled virtual deck.
- Interface is similar to Score Card Mode, But instead of giving a list of cards to choose, one is randomly drawn from the virtual deck.
- Virtual deck is automatically shuffled and reset upon drawing the last card.
- Drawing a Vengeance card from the virtual deck behaves the same as choosing a vengeance card from the manual list, it gives a full size pop-up and the option to accept or discard.

##### Virtual Dice & Cards Mode
In this mode the game is entirely virtual, with cards and dice being handling virtually drawn and rolled at random.
- Similar to Virtual Cards & Real Dice Mode, but the Score Input Keyboard removes the first 5 rows for score inputs, and the “BUST!” button row is removed and the remaining buttons are shifted down. In its place the tossed dice (1 to 6) show up randomly space but not overlapping, at random angles like tossed dice, with random values 1-6.
- Clicking on a die highlights it and adds it to the Scored Dice once a score is possible.
  - Clicking a 1 adds the die to the score, highlighting the die both in the score box and on the “tossed dice” area. clicking it again deselects it. Clicking two more 1s and they join together in the score box as three 1s.
  - Clicking a 3 highlights it but doesn’t move to the score till three 3s are clicked.
  - Dice that cannot score cannot be selected. (A light green boarder glow on dice that can score, an orange glow on selected dice. If it’s possible to Add to Fill, and that mode is active, 2/3 and 1/4 pairs should be highlighted if all dice can be used.) 
  - The score is committed to the points at risk tally when you hit Roll, or banked when you hit Stop.


#### All of the Game screens share the following:
- Current Player’s name, place & Score at the top of the screen.
- Below players name “Points at risk: ” giving the total for the points from this turn that have not been recorded yet.
- Below the points at risk is a space to display the dice that have scored. With the point values for those dice small below each die or set of dice.
- On tablet aleaderboard list on the left side of the screen, on phone its a slide out drawer.
- A small previous player button to take you back to the previous players turn if we ended a turn by accident.
- Card Counting on the right side of screen as a slide out drawer.
- Options menu as a hamburger menu in the upper left with 
  - Rules - pop over of rules screen
  - New game - end current game and goes to start menu
  - Turn List - pop over if the current game showing turns as a table of scores.

#### Turn List
List of the full turn scoring as a table.
- Players name as table header
- One row per turn showing score of that turn or ND
- Successful vengeance adds a line with only the points gain/lost for players
- Left most column is turn number

### Common Interface Elements

#### Score Input Keyboard
The input is a grid of buttons as a keyboard style input where each row of buttons is the full with of the total score input keyboard, with SVG graphics representing dice values as follows by row:
- Three buttons, with three dice per button as 1 1 1, 2 2 2, 3 3 3 
- Three buttons, with three dice per button as 4 4 4, 5 5 5, 6 6 6
- One button with 6 dice as 1 2 3 4 5 6 for straights.
- Two buttons with one die each, 1 & 5 for single die scores.
- Three buttons, undo with a backward arrow, then with two dice each as 1 4, 2 3. 
  - If add to fill mode is not active they are permanently greyed out.
  - If someone tries to add to fill without fill and hints Roll or Stop, give an error that add to fill must use all the dice.
  - In score card and virtual card/real dice modes, we need to let them add even when there is 3 or more spare dice because it’s possible to add to fill up to 3 pairs.
- Two buttons “Roll”, “Stop” for most cards.
  - Stop is greyed out for cards that do not allow you to stop until the card requirements are fulfilled or you Bust. (Double trouble, Fill 1000, & Must Bust, and Vengeance in No Quitters Mode.)
  - When a player fulfills a cards requirements (filling for most cards, filling twice for Double trouble), this row changes to two active buttons “New Card” and “Stop”.
- Bottom row is full width “Bust!”, it is spaced with half a button height below the previous row to minimize false presses, and it’s hidden in Virtual dice mode, moving the entire keyboard down so that there is more space for the virtual “dice roll” area.
- The buttons are greyed out unless it’s possible to score those with the remaining dice. (Example straight is only viable with six dice to roll, the 3x need at least 3 dice remaining, add to fill is only available when active and there are two or more dice.)

#### Leaderboard
Left side drawer listing current game stats. 
- List of players sorted by either player order or current rank based on the score. Header should list “Play Order” or “Ranking” and be clickable to change sort.
- Each player eyed should be in their own outlined box. Current Player is Highlighted
- Basic details for each player that is always visible:
  - Left most side of box is rank “1st”, “2nd”, “3rd”, etc
    - Fixed with, Bold text, 1st is Largest and Gold.
  - Rest of player box is one area with two lines
    - Name on line one
    - Current score on line two
  - Far right side of the player box should be a triangle to toggle details for just this player.
- Extra details should be a drawer that slides down underneath the players box and shows:
  - Points to Win - How much you need to either hit the target score or top the leader.
  - Points to Tie - How much you need to tie with first place.
  - Points Lost - Total number of points lost to busts. (In parentheses points lost pushing your luck)
  - Number of Fills - How many times you’ve successfully filled and kept the points.
  - No Dice - Number of cards received 
  - Vengeance Served - Number they’ve successfully filled
  - Vengeance Received - Number 
  - If you’d received one or more successful Vengeance, add an indented list of the players who gave it to you.
  - Other Cards - Drop down toggle to all cards received with a double count (filled/total)

### Turn Order
- Start with a card draw (automatic or manual depending on game mode).
  - No Dice the turn is over.
  - Vengeance has the option to discard and draw a new card.
  - All other cards proceed to rolling.
- Rolling starts with 6 dice, dice rolled decreases by number of dice scored.
- If a roll does not score points you Bust and lose all unbanked points.
  - Except for Must Bust! in normal mode, then you bank all the points at risk to your score.
- Each turn should record the card(s) received and the dice that scored.
  - Dice are always in sets of 6
  - Most cards are limited to one set of six but double trouble is two sets of six and must bust is any number of sets.
  - Each roll should record the dice that scored, either as single dice or in groups of 2 (add to fill), 3 of a kind or 6 (Straight).
  - The total score should be recorded including bonuses from cards.
  - Stolen points from Vengeance are recorded as normal points.
  - A turn should have a Boolean for busted, those points don’t go towards your score but instead a lost points counter for all lost points, and points lost by pushing your luck (only add to it when busting on a card that doesn’t force you to roll, such as bonuses and vengeance depending on game mode.)
- New card button
  - **Points at Risk** carry over to a new card *except* after a successful Vengeance/Double Trouble lock-in or when drawing *Must Bust! Penalty* mid-turn, which bank existing points immediately and reset **Points at Risk** to `0`.
- End of game starts with the first person to equal or exceed the target score. In normal game mode the game ends immediately. In Show down mode:
  1. Everyone remaining gets 1 final turn after someone hits the target score.
  2. Outscoring the leader resets the final round for everyone else.
  3. A Vengeance dropping the leader below the target score cancels Show-Down and resumes normal play.

⠀

### Card Counting
A drawer on the right side of the screen that contains:
- A count of how many cards have been played this game.
- A count of cards remaining in the deck.
- A list of cards with an Icon for the card and it’s name
  - on a line below a count of:
    - Total cards of that type.
    - Number played this game.
    - Remaining in deck for this shuffle.
  - Counts should be numbers separated by /
  - A key should be below all the cards of “Total / Played / Remaining”
- In the bottom of the drawer a count of how many times the deck was shuffled.
- In Score Card mode the bottom of the drawer should be a shuffle button to indicate the deck was shuffled, otherwise assume it was shuffled when the last card available is recorded as drawn.
  - In Score Card mode the number of remaining per type is reset.
  - In Score Card mode, fail gracefully if a card played does not match the remaining cards in the virtual deck. Reset the card counter and place a warning at the bottom of the card counting window “Unexpected Card Played” that is clickable with a pop up “An unexpected card was played [card name]. Check your deck for missing cards.”

## Responsive Priorities
The priority should be to minimize scrolling as much as possible on main game screens, while sizing the interface to fill the screen as much as possible.
- Phone priority in portrait mode.
  - Leader board is a drawer on the left with a tab to expand
  - Card counter is drawer on the right with a tab to expand
- Tablet priority is landscape mode.
  - Player list/leader board should be in a column on the left side of the screen always visible. 
  - Card Counter has a show/hide tab.
  - Play area adjusts when Card Counter is open to not cover any of the interface.
- Setup screens and game/player history should emphasize vertical scrolling.

## Graphics
Generate SVG graphics for the dice and the card types, with a folder to place finished graphics later.

Use a Black/Red/White color palette similar to Fill or Bust graphics, with greyscales.


#Utilities/Games/Fill or Bust#