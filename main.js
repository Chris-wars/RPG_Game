import { player } from './player.js';
import { Enemy } from './enemy.js';
import { Item } from './item.js';
import { gameState, resetGame } from './game.js';

// Get canvas and UI elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');
const messageBox = document.getElementById('messageBox');
const playerHpEl = document.getElementById('playerHp');
const playerAtkEl = document.getElementById('playerAtk');
const logArea = document.getElementById('log-area');

function logMessage(message) {
    const now = new Date();
    const timeString = `[${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}]`;
    logArea.value += `${timeString} ${message}\n`;
    logArea.scrollTop = logArea.scrollHeight;
}

function draw() {
    if (gameState.isGameOver) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < gameState.map.length; y++) {
        for (let x = 0; x < gameState.map[y].length; x++) {
            if (gameState.map[y][x] === 1) {
                ctx.fillStyle = '#4a5568';
                ctx.fillRect(x * gameState.TILE_SIZE, y * gameState.TILE_SIZE, gameState.TILE_SIZE, gameState.TILE_SIZE);
            } else {
                ctx.fillStyle = '#2d3748';
                ctx.fillRect(x * gameState.TILE_SIZE, y * gameState.TILE_SIZE, gameState.TILE_SIZE, gameState.TILE_SIZE);
            }
        }
    }
    gameState.items.forEach(item => {
        ctx.fillStyle = '#f6e05e';
        ctx.fillRect(item.x * gameState.TILE_SIZE + 8, item.y * gameState.TILE_SIZE + 8, gameState.TILE_SIZE - 16, gameState.TILE_SIZE - 16);
    });
    gameState.enemies.forEach(enemy => {
        ctx.fillStyle = enemy.type === "Ork" ? '#805ad5' : (enemy.type === "Skelett" ? '#a0aec0' : '#f56565');
        ctx.fillRect(enemy.x * gameState.TILE_SIZE, enemy.y * gameState.TILE_SIZE, gameState.TILE_SIZE, gameState.TILE_SIZE);
    });
    // Ausgang zeichnen, falls vorhanden
    if (gameState.exit) {
        ctx.fillStyle = '#38b2ac'; // türkis
        ctx.fillRect(gameState.exit.x * gameState.TILE_SIZE + 8, gameState.exit.y * gameState.TILE_SIZE + 8, gameState.TILE_SIZE - 16, gameState.TILE_SIZE - 16);
    }
    ctx.fillStyle = '#48bb78';
    ctx.fillRect(player.x * gameState.TILE_SIZE, player.y * gameState.TILE_SIZE, gameState.TILE_SIZE, gameState.TILE_SIZE);
    updateUI();
}

function updateUI() {
    playerHpEl.textContent = `${player.health} / ${player.maxHealth}`;
    playerAtkEl.textContent = player.attack;
    document.getElementById('playerLevel').textContent = player.level;
    document.getElementById('playerXP').textContent = `${player.xp} / ${player.xpToLevel}`;
    document.getElementById('playerInv').textContent = player.inventory.length > 0 ? player.inventory.map(i => i.name).join(', ') : 'leer';
    document.getElementById('questBox').textContent = gameState.quest.finished ? "Quest abgeschlossen!" : gameState.quest.text;
}

function move(direction) {
    if (gameState.isGameOver) return;
    let newX = player.x;
    let newY = player.y;
    if (direction === 'up') newY--;
    if (direction === 'down') newY++;
    if (direction === 'left') newX--;
    if (direction === 'right') newX++;
    if (newX < 0 || newX >= gameState.GRID_WIDTH || newY < 0 || newY >= gameState.GRID_HEIGHT) {
        logMessage("Du kannst dich nicht aus der Karte bewegen.");
        return;
    }
    if (gameState.map[newY][newX] === 1) {
        logMessage("Du blockierst an einer Mauer.");
        return;
    }
    const itemIndex = gameState.items.findIndex(i => i.x === newX && i.y === newY);
    if (itemIndex > -1) {
        const item = gameState.items[itemIndex];
        player.inventory.push(item);
        logMessage(`Du findest: ${item.name}`);
        gameState.items.splice(itemIndex, 1);
        if (item.name === "Heiltrank") {
            item.effect(player);
        }
        if (item.name === "Schwert" && !gameState.quest.finished) {
            gameState.quest.text = "Besiege den Ork!";
        }
    }
    // Ausgang betreten
    if (gameState.exit && newX === gameState.exit.x && newY === gameState.exit.y) {
        logMessage("Du gehst zur nächsten Ebene!");
        gameState.level++;
        resetGame(player, true);
        logMessage(`Ebene ${gameState.level} beginnt!`);
        draw();
        return;
    }
    const enemyIndex = gameState.enemies.findIndex(e => e.x === newX && e.y === newY);
    if (enemyIndex > -1) {
        combat(enemyIndex);
        return;
    }
    player.x = newX;
    player.y = newY;
    draw();
}

function combat(enemyIndex) {
    const enemy = gameState.enemies[enemyIndex];
    logMessage(`Du triffst auf einen ${enemy.type}! Du greifst an.`);
    enemy.health -= player.attack;
    logMessage(`Du fügst dem ${enemy.type} ${player.attack} Schaden zu. Er hat noch ${enemy.health} HP.`);
    if (enemy.health <= 0) {
        logMessage(`${enemy.type} besiegt!`);
        gameState.enemies.splice(enemyIndex, 1);
        player.x = enemy.x;
        player.y = enemy.y;
        let xpGain = enemy.exp || 5;
        player.xp += xpGain;
        logMessage(`Du erhältst ${xpGain} XP.`);
        if (player.xp >= player.xpToLevel) {
            player.level++;
            player.xp = player.xp - player.xpToLevel;
            player.xpToLevel += 20;
            player.maxHealth += 20;
            player.health = player.maxHealth;
            player.attack += 3;
            logMessage(`Level Up! Du bist jetzt Level ${player.level}.`);
        }
        // Endboss-Sieg
        if (enemy.type === "Endboss") {
            gameState.isGameOver = true;
            messageBox.textContent = "Herzlichen Glückwunsch! Du hast den Endboss besiegt und das Spiel gewonnen!";
            messageBox.classList.remove('hidden');
            startButton.textContent = "Neu starten";
            startButton.style.display = 'block';
            document.removeEventListener('keydown', handleInput);
            return;
        }
        if (enemy.type === "Ork" && player.inventory.some(i => i.name === "Schwert")) {
            gameState.quest.finished = true;
            gameState.quest.text = "Du hast die Quest abgeschlossen! Gehe zum Ausgang (Türkis), um weiterzugehen.";
            logMessage("Du hast den Ork mit dem Schwert besiegt und die Quest abgeschlossen!");
            // Ausgang freischalten (z. B. rechts unten)
            gameState.exit = { x: 18, y: 18 };
        }
    } else {
        player.health -= enemy.attack;
        logMessage(`Der ${enemy.type} greift an und fügt dir ${enemy.attack} Schaden zu. Du hast noch ${player.health} HP.`);
        if (player.health <= 0) {
            logMessage("Du wurdest besiegt!");
            gameOver();
        }
    }
    draw();
}

function handleInput(e) {
    if (gameState.isGameOver) return;
    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            move('up');
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            move('down');
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            move('left');
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            move('right');
            break;
        case 'h':
        case 'H':
        case '1':
            useHealingPotion();
            break;
    }
}

function useHealingPotion() {
    // Suche nach Heiltrank oder Großer Heiltrank
    const potionIndex = player.inventory.findIndex(i => i.name === "Heiltrank" || i.name === "Großer Heiltrank");
    if (potionIndex > -1) {
        const potion = player.inventory[potionIndex];
        potion.effect(player);
        logMessage(`Du benutzt: ${potion.name}`);
        player.inventory.splice(potionIndex, 1);
        draw();
    } else {
        logMessage("Kein Heiltrank im Inventar!");
    }
}

function startGame() {
    resetGame(player);
    logArea.value = '';
    logMessage("Ein neues Spiel hat begonnen. Benutze die Pfeiltasten oder WASD, um dich zu bewegen.");
    startButton.style.display = 'none';
    document.addEventListener('keydown', handleInput);
    draw();
}

function gameOver() {
    gameState.isGameOver = true;
    messageBox.textContent = "Spiel vorbei. Du wurdest besiegt!";
    messageBox.classList.remove('hidden');
    startButton.textContent = "Neu starten";
    startButton.style.display = 'block';
    document.removeEventListener('keydown', handleInput);
}

startButton.addEventListener('click', startGame);
window.onload = function() {
    messageBox.textContent = "Klicke auf 'Spiel starten', um dein Abenteuer zu beginnen.";
    messageBox.classList.remove('hidden');
    updateUI();
};
