# Void Runner

A fast-paced infinite runner game with dimension-shifting mechanics, built with vanilla JavaScript and HTML5 Canvas.

## Play

Open `index.html` in a modern web browser to play.

**[Live Demo](https://keithgichovi.github.io/voidrunner)** (if hosted on GitHub Pages)

## Controls

### Desktop
- **SPACE** - Jump / Double Jump
- **SHIFT** - Dash (grants brief invincibility)
- **G** or **Arrow Keys** - Flip Gravity / Shift Dimension

### Mobile / Touch
- **Tap** - Jump
- **Swipe Right** - Dash
- **Swipe Up/Down** - Flip Gravity / Shift Dimension

## Features

- **Dimension Shifting** - Switch between Reality (cyan) and Void (magenta) dimensions to phase through obstacles
- **Double Jump** - Jump again mid-air for extra height
- **Dash** - Quick burst of speed with invincibility frames
- **Gravity Flip** - Reverse gravity to run on the ceiling
- **Power-ups**:
  - Invincibility - Temporary immunity to obstacles
  - Multiplier - Bonus points
  - Magnet - Attracts nearby power-ups
  - Rage Mode - Destroy obstacles on contact for bonus points
- **Combo System** - Chain obstacle dodges for score multipliers
- **Near-miss Rewards** - Get bonus points for close calls
- **Procedural Audio** - Dynamic sound effects generated with Web Audio API
- **Progressive Difficulty** - Speed increases as your score grows

## Tech Stack

- Vanilla JavaScript (ES6+)
- HTML5 Canvas for rendering
- Web Audio API for procedural sound
- CSS3 for UI styling and animations
- No external dependencies

## Browser Support

Works on all modern browsers:
- Chrome / Edge
- Firefox
- Safari
- Mobile browsers (iOS Safari, Chrome for Android)

## Local Development

Simply open `index.html` in your browser. No build step required.

For live reloading during development, you can use any static file server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (npx)
npx serve .
```

## License

MIT
