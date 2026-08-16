# Standing Waves on a Stretched String

An interactive HTML5 Canvas simulation for the **Interactive Physics & Mathematics Simulation Development** take-home challenge (Class 11 Physics).
  
No build step or dependencies. The app is built with vanilla JavaScript and Canvas.

## 1. Pedagogical Choice

**Concept:** Standing waves on a string fixed at both ends.

The simulation targets two common misconceptions:

1. A standing wave is not a wave travelling back and forth. The **Component Waves** toggle shows two opposite-travelling waves combining to form the stationary pattern.

2. Increasing tension does not move the nodes. It changes wave speed and frequency, while node positions depend only on string length and harmonic number.

The **Aha Demo** automatically changes tension while keeping length and harmonic number fixed, making this behavior easy to observe.

## 2. Controls

| Control | Effect |
|---|---|
| String Length | Changes node/antinode spacing |
| Harmonic | Changes the number of loops |
| Tension / Density | Changes wave speed and frequency |
| Amplitude | Changes visual amplitude |
| Component Waves | Shows the two travelling waves |
| Probe | Shows displacement at a selected point |
| Aha Demo | Demonstrates that tension does not move nodes |

## 3. AI Usage

AI tools were used for implementation, debugging, and code review.

The physics concepts, learning objectives, and interaction design were verified through manual testing and automated physics tests.

## 4. Testing

`physics_test.js` verifies:

- Wave speed
- Wavelength
- Frequency
- Standing-wave reconstruction
- Node and antinode positions
- Node positions remaining unchanged when tension changes

All tests passed.

Run:

```bash
node physics_test.js
