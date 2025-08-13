import Phaser from "phaser"
import Projectile from "./fireskull"

export default class Boss extends Phaser.Physics.Arcade.Sprite {
	constructor(scene, x, y, texture) {
		super(scene, x, y, texture || "necromancer_idle")

		this.scene = scene
		this.speed = 30
		this.isActive = false
		this.isInvincible = false
		this.justHit = false
		this.hitCooldown = 0
		this.hitTimer = null

		this.maxHealth = 500
		this.health = this.maxHealth
		this.isDead = false

		this.flying = true
		this.flyBounds = {
			minX: 100,
			maxX: 700,
			minY: 300,
			maxY: 450,
		}

		this.currentTarget = null
		this.moveTween = null
		this.moveTimer = null
		this.baseDirection = { x: 1, y: 0.5 }
		this.deviationTimer = 0
		this.deviationStrength = 1.5

		this.isOnGround = false
		this.groundAttackTimer = 0
		this.groundAttackCooldown = Phaser.Math.Between(5000, 10000)
		this.groundTimer = null

		scene.add.existing(this)
		scene.physics.add.existing(this)
		this.setCollideWorldBounds(true)
		this.setScale(1.5)

		this.body.setSize(20, 45)
		this.body.setOffset(70, 65)

		this.body.setAllowGravity(false)
	}

	create() {
		this.projectiles = this.physics.add.group({
			classType: Projectile,
			runChildUpdate: true,
		})
	}

	spawn(x, y) {
		this.isActive = true
		this.isDead = false
		this.health = this.maxHealth
		this.isInvincible = false
		this.clearTint()

		this.enableBody(true, x, y || Phaser.Math.Between(this.flyBounds.minY, this.flyBounds.maxY), true, true)
		this.setVelocity(0, 0)
		this.setVisible(true)

		this.body.setAllowGravity(false)
	}

	startFlyingBehavior() {
		if (!this.isActive || this.isDead) return
		this.continuousMovement()
	}

	continuousMovement() {
		if (!this.isActive || this.isDead || this.isOnGround) return

		this.currentTarget = {
			x: Phaser.Math.Between(this.flyBounds.minX, this.flyBounds.maxX),
			y: Phaser.Math.Between(this.flyBounds.minY, this.flyBounds.maxY),
		}

		const distance = Phaser.Math.Distance.Between(this.x, this.y, this.currentTarget.x, this.currentTarget.y)
		const duration = Math.max((distance / this.speed) * 30, 1500)

		if (this.moveTween) {
			this.moveTween.stop()
		}

		this.moveTween = this.scene.tweens.add({
			targets: this,
			x: this.currentTarget.x,
			y: this.currentTarget.y,
			duration: duration,
			ease: "Sine.InOut",
			onUpdate: () => {
				if (this.currentTarget && this.x < this.currentTarget.x) {
					this.setFlipX(false)
				} else {
					this.setFlipX(true)
				}
			},
			onComplete: () => {
				if (this.scene.player) {
					this.setFlipX(this.x > this.scene.player.x)
				}
				this.continuousMovement()
			},
		})
	}

	performGroundAttack() {
		if (this.isOnGround || this.isDead || !this.isActive) return

		this.isOnGround = true

		if (this.moveTween) {
			this.moveTween.stop()
		}

		const targetX = this.scene.player ? this.scene.player.x : this.x
		const targetY = 500

		this.moveTween = this.scene.tweens.add({
			targets: this,
			x: targetX,
			y: targetY,
			duration: 1000,
			ease: "Power2.Out",
			onUpdate: () => {
				if (this.scene.player) {
					this.setFlipX(this.x > this.scene.player.x)
				}
			},
			onComplete: () => {
				this.groundTimer = this.scene.time.delayedCall(3000, () => {
					if (this.isOnGround && !this.isDead) {
						this.returnToSky()
					}
				})
			},
		})
	}
	shoot_fireball() {
		const fireball = new Projectile(this, player.x, player.y, "skull fireball", { x: 1, y: 0 })
		this.projectiles.add(fireball) // if using a Group
	}

	returnToSky() {
		if (!this.isOnGround || this.isDead || !this.isActive) return

		this.isOnGround = false

		if (this.groundTimer) {
			this.scene.time.removeEvent(this.groundTimer)
			this.groundTimer = null
		}

		if (this.moveTween) {
			this.moveTween.stop()
		}

		const skyTarget = {
			x: Phaser.Math.Between(this.flyBounds.minX, this.flyBounds.maxX),
			y: Phaser.Math.Between(this.flyBounds.minY, this.flyBounds.maxY),
		}

		this.moveTween = this.scene.tweens.add({
			targets: this,
			x: skyTarget.x,
			y: skyTarget.y,
			duration: 500,
			ease: "Power2.Out",
			onComplete: () => {
				// Don't reset timer here anymore - it's handled in takeDamage
				this.continuousMovement()
			},
		})
	}

	preUpdate(time, delta) {
		super.preUpdate(time, delta)

		if (!this.isActive || this.isDead) return

		if (this.body.allowGravity) {
			this.body.setAllowGravity(false)
		}

		this.groundAttackTimer += delta
		if (this.groundAttackTimer >= this.groundAttackCooldown && !this.isOnGround) {
			this.performGroundAttack()
		}

		if (!this.isOnGround) {
			this.applyDeviation(time, delta)
		}
	}

	applyDeviation(time, delta) {
		if (!this.moveTween || !this.moveTween.isActive || this.isOnGround) return

		this.deviationTimer += delta

		if (this.deviationTimer > 50) {
			this.deviationTimer = 0

			const deviationX =
				Math.sin(time * 0.008) * this.deviationStrength * 40 + Math.sin(time * 0.015) * this.deviationStrength * 20
			const deviationY =
				Math.cos(time * 0.01) * this.deviationStrength * 30 + Math.cos(time * 0.02) * this.deviationStrength * 15

			let newX = this.x + deviationX
			let newY = this.y + deviationY

			newX = Phaser.Math.Clamp(newX, this.flyBounds.minX, this.flyBounds.maxX)
			newY = Phaser.Math.Clamp(newY, this.flyBounds.minY, this.flyBounds.maxY)

			this.setPosition(newX, newY)
		}
	}

	takeDamage(damage) {
		if (this.isDead || this.isInvincible) return false

		this.health -= damage
		this.isInvincible = true

		if (this.hitTimer) {
			this.scene.time.removeEvent(this.hitTimer)
		}

		this.setTint(0xff0000)
		this.hitTimer = this.scene.time.delayedCall(200, () => {
			this.clearTint()
			this.isInvincible = false
			this.hitTimer = null
		})

		if (this.isOnGround) {
			// Reset the ground attack timer when hit while on ground
			this.groundAttackTimer = 0
			this.groundAttackCooldown = Phaser.Math.Between(5000, 10000)
			this.returnToSky()
		}

		if (this.health <= 0) {
			this.die()
			return true
		}
		return false
	}

	die() {
		if (this.isDead) return

		this.isDead = true
		this.isActive = false

		if (this.moveTimer) {
			this.scene.time.removeEvent(this.moveTimer)
			this.moveTimer = null
		}
		if (this.groundTimer) {
			this.scene.time.removeEvent(this.groundTimer)
			this.groundTimer = null
		}
		if (this.moveTween) {
			this.moveTween.stop()
			this.moveTween = null
		}
		if (this.hitTimer) {
			this.scene.time.removeEvent(this.hitTimer)
			this.hitTimer = null
		}

		this.disableBody(true, true)
		if (this.hurtbox) {
			this.hurtbox.destroy()
			this.hurtbox = null
		}

		this.scene.events.emit("enemyDied", this)
	}
}
