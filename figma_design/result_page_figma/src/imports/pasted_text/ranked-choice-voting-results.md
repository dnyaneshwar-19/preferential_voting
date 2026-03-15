🎨 Figma Make Prompt (Copy Paste)

Design a modern, minimalistic election result visualization interface for a Preferential Voting / Ranked Choice Voting system.

The current UI only shows numbers and text. Improve it so the interface visually explains the voting process step-by-step using charts, flow diagrams, and visual indicators instead of plain numbers.

The goal is to make the election results feel like a data storytelling dashboard rather than a static report.

Style inspiration:
modern data dashboards, Apple / Stripe / Linear UI style, clean minimal aesthetic.

Use:

rounded cards

soft shadows

subtle gradients

large whitespace

smooth visual hierarchy

Layout Structure

Create a round-based results interface where each round explains what happened in the election.

Each round card should contain:

1️⃣ Vote distribution
2️⃣ Tie detection
3️⃣ Tiebreak explanation
4️⃣ Candidate elimination
5️⃣ Vote redistribution

1️⃣ Vote Distribution (Visual Bars)

Instead of showing numbers only, create horizontal vote bars.

Example:

Candidate A ████████ 4
Candidate C ██████████ 5
Candidate D ████████ 4
Candidate E █████████████ 7

Requirements:

bar length proportional to vote count

candidate color fills

candidate avatar circle on left

vote number displayed at the end

Candidate colors:

A → blue
B → purple
C → green
D → orange
E → pink

2️⃣ Candidate Avatars

Each candidate should have a colored circular avatar with the candidate letter inside.

Example:

🔵 A Candidate A
🟣 B Candidate B
🟢 C Candidate C

This improves scanability and visual identity.

3️⃣ Tie Detection Card

Create a warning card when a tie occurs.

Design:

⚠ Tie Detected

Show tied candidates as pill chips.

Example:

[ Candidate A ] [ Candidate B ] [ Candidate D ]

Use:

yellow soft background

warning icon

rounded chip components

4️⃣ Tiebreak Visualization

Instead of numbers, show mini horizontal bar charts.

Example layout:

Tiebreak by 2nd Preference

A ████████ 2
B ███ 1
D ████████ 2

Requirements:

bars scaled by vote count

candidate color fills

compact mini chart style

5️⃣ Candidate Elimination

Create a red elimination card.

Show the eliminated candidate with a fade-out style and strike-through.

Example:

❌ Candidate Eliminated

[B] Candidate B

Visual design:

red soft background

faded candidate chip

cross icon

Optional animation hint:
candidate bar collapses or fades out.

6️⃣ Vote Redistribution (Flow Visualization)

Instead of text like:

B → A +1
B → C +1
B → D +1

Create a visual vote transfer diagram.

Layout example:

       B
    (3 votes)

   /    |    \
  ↓     ↓     ↓

 A      C      D
+1     +1     +1

Design requirements:

curved arrows

arrow thickness proportional to vote transfer

arrows colored using the eliminated candidate color

candidate avatars on nodes

This should resemble a Sankey-style flow diagram.

7️⃣ Round Timeline

Add a timeline at the top of the results page showing election rounds.

Example:

Round Timeline

●────●────●────●
R1 R2 R3 R4

Design:

active round highlighted

completed rounds filled

upcoming rounds faded

8️⃣ Visual Round Structure

Each round card should follow this structure:

ROUND 1

Vote Distribution (bar chart)

Tie Detected
(candidate chips)

Tiebreak Result
(mini bar chart)

Candidate Eliminated
(red elimination card)

Vote Redistribution
(flow diagram)

Visual Styling

Use:

Typography:
Inter / modern sans-serif

Spacing:
8px grid system

Components:

rounded cards

candidate avatar circles

pill tags

flow arrows

bar charts

Gradients:

Tie card → soft yellow
Elimination card → soft red
Redistribution card → soft blue

UX Goal

The interface should visually explain how the winner emerges through multiple rounds.

Users should understand:

• who is leading
• who is eliminated
• where votes transfer
• how the final winner is determined

without needing to read long text.

Output

Create:

• desktop results dashboard
• reusable components for candidates and rounds
• scalable layout for multiple rounds

The design should look like a modern election results dashboard that visually explains ranked choice voting.