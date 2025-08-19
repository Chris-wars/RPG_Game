export class Enemy {
    constructor(x, y, health, attack, type = "Goblin", exp = 5) {
        this.x = x;
        this.y = y;
        this.health = health;
        this.maxHealth = health;
        this.attack = attack;
        this.type = type;
        this.exp = exp;
    }
}
