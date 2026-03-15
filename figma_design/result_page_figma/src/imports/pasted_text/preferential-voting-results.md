🎨 Figma Make Prompt — Preferential Voting Result Page

Prompt:

Design a modern, minimalistic election results visualization page for a Preferential Voting / Ranked Choice Voting system.

The page should clearly show how votes change across rounds until a winner is selected.
The design should feel clean, data-driven, and slightly futuristic, similar to a live election dashboard.

Style Direction

Minimalistic UI

Modern data dashboard aesthetic

Clean whitespace

Rounded cards

Smooth visual hierarchy

Apple / Stripe / Linear inspired UI

Subtle shadows and soft gradients

Focus on clarity of voting rounds

Color Theme

Primary: Deep Indigo / Royal Blue
Accent: Electric Blue / Cyan
Neutral: White / Light Gray backgrounds

Candidate colors:

A → Blue

B → Purple

C → Green

D → Orange

E → Pink

Winner should glow or highlight.

Layout Structure
1️⃣ Header Section

Top header bar with:

Left:
Election Results

Subtext:
Preferential Voting (Ranked Choice)

Right side:

Total ballots

Current winner

Election ID

Example:

Election Results
Preferential Voting System

Total Ballots: 20
Winner: Candidate C
Rounds: 4
2️⃣ Winner Announcement Card

Large centered card.

Content:

🏆 Winner: Candidate C

Vote count: 13 votes

Majority achieved in Round 4

Design:

Large typography

Confetti or glow accent

Soft gradient background

Badge: “Majority Winner”

3️⃣ Round Visualization Timeline

Below the winner card create a horizontal timeline of rounds

Each round is represented as a card or step node.

Example structure:

Round 1 → Round 2 → Round 3 → Round 4

Each round card expands vertically to show:

vote counts

elimination

redistribution

4️⃣ Round Card Design

Each round card should contain:

Round Title

Round 1

Vote Distribution Chart

Use horizontal bar charts showing votes.

Example:

A ▓▓▓ (3)
B ▓▓▓ (3)
C ▓▓▓▓ (4)
D ▓▓▓ (3)
E ▓▓▓▓▓▓▓ (7)

Bars colored by candidate color.

Tie Detection Section

If tie occurs display:

⚠ Tie Detected

Candidates tied:
A, B, D

Use small chip tags for candidates.

Tiebreak Explanation

Display small info panel:

Tiebreak by 2nd preference

A: 2
B: 1
D: 2
Elimination Section

Example:

Candidate Eliminated: B

Design:

Red highlight

Candidate icon faded

Vote Redistribution Flow

Use small arrow flow diagram

Example:

B ballots redistributed

A +1
C +1
D +1

Design idea:

B → A
B → C
B → D

5️⃣ Vote Evolution Chart

Below the rounds show a line chart

Title:

Vote Evolution Across Rounds

Lines represent each candidate.

X axis:
Rounds

Y axis:
Votes

Example trends:

A: 3 → 4 → 6 → eliminated
C: 4 → 5 → 7 → 13
E: 7 → 7 → 7

This helps visualize how votes transfer over time.

6️⃣ Final Comparison

Side-by-side candidate cards for the final round.

C — 13 votes (Winner)
E — 7 votes

Winner card highlighted.

7️⃣ Expandable Explanation Section

A collapsible section titled:

How the Winner Was Determined

Explain:

Votes counted

Lowest candidate eliminated

Votes redistributed

Process repeats until majority

Use icons and steps.

Design Components

Use reusable components:

Candidate pill tags

Round cards

Vote bars

Redistribution arrows

Winner badge

Spacing grid:
8px system

Typography:

Heading → Inter Bold
Body → Inter Regular

UX Considerations

Prepare the layout for future animations

Examples:

Vote bars growing

Candidate elimination fade

Redistribution arrows animating

Timeline progressing round by round

Output Requirements

Create:

1️⃣ Desktop dashboard layout
2️⃣ Responsive tablet version
3️⃣ Reusable components for rounds and candidates

Visual Mood

Think:

Election night results dashboard

Data storytelling

Clear explanation of ranked choice voting

Clean minimal interface