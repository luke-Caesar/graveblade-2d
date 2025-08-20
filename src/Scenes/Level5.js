import Phaser from "phaser"

import Enemy from "../ui/Enemy"
import Boss from "../ui/Boss"
import Projectile from "../ui/fireskull"

export default class FinalLevel extends Phaser.Scene {
	constructor() {
		super("Level5")
	}

	init() {
		this.platforms = []
		this.player = undefined
		this.attackCount = 0
		this.isAttacking = false
		this.footstepTimer = 0
		this.maxHealth = 100
		this.health = this.maxHealth
		this.healthBarBackground = null
		this.healthBar = null

		this.bossBarBackground = null
		this.bossBar = null

		this.protectionFactor = 0.5

		this.enemies = undefined
		this.playerHitboxes = this.physics.add.group()
		this.attackDamage = {
			normal: 10,
			strong: 20,
		}

		this.score = 0
		this.goalScore = 500
		this.level = 1

		this.projectiles = undefined
	}
	preload() {
		this.load.spritesheet("knight_idle", "/Images/Knight/120x80_PNGSheets/_Idle.png", {
			frameWidth: 120,
			frameHeight: 80,
		})
		this.load.spritesheet("knight_walk", "/Images/Knight/120x80_PNGSheets/_Run.png", {
			frameWidth: 120,
			frameHeight: 80,
		})
		this.load.spritesheet("knight_jump", "/Images/Knight/120x80_PNGSheets/_Jump.png", {
			frameWidth: 120,
			frameHeight: 80,
		})
		this.load.spritesheet("knight_attack1", "/Images/Knight/120x80_PNGSheets/_Attack.png", {
			frameWidth: 120,
			frameHeight: 80,
		})
		this.load.spritesheet("knight_attack2", "/Images/Knight/120x80_PNGSheets/_Attack2.png", {
			frameWidth: 120,
			frameHeight: 80,
		})
		this.load.spritesheet("zombie_idle", "/Images/Zombie/Zombie Idle.png", {
			frameWidth: 32,
			frameHeight: 32,
		})
		this.load.spritesheet("zombie_walk", "/Images/Zombie/Zombie Run.png", {
			frameWidth: 32,
			frameHeight: 32,
		})
		this.load.spritesheet("zombie_attack", "/Images/Zombie/Zombie Attack.png", {
			frameWidth: 32,
			frameHeight: 32,
		})
		this.load.spritesheet("necromancer_idle", "/Images/necromancer_idle.png", {
			frameWidth: 160,
			frameHeight: 128,
		})
		this.load.spritesheet("necromancer cast fireball", "/Images/necromancer shoot fireball.png", {
			frameWidth: 160,
			frameHeight: 128,
		})
		this.load.spritesheet("necromancer summon", "/Images/necromancer summon.png", {
			frameWidth: 160,
			frameHeight: 128,
		})

		this.load.spritesheet("skull fireball", "/Images/Assets/Characters/Fire-Skull-Files/Spritesheets/fire-skull.png", {
			frameWidth: 96,
			frameHeight: 112,
		})

		this.load.image("sky", "/Images/sky.png")
		this.load.image("heart", "/Images/Assets/heart.png")
		this.load.image("shield", "/Images/Assets/shield.png")

		this.load.image("ground", "/Images/Assets/Environments/mist-forest-background/layers/mist-forest-ground.png")

		this.load.audio("sword-swing", "/sfx/sword-swing.wav")
		this.load.audio("footstep", "/sfx/footstep.mp3")
	}

	create() {
		this.add.image(0, 0, "sky").setOrigin(0, 0).setDisplaySize(800, 600)

		this.player = this.physics.add.sprite(100, 450, "knight_idle").setScale(1.5)
		this.player.setCollideWorldBounds(true)

		const bodyWidth = 20
		const bodyHeight = 45
		this.player.body.setSize(bodyWidth, bodyHeight)

		const offsetX = 45
		const offsetY = 36
		this.player.body.setOffset(offsetX, offsetY)

		this.cursors = this.input.keyboard.createCursorKeys()
		this.keys = this.input.keyboard.addKeys({
			A: Phaser.Input.Keyboard.KeyCodes.A,
			D: Phaser.Input.Keyboard.KeyCodes.D,
			SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
			SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
			H: Phaser.Input.Keyboard.KeyCodes.H,
		})

		this.anims.create({
			key: "idle",
			frames: this.anims.generateFrameNumbers("knight_idle", { start: 0, end: 9 }),
			frameRate: 6,
			repeat: -1,
		})

		this.anims.create({
			key: "walk",
			frames: this.anims.generateFrameNumbers("knight_walk", { start: 0, end: 7 }),
			frameRate: 10,
			repeat: -1,
		})
		this.anims.create({
			key: "jump",
			frames: this.anims.generateFrameNumbers("knight_jump", { start: 0, end: 2 }),
			frameRate: 10,
			repeat: -1,
		})

		this.anims.create({
			key: "enemy_idle",
			frames: this.anims.generateFrameNumbers("necromancer_idle", { start: 0, end: 6 }),
			frameRate: 6,
			repeat: -1,
		})

		this.anims.create({
			key: "enemy_walk",
			frames: this.anims.generateFrameNumbers("necromancer_idle", { start: 0, end: 6 }),
			frameRate: 10,
			repeat: -1,
		})

		this.anims.create({
			key: "enemy_attack",
			frames: this.anims.generateFrameNumbers("necromancer cast fireball", { start: 0, end: 17 }),
			frameRate: 10,
			repeat: 0,
		})

		const ground = this.physics.add.staticGroup()
		this.platforms = this.physics.add.staticGroup()
		this.platforms.setDepth(1)
		this.platforms.create(128, 580, "ground").setDisplaySize(256, 80).refreshBody().setOffset(0, 16).setScale(2, 2)
		this.platforms
			.create(128 + 256, 580, "ground")
			.setDisplaySize(256, 80)
			.refreshBody()
			.setOffset(0, 16)
			.setScale(2, 2)
		this.platforms
			.create(128 + 256 + 256, 580, "ground")
			.setDisplaySize(256, 80)
			.refreshBody()
			.setOffset(0, 16)
			.setScale(2, 2)
		this.platforms
			.create(128 + 256 + 256 + 256, 580, "ground")
			.setDisplaySize(256, 80)
			.refreshBody()
			.setOffset(0, 16)
			.setScale(2, 2)
		this.physics.add.collider(this.player, this.platforms)

		this.physics.add.collider(this.player, ground)

		this.anims.create({
			key: "attack1",
			frames: this.anims.generateFrameNumbers("knight_attack1", { start: 0, end: 3 }),
			frameRate: 10,
			repeat: 0,
		})

		this.anims.create({
			key: "attack2",
			frames: this.anims.generateFrameNumbers("knight_attack2", { start: 0, end: 4 }),
			frameRate: 10,
			repeat: 0,
		})
		this.input.on("pointerdown", (pointer) => {
			if (pointer.leftButtonDown() && !this.isAttacking) {
				this.performAttack()
			}
		})

		// Original health bar positioning (around line 180)
		this.healthBarBackground = this.add.rectangle(60, 40, 200, 20, 0x000000).setOrigin(0).setScrollFactor(0) // Changed y from 20 to 40
		this.healthBar = this.add.rectangle(60, 40, 200, 20, 0xff0000).setOrigin(0).setScrollFactor(0) // Changed y from 20 to 40

		// Original heart icon positioning
		this.heartIcon = this.add.image(0, 50, "heart").setOrigin(0, 0.5).setScrollFactor(0) // Changed y from 30 to 50
		this.heartIcon.setScale(0.15)
		this.heartIcon.x = this.healthBarBackground.x - this.heartIcon.displayWidth - 5
		this.heartIcon.y = this.healthBarBackground.y + this.healthBarBackground.height / 2

		// Original shield icon positioning
		this.shieldIcon = this.add.image(0, 0, "shield").setScrollFactor(0)
		this.shieldIcon.setScale(0.2)
		this.shieldIcon.x = this.shieldIcon.displayWidth * 0.3175
		this.shieldIcon.y = 100 // Changed from 80 to 100
		this.protectionFactorCounter = this.add.text(55, 85, String(this.protectionFactor), {
			// Changed y from 65 to 85
			fontSize: "36px",
			color: "white",
			fontFamily: "Arial",
		})

		// Original score text positioning
		this.scoreText = this.add
			.text(12, 135, "Enemies Killed: 0", {
				// Changed y from 115 to 135
				color: "white",
				fontSize: 24,
			})
			.setScrollFactor(0)
		this.goalText = this.add
			.text(12, 160, "Objective: Kill 500 enemies", {
				// Changed y from 140 to 160
				color: "white",
				fontSize: 24,
			})
			.setScrollFactor(0)

		// Original night counter positioning
		this.nightCounter = this.add
			.text(650, 32, "Night: 5", {
				// Changed y from 12 to 32
				color: "white",
				fontSize: 28,
			})
			.setScrollFactor(0)

		// Add this new boss bar code right after the UI elements above:
		// Create boss bar background (full width)
		this.bossBarBackground = this.add
			.rectangle(10, 10, 780, 10, 0x000000)
			.setOrigin(0, 0)
			.setScrollFactor(0)
			.setDepth(10)

		this.bossBar = this.add.rectangle(10, 10, 780, 10, 0xff0000).setOrigin(0, 0).setScrollFactor(0).setDepth(10)

		// Optional: Add boss health text
		this.bossHealthText = this.add
			.text(this.scale.width / 2, 15, "BOSS", {
				fontSize: "16px",
				color: "#ffffff",
				fontFamily: "Arial",
				stroke: "#000000",
				strokeThickness: 2,
			})
			.setOrigin(0.5, 0)
			.setScrollFactor(0)
			.setDepth(11)

		this.enemies = this.physics.add.group({
			classType: Boss,
			maxSize: 1,
			runChildUpdate: true,
		})

		this.enemies.setDepth(0)

		this.enemyHurtboxes = this.physics.add.group()
		this.hurtboxes = this.physics.add.group()

		this.time.addEvent({
			delay: Phaser.Math.Between(1000, 5000),
			callback: this.spawnEnemy,
			callbackScope: this,
			loop: true,
		})
		this.enemies.getChildren().forEach((enemy) => {
			const hb = this.physics.add.sprite(enemy.x, enemy.y, null)
			hb.setSize(20, 40)
			hb.setVisible(false)
			hb.body.setAllowGravity(false)
			hb.enemyRef = enemy
			this.enemyHurtboxes.add(hb)
			enemy.hurtbox = hb
		})
		this.physics.add.overlap(this.player, this.enemyHurtboxes, this.handlePlayerHurt, null, this)
		this.physics.add.overlap(this.playerHitboxes, this.enemies, this.handleEnemyHit, null, this)

		this.projectiles = this.physics.add.group({
			classType: Projectile,
			runChildUpdate: true,
			maxSize: 10,
		})

		this.physics.add.overlap(this.player, this.projectiles, this.handlePlayerHitByProjectile, null, this)
	}

	spawnEnemy() {
		if (this.enemies.getLength() > 0) return

		const config = {
			speed: 30,
			rotation: 0.1,
		}

		const enemy = this.enemies.get(0, 0, null, config)
		if (!enemy) return

		const positionX = Phaser.Math.Between(50, 750)
		const positionY = Phaser.Math.Between(100, 300)

		enemy.attackRange = 100
		enemy.isAttacking = false

		enemy.body.setAllowGravity(false)
		enemy.setCollideWorldBounds(true)

		enemy.spawn(positionX, positionY)

		enemy.setActive(true)
		enemy.setVisible(true)

		enemy.startFlyingBehavior()

		const hurtbox = this.enemyHurtboxes.create(enemy.x, enemy.y, null)
		hurtbox.setSize(20, 40)
		hurtbox.setVisible(false)
		hurtbox.body.setAllowGravity(false)
		hurtbox.enemyRef = enemy

		enemy.hurtbox = hurtbox

		if (this.spawnTimer) {
			this.spawnTimer.remove()
			this.spawnTimer = null
		}
	}

	performAttack() {
		if (this.isAttacking) return
		this.isAttacking = true
		this.player.setVelocityX(0)

		const useStrongAttack = this.attackCount >= 3
		const attackAnim = useStrongAttack ? "attack2" : "attack1"
		const damage = useStrongAttack ? this.attackDamage.strong : this.attackDamage.normal

		this.player.anims.play(attackAnim, true)
		this.sound.play("sword-swing")

		const hitbox = this.physics.add.sprite(this.player.x, this.player.y, null)
		hitbox.setSize(useStrongAttack ? 60 : 40, 30)
		hitbox.setVisible(false)
		hitbox.damage = damage
		hitbox.isStrongAttack = useStrongAttack

		const offsetX = this.player.flipX ? -50 : 50
		hitbox.setPosition(this.player.x + offsetX, this.player.y + 20)

		hitbox.body.enable = false
		hitbox.body.checkCollision.none = true

		hitbox.body.enable = true
		hitbox.body.moves = false
		hitbox.body.immovable = true
		hitbox.body.checkCollision.none = false
		hitbox.body.setAllowGravity(false)

		this.playerHitboxes.add(hitbox)

		this.time.delayedCall(300, () => {
			hitbox.destroy()
		})

		const direction = this.player.flipX ? -1 : 1
		const pushAmount = useStrongAttack ? 500 : 250
		this.player.setVelocityX(direction * pushAmount)

		this.player.once("animationcomplete", () => {
			this.isAttacking = false
			this.attackCount = (this.attackCount + 1) % 4
		})
	}

	handleEnemyHit(hitbox, enemy) {
		if (!enemy || !hitbox.active || enemy.isDead) return

		const killed = enemy.takeDamage(hitbox.damage)

		if (!killed) {
			const direction = hitbox.x < enemy.x ? 1 : -1

			enemy.setVelocityX(direction * 200)
			enemy.setVelocityY(-100)

			enemy.setTint(0xff0000)
			this.time.delayedCall(200, () => enemy.clearTint())
		}
		this.updateBossBar()
	}

	shootFireball(enemy) {
		if (!enemy.active || enemy.isDead) return

		enemy.anims.play("enemy_attack", true)

		const dx = this.player.x - enemy.x
		const dy = this.player.y - enemy.y
		const length = Math.sqrt(dx * dx + dy * dy)
		const direction = { x: dx / length, y: dy / length }
		const fireball = this.projectiles.get(enemy.x, enemy.y, "skull fireball")
		if (fireball) {
			fireball.setActive(true)
			fireball.setVisible(true)
			fireball.direction = direction
			fireball.startTime = this.time.now
			fireball.setVelocity(direction.x * 300, direction.y * 300)
			fireball.setScale(0.5)
			fireball.body.setAllowGravity(false)
			fireball.setDamage(50) // Set damage if needed
		}
	}

	dealDamage(damage) {
		this.health -= damage * this.protectionFactor
		this.health = Phaser.Math.Clamp(this.health, 0, this.maxHealth)
		this.updateHealthBar()
	}

	updateHealthBar() {
		const healthRatio = Phaser.Math.Clamp(this.health / this.maxHealth, 0, 1)
		this.healthBar.width = 200 * healthRatio
	}
	updateBossBar() {
		const boss = this.enemies.getChildren().find((enemy) => enemy.active && !enemy.isDead)

		if (boss) {
			this.bossBarBackground.setVisible(true)
			this.bossBar.setVisible(true)
			this.bossHealthText.setVisible(true)

			const healthRatio = Phaser.Math.Clamp(boss.health / boss.maxHealth, 0, 1)
			this.bossBar.width = 780 * healthRatio

			this.bossHealthText.text = `Boss Health: ${boss.health}/${boss.maxHealth}`
		} else {
			this.bossBarBackground.setVisible(false)
			this.bossBar.setVisible(false)
			this.bossHealthText.setVisible(false)
		}
	}

	update() {
		const baseSpeed = 160
		const sprintSpeed = 260
		const jumpPower = -350

		if (this.isAttacking) {
			this.player.setVelocityX(0)
			return
		}

		const left = this.cursors.left.isDown || this.keys.A.isDown
		const right = this.cursors.right.isDown || this.keys.D.isDown
		const jump = this.cursors.up.isDown || this.keys.SPACE.isDown
		const sprinting = this.keys.SHIFT.isDown

		const speed = sprinting ? sprintSpeed : baseSpeed

		if (left) {
			this.player.setVelocityX(-speed)
			this.player.setFlipX(true)
		} else if (right) {
			this.player.setVelocityX(speed)
			this.player.setFlipX(false)
		} else {
			this.player.setVelocityX(0)
		}

		if (jump && this.player.body.blocked.down) {
			this.player.setVelocityY(jumpPower)
		}

		if (this.isAttacking) return

		if (!this.player.body.blocked.down) {
			this.player.anims.play("jump", true)
		} else if (this.player.body.velocity.x !== 0) {
			this.player.anims.play("walk", true)
			this.player.anims.msPerFrame = sprinting ? 60 : 100

			if (this.time.now > this.footstepTimer) {
				this.sound.play("footstep")
				this.footstepTimer = this.time.now + (sprinting ? 200 : 350)
			}
		} else {
			this.player.anims.play("idle", true)
		}

		this.enemies.getChildren().forEach((enemy) => {
			const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y)

			if (!enemy.lastFireballTime || this.time.now - enemy.lastFireballTime > 2000) {
				this.shootFireball(enemy)
				console.log("Fireball shot")
				enemy.lastFireballTime = this.time.now
			}

			if (distance < enemy.attackRange) {
				if (!enemy.isAttacking) {
					enemy.isAttacking = true
					this.enemyAttack()
				}
			} else {
				enemy.isAttacking = false
				this.updateEnemyAnimation(enemy)
			}

			this.enemyHurtboxes.getChildren().forEach((hb) => {
				hb.x = hb.enemyRef.x
				hb.y = hb.enemyRef.y
				hb.body.enable = false
				hb.body.checkCollision.none = true

				hb.body.enable = true
				hb.body.moves = false
				hb.body.immovable = true
				hb.body.checkCollision.none = false
				hb.body.setAllowGravity(false)
			})
		})

		this.playerHitboxes.getChildren().forEach((hitbox) => {
			if (!hitbox.active) {
				this.playerHitboxes.remove(hitbox, true, true)
			}
		})

		this.enemies.getChildren().forEach((enemy) => {
			if (enemy.justHit) {
				enemy.hitCooldown -= this.game.loop.delta
				if (enemy.hitCooldown <= 0) {
					enemy.justHit = false
				}
			}
		})
		if (this.necromancer?.active) {
			this.necromancer.update(this.time.now, this.game.loop.delta, this.player)
		}
	}

	enemyAttack(enemy) {
		if (!enemy || enemy.isDead) return

		enemy.anims.play("enemy_attack", true)

		if (!enemy.hurtbox) {
			enemy.hurtbox = this.physics.add.sprite(enemy.x, enemy.y, null).setSize(20, 40).setVisible(false)
			this.hurtboxes.add(enemy.hurtbox)
			setActive
		}

		const offsetX = enemy.flipX ? -30 : 30
		enemy.hurtbox.x = enemy.x + offsetX
		enemy.hurtbox.y = enemy.y

		this.time.delayedCall(
			300,
			() => {
				if (enemy.hurtbox) {
					enemy.hurtbox.destroy()
					enemy.hurtbox = null
				}
			},
			[],
			this
		)
	}

	updateEnemyAnimation(enemy) {
		const body = enemy.body

		if (!body) return

		if (Math.abs(body.velocity.x) > 5 || Math.abs(body.velocity.y) > 5) {
			if (enemy.anims.currentAnim?.key !== "enemy_walk") {
				enemy.play("enemy_walk", true)
			}
		} else {
			if (enemy.anims.currentAnim?.key !== "enemy_idle") {
				enemy.play("enemy_idle", true)
			}
		}
	}

	handlePlayerHurt(player, hurtbox) {
		if (player.isInvincible) return

		this.dealDamage(40)

		player.setTint(0xff0000)

		this.time.delayedCall(
			200,
			() => {
				player.clearTint()
			},
			[],
			this
		)

		const direction = player.x < hurtbox.x ? -1 : 1
		player.body.velocity.x = direction * -200
		player.body.velocity.y = -200

		player.isInvincible = true
		this.time.delayedCall(
			1000,
			() => {
				player.isInvincible = false
			},
			[],
			this
		)
	}
	handlePlayerHitByProjectile(player, projectile) {
		if (player.isInvincible) return

		this.dealDamage(projectile.getDamage ? projectile.getDamage() : 20)

		projectile.explode ? projectile.explode : projectile.destroy()
		player.setTint(0xff0000)

		this.time.delayedCall(200, () => {
			player.clearTint()
		})

		projectile.explode()

		player.isInvincible = true
		this.time.delayedCall(1000, () => {
			player.isInvincible = false
		})
	}
	increaseScore() {
		this.score++
		this.scoreText.text = `Enemies Killed: ${this.score}`
	}
}
