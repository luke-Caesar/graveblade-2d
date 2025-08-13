import Phaser from "phaser"

import Enemy from "../ui/Enemy"

export default class chapter4 extends Phaser.Scene {
	constructor() {
		super("Level4")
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
		this.protectionFactor = 0.5

		this.enemies = undefined
		this.playerHitboxes = this.physics.add.group()
		this.attackDamage = {
			normal: 10,
			strong: 20,
		}

		this.score = 0
		this.goalScore = 100
		this.level = 1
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
		this.load.image("sky", "/Images/sky.png")
		this.load.image("heart", "/Images/Assets/heart.png") //Graveblade\public\Images\Assets\heart.png
		this.load.image("shield", "/Images/Assets/shield.png")

		this.load.image(
			"ground",
			"/Images/Assets/Environments/mist-forest-background/layers/mist-forest-ground.png"
			//../..\public\Images\Assets\Environments\mist-forest-background\layers\mist-forest-ground.png
		)

		this.load.audio("sword-swing", "/sfx/sword-swing.wav")
		this.load.audio("footstep", "/sfx/footstep.mp3")
	}

	create() {
		this.add.image(0, 0, "sky").setOrigin(0, 0).setDisplaySize(800, 600)

		// Create player with scale
		this.player = this.physics.add.sprite(100, 450, "knight_idle").setScale(1.5)
		this.player.setCollideWorldBounds(true)

		// Adjust body size to match visual scale
		const bodyWidth = 20
		const bodyHeight = 45
		this.player.body.setSize(bodyWidth, bodyHeight)

		// Center the hitbox inside the scaled sprite
		const offsetX = 45
		const offsetY = 36
		this.player.body.setOffset(offsetX, offsetY)

		// Input
		this.cursors = this.input.keyboard.createCursorKeys()
		this.keys = this.input.keyboard.addKeys({
			A: Phaser.Input.Keyboard.KeyCodes.A,
			D: Phaser.Input.Keyboard.KeyCodes.D,
			SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
			SHIFT: Phaser.Input.Keyboard.KeyCodes.SHIFT,
			H: Phaser.Input.Keyboard.KeyCodes.H,
		})

		// Animations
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
			key: "enemy_attack",
			frames: this.anims.generateFrameNumbers("zombie_attack", { start: 0, end: 7 }),
			frameRate: 10,
			repeat: 0,
		})

		this.anims.create({
			key: "enemy_idle",
			frames: this.anims.generateFrameNumbers("zombie_idle", { start: 0, end: 6 }),
			frameRate: 6,
			repeat: -1,
		})

		this.anims.create({
			key: "enemy_walk",
			frames: this.anims.generateFrameNumbers("zombie_walk", { start: 0, end: 8 }),
			frameRate: 10,
			repeat: -1,
		})

		// Ground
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

		// Health bar background
		this.healthBarBackground = this.add.rectangle(60, 20, 200, 20, 0x000000).setOrigin(0).setScrollFactor(0)

		// Health bar foreground (actual health)
		this.healthBar = this.add.rectangle(60, 20, 200, 20, 0xff0000).setOrigin(0).setScrollFactor(0)
		this.healthBar.setOrigin(0, 0) // anchor to top-left
		this.healthBarBackground.setOrigin(0, 0)

		// Heart image next to the health bar
		this.heartIcon = this.add.image(0, 30, "heart").setOrigin(0, 0.5).setScrollFactor(0)
		this.heartIcon.setScale(0.15) // Adjust the scale as needed
		this.heartIcon.x = this.healthBarBackground.x - this.heartIcon.displayWidth - 5 // 5px padding
		this.heartIcon.y = this.healthBarBackground.y + this.healthBarBackground.height / 2

		this.shieldIcon = this.add.image(0, 0, "shield").setScrollFactor(0)
		this.shieldIcon.setScale(0.2) // Adjust the scale as needed
		this.shieldIcon.x = this.shieldIcon.displayWidth * 0.3175
		this.shieldIcon.y = 80
		this.protectionFactorCounter = this.add.text(55, 65, String(this.protectionFactor), {
			fontSize: "36px",
			color: "white",
			fontFamily: "Arial",
		})

		this.enemies = this.physics.add.group({
			classType: Enemy,
			maxSize: 10, //-----> the number of enemies in one group
			runChildUpdate: true,
		})

		this.enemies.setDepth(0)

		this.physics.add.collider(this.enemies, this.platforms)

		this.enemyHurtboxes = this.physics.add.group()
		this.hurtboxes = this.physics.add.group()

		//hurtbox.setVisible(true)
		//hurtbox.setFillStyle(0xff0000, 0.5) // If using Graphics instead of Sprite

		this.time.addEvent({
			delay: Phaser.Math.Between(1000, 5000), //--------> Delay random range 1-5 seconds
			callback: this.spawnEnemy,
			callbackScope: this, //--------------------> Calling a method named spawnEnemy
			loop: true,
		})
		this.enemies.getChildren().forEach((enemy) => {
			const hb = this.physics.add.sprite(enemy.x, enemy.y, null)
			hb.setSize(20, 40)
			hb.setVisible(false)
			hb.body.setAllowGravity(false)
			hb.enemyRef = enemy
			this.enemyHurtboxes.add(hb)
			enemy.hurtbox = hb // 🔥 Add this line
		})
		this.physics.add.overlap(this.player, this.enemyHurtboxes, this.handlePlayerHurt, null, this)
		this.physics.add.overlap(this.playerHitboxes, this.enemies, this.handleEnemyHit, null, this)
		this.scoreText = this.add
			.text(12, 115, "Enemies Killed: 0", {
				color: "white",
				fontSize: 24,
			})
			.setScrollFactor(0)
		this.goalText = this.add
			.text(12, 140, "Objective: Kill 100 enemies", {
				color: "white",
				fontSize: 24,
			})
			.setScrollFactor(0)
		this.events.on("enemyDied", (enemy) => {
			this.increaseScore()
		})
		this.nightCounter = this.add
			.text(650, 12, "Night: 1", {
				color: "white",
				fontSize: 28,
			})
			.setScrollFactor(0)
	}

	spawnEnemy() {
		const config = {
			speed: 30, // Set enemy movement speed
			rotation: 0.1, // Set enemy rotation speed
		}

		// Get a new enemy from the pool
		// @ts-ignore
		const enemy = this.enemies.get(0, 0, null, config)

		if (!enemy) return

		enemy.setOffset(0, -10)

		const positionX = Phaser.Math.Between(50, 350) // Random spawn X position
		const positionY = 450 // Set spawn Y position (if needed)

		// Set enemy properties
		enemy.attackRange = 100
		enemy.isAttacking = false

		// Call spawn logic (your own method, assumed)
		enemy.spawn(positionX, positionY) // Adjust this if your spawn method needs 1 or 2 args

		// Activate enemy
		enemy.setActive(true)
		enemy.setVisible(true)

		// Create hurtbox for the enemy
		const hurtbox = this.enemyHurtboxes.create(enemy.x, enemy.y, null)
		hurtbox.setSize(20, 40)
		hurtbox.setVisible(false)
		hurtbox.enemyRef = enemy

		// Link hurtbox back to enemy
		enemy.hurtbox = hurtbox
	}

	performAttack() {
		if (this.isAttacking) return
		this.isAttacking = true
		this.player.setVelocityX(0) // stop moving while attacking

		// Determine attack type
		const useStrongAttack = this.attackCount >= 3
		const attackAnim = useStrongAttack ? "attack2" : "attack1"
		const damage = useStrongAttack ? this.attackDamage.strong : this.attackDamage.normal

		this.player.anims.play(attackAnim, true)
		this.sound.play("sword-swing")

		// Create hitbox for the attack
		const hitbox = this.physics.add.sprite(this.player.x, this.player.y, null)
		hitbox.setSize(useStrongAttack ? 60 : 40, 30) // Larger hitbox for strong attack
		hitbox.setVisible(false) // Make visible for debugging if needed
		hitbox.damage = damage
		hitbox.isStrongAttack = useStrongAttack

		// Position hitbox based on player direction
		const offsetX = this.player.flipX ? -50 : 50
		hitbox.setPosition(this.player.x + offsetX, this.player.y + 20)

		hitbox.body.enable = false
		hitbox.body.checkCollision.none = true

		hitbox.body.enable = true
		hitbox.body.moves = false
		hitbox.body.immovable = true
		hitbox.body.checkCollision.none = false
		hitbox.body.setAllowGravity(false)

		// Add to hitbox group
		this.playerHitboxes.add(hitbox)

		// Auto-destroy hitbox after short duration
		this.time.delayedCall(300, () => {
			hitbox.destroy()
		})

		// Push player slightly forward
		const direction = this.player.flipX ? -1 : 1
		const pushAmount = useStrongAttack ? 500 : 250
		this.player.setVelocityX(direction * pushAmount)

		// When animation ends, allow movement again and update attack counter
		this.player.once("animationcomplete", () => {
			this.isAttacking = false
			this.attackCount = (this.attackCount + 1) % 4
		})
	}

	handleEnemyHit(hitbox, enemy) {
		if (!enemy || !hitbox.active || enemy.isDead) return

		const killed = enemy.takeDamage(hitbox.damage)

		if (!killed) {
			// Calculate direction AWAY from the hitbox (player's attack)
			const direction = hitbox.x < enemy.x ? 1 : -1 // <-- Flipped the -1 and 1

			enemy.setVelocityX(direction * 200) // Knockback X
			enemy.setVelocityY(-100) // Small upward knockback

			// Visual feedback (optional)
			enemy.setTint(0xff0000) // Flash red
			this.time.delayedCall(200, () => enemy.clearTint())
		}

		// Destroy the hitbox to prevent multiple hits
	}

	dealDamage(damage) {
		this.health -= damage * this.protectionFactor
		this.health = Phaser.Math.Clamp(this.health, 0, this.maxHealth) // Prevent negative health
		this.updateHealthBar()
	}

	updateHealthBar() {
		const healthRatio = Phaser.Math.Clamp(this.health / this.maxHealth, 0, 1)
		this.healthBar.width = 200 * healthRatio
	}

	update() {
		const baseSpeed = 160
		const sprintSpeed = 260
		const jumpPower = -350

		if (this.isAttacking) {
			this.player.setVelocityX(0) // stop horizontal movement during attack
			return // skip movement and animation input while attacking
		}

		const left = this.cursors.left.isDown || this.keys.A.isDown
		const right = this.cursors.right.isDown || this.keys.D.isDown
		const jump = this.cursors.up.isDown || this.keys.SPACE.isDown
		const sprinting = this.keys.SHIFT.isDown

		const speed = sprinting ? sprintSpeed : baseSpeed

		// Movement
		if (left) {
			this.player.setVelocityX(-speed)
			this.player.setFlipX(true)
		} else if (right) {
			this.player.setVelocityX(speed)
			this.player.setFlipX(false)
		} else {
			this.player.setVelocityX(0)
		}

		// Jumping
		if (jump && this.player.body.blocked.down) {
			this.player.setVelocityY(jumpPower)
		}

		// Animations

		if (this.isAttacking) return

		if (!this.player.body.blocked.down) {
			this.player.anims.play("jump", true)
		} else if (this.player.body.velocity.x !== 0) {
			this.player.anims.play("walk", true)
			this.player.anims.msPerFrame = sprinting ? 60 : 100 // Faster if sprinting

			// Play footstep sound with cooldown
			if (this.time.now > this.footstepTimer) {
				this.sound.play("footstep")
				this.footstepTimer = this.time.now + (sprinting ? 200 : 350) // Shorter delay if sprinting
			}
		} else {
			this.player.anims.play("idle", true)
		}

		this.enemies.getChildren().forEach((enemy) => {
			const distance = Phaser.Math.Distance.Between(enemy.x, enemy.y, this.player.x, this.player.y)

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
		// ... existing update code ...

		this.enemies.getChildren().forEach((enemy) => {
			// Update hit cooldown
			if (enemy.justHit) {
				enemy.hitCooldown -= this.game.loop.delta
				if (enemy.hitCooldown <= 0) {
					enemy.justHit = false
				}
			}

			// ... rest of enemy update logic ...
		})
	}
	// Inside Enemy.js
	enemyAttack(enemy) {
		if (!enemy || enemy.isDead) return

		enemy.anims.play("enemy_attack", true)

		// Create hurtbox only when attacking (not on spawn)
		if (!enemy.hurtbox) {
			enemy.hurtbox = this.physics.add.sprite(enemy.x, enemy.y, null).setSize(20, 40).setVisible(false)
			this.hurtboxes.add(enemy.hurtbox)
			setActive
		}

		// Position hurtbox in front of enemy
		const offsetX = enemy.flipX ? -30 : 30
		enemy.hurtbox.x = enemy.x + offsetX
		enemy.hurtbox.y = enemy.y

		// Auto-remove hurtbox after attack duration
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

		// Check if enemy is mid-air
		if (!body.onFloor()) {
			if (enemy.anims.currentAnim?.key !== "enemy_idle") {
			}
			return
		}

		// Movement animation
		if (Math.abs(body.velocity.x) > 5) {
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
		if (player.isInvincible) return // Optional: invincibility frames

		this.dealDamage(20)

		player.setTint(0xff0000)

		this.time.delayedCall(
			200,
			() => {
				player.clearTint()
			},
			[],
			this
		)

		// Optional: knockback
		const direction = player.x < hurtbox.x ? -1 : 1
		player.body.velocity.x = direction * -200
		player.body.velocity.y = -200

		// Optional: Invincibility timer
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
	increaseScore() {
		this.score++
		this.scoreText.text = `Enemies Killed: ${this.score}`
	}
}
