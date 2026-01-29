#!/usr/bin/env node

const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",

  // Fish colors
  orange: "\x1b[38;5;208m",
  yellow: "\x1b[38;5;226m",
  red: "\x1b[38;5;196m",
  pink: "\x1b[38;5;213m",
  purple: "\x1b[38;5;135m",
  blue: "\x1b[38;5;39m",
  cyan: "\x1b[38;5;51m",
  green: "\x1b[38;5;46m",
  lime: "\x1b[38;5;118m",
  gold: "\x1b[38;5;220m",
  white: "\x1b[38;5;255m",

  // Environment
  water: "\x1b[48;5;17m",
  sand: "\x1b[38;5;222m",
  sandBg: "\x1b[48;5;222m",
  seaweed: "\x1b[38;5;34m",
  bubble: "\x1b[38;5;159m",
  coral: "\x1b[38;5;205m",
  rock: "\x1b[38;5;240m",
};

const fishColors = [colors.orange, colors.yellow, colors.red, colors.pink, colors.purple, colors.blue, colors.cyan, colors.lime, colors.gold];

// Fish swimming right →
const fishRight = [
  { body: "><>", eye: 1 },
  { body: "><))°>", eye: 4 },
  { body: "}>=>", eye: 2 },
  { body: "><(((°>", eye: 5 },
  { body: ">°)))><", eye: 1 },
  { body: "<><", eye: 1 },
  { body: "]><>", eye: 2 },
  { body: "≈><>", eye: 2 },
  { body: "><)))*>", eye: 5 },
  { body: "}===>", eye: 3 },
];

// Fish swimming left ←
const fishLeft = [
  { body: "<><", eye: 1 },
  { body: "<°((<><", eye: 1 },
  { body: "<=<{", eye: 1 },
  { body: "<°)))><", eye: 1 },
  { body: "><(((°<", eye: 5 },
  { body: "><>", eye: 1 },
  { body: "<><[", eye: 1 },
  { body: "<><≈", eye: 1 },
  { body: "<*(((><", eye: 1 },
  { body: "<===={", eye: 1 },
];

// Seaweed frames for animation
const seaweedFrames = [
  [")", "(", ")", "(", ")"],
  ["(", ")", "(", ")", "("],
];

// Bubbles
const bubbleChars = ["°", "o", "O", "○", "◯"];

const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

class Fish {
  constructor(width, height, sandHeight) {
    this.width = width;
    this.height = height;
    this.sandHeight = sandHeight;
    this.reset();
  }

  reset() {
    this.direction = Math.random() > 0.5 ? 1 : -1;
    const template = this.direction > 0 ? pick(fishRight) : pick(fishLeft);
    this.body = template.body;
    this.length = this.body.length;
    this.color = pick(fishColors);
    this.speed = random(1, 3);
    this.y = random(1, this.height - this.sandHeight - 2);

    if (this.direction > 0) {
      this.x = -this.length;
    } else {
      this.x = this.width;
    }
  }

  update() {
    this.x += this.direction * this.speed;

    // Random vertical movement
    if (Math.random() < 0.1) {
      this.y += random(-1, 1);
      this.y = Math.max(1, Math.min(this.height - this.sandHeight - 2, this.y));
    }

    // Reset when off screen
    if ((this.direction > 0 && this.x > this.width) ||
        (this.direction < 0 && this.x < -this.length)) {
      this.reset();
    }
  }

  render(buffer) {
    for (let i = 0; i < this.body.length; i++) {
      const screenX = this.x + i;
      if (screenX >= 0 && screenX < this.width && this.y >= 0 && this.y < buffer.length) {
        buffer[this.y][screenX] = { char: this.body[i], color: this.color };
      }
    }
  }
}

class Bubble {
  constructor(width, height, sandHeight) {
    this.width = width;
    this.height = height;
    this.sandHeight = sandHeight;
    this.reset();
  }

  reset() {
    this.x = random(0, this.width - 1);
    this.y = this.height - this.sandHeight - 1;
    this.char = pick(bubbleChars);
    this.speed = Math.random() * 0.5 + 0.3;
    this.wobble = 0;
    this.active = true;
  }

  update() {
    this.y -= this.speed;
    this.wobble += 0.3;
    this.x += Math.sin(this.wobble) * 0.3;

    if (this.y < 0) {
      this.active = false;
    }
  }

  render(buffer) {
    const screenX = Math.floor(this.x);
    const screenY = Math.floor(this.y);
    if (screenX >= 0 && screenX < this.width && screenY >= 0 && screenY < buffer.length) {
      if (!buffer[screenY][screenX].char || buffer[screenY][screenX].char === ' ') {
        buffer[screenY][screenX] = { char: this.char, color: colors.bubble };
      }
    }
  }
}

class Seaweed {
  constructor(x, height, sandHeight) {
    this.x = x;
    this.segments = random(3, 6);
    this.baseY = height - sandHeight;
    this.frame = 0;
    this.color = Math.random() > 0.3 ? colors.seaweed : colors.lime;
  }

  update() {
    if (Math.random() < 0.2) {
      this.frame = (this.frame + 1) % 2;
    }
  }

  render(buffer) {
    const pattern = seaweedFrames[this.frame];
    for (let i = 0; i < this.segments; i++) {
      const y = this.baseY - i - 1;
      if (y >= 0 && y < buffer.length) {
        const char = pattern[i % pattern.length];
        buffer[y][this.x] = { char, color: this.color };
      }
    }
  }
}

class Coral {
  constructor(x, height, sandHeight) {
    this.x = x;
    this.baseY = height - sandHeight;
    this.type = random(0, 2);
    this.color = pick([colors.coral, colors.pink, colors.orange, colors.red]);
  }

  render(buffer) {
    const patterns = [
      ["*", "|"],
      ["♣", "|"],
      ["¥", "|"],
    ];
    const pattern = patterns[this.type];
    for (let i = 0; i < pattern.length; i++) {
      const y = this.baseY - i - 1;
      if (y >= 0 && y < buffer.length) {
        buffer[y][this.x] = { char: pattern[i], color: this.color };
      }
    }
  }
}

class Castle {
  constructor(x, height, sandHeight) {
    this.x = x;
    this.baseY = height - sandHeight;
  }

  render(buffer) {
    const castle = [
      "  ^  ",
      " [±] ",
      "[===]",
      "║   ║",
      "╚═╦═╝",
    ];

    for (let row = 0; row < castle.length; row++) {
      const y = this.baseY - castle.length + row;
      if (y >= 0 && y < buffer.length) {
        for (let col = 0; col < castle[row].length; col++) {
          const screenX = this.x + col;
          if (screenX >= 0 && screenX < buffer[0].length && castle[row][col] !== ' ') {
            buffer[y][screenX] = { char: castle[row][col], color: colors.rock };
          }
        }
      }
    }
  }
}

class TreasureChest {
  constructor(x, height, sandHeight) {
    this.x = x;
    this.baseY = height - sandHeight;
    this.open = false;
    this.sparkleFrame = 0;
  }

  update() {
    if (Math.random() < 0.05) this.open = !this.open;
    this.sparkleFrame = (this.sparkleFrame + 1) % 4;
  }

  render(buffer) {
    const closed = [
      "┌───┐",
      "│ ▪ │",
      "└───┘",
    ];
    const openChest = [
      "┌───┐",
      "│▪¤▪│",
      "└───┘",
    ];

    const chest = this.open ? openChest : closed;
    const sparkle = this.open && this.sparkleFrame < 2 ? "✦" : "";

    for (let row = 0; row < chest.length; row++) {
      const y = this.baseY - chest.length + row;
      if (y >= 0 && y < buffer.length) {
        for (let col = 0; col < chest[row].length; col++) {
          const screenX = this.x + col;
          if (screenX >= 0 && screenX < buffer[0].length) {
            const char = chest[row][col];
            const color = char === '¤' || char === '▪' ? colors.gold : colors.rock;
            if (char !== ' ') {
              buffer[y][screenX] = { char, color };
            }
          }
        }
      }
    }

    // Sparkle above chest
    if (sparkle && this.baseY - chest.length - 1 >= 0) {
      const sparkleX = this.x + 2;
      buffer[this.baseY - chest.length - 1][sparkleX] = { char: sparkle, color: colors.gold };
    }
  }
}

class Aquarium {
  constructor() {
    this.width = process.stdout.columns || 80;
    this.height = process.stdout.rows || 24;
    this.sandHeight = 3;
    this.running = true;

    // Create entities
    this.fish = [];
    this.bubbles = [];
    this.seaweeds = [];
    this.corals = [];
    this.decorations = [];

    this.init();
  }

  init() {
    // Add fish
    const fishCount = Math.floor(this.width / 10);
    for (let i = 0; i < fishCount; i++) {
      const fish = new Fish(this.width, this.height, this.sandHeight);
      fish.x = random(0, this.width); // Start at random positions
      this.fish.push(fish);
    }

    // Add seaweed
    const seaweedCount = Math.floor(this.width / 8);
    for (let i = 0; i < seaweedCount; i++) {
      this.seaweeds.push(new Seaweed(random(0, this.width - 1), this.height, this.sandHeight));
    }

    // Add coral
    const coralCount = Math.floor(this.width / 12);
    for (let i = 0; i < coralCount; i++) {
      this.corals.push(new Coral(random(0, this.width - 1), this.height, this.sandHeight));
    }

    // Add decorations
    if (this.width > 40) {
      this.decorations.push(new Castle(random(5, this.width / 3), this.height, this.sandHeight));
      this.decorations.push(new TreasureChest(random(this.width / 2, this.width - 10), this.height, this.sandHeight));
    }

    // Initial bubbles
    for (let i = 0; i < 5; i++) {
      this.bubbles.push(new Bubble(this.width, this.height, this.sandHeight));
    }
  }

  update() {
    // Update fish
    this.fish.forEach(f => f.update());

    // Update bubbles
    this.bubbles = this.bubbles.filter(b => b.active);
    this.bubbles.forEach(b => b.update());

    // Spawn new bubbles
    if (Math.random() < 0.3 && this.bubbles.length < 20) {
      this.bubbles.push(new Bubble(this.width, this.height, this.sandHeight));
    }

    // Update seaweed
    this.seaweeds.forEach(s => s.update());

    // Update decorations
    this.decorations.forEach(d => d.update && d.update());
  }

  render() {
    // Create buffer
    const buffer = [];
    for (let y = 0; y < this.height - 1; y++) {
      buffer[y] = [];
      for (let x = 0; x < this.width; x++) {
        buffer[y][x] = { char: ' ', color: '' };
      }
    }

    // Render sand at bottom
    const sandY = this.height - this.sandHeight - 1;
    for (let y = sandY; y < this.height - 1; y++) {
      for (let x = 0; x < this.width; x++) {
        const sandChars = ['·', '.', ':', ',', '`'];
        buffer[y][x] = { char: pick(sandChars), color: colors.sand };
      }
    }

    // Render decorations (behind everything)
    this.decorations.forEach(d => d.render(buffer));

    // Render corals
    this.corals.forEach(c => c.render(buffer));

    // Render seaweed
    this.seaweeds.forEach(s => s.render(buffer));

    // Render bubbles
    this.bubbles.forEach(b => b.render(buffer));

    // Render fish (on top)
    this.fish.forEach(f => f.render(buffer));

    // Convert buffer to string
    let output = '\x1b[H'; // Move cursor to top
    for (let y = 0; y < buffer.length; y++) {
      let line = colors.water;
      for (let x = 0; x < buffer[y].length; x++) {
        const cell = buffer[y][x];
        if (cell.color) {
          line += cell.color + cell.char + colors.reset + colors.water;
        } else {
          line += cell.char;
        }
      }
      output += line + colors.reset + '\n';
    }

    process.stdout.write(output);
  }

  start() {
    // Hide cursor and clear screen
    process.stdout.write('\x1b[?25l\x1b[2J');

    const loop = () => {
      if (!this.running) return;
      this.update();
      this.render();
      setTimeout(loop, 100);
    };

    loop();

    // Handle exit
    process.on('SIGINT', () => this.stop());
    process.on('SIGTERM', () => this.stop());

    // Handle resize
    process.stdout.on('resize', () => {
      this.width = process.stdout.columns || 80;
      this.height = process.stdout.rows || 24;
    });
  }

  stop() {
    this.running = false;
    process.stdout.write('\x1b[?25h\x1b[2J\x1b[H'); // Show cursor, clear screen
    console.log('Thanks for watching the fish! 🐠');
    process.exit(0);
  }
}

// Show help
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
${colors.cyan}${colors.bold}AQUARIUM${colors.reset} - A beautiful ASCII aquarium for your terminal

${colors.bold}Usage:${colors.reset} aquarium

${colors.bold}Controls:${colors.reset}
  Ctrl+C    Exit the aquarium

${colors.bold}Features:${colors.reset}
  • Colorful fish swimming in both directions
  • Rising bubbles with wobble animation
  • Swaying seaweed and coral
  • Castle and treasure chest decorations
  • Sandy bottom with texture

${colors.bold}Tips:${colors.reset}
  • Resize your terminal for a bigger tank
  • Works best in terminals with Unicode support
`);
  process.exit(0);
}

// Start aquarium
const aquarium = new Aquarium();
aquarium.start();
