# GALACTICA

A browser-based 2D sci-fi arcade shooter prototype built with Phaser 3, TypeScript and Vite. Phase 1 establishes the foundation and a first playable Deep Space encounter.

## Requirements
- Node.js 20+
- npm

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Controls

### Desktop
- WASD / Arrow keys: move
- Mouse: aim
- Left mouse button: fire
- Space: special pulse (prototype)
- Escape: pause / resume

### Touch devices
- Lower-left virtual stick: move
- Lower-right FIRE control: fire while held
- SP control: special pulse
- Pause icon: pause / resume

The game is designed for landscape play. Browser security and device policies may prevent automatic orientation locking; rotate your device to landscape for the intended layout.

## Current prototype scope
- Animated procedural cosmic backdrop and ship showcase
- Deep Space playable selection; Deep Sea is marked as in development
- Vesper-01 hangar presentation
- Functional fullscreen setting and control reference
- Deep Space movement, mouse aiming, firing, enemy spawning, enemy variants, collisions, score, health, damage feedback and game-over flow
- Touch joystick, hold-to-fire and special control foundation
- GitHub Actions production-build workflow

## Not yet included
Wave progression, boss encounters, workshop/economy, persistent progression, finished original sprite sheets, music and sound effects are planned for later phases. Audio controls are intentionally not shown as functional because audio has not yet been integrated.
