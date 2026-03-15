Figma Make Prompt — Interactive Preferential Voting Results Story

Design a modern interactive election results interface for a Preferential Voting (Ranked Choice Voting) system.

The interface should explain how the winner is determined step-by-step across multiple rounds.

This is not a static dashboard.
It must behave like an interactive story where users reveal each step of the election process progressively.

The UI must emphasize:

• progressive reveal
• interactive explanations
• vote movement animations
• sequential round navigation

The user should learn how the algorithm works visually while interacting with the interface.

Visual Style

Design style:

Minimal modern dashboard
Inspired by Linear, Stripe, Apple developer dashboards

Use:

• soft shadows
• rounded cards
• subtle gradients
• clean typography
• large whitespace

Typography:

Inter or similar modern sans-serif

Spacing:

8px grid system

Color palette example:

Candidate A → Blue
Candidate B → Purple
Candidate C → Green
Candidate D → Orange
Candidate E → Pink

Use neutral light gray backgrounds.

Page Layout

The page should be vertically structured, with each election round appearing one below the other.

Each round is displayed inside a large round card.

Important rule:

Only Round 1 should appear initially.

All other rounds appear only after the user clicks “Next Round.”

Initial Page State

When the user opens the results page:

Show only:

Page header
Round 1 card

Inside Round 1 show:

Candidate vote bars.

Example:

A ███████ 3
B ███████ 3
C ████████ 4
D ███████ 3
E █████████████ 7

Animation requirement:

The vote bars must animate from 0 to their vote value.

Example animation:

0 → 3
0 → 4
0 → 7

Animation duration:

600–900ms.

Important rule:

This animation should play only once when the round first appears.

Round Structure

Each round card contains:

Vote distribution bars

Expandable interaction sections

Expandable sections include:

• Tie Detected
• Tiebreak Result
• Candidate Eliminated
• Vote Redistribution

These sections must not be visible by default.

Instead they appear as collapsed headers only.

Example collapsed layout:

Tie Detected ▸
Tiebreak Result ▸
Candidate Eliminated ▸
Vote Redistribution ▸

No visualization should appear until the user clicks.

Expandable Sub-Card Behavior

Each section expands when clicked.

The visualization and animation should only appear after the user opens the section.

Example interaction:

User clicks:

Tie Detected ▸

Then the card expands and shows the tied candidates.

Tie Detection Card

Collapsed view:

⚠ Tie Detected ▸

Expanded view:

Show chips for tied candidates.

Example:

Candidate A
Candidate B
Candidate D

Design:

Soft yellow background
Warning icon
Rounded candidate chips

Tiebreak Visualization

Collapsed view:

Tiebreak Result ▸

Expanded view:

Show mini vote bars for second preference counts.

Example:

A ████████ 2
B ███ 1
D ████████ 2

Animation requirement:

Bars animate from 0 to their value when the card expands.

Candidate Elimination

Collapsed view:

❌ Candidate Eliminated ▸

Expanded view:

Show elimination card.

Example:

Candidate B eliminated.

Visual behavior:

• Candidate B fades out
• Candidate B vote bar becomes greyed
• strike-through effect applied

Vote Redistribution

Collapsed view:

🔄 Vote Redistribution ▸

Expanded view:

Show vote transfer flow.

Example layout:

B (3 votes)

→ A +1
→ C +1
→ D +1

Visualization:

Flow arrows from eliminated candidate to receiving candidates.

Animation behavior:

Small vote tokens move along the arrows.

Next Round Navigation

A Next Round button must appear directly below the current round card.

Example layout:

Round 1 content

[ Next Round → ]

Important rules:

• The button must appear under the round, not in a side navigation.
• This avoids forcing the user to scroll to the top to change rounds.

When clicked:

Round 2 appears directly below Round 1.

Round 1 remains visible.

Vote Carry-Over Animation

When Round 2 appears:

Votes that were redistributed in Round 1 should visually increase the vote bars.

Example:

Round 1 redistribution:

B → A +1
B → C +1
B → D +1

Round 2 vote animation:

A bar grows from 3 → 4
C bar grows from 4 → 5
D bar grows from 3 → 4

Animation should feel like votes are being added.

Round Types

There are three round types.

The UI must support all three conditions.

Case 1 — Full Round (Round 1 and Round 2)

Contains:

Vote bars
Tie detected section
Tiebreak section
Candidate eliminated section
Vote redistribution section

All appear as collapsed headers.

Case 2 — Partial Round (Round 3)

Contains only:

Candidate eliminated
Vote redistribution

Tie and tiebreak sections should not appear.

Case 3 — Final Round (Round 4)

Contains:

Final vote bars
Winner card

No elimination or redistribution sections.

Winner Card

At the end show a large celebratory card.

Example:

🏆 Majority Winner

Candidate C

13 votes

Majority achieved in Round 4.

Design style:

Large typography
Green highlight
Trophy icon
Subtle celebratory gradient

Interaction Rules

The UI must follow these interaction principles:

• Sub-cards are hidden initially
• Clicking a section reveals the visual explanation
• Animations run only the first time a section is opened
• Next round appears below the previous round
• Vote redistribution visually affects the next round vote bars

UI Components

Use reusable design components:

Candidate avatar circles
Horizontal vote bars
Expandable cards
Vote flow arrows
Winner announcement card

UX Goal

The interface should help users visually understand how ranked choice voting works.

The design should make it clear:

• who was leading
• when ties occurred
• which candidate was eliminated
• where votes were transferred
• how the final winner emerged

The result page should feel like an interactive explanation of the election algorithm, not just a results display.

✅ This prompt forces Figma Make to build the UI using exactly the interaction logic you described.