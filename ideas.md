# SkillTrack AI — Design Direction

## Three stylistic approaches

### Theme Name: Signal Glass
Very light, editorial SaaS with translucent panels, graphite type, and a bright signal-lime accent. It makes skill evidence feel precise, visible, and alive.
**Probability:** 0.07

### Theme Name: Orbit Console
Dark, cinematic command center with luminous cyan data lines and subtle 3D orbit motifs. It makes readiness feel like navigating a mission control system.
**Probability:** 0.03

### Theme Name: Soft Utility
Warm off-white canvas, ink typography, mineral blue, and restrained coral. It feels calm and human while keeping the data legible and useful.
**Probability:** 0.08

## Selected approach: Signal Glass

### Design Movement
Contemporary Swiss editorialism blended with translucent glassmorphism and soft industrial product design.

### Core Principles
1. Evidence before decoration: every visual flourish reinforces the chain from evidence to skill to career readiness.
2. Quiet contrast: generous off-white space, graphite text, and one ownable signal color create a calm premium surface.
3. Layered depth: widgets float in offset glass slabs with subtle 3D perspective, never heavy gradients or generic cards.
4. Editorial hierarchy: asymmetrical compositions and oversized numeric moments make the most important insight immediately scannable.

### Color Philosophy
The base is paper-white and graphite so the interface feels trustworthy and presentation-ready. Signal lime is reserved for verified progress, readiness, and clear next actions; slate-blue is used for learning and roadmap states; warm apricot flags attention without alarm.

### Layout Paradigm
A persistent left rail anchors the product while the main area uses a loose editorial canvas: a wide readiness widget, offset evidence tiles, and a narrow insight rail. Mobile collapses the rail into a top bar while preserving the same hierarchy.

### Signature Elements
A lime “signal” dot appears beside live status and verified evidence. Widgets use a stepped corner detail and subtle stacked shadow to imply depth. Roadmap steps are joined by a thin vertical route line rather than a generic timeline.

### Interaction Philosophy
Interactions should feel like manipulating a physical dashboard: fast hover lift, deliberate pressed state, and clear local feedback. Buttons and filters expose the next state without surprise navigation. Demo-only AI surfaces are explicitly labelled rather than pretending to be connected.

### Animation
Use 160–240ms ease-out transitions, only animating opacity and transform. Widgets enter with a gentle 0.97-to-1 lift and staggered 40ms offsets. Progress bars reveal once. Respect reduced-motion preferences and avoid looping decoration.

### Typography System
Use Space Grotesk for display labels and large metrics, paired with DM Sans for body copy and controls. Headlines are compact and slightly tracked; body text stays relaxed and readable. Numeric readouts use tabular figures where possible.

### Brand Essence
SkillTrack AI turns student evidence into an actionable career signal for students and the faculty who mentor them.
Personality: exacting, optimistic, intelligent.

### Brand Voice
Headlines are direct and insight-led. CTAs describe the next useful action. Microcopy is clear about what is real, what is inferred, and what is a demo.
Example lines: “Your evidence is building a stronger signal.” / “Close the next gap, not every gap.”

### Wordmark & Logo
A compact “S” signal mark made from two offset rounded bars, one graphite and one signal lime, suggesting a path that becomes a verified mark. It should appear as a graphic symbol beside the wordmark, never as plain text alone.

### Signature Brand Color
Signal Lime — `#C7F36B`, used sparingly as the ownable accent for progress, verification, and action.

## Implementation note
The GitHub repository referenced in the original backend prompt was not publicly accessible during inspection, so this frontend is built as a clean React presentation layer with an explicit `client/src/lib/api.ts` boundary for connecting to the existing FastAPI backend later. Demo data remains isolated from fetching logic and is visibly labelled where appropriate.
