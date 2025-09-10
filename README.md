# 🍳 Corner Kitchen

A tiny idle cooking game that runs in the corner of your screen while you work. Watch your chef automatically cook dishes and earn coins without any mandatory clicks!

## Features

- **Truly Idle Gameplay**: Chef automatically cooks dishes and generates coins
- **Compact Overlay**: Always-on-top frameless window that stays in the corner
- **Unlockable Content**: New recipes unlock as you earn coins
- **Cosmetic Outfits**: Change your chef's appearance
- **Speed Upgrades**: Improve cooking efficiency with upgrades
- **Persistent Progress**: Game saves automatically using localStorage
- **Low CPU Usage**: Optimized for minimal system impact

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run the Game**
   ```bash
   npm start
   ```

3. **Development Mode** (with DevTools)
   ```bash
   npm run dev
   ```

## Game Mechanics

### Cooking System
- Chef automatically cooks the selected recipe
- Each recipe has a cook time and coin reward
- Progress bar shows cooking completion
- Coins are awarded when cooking completes

### Recipe Unlocks
- Start with Grilled Cheese (5s, 10 coins)
- Unlock Pancakes at 50 coins (8s, 20 coins)
- Unlock Burger at 150 coins (12s, 40 coins)
- Unlock Pizza at 400 coins (20s, 80 coins)
- Unlock Cake at 800 coins (30s, 150 coins)

### Upgrades
- **Speed Boost I**: +25% cooking speed (200 coins)
- **Speed Boost II**: +50% cooking speed (500 coins)
- **Efficiency**: +100% cooking speed (1000 coins)

### Outfits (Cosmetic)
- Default Chef (free)
- Chef Hat (100 coins)
- Apron (250 coins)
- Fancy Chef (500 coins)

## Adding Custom Assets

### Sprite Images
Place your custom chef sprites in an `assets/sprites/` folder:

```
assets/
  sprites/
    chef-default.png
    chef-hat.png
    chef-apron.png
    chef-fancy.png
```

### Updating Sprites in Code
In `renderer.js`, modify the `initializeOutfits()` method:

```javascript
initializeOutfits() {
    return {
        'default': {
            name: 'Default Chef',
            sprite: '👨‍🍳', // Replace with '<img src="assets/sprites/chef-default.png" width="32">'
            unlocked: true,
            cost: 0
        },
        // ... other outfits
    };
}
```

### Recipe Icons
Add recipe icons in `assets/recipes/`:

```
assets/
  recipes/
    grilled-cheese.png
    pancakes.png
    burger.png
    pizza.png
    cake.png
```

Update the `initializeRecipes()` method to use image paths instead of emojis.

## File Structure

```
corner-kitchen/
├── package.json          # Project dependencies and scripts
├── main.js              # Electron main process
├── preload.js           # Secure IPC bridge
├── index.html           # Game UI structure
├── renderer.js          # Game logic and state management
├── styles.css           # Compact overlay styling
├── README.md            # This file
└── assets/              # Custom sprites and icons (create this folder)
    ├── sprites/         # Chef outfit sprites
    └── recipes/        # Recipe icons
```

## Technical Details

- **Framework**: Electron (vanilla JavaScript)
- **Update Frequency**: 1000ms intervals for low CPU usage
- **Data Persistence**: localStorage + Electron IPC
- **Window Properties**: Frameless, always-on-top, draggable
- **Security**: Context isolation enabled, node integration disabled

## Customization

### Adding New Recipes
Edit the `initializeRecipes()` method in `renderer.js`:

```javascript
'new-recipe': {
    name: 'New Recipe',
    cookTime: 15000, // 15 seconds
    reward: 60,
    unlocked: false,
    unlockCost: 300,
    emoji: '🍽️'
}
```

### Adding New Upgrades
Edit the `initializeUpgrades()` method in `renderer.js`:

```javascript
'new-upgrade': {
    name: 'New Upgrade',
    description: '+75% cooking speed',
    multiplier: 1.75,
    cost: 750,
    purchased: false
}
```

### Modifying Game Balance
Adjust values in the initialization methods:
- `cookTime`: Recipe cooking duration (milliseconds)
- `reward`: Coins earned per completion
- `unlockCost`: Coins needed to unlock
- `multiplier`: Speed improvement factor

## Troubleshooting

### Game Not Starting
- Ensure Node.js and npm are installed
- Run `npm install` to install dependencies
- Check console for error messages

### Performance Issues
- The game uses 1000ms intervals by default
- Reduce update frequency if needed (modify `setInterval` in `startIdleLoop()`)
- Close other applications if system resources are limited

### Save Data Issues
- Game data is saved to localStorage
- Data persists between sessions automatically
- Clear browser data will reset progress

## License

MIT License - Feel free to modify and distribute!

