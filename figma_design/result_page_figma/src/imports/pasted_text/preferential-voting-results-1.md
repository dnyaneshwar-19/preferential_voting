🎨 Figma Make Prompt — Interactive Preferential Voting Results Page

Design a modern, minimal election results interface for a Preferential Voting / Ranked Choice Voting system that explains how the winner is determined step-by-step across rounds.

The interface should feel like a storytelling dashboard where users progressively reveal the election process.

The layout should support progressive disclosure, collapsible rounds, and animated vote bars.

Style inspiration:
modern dashboards, Apple / Linear UI, clean minimal design, soft shadows, rounded cards, subtle gradients.

Overall Layout

Create a vertical election timeline layout.

On the left side, include a vertical progress line representing the election rounds.

Each round is a node connected to this line.

Example concept:

│
● Round 1
│
● Round 2
│
● Round 3
│
● Round 4

The vertical line visually represents the progression of the election.

Each round node has a button to expand the round details.

Top Page Controls

At the top of the page include two main actions:

Primary Button

Show Winner

When clicked:

Skip the round explanations

Scroll directly to the final winner card.

Secondary Button

See Round-Wise Decision

When clicked:

Reveal the first round in the timeline.

Default State When Page Loads

When the user opens the results page:

Visible:

Page header

Timeline with round nodes

Buttons

Hidden:

All round details collapsed

Only Round 1 button is active initially.

Progressive Round Reveal Logic

Rounds should be unlocked sequentially.

Interaction flow:

1️⃣ User clicks Round 1
→ Round 1 expands
→ vote bars animate filling up
→ after expansion, Round 2 button appears

2️⃣ User clicks Round 2
→ Round 2 expands
→ vote bars animate
→ Round 3 button appears

3️⃣ Continue until Round 4

Previously expanded rounds remain visible.

This creates a progressive election story.

Vote Bar Animation

Inside each round display horizontal vote bars.

Example:

A  ████████ 4
C  ██████████ 5
D  ████████ 4
E  █████████████ 7

Animation behavior:

When a round expands:

• bars start empty
• bars animate filling to the vote count
• animation duration ~800ms

This animation should play only once when the round is expanded.

Round Card Structure

Each round card contains:

1️⃣ Vote Distribution
2️⃣ Tie Detection (if present)
3️⃣ Tiebreak Visualization (if present)
4️⃣ Candidate Elimination (if present)
5️⃣ Vote Redistribution Flow (if present)

Each of these is a sub-card.

Sub-cards are collapsed by default.

Sub-Card Interaction

Each sub-card should have a header and expand button.

Example:

Tie Detected
▼ Expand

When clicked:

the sub-card expands

the visual animation plays

Case 1: Tie + Tiebreak + Elimination + Redistribution

(This occurs in Round 1 and Round 2)

Sub-cards:

Tie Detected

Display candidate chips:

Candidate A
Candidate B
Candidate D

Use warning styling.

Tiebreak Visualization

Show mini bar charts.

Example:

Tiebreak by 2nd preference

A ████████ 2
B ███      1
D ████████ 2

Animation:

Bars animate filling when the card expands.

Candidate Elimination

Display a red card:

❌ Candidate Eliminated
Candidate B

Animation:

• candidate fades
• vote bar collapses
• strike-through effect

Vote Redistribution Flow

Use a flow diagram.

Example:

      B (3 votes)
       /   |   \
      ↓    ↓    ↓
     A    C    D
    +1   +1   +1

Animation:

• arrows animate outward
• vote tokens move along arrows
• receiving candidate bars increase

Visual Vote Addition Animation

When votes are redistributed:

Show animated increments.

Example:

A +1
C +1
D +1

Vote bar should visually grow slightly.

Use pulse or expansion animation.

Case 2: Elimination + Redistribution Only

(This occurs in Round 3)

Sub-cards shown:

• Candidate Eliminated
• Vote Redistribution Flow

No tie or tiebreak cards should appear.

Same animations apply.

Case 3: Final Round (Winner)

(This occurs in Round 4)

Show only:

• final vote bars
• winner announcement card

No tie / elimination / redistribution cards.

Winner Card

Display a large celebratory card:

🏆 Majority Winner

Candidate C

13 votes

Majority achieved in Round 4.

Design elements:

• trophy icon
• green highlight
• glowing border
• subtle confetti pattern

Visual Style

Typography:
Inter / modern sans-serif

Spacing system:
8px grid

UI components:

• rounded cards
• pill candidate chips
• circular candidate avatars
• horizontal vote bars
• curved redistribution arrows

Gradients:

Tie card → soft yellow
Elimination card → soft red
Redistribution card → soft blue
Winner card → soft green gradient

Motion Design Hints

Design should visually support future animations:

• vote bars filling
• candidate elimination fade
• vote transfer arrows
• incremental vote updates
• round expansion transitions

UX Goal

The interface should help users visually understand how the winner emerges through multiple elimination rounds.

Users should clearly see:

• vote counts
• ties and tie breaking
• candidate eliminations
• vote transfers
• final majority winner

without reading long explanations.

Output

Design:

• Desktop election results dashboard
• reusable round components
• expandable sub-card components
• timeline progress component

The interface should look like a modern interactive election results explainer for ranked choice voting.

✅ This prompt will make Figma generate a much closer design to your sketch with progressive rounds and animation-ready components.