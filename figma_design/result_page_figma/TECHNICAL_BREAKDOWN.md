# Preferential Voting Dashboard - Complete Technical Breakdown

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [State Management](#state-management)
3. [Component Structure](#component-structure)
4. [Animations & Transitions](#animations--transitions)
5. [Libraries Used](#libraries-used)
6. [Design Patterns](#design-patterns)
7. [CSS & Styling](#css--styling)
8. [Progressive Disclosure UI](#progressive-disclosure-ui)

---

## Architecture Overview

### Tech Stack
- **Framework**: React 18.3.1 with TypeScript
- **Styling**: Tailwind CSS v4.1.12
- **Icons**: Lucide React v0.487.0
- **Build Tool**: Vite 6.3.5
- **No charting library used** (despite recharts being installed)

### File Structure
```
/src/app/
├── App.tsx                          # Main container with mode management
├── components/
│   ├── RoundCard.tsx               # Individual round display
│   ├── VoteBar.tsx                 # Animated vote bar component
│   ├── WinnerCard.tsx              # Winner display card
│   └── CandidatePill.tsx           # Candidate badge component
└── styles/
    └── theme.css                    # Custom keyframe animations
```

---

## State Management

### Main App Component State

The App.tsx uses **React useState** for managing three core states:

```typescript
const [visibleRounds, setVisibleRounds] = useState<number>(0);
const [showWinner, setShowWinner] = useState(false);
const [mode, setMode] = useState<'initial' | 'roundwise' | 'winner'>('initial');
```

#### State Breakdown:

**1. `mode` - Navigation Mode (String Union Type)**
- `'initial'`: Shows the landing page with two buttons
- `'roundwise'`: Progressive round-by-round reveal mode
- `'winner'`: Direct winner display mode

**2. `visibleRounds` - Progressive Disclosure Counter (Number)**
- Starts at 0
- Increments by 1 when "Next Round" is clicked
- Controls how many RoundCard components render
- Max value: `electionData.totalRounds` (4 in this case)

**3. `showWinner` - Winner Display Flag (Boolean)**
- Simple boolean to track winner visibility state
- Used primarily for mode switching logic

### RoundCard Component State

Each RoundCard maintains its own **local collapsible section states**:

```typescript
const [showTieDetails, setShowTieDetails] = useState(false);
const [showTiebreak, setShowTiebreak] = useState(false);
const [showElimination, setShowElimination] = useState(false);
const [showRedistribution, setShowRedistribution] = useState(false);
```

**Why Local State?**
- Each round's collapsible sections are independent
- No need for global state management (Redux/Context)
- Simplifies component reusability
- Better performance (only re-renders affected component)

---

## Component Structure

### 1. App.tsx (Main Container)

**Responsibilities:**
- Mode management (initial/roundwise/winner)
- Round progression control
- Conditional rendering based on mode

**Key Functions:**

```typescript
// Navigate to winner-only view
const handleShowWinner = () => {
  setMode('winner');
  setShowWinner(true);
};

// Start progressive round reveal
const handleSeeRoundWise = () => {
  setMode('roundwise');
  setVisibleRounds(1);  // Show first round immediately
};

// Increment visible rounds
const handleNextRound = () => {
  if (visibleRounds < electionData.totalRounds) {
    setVisibleRounds(visibleRounds + 1);
  }
};

// Reset to initial state
const handleReset = () => {
  setMode('initial');
  setVisibleRounds(0);
  setShowWinner(false);
};
```

**Conditional Rendering Pattern:**

```typescript
{mode === 'initial' && (
  // Landing page with two buttons
)}

{mode === 'roundwise' && (
  // Progressive round cards with Next Round buttons
)}

{mode === 'winner' && (
  // Direct winner display
)}
```

### 2. RoundCard.tsx (Individual Round Display)

**Props Interface:**
```typescript
interface RoundCardProps {
  roundNumber: number;
  candidates: Candidate[];
  eliminated?: string;
  redistributions?: { from: string; to: string; votes: number }[];
  tie?: {
    candidates: string[];
    tiebreak: { candidate: string; secondPreference: number }[];
  };
  isWinningRound?: boolean;
  isExpanded?: boolean;  // Currently unused but available for future use
}
```

**Structure:**
1. Round header with number and winning badge
2. Vote distribution bars (always visible)
3. Collapsible sections:
   - Tie Detection
   - Tiebreak Results
   - Candidate Elimination
   - Vote Redistribution

**Collapsible Pattern:**
```typescript
// Button triggers visibility toggle
<button onClick={() => setShowTieDetails(!showTieDetails)}>
  {showTieDetails ? <ChevronUp /> : <ChevronDown />}
</button>

// Content conditionally renders
{showTieDetails && (
  <div className="...">
    {/* Content */}
  </div>
)}
```

### 3. VoteBar.tsx (Animated Progress Bar)

**Props:**
```typescript
interface VoteBarProps {
  candidate: string;
  votes: number;
  maxVotes: number;
  color: string;
  eliminated?: boolean;
}
```

**Key Calculation:**
```typescript
const percentage = (votes / maxVotes) * 100;
```

**Structure:**
- Candidate avatar (circular badge with letter)
- Animated horizontal bar (CSS keyframe animation)
- Vote count display
- Opacity reduction for eliminated candidates

### 4. WinnerCard.tsx (Final Winner Display)

**Props:**
```typescript
interface WinnerCardProps {
  candidate: string;
  votes: number;
  round: number;
  color: string;
  onClose?: () => void;  // Optional close callback
}
```

**Features:**
- Large trophy emoji display
- Color-coded candidate name
- Vote count and winning round info
- Optional close button (X icon in top-right)
- Green theme (border + badge)

### 5. CandidatePill.tsx (Reusable Badge)

**Props:**
```typescript
interface CandidatePillProps {
  candidate: string;
  color: string;
  eliminated?: boolean;
}
```

**Styling:**
- Uses inline styles for dynamic coloring
- Background: `${color}20` (hex color + opacity)
- Border: `${color}40`
- Text color: direct color value
- Line-through for eliminated candidates

---

## Animations & Transitions

### 1. Vote Bar Fill Animation

**CSS Keyframe (in theme.css):**
```css
@keyframes fillBar {
  from {
    width: 0%;
  }
  /* to state inherited from inline style */
}
```

**Implementation in VoteBar.tsx:**
```typescript
<div
  className="h-full rounded-lg animate-fillBar"
  style={{
    width: `${percentage}%`,              // Final width
    backgroundColor: color,
    animation: 'fillBar 800ms ease-out forwards'  // Animation timing
  }}
/>
```

**How it works:**
1. Element starts at 0% width (`from` state)
2. Animates to final width over 800ms
3. `ease-out` timing function (fast start, slow end)
4. `forwards` keeps final state after animation completes
5. Each bar animates independently when component mounts

### 2. Tiebreak Bar Animation

**Similar pattern in RoundCard.tsx:**
```typescript
<div
  className="h-full animate-fillBar"
  style={{
    width: `${percentage}%`,
    backgroundColor: candidateColors[t.candidate],
    animation: 'fillBar 600ms ease-out forwards'  // Slightly faster (600ms)
  }}
/>
```

### 3. Button Hover Transitions

**Tailwind transition classes:**
```typescript
className="... hover:bg-indigo-700 transition-all hover:shadow-xl"
```

**What `transition-all` does:**
- Animates ALL CSS property changes
- Default duration: 150ms (Tailwind default)
- Applies to background, shadow, transform, etc.

### 4. Collapsible Section Transitions

**Gradient hover effect:**
```typescript
className="... bg-gradient-to-br from-yellow-50 to-amber-50 
           hover:from-yellow-100 hover:to-amber-100 transition-colors"
```

**What happens:**
- Gradient colors smoothly transition on hover
- `transition-colors` only animates color properties
- Faster than `transition-all` (better performance)

### 5. Conditional Rendering Animation

**No animation on mount/unmount** - Content appears/disappears instantly:
```typescript
{showTieDetails && <div>...</div>}
```

**Why no animation here?**
- Simplicity - instant feedback
- React doesn't animate conditional renders by default
- Would need React Transition Group or Framer Motion for enter/exit animations

### 6. Round Card Appearance

**Progressive rendering:**
```typescript
{electionData.rounds.slice(0, visibleRounds).map((round) => (
  <RoundCard key={round.roundNumber} {...round} />
))}
```

**Behavior:**
- New round appears instantly when `visibleRounds` increments
- No fade-in or slide-in animation
- Vote bars animate on first render (fillBar animation)

---

## Libraries Used

### 1. Lucide React (Icons)

**Installation:**
```bash
npm install lucide-react
```

**Icons used in this project:**

```typescript
import { 
  BarChart3,        // Header icon
  Trophy,           // Winner badge
  X,                // Close button
  AlertTriangle,    // Tie warning
  UserX,            // Elimination
  ChevronDown,      // Collapse indicator
  ChevronUp,        // Expand indicator
  ArrowRight        // Redistribution arrows (imported but not used)
} from 'lucide-react';
```

**Usage pattern:**
```typescript
<BarChart3 className="w-8 h-8" />              // Size control via Tailwind
<Trophy className="w-5 h-5 text-yellow-600" /> // Size + color
```

**Why Lucide?**
- Tree-shakeable (only imports used icons)
- Consistent design system
- React components (not SVG strings)
- Fully customizable via props
- Smaller bundle size than Font Awesome

### 2. React (Core)

**Hooks used:**
```typescript
import { useState } from 'react';
```

**No other React features used:**
- No useEffect (no side effects needed)
- No useContext (no global state)
- No custom hooks
- No refs (except removed canvas ref in WinnerCard)

### 3. Tailwind CSS v4

**Key features used:**

**Utility-first classes:**
```typescript
className="flex items-center gap-3 bg-white rounded-lg p-4"
```

**Responsive design:**
```typescript
className="flex flex-col md:flex-row gap-4"  // Not used in this project but available
```

**Gradient backgrounds:**
```typescript
className="bg-gradient-to-br from-indigo-600 to-blue-600"
```

**Custom properties:**
```typescript
className="border-2 border-green-400"  // Uses Tailwind color palette
```

**Conditional classes:**
```typescript
className={`bg-white rounded-2xl shadow-md p-6 border-2 ${
  isWinningRound ? 'border-green-400' : 'border-gray-200'
}`}
```

### 4. TypeScript

**Interface definitions for type safety:**

```typescript
interface Candidate {
  name: string;
  votes: number;
  color: string;
  eliminated?: boolean;  // Optional property
}
```

**Benefits:**
- Autocomplete in IDE
- Compile-time error checking
- Better refactoring support
- Self-documenting code

---

## Design Patterns

### 1. Progressive Disclosure Pattern

**What it is:**
A UX pattern where information is revealed gradually to avoid overwhelming users.

**Implementation:**
```typescript
// Start with 0 visible rounds
const [visibleRounds, setVisibleRounds] = useState<number>(0);

// Show first round when user clicks "See Round-Wise Decision"
const handleSeeRoundWise = () => {
  setVisibleRounds(1);
};

// Reveal one more round at a time
const handleNextRound = () => {
  setVisibleRounds(visibleRounds + 1);
};

// Only render rounds up to visibleRounds count
{electionData.rounds.slice(0, visibleRounds).map(...)}
```

**User flow:**
1. Initial state: No rounds visible
2. Click button: Round 1 appears
3. Click "Next Round": Round 2 appears
4. Click "Next Round": Round 3 appears
5. Click "Next Round": Round 4 + Winner appears

### 2. Accordion/Collapsible Pattern

**Implementation in RoundCard:**

```typescript
// State for each section
const [showTieDetails, setShowTieDetails] = useState(false);

// Toggle button
<button onClick={() => setShowTieDetails(!showTieDetails)}>
  <div className="flex items-center justify-between">
    <span>Tie Detected</span>
    {showTieDetails ? <ChevronUp /> : <ChevronDown />}
  </div>
</button>

// Conditional content
{showTieDetails && (
  <div className="mt-2">
    {/* Detailed content */}
  </div>
)}
```

**Why this pattern?**
- Reduces visual clutter
- User controls information density
- All sections start collapsed
- Accessible (button + ARIA patterns)

### 3. Mode Switching Pattern

**State machine approach:**

```typescript
type Mode = 'initial' | 'roundwise' | 'winner';
const [mode, setMode] = useState<Mode>('initial');

// Each mode has exclusive rendering
{mode === 'initial' && <InitialView />}
{mode === 'roundwise' && <RoundwiseView />}
{mode === 'winner' && <WinnerView />}
```

**Benefits:**
- Clear separation of concerns
- No conflicting states
- Easy to reason about
- Single source of truth

### 4. Controlled Components Pattern

**All interactive elements controlled by React state:**

```typescript
// Button state determines rendering
<button onClick={() => setShowTieDetails(!showTieDetails)}>

// State determines visibility
{showTieDetails && <Content />}
```

**Vs uncontrolled:**
- React state is single source of truth
- No manual DOM manipulation
- Easier to debug
- Predictable rendering

### 5. Composition Pattern

**Small reusable components:**

```typescript
// App.tsx uses RoundCard
<RoundCard 
  roundNumber={round.roundNumber}
  candidates={round.candidates}
  eliminated={round.eliminated}
/>

// RoundCard uses VoteBar
<VoteBar
  candidate={candidate.name}
  votes={candidate.votes}
  color={candidate.color}
/>
```

**Benefits:**
- Single responsibility principle
- Easier to test
- Reusable across different contexts
- Better code organization

---

## CSS & Styling

### 1. Tailwind Utility Classes

**Layout:**
```typescript
className="flex items-center justify-between gap-4"
```
- `flex`: Flexbox container
- `items-center`: Vertical centering
- `justify-between`: Space items apart
- `gap-4`: 1rem spacing between items

**Spacing scale:**
- `p-4`: padding 1rem (16px)
- `p-6`: padding 1.5rem (24px)
- `p-8`: padding 2rem (32px)
- `mt-2`: margin-top 0.5rem
- `mb-4`: margin-bottom 1rem

**Borders & Shadows:**
```typescript
className="rounded-2xl shadow-md border-2 border-gray-200"
```
- `rounded-2xl`: border-radius 1rem
- `shadow-md`: Medium box-shadow
- `border-2`: 2px border width
- `border-gray-200`: Light gray color

**Colors:**
```typescript
className="bg-gradient-to-br from-indigo-600 to-blue-600 text-white"
```
- `bg-gradient-to-br`: Gradient from top-left to bottom-right
- `from-indigo-600`: Start color
- `to-blue-600`: End color
- `text-white`: White text

### 2. Conditional Styling

**Ternary operator:**
```typescript
className={`opacity ${eliminated ? 'opacity-40' : ''}`}
```

**Template literal with complex condition:**
```typescript
className={`bg-white rounded-2xl shadow-md p-6 border-2 ${
  isWinningRound ? 'border-green-400' : 'border-gray-200'
}`}
```

### 3. Inline Styles (Dynamic Colors)

**When to use inline styles:**
- Dynamic values from props/state
- Values not in Tailwind's predefined scale
- Color values from data

```typescript
style={{ 
  backgroundColor: color,  // Dynamic color from props
  width: `${percentage}%`  // Calculated width
}}
```

**Candidate avatar:**
```typescript
style={{ 
  backgroundColor: color  // Changes per candidate (A=blue, B=purple, etc.)
}}
```

**Vote bar:**
```typescript
style={{
  width: `${percentage}%`,        // Calculated from votes
  backgroundColor: color,          // Candidate color
  opacity: eliminated ? 0.5 : 1,  // Dynamic opacity
  animation: 'fillBar 800ms ease-out forwards'
}}
```

### 4. Color System

**Candidate colors (hardcoded in App.tsx):**
```typescript
const candidateColors = {
  A: '#3B82F6',  // Blue (Tailwind blue-500)
  B: '#A855F7',  // Purple (Tailwind purple-500)
  C: '#10B981',  // Green (Tailwind green-500)
  D: '#F97316',  // Orange (Tailwind orange-500)
  E: '#EC4899'   // Pink (Tailwind pink-500)
};
```

**UI colors:**
- Green: Winner/success states
- Yellow/Amber: Tie warnings
- Red/Pink: Elimination
- Blue/Cyan: Redistribution
- Gray: Neutral/inactive

### 5. Responsive Design

**Current implementation:**
- Fixed width container: `max-w-4xl mx-auto`
- Flexible components within container
- Mobile-friendly by default (Tailwind mobile-first)

**Header responsive flex:**
```typescript
className="flex items-center justify-between flex-wrap gap-4"
```
- `flex-wrap`: Wraps on small screens
- `gap-4`: Maintains spacing on wrap

### 6. Custom Keyframe Animation

**Defined in theme.css:**
```css
@keyframes fillBar {
  from {
    width: 0%;
  }
  /* to: width is set via inline style */
}
```

**Applied via inline style:**
```typescript
animation: 'fillBar 800ms ease-out forwards'
```

**Breakdown:**
- `fillBar`: Animation name
- `800ms`: Duration
- `ease-out`: Timing function (decelerating)
- `forwards`: Retain final state

---

## Progressive Disclosure UI

### Initial State (Mode: 'initial')

**What's visible:**
```typescript
<div className="flex flex-col items-center justify-center min-h-[400px]">
  <h2>View Election Results</h2>
  <button onClick={handleShowWinner}>Show Winner</button>
  <button onClick={handleSeeRoundWise}>See Round-Wise Decision</button>
</div>
```

**CSS breakdown:**
- `min-h-[400px]`: Minimum 400px height (centered vertically)
- `items-center`: Horizontal centering
- `justify-center`: Vertical centering
- `gap-6`: 1.5rem spacing between elements

### Round-Wise Mode (Mode: 'roundwise')

**Progressive rendering:**

```typescript
// Show only rounds up to visibleRounds
{electionData.rounds.slice(0, visibleRounds).map((round) => (
  <div key={round.roundNumber}>
    <RoundCard {...round} />
    
    {/* Show Next Round button only on last visible round */}
    {round.roundNumber === visibleRounds && 
     visibleRounds < electionData.totalRounds && (
      <button onClick={handleNextRound}>Next Round</button>
    )}
  </div>
))}

{/* Winner appears only after all rounds */}
{visibleRounds >= electionData.totalRounds && (
  <>
    <WinnerCard {...winnerData} />
    <button onClick={handleReset}>Close</button>
  </>
)}
```

**Logic explanation:**

**Round visibility:**
```typescript
electionData.rounds.slice(0, visibleRounds)
```
- visibleRounds = 0 → Show 0 rounds
- visibleRounds = 1 → Show round 1
- visibleRounds = 2 → Show rounds 1-2
- visibleRounds = 3 → Show rounds 1-3
- visibleRounds = 4 → Show all 4 rounds

**Next Round button condition:**
```typescript
round.roundNumber === visibleRounds && 
visibleRounds < electionData.totalRounds
```
- Only shows on the LAST visible round
- Hides when all rounds are visible
- Each round has a unique button (doesn't persist across rounds)

**Winner card condition:**
```typescript
visibleRounds >= electionData.totalRounds
```
- Only shows when ALL rounds are visible
- Appears automatically (no button click needed)

### Winner Mode (Mode: 'winner')

**Direct display:**
```typescript
{mode === 'winner' && (
  <WinnerCard 
    candidate={electionData.winner}
    votes={electionData.winnerVotes}
    round={electionData.totalRounds}
    color={candidateColors[electionData.winner]}
    onClose={handleReset}  // X button callback
  />
)}
```

**Close button (in WinnerCard):**
```typescript
{onClose && (
  <button onClick={onClose} className="absolute top-4 right-4">
    <X className="w-6 h-6" />
  </button>
)}
```

---

## SVG Usage (Redistribution Arrows)

### Dynamic SVG Arrows

**Implementation in RoundCard.tsx:**

```typescript
<svg width="60" height="24">
  {/* Define arrowhead marker */}
  <defs>
    <marker
      id={`arrowhead-${roundNumber}-${idx}`}  // Unique ID per arrow
      markerWidth="10"
      markerHeight="10"
      refX="9"
      refY="3"
      orient="auto"  // Auto-rotate to match path direction
    >
      <polygon
        points="0 0, 10 3, 0 6"
        fill={candidateColors[r.to]}  // Arrow color matches destination
      />
    </marker>
  </defs>
  
  {/* Curved path */}
  <path
    d="M 0 12 Q 30 12, 60 12"  // Quadratic bezier curve
    stroke={candidateColors[r.to]}
    strokeWidth={r.votes * 2}  // Thickness = vote count × 2
    fill="none"
    markerEnd={`url(#arrowhead-${roundNumber}-${idx})`}  // Reference marker
    opacity="0.7"
  />
</svg>
```

**SVG breakdown:**

**Marker (arrowhead):**
- `markerWidth/Height`: Size of marker viewport
- `refX/refY`: Position marker on path
- `orient="auto"`: Rotate to match path direction
- `polygon`: Triangle shape for arrow

**Path (line):**
- `d="M 0 12 Q 30 12, 60 12"`: Quadratic Bezier curve
  - `M 0 12`: Move to (0, 12)
  - `Q 30 12, 60 12`: Control point (30, 12), end point (60, 12)
  - Result: Straight line (but could be curved with different control point)
- `strokeWidth={r.votes * 2}`: Visual representation of vote quantity
- `markerEnd`: Attach arrowhead to path end

**Why unique IDs?**
```typescript
id={`arrowhead-${roundNumber}-${idx}`}
```
- Multiple SVGs on same page
- Prevents ID collisions
- Each arrow needs its own marker definition

---

## Button Styling Patterns

### Primary Action Button

```typescript
className="px-8 py-4 bg-indigo-600 text-white rounded-lg 
           font-semibold shadow-lg hover:bg-indigo-700 
           transition-all hover:shadow-xl"
```

**Breakdown:**
- `px-8 py-4`: Generous padding (2rem horizontal, 1rem vertical)
- `bg-indigo-600`: Primary color
- `text-white`: High contrast text
- `rounded-lg`: Medium border radius
- `font-semibold`: Weight 600
- `shadow-lg`: Large shadow for depth
- `hover:bg-indigo-700`: Darker on hover
- `hover:shadow-xl`: Larger shadow on hover
- `transition-all`: Smooth animation

### Secondary Action Button

```typescript
className="px-8 py-4 bg-white text-indigo-600 border-2 
           border-indigo-600 rounded-lg font-semibold shadow-lg 
           hover:bg-indigo-50 transition-all hover:shadow-xl"
```

**Differences:**
- `bg-white`: White background
- `text-indigo-600`: Colored text
- `border-2 border-indigo-600`: Colored border
- `hover:bg-indigo-50`: Very light tint on hover

### Collapsible Section Button

```typescript
className="w-full flex items-center justify-between p-4 
           bg-gradient-to-br from-yellow-50 to-amber-50 
           border border-yellow-200 rounded-lg 
           hover:from-yellow-100 hover:to-amber-100 
           transition-colors"
```

**Features:**
- `w-full`: Full width
- `flex justify-between`: Content at edges
- `bg-gradient-to-br`: Subtle gradient background
- `hover:from/to`: Gradient color shift on hover
- `transition-colors`: Only animate colors (performance)

---

## Data Flow

### Data Structure

```typescript
const electionData = {
  totalBallots: 20,
  winner: 'C',
  winnerVotes: 13,
  totalRounds: 4,
  electionId: 'PREF-2026-001',
  rounds: [
    {
      roundNumber: 1,
      candidates: [
        { name: 'A', votes: 3, color: '#3B82F6' },
        { name: 'B', votes: 3, color: '#A855F7' },
        // ...
      ],
      tie: {
        candidates: ['A', 'B', 'D'],
        tiebreak: [
          { candidate: 'A', secondPreference: 2 },
          { candidate: 'B', secondPreference: 1 },
          // ...
        ]
      },
      eliminated: 'B',
      redistributions: [
        { from: 'B', to: 'A', votes: 1 },
        { from: 'B', to: 'C', votes: 1 },
        // ...
      ]
    },
    // ... more rounds
  ]
};
```

### Props Flow

```
App.tsx
  ├─> electionData (static object)
  ├─> candidateColors (static object)
  └─> RoundCard (per round)
        ├─> roundNumber
        ├─> candidates
        ├─> eliminated
        ├─> redistributions
        ├─> tie
        └─> isWinningRound
              └─> VoteBar (per candidate)
                    ├─> candidate
                    ├─> votes
                    ├─> maxVotes
                    ├─> color
                    └─> eliminated
```

---

## Performance Considerations

### 1. List Rendering Optimization

```typescript
{candidates.map((candidate) => (
  <VoteBar key={candidate.name} {...candidate} />
))}
```

**Why `key` matters:**
- React identifies which items changed
- Prevents unnecessary re-renders
- Maintains component state correctly
- Required for array.map() rendering

### 2. Conditional Rendering vs Display:None

**Current approach (conditional rendering):**
```typescript
{showTieDetails && <div>...</div>}
```

**Alternative (display:none):**
```typescript
<div style={{ display: showTieDetails ? 'block' : 'none' }}>...</div>
```

**Why conditional is better:**
- DOM elements not created until needed
- Lower memory usage
- Faster initial render
- Animation on mount would require different approach

### 3. Inline Styles vs Classes

**Inline styles used for:**
- Dynamic colors from data
- Calculated percentages
- Animation properties

**Tailwind classes used for:**
- Static layouts
- Responsive design
- Hover states
- Standardized spacing

### 4. Component Re-renders

**RoundCard state is local:**
```typescript
const [showTieDetails, setShowTieDetails] = useState(false);
```

**Benefit:**
- Toggling one section doesn't re-render other rounds
- Parent (App.tsx) doesn't re-render
- Isolated component updates

---

## How to Recreate This in Your App

### Step 1: Install Dependencies

```bash
npm install react react-dom
npm install lucide-react
npm install -D tailwindcss @tailwindcss/vite
npm install -D typescript @types/react @types/react-dom
```

### Step 2: Setup Tailwind CSS v4

**tailwind.config.js:**
```javascript
export default {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**src/styles/theme.css:**
```css
@import "tailwindcss";

@keyframes fillBar {
  from {
    width: 0%;
  }
}
```

### Step 3: Create Component Files

1. `App.tsx` - Main container
2. `components/RoundCard.tsx` - Round display
3. `components/VoteBar.tsx` - Animated vote bars
4. `components/WinnerCard.tsx` - Winner display
5. `components/CandidatePill.tsx` - Candidate badges

### Step 4: Implement State Management

**Use useState for:**
- `mode`: Navigation state
- `visibleRounds`: Progressive disclosure counter
- Collapsible section toggles (per component)

### Step 5: Add Animations

**CSS keyframe in theme.css:**
```css
@keyframes fillBar {
  from { width: 0%; }
}
```

**Apply via inline style:**
```typescript
style={{ animation: 'fillBar 800ms ease-out forwards' }}
```

### Step 6: Implement Progressive Disclosure

```typescript
// Slice array based on visibility counter
{data.slice(0, visibleRounds).map((item) => <Component />)}

// Show button conditionally
{visibleRounds < total && <button onClick={increment}>Next</button>}
```

### Step 7: Add Lucide Icons

```typescript
import { Trophy, ChevronDown, ChevronUp } from 'lucide-react';

<Trophy className="w-5 h-5 text-yellow-600" />
```

---

## Key Takeaways

### What Makes This Implementation Special

1. **No complex state management** - Just useState
2. **No routing library** - Modal switching via state
3. **No chart library** - Custom SVG arrows and CSS animations
4. **Progressive disclosure** - Information revealed gradually
5. **Collapsible sections** - User controls information density
6. **Smooth animations** - CSS keyframes, not JavaScript
7. **Type-safe** - TypeScript interfaces throughout
8. **Utility-first CSS** - Tailwind for rapid development
9. **Component composition** - Small, reusable pieces
10. **Performance-conscious** - Conditional rendering, local state

### Patterns You Can Reuse

- **Mode switching**: `const [mode, setMode] = useState<Mode>('initial')`
- **Progressive disclosure**: `slice(0, visibleCount)`
- **Collapsible sections**: `{show && <Content />}` with toggle button
- **Animated bars**: CSS keyframes + inline styles
- **Dynamic colors**: Inline styles for data-driven colors
- **SVG arrows**: Dynamic markers with unique IDs

---

## Summary

This voting dashboard is a masterclass in modern React development:
- **Simple but effective** state management
- **CSS-driven animations** (no JavaScript animation libraries)
- **Progressive disclosure UX** pattern
- **Utility-first styling** with Tailwind
- **Type-safe** with TypeScript
- **Modular components** with clear responsibilities

The entire interface runs on ~400 lines of React code (excluding data), with zero external chart libraries, zero animation libraries, and zero state management libraries. Pure React + Tailwind + Lucide Icons.
