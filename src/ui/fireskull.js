import Phaser from "phaser"

export default class Projectile extends Phaser.Physics.Arcade.Sprite {
	constructor(scene, x, y, texture, direction = { x: 1, y: 0 }, speed = 300) {
		super(scene, x, y, texture || "skull fireball")

		// Add to scene and enable physics
		scene.add.existing(this)
		scene.physics.add.existing(this)

		this.speed = speed
		this.direction = { x: 1 }
		this.damage = 10 // default damage
		this.lifespan = 2000 // ms
		this.startTime = scene.time.now

		// Set velocity
		this.body.setAllowGravity(false)
		//this.setVelocity(this.direction.x * this.speed, this.direction.y * this.speed)

		// Optional: adjust size or hitbox if needed
		// this.setSize(width, height).setOffset(offsetX, offsetY);
	}

	preUpdate(time, delta) {
		super.preUpdate(time, delta)

		// Destroy after lifespan ends
		if (time > this.startTime + this.lifespan) {
			this.destroy()
		}
	}

	setDamage(value) {
		this.damage = value
	}

	getDamage() {
		return this.damage
	}

	// Optional: call when hitting an enemy or wall
	explode() {
		this.setVelocity(0)
		this.setVisible(false)
		this.setActive(false)
		this.destroy()
	}
}
