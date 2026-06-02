"use strict";

class TitleScene extends Phaser.Scene {
    constructor() {
        super("TitleScene");
    }

    create() {
        this.add.text(400, 150, "ALIEN GALLERY SHOOTER", {
            fontSize: "42px",
            color: "#ffffff"
        }).setOrigin(0.5);

        this.add.text(400, 260,
            "A / D or Arrow Keys: Move\nHold SPACE: Shoot\nReach 100 points to win!",
            { fontSize: "24px", color: "#ddddff", align: "center" }
        ).setOrigin(0.5);

        this.add.text(400, 410, "Click to Start", {
            fontSize: "30px",
            color: "#ffff66"
        }).setOrigin(0.5);

        this.input.once("pointerdown", () => {
            this.scene.start("GameScene");
        });
    }
}

class GameScene extends Phaser.Scene {
    constructor() {
        super("GameScene");
    }

    preload() {
        this.load.setPath("./assets/");
        this.load.image("player", "playerShip1_blue.png");
        this.load.image("enemyStraight", "enemyBlack1.png");
        this.load.image("enemyS", "enemyGreen2.png");
        this.load.image("enemyTeleport", "enemyRed3.png");
        this.load.image("ghost", "meteorBrown_med1.png");
        this.load.image("playerBullet", "laserBlue01.png");
    }

    create() {
        this.init_game();
    }

    init_game() {
        this.score = 0;
        this.health = 10;
        this.wave = 1;
        this.maxWaves = 10;
        this.gameOver = false;
        this.waveActive = false;
        this.lastPlayerShot = 0;

        this.playerBullets = [];
        this.enemies = [];
        this.stars = [];

        this.add.rectangle(400, 300, 800, 600, 0x05051f);

        for (let i = 0; i < 80; i++) {
            let star = this.add.circle(
                Phaser.Math.Between(0, 800),
                Phaser.Math.Between(0, 600),
                Phaser.Math.Between(1, 2),
                0xffffff,
                Phaser.Math.FloatBetween(0.3, 1)
            );
            star.speed = Phaser.Math.Between(30, 90);
            this.stars.push(star);
        }

        this.player = this.add.sprite(400, 540, "player").setScale(0.6);

        this.keys = this.input.keyboard.addKeys({
            left: Phaser.Input.Keyboard.KeyCodes.LEFT,
            right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            a: Phaser.Input.Keyboard.KeyCodes.A,
            d: Phaser.Input.Keyboard.KeyCodes.D,
        });

        this.scoreText = this.add.text(20, 20, "Score: 0", {
            fontSize: "22px",
            color: "#ffffff"
        });

        this.healthText = this.add.text(20, 50, "Health: 10", {
            fontSize: "22px",
            color: "#ff9999"
        });

        this.waveText = this.add.text(650, 20, "Wave: 1", {
            fontSize: "22px",
            color: "#ffff99"
        });

        this.centerText = this.add.text(400, 300, "", {
            fontSize: "34px",
            color: "#ffffff",
            align: "center"
        }).setOrigin(0.5);

        this.startWave();
    }

    startWave() {
        if (this.wave > this.maxWaves) {
            this.endGame(this.score >= 200);
            return;
        }

        this.waveActive = true;
        this.waveText.setText("Wave: " + this.wave);
        this.centerText.setText("Wave " + this.wave);

        this.time.delayedCall(1000, () => {
            this.centerText.setText("");
        });

        let count = Phaser.Math.Between(7, 10);

        for (let i = 0; i < count; i++) {
            this.time.delayedCall(i * 500, () => {
                if (!this.gameOver) {
                    this.spawnEnemy();
                }
            });
        }
    }

    spawnEnemy() {
        let roll = Phaser.Math.Between(1, 15);
        let type = roll === 1 ? "ghost" : Phaser.Utils.Array.GetRandom(["straight", "s", "teleport"]);

        let x = Phaser.Math.Between(80, 720);
        let path;
        let enemy;

        if (type === "straight") {
            path = new Phaser.Curves.Path(x, -40).lineTo(x, 650);
            enemy = this.add.follower(path, x, -40, "enemyStraight");
            enemy.points = 2;
            enemy.hp = 2;
            enemy.speed = 0.00025 + this.wave * 0.00002;
            enemy.setScale(0.35);
        } else if (type === "s") {
            path = new Phaser.Curves.Path(x, -40);
            path.splineTo([
                new Phaser.Math.Vector2(x - 120, 140),
                new Phaser.Math.Vector2(x + 120, 300),
                new Phaser.Math.Vector2(x - 80, 470),
                new Phaser.Math.Vector2(x, 650)
            ]);
            enemy = this.add.follower(path, x, -40, "enemyS");
            enemy.points = 3;
            enemy.hp = 3;
            enemy.speed = 0.00015 + this.wave * 0.00002;
            enemy.setScale(0.40);
        } else if (type === "teleport") {
            path = new Phaser.Curves.Path(x, -40).lineTo(x, 650);
            enemy = this.add.follower(path, x, -40, "enemyTeleport");
            enemy.points = 5;
            enemy.hp = 5;
            enemy.speed = 0.00010 + this.wave * 0.00002;
            enemy.nextTeleport = 0;
                enemy.offsetX = 0;
                enemy.offsetY = 0;

            enemy.setScale(0.45);
        } else {
            path = new Phaser.Curves.Path(x, -40).lineTo(x, 650);
            enemy = this.add.follower(path, x, -40, "ghost");
            enemy.points = 0;
            enemy.hp = 1;
            enemy.speed = 0.00028;
            enemy.setScale(0.32);
        }

        enemy.type = type;
        enemy.t = 0;
        enemy.dead = false;
        this.enemies.push(enemy);
    }

    shootPlayerBullet() {
        let bullet = this.add.rectangle(
            this.player.x,
            this.player.y - 35,
            6,
            32,
            0x66ffff
        );

        bullet.speed = 900;
        this.playerBullets.push(bullet);
    }

    update(time, delta) {
        if (this.gameOver) return;

        let dt = delta / 1000;

        for (let star of this.stars) {
            star.y += star.speed * dt;
            if (star.y > 600) {
                star.y = 0;
                star.x = Phaser.Math.Between(0, 800);
            }
        }

        let moveSpeed = 360 * dt;

        if (this.keys.left.isDown || this.keys.a.isDown) {
            this.player.x -= moveSpeed;
        }

        if (this.keys.right.isDown || this.keys.d.isDown) {
            this.player.x += moveSpeed;
        }

        this.player.x = Phaser.Math.Clamp(this.player.x, 35, 765);

        if (time > this.lastPlayerShot + 60) {
            this.shootPlayerBullet();
            this.lastPlayerShot = time;
        }

        for (let bullet of this.playerBullets) {
            bullet.y -= bullet.speed * dt;
        }

        for (let enemy of this.enemies) {
    enemy.t += enemy.speed * delta;

    if (enemy.type === "teleport" && time > enemy.nextTeleport) {
        enemy.setAlpha(0.2);

        enemy.offsetX = Phaser.Math.Between(-180, 180);
        enemy.offsetY = Phaser.Math.Between(-40, 100);
        enemy.t += Phaser.Math.FloatBetween(0.03, 0.06);

        this.time.delayedCall(120, () => {
            if (enemy.active) {
                enemy.setAlpha(1);
            }
        });

        enemy.nextTeleport = time + Phaser.Math.Between(1200, 1800);
    }

    let point = enemy.path.getPoint(enemy.t);
    if (point) {
        enemy.setPosition(
            point.x + (enemy.offsetX || 0),
            point.y + (enemy.offsetY || 0)
        );
    }

    if (enemy.y > 580) {
        enemy.dead = true;
        enemy.destroy();
        this.damagePlayer(1);
    }
}

        this.checkCollisions();

        this.playerBullets = this.playerBullets.filter(bullet => {
            if (bullet.y < -30 || !bullet.active) {
                bullet.destroy();
                return false;
            }
            return true;
        });

        this.enemies = this.enemies.filter(enemy => {
            return enemy.active && !enemy.dead;
        });

        if (this.waveActive && this.enemies.length === 0) {
            this.waveActive = false;
            this.wave++;

            if (this.wave > this.maxWaves) {
                this.endGame(this.score >= 200);
            } else {
                this.centerText.setText("Next wave in 5 seconds");
                this.time.delayedCall(5000, () => {
                    if (!this.gameOver) {
                        this.startWave();
                    }
                });
            }
        }
    }

    checkCollisions() {
        for (let bullet of this.playerBullets) {
            for (let enemy of this.enemies) {
                if (!bullet.active || !enemy.active) continue;

                let distance = Phaser.Math.Distance.Between(
                    bullet.x,
                    bullet.y,
                    enemy.x,
                    enemy.y
                );

                if (distance < 38) {
                    bullet.destroy();
                    enemy.hp--;

                    enemy.setTint(0xff6666);
                    this.time.delayedCall(60, () => {
                        if (enemy.active) {
                            enemy.clearTint();
                        }
                    });

                    if (enemy.hp > 0) {
                        continue;
                    }

                    if (enemy.type === "ghost") {
                        let reward = Phaser.Utils.Array.GetRandom(["health", "2", "3", "5"]);

                        if (reward === "health") {
                            this.health = Math.min(10, this.health + 2);
                            this.centerText.setText("Ghost bonus: +2 health!");
                        } else {
                            this.score += Number(reward);
                            this.centerText.setText("Ghost bonus: +" + reward + " points!");
                        }

                        this.time.delayedCall(900, () => {
                            this.centerText.setText("");
                        });
                    } else {
                        this.score += enemy.points;
                    }

                    enemy.dead = true;
                    enemy.destroy();

                    this.scoreText.setText("Score: " + this.score);
                    this.healthText.setText("Health: " + this.health);
                }
            }
        }
    }

    damagePlayer(amount) {
        this.health -= amount;
        this.healthText.setText("Health: " + this.health);

        this.tweens.add({
            targets: this.player,
            alpha: 0.2,
            duration: 80,
            yoyo: true,
            repeat: 3
        });

        if (this.health <= 0) {
            this.endGame(false);
        }
    }

    endGame(won) {
        if (this.gameOver) return;

        this.gameOver = true;

        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.75);

        this.add.text(400, 220, won ? "YOU WIN!" : "GAME OVER", {
            fontSize: "52px",
            color: won ? "#66ff99" : "#ff6666"
        }).setOrigin(0.5);

        this.add.text(400, 300,
            "Final Score: " + this.score + "\nWave: " + Math.min(this.wave, this.maxWaves),
            {
                fontSize: "26px",
                color: "#ffffff",
                align: "center"
            }
        ).setOrigin(0.5);

        this.add.text(400, 390, "Click to restart", {
            fontSize: "26px",
            color: "#ffff66"
        }).setOrigin(0.5);

        this.input.once("pointerdown", () => {
            this.scene.restart();
        });
    }
}

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    backgroundColor: "#05051f",
    scene: [TitleScene, GameScene]
};

new Phaser.Game(config);