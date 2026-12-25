import { NoteEntry, RoboticsLogEntry } from '../types/desktop';

export const ROBOTICS_LOGS: RoboticsLogEntry[] = [
  {
    id: 'arduino-sensor-loop',
    title: 'Non-Blocking Sensor & Actuator Loop',
    date: '2026',
    category: 'Control Software',
    status: 'Active',
    summary:
      'Modular C/C++ timing loop pattern for polling ultrasonic or IR sensors while driving motors smoothly without delay() stalls.',
    overview: [
      'A common bottleneck in early Arduino and microcontroller builds is blocking delays inside control loops. Replacing delay() calls with elapsed-time scheduling keeps sensor reads predictable and actuator PWM updates responsive.',
      'This workbench entry documents the baseline structure I reuse when bringing up small wheeled prototypes, servo rigs, and serial telemetry.',
    ],
    parts: [
      { component: 'Microcontroller Board', spec: 'Arduino Uno / Nano (ATmega328P)', qty: '1' },
      { component: 'Motor Driver', spec: 'Dual H-Bridge (L298N / TB6612)', qty: '1' },
      { component: 'Distance Sensor', spec: 'Ultrasonic HC-SR04 or IR Array', qty: '1–2' },
      { component: 'Power Rail', spec: 'Regulated 5V Logic + Separate Motor Supply', qty: '1' },
    ],
    notes: [
      'Keep sensor sampling, filtering, and motor command output in distinct tick intervals.',
      'Always share a common ground between the logic controller and motor driver supply.',
      'Log structured key=value lines over UART so Python scripts can inspect behavior live.',
    ],
  },
  {
    id: 'pacman-raylib-loop',
    title: 'Fixed-Step 2D Loop & Grid Collision',
    date: '2025',
    category: 'Control Software',
    status: 'Prototype',
    summary:
      'Deterministic frame-stepping and tile-grid state management explored while building Pacman-game in C with Raylib.',
    overview: [
      'Writing real-time simulation logic in C builds habits that carry directly into robotics: clean state structs, predictable update timing, and explicit memory discipline.',
      'The Pac-Man project separates input buffering, tile-based collision checks, and rendering inside a compact loop with zero external game engine overhead.',
    ],
    parts: [
      { component: 'Language', spec: 'C (C99 / C11)', qty: '—' },
      { component: 'Graphics Library', spec: 'Raylib', qty: '—' },
      { component: 'Toolchain', spec: 'GCC / Make on Linux', qty: '—' },
    ],
    notes: [
      'Buffer directional input slightly before intersections for crisp turning response.',
      'Represent maze walls in a clean 2D integer map so collision checks stay O(1).',
      'Decouple simulation tick updates from render draw calls.',
    ],
    repoName: 'Pacman-game',
  },
  {
    id: 'bench-template',
    title: 'Hardware Bench Bring-Up Checklist',
    date: '2026',
    category: 'Hardware Bench',
    status: 'Reference',
    summary:
      'Quick repeatable verification checklist before powering a new robot chassis or breadboard circuit.',
    overview: [
      'Short-circuit checks and step-by-step power validation save components and debugging hours during lab builds.',
      'Use this checklist whenever integrating new motor drivers, voltage regulators, or sensor breakouts.',
    ],
    parts: [
      { component: 'Multimeter', spec: 'Continuity & DC Voltage Mode', qty: '1' },
      { component: 'USB-Serial Adapter', spec: '5V / 3.3V Logic Inspection', qty: '1' },
      { component: 'Jumper Harness', spec: 'Color-Coded Power / Ground / Signal', qty: '1 set' },
    ],
    notes: [
      'Verify continuity between VCC and GND before connecting batteries.',
      'Test logic rail voltage with the microcontroller detached first.',
      'Validate each sensor reading individually over serial before closing the control loop.',
    ],
  },
];

export const NOTES_ENTRIES: NoteEntry[] = [
  {
    slug: 'robotics-control-notes',
    title: 'Clean Timing Loops for Small Robots',
    date: '2026-04-12',
    topic: 'Robotics',
    summary: 'Why replacing blocking delays with millis() scheduling makes microcontroller code easier to debug.',
    markdown: `# Clean Timing Loops for Small Robots

When prototyping a small robot on Arduino or a bare-metal microcontroller, using \`delay()\` quickly becomes a trap. While the processor sleeps waiting for a motor step or blink interval, it misses sensor updates and serial commands.

## Pattern: Separate Intervals

Keep one lightweight struct per subsystem and track its last execution timestamp:

\`\`\`cpp
struct TaskTimer {
  unsigned long lastRun = 0;
  unsigned long intervalMs;

  bool ready(unsigned long now) {
    if (now - lastRun >= intervalMs) {
      lastRun = now;
      return true;
    }
    return false;
  }
};

TaskTimer sensorTask{0, 40};   // 25 Hz
TaskTimer controlTask{0, 20};  // 50 Hz
TaskTimer logTask{0, 200};     // 5 Hz
\`\`\`

## Why This Helps

- **Predictable latency**: Button presses, stop commands, and limit switches respond promptly.
- **Easier tuning**: Changing telemetry frequency never slows down your control math.
- **Cleaner debugging**: Print simple tabular lines over UART so you can plot them with Python later.
`,
  },
  {
    slug: 'c-and-raylib-lessons',
    title: 'Lessons from Building Pac-Man in C',
    date: '2025-11-03',
    topic: 'Software Programming',
    summary: 'Practical takeaways on state separation, tile-grid collision, and keeping C projects readable.',
    markdown: `# Lessons from Building Pac-Man in C

Writing a classic arcade game in C with Raylib is a great exercise in keeping state explicit without heavy abstractions.

## Three Small Habits That Paid Off

1. **Buffer intent, not just position**: Storing the player's *next desired direction* lets them turn smoothly at tile junctions instead of getting stuck against walls.
2. **Keep the grid as the source of truth**: Rendering draws directly from the same 2D tile matrix used for movement checks, so hitboxes and visuals never drift apart.
3. **Compile with strict warnings**: Passing \`-Wall -Wextra\` catches subtle uninitialized values and signed/unsigned mismatches early.

\`\`\`bash
gcc src/main.c -lraylib -lm -Wall -Wextra -o pacman
\`\`\`

Clean structure in small C projects translates directly to writing dependable embedded firmware and command-line utilities.
`,
  },
  {
    slug: 'minimal-linux-workspace',
    title: 'Keeping a Calm Linux Workspace',
    date: '2026-01-19',
    topic: 'Linux',
    summary: 'Notes on simple shortcuts, clean terminals, and avoiding clutter on your daily machine.',
    markdown: `# Keeping a Calm Linux Workspace

A good desktop environment gets out of the way so you can focus on code, schematics, and reading documentation.

## What Works for Me

- **Consistent keyboard shortcuts**: Quick launcher (\`Ctrl+K\`), terminal (\`Alt+T\`), and virtual workspaces (\`Alt+1/2/3\`) reduce constant window hunting.
- **Readable monospace font**: \`JetBrains Mono\` with balanced line height keeps long logs and C headers comfortable.
- **Dual themes**: Soft daylight contrast during the day and low-glare dark surfaces at night.

This personal site borrows those exact ideas — clean chrome, real documentation inline, and zero noisy widgets.
`,
  },
];
