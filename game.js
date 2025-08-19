import { Enemy } from './enemy.js';
import { Item } from './item.js';
import { player } from './player.js';

export const gameState = {
    isGameOver: true,
    TILE_SIZE: 32,
    GRID_WIDTH: 20,
    GRID_HEIGHT: 20,
    level: 1,
    exit: null, // {x, y} wenn Ausgang aktiv
    map: [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
        [1,0,1,0,1,0,1,1,0,1,0,1,1,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0,1],
        [1,0,1,1,1,0,1,0,1,1,1,1,0,1,1,1,0,1,0,1],
        [1,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,1,0,1],
        [1,1,1,0,1,0,1,1,1,1,0,1,1,1,0,1,0,1,0,1],
        [1,0,0,0,1,0,0,0,0,1,0,0,0,1,0,1,0,1,0,1],
        [1,0,1,1,1,1,1,1,0,1,1,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,0,0,0,1,0,0,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,1,0,1,1,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,0,1,1,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,0,0,0,0,1,0,1,0,1,0,1,0,1],
        [1,0,1,0,1,0,1,1,1,1,1,1,0,1,0,1,0,1,0,1],
        [1,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ],
    enemies: [],
    items: [],
    quest: {}
};

export function resetGame(player, keepStats = false) {
    gameState.isGameOver = false;
    gameState.exit = null;
    if (!keepStats) {
        player.health = 100;
        player.maxHealth = 100;
        player.attack = 15;
        player.level = 1;
        player.xp = 0;
        player.xpToLevel = 30;
        player.inventory = [];
    }
    player.x = 1;
    player.y = 1;
    gameState.enemies.length = 0;
    gameState.items.length = 0;
    // Level 1
    if (gameState.level === 1) {
        gameState.enemies.push(
            new Enemy(1, 2, 30, 5, "Goblin", 8),           // leicht
            new Enemy(8, 1, 25, 4, "Skelett", 12),         // leicht-mittel
            new Enemy(5, 5, 40, 6, "Ork", 25),             // mittel
            new Enemy(14, 3, 50, 8, "Troll", 35),          // schwer
            new Enemy(6, 10, 20, 3, "Ratte", 5),           // sehr leicht
            new Enemy(14, 8, 35, 7, "Hexe", 20),           // mittel
            new Enemy(18, 16, 60, 10, "Drachenbaby", 50),  // sehr schwer
            new Enemy(10, 17, 80, 12, "Dämon", 70)         // Boss
        );
        gameState.items.push(
            new Item(3, 1, "Heiltrank", function(player) {
                player.health = Math.min(player.maxHealth, player.health + 30);
            }),
            new Item(5, 4, "Schwert", function(player) {
                player.attack += 10;
            }),
            new Item(8, 13, "Großer Heiltrank", function(player) {
                player.health = Math.min(player.maxHealth, player.health + 60);
            }),
            new Item(14, 5, "Schild", function(player) {
                player.maxHealth += 20;
                player.health += 20;
            }),
            new Item(16, 8, "Zauberbuch", function(player) {
                player.attack += 8;
            }),
            new Item(12, 15, "Goldmünzen", function(player) {
                player.xp += 20;
            }),
            new Item(18, 17,"Amulett", function(player) {
                player.maxHealth += 10;
                player.attack += 5;
            })
        );
        gameState.quest.started = true;
        gameState.quest.finished = false;
        gameState.quest.text = "Besiege den Ork und finde das Schwert!";
    }
    // Level 2 (Beispiel)
    if (gameState.level === 2) {
        // Neue Map, Gegner, Items ...
        // Hier kann eine andere Map und andere Gegner/Items definiert werden
        gameState.enemies.push(
            new Enemy(3, 2, 40, 7, "Minotaurus", 30),
            new Enemy(10, 2, 30, 6, "Zombie", 10),
            new Enemy(6, 10, 60, 12, "Hexenmeister", 45),
            new Enemy(18, 18, 100, 15, "Endboss", 100)
        );
        gameState.items.push(
            new Item(3, 3, "Mega-Heiltrank", function(player) {
                player.health = Math.min(player.maxHealth, player.health + 100);
            }),
            new Item(7, 7, "Legendäres Schwert", function(player) {
                player.attack += 20;
            })
        );
        gameState.quest.started = true;
        gameState.quest.finished = false;
        gameState.quest.text = "Besiege den Endboss!";
    }
}
