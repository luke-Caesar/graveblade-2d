import Phaser from "phaser"

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
	constructor(scene, x, y, texture) {
		super(scene, x, y, texture || "zombie_idle")

		this.scene = scene
		this.speed = 90
		this.isActive = false
		this.isInvincible = false
		this.justHit = false
		this.hitCooldown = 0 // milliseconds
		this.hitTimer = null

		// Health properties
		this.maxHealth = 50
		this.health = this.maxHealth
		this.isDead = false

		// Add to scene and enable physics
		scene.add.existing(this)
		scene.physics.add.existing(this)
		this.setCollideWorldBounds(true)
		this.setScale(1.5)

		// Set body size and offset
		this.body.setSize(20, 45)
		this.body.setOffset(45, 36)
	}

	spawn(x) {
		this.isActive = true
		this.isDead = false
		this.health = this.maxHealth
		this.isInvincible = false
		this.clearTint()

		// Reset position and enable
		this.enableBody(true, x, 400, true, true)
		this.setVelocityX(0)
		this.setVisible(true)
	}

	takeDamage(damage) {
		if (this.isDead || this.isInvincible) return false

		this.health -= damage
		this.isInvincible = true

		// Clear any existing hit timer
		if (this.hitTimer) {
			this.scene.time.removeEvent(this.hitTimer)
		}

		// Flash effect
		this.setTint(0xff0000)
		this.hitTimer = this.scene.time.delayedCall(200, () => {
			this.clearTint()
			this.isInvincible = false
			this.hitTimer = null
		})

		if (this.health <= 0) {
			this.die()
			return true // Return true if enemy died
		}
		return false
	}

	preUpdate(time, delta) {
		super.preUpdate(time, delta)

		if (!this.isActive || !this.scene.player || this.isDead) return

		// Only move if not invincible (not being hit)
		if (!this.isInvincible) {
			const playerX = this.scene.player.x
			const direction = playerX > this.x ? 1 : -1
			this.setVelocityX(direction * this.speed)
			this.flipX = direction < 0 // face the player
		}
	}

	die() {
		if (this.isDead) return

		this.isDead = true
		this.isActive = false

		// Clear any pending timers
		if (this.hitTimer) {
			this.scene.time.removeEvent(this.hitTimer)
			this.hitTimer = null
		}

		// Disable physics and hide
		this.disableBody(true, true)
		if (this.hurtbox) {
			this.hurtbox.destroy()
			this.hurtbox = null
		}

		// Emit death event to the scene
		this.scene.events.emit("enemyDied", this)
	}
}
