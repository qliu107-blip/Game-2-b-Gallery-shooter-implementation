cat > README.md <<'EOF'
# Alien Gallery Shooter

CMPM 120 Game 2(b): Gallery Shooter Implementation.

## Asset Pack

This project uses Kenney Space Shooter Redux assets.

## Controls

- A / Left Arrow: move left
- D / Right Arrow: move right
- Space: shoot
- Click after game over to restart

## Game Rules

- The player controls an alien spaceship at the bottom of the screen.
- The game has 10 waves.
- Each wave spawns 7 to 10 enemies.
- Straight enemies give 2 points.
- S-shaped enemies give 3 points.
- Teleporting enemies give 5 points.
- Ghost enemies appear randomly and give bonus health or score.
- The player starts with 10 health.
- Enemy bullets and enemies reaching the bottom reduce health.
- Reach 100 points to win.

## Implemented Requirements

- JavaScript and Phaser
- Scene classes
- Keyboard input
- Player movement
- Player emitted bullets
- Enemy emitted bullets
- Enemy waves
- Enemy paths
- Multiple enemy types
- Score system
- Player health system
- Game over / win state
- Restart without refreshing
- Arrays and loops for object organization and collision checks
- Title screen
- Scrolling starfield
EOF