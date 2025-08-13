import Phaser from "phaser"

export default class main_menu extends Phaser.Scene {
	constructor() {
		super("Main Menu")
	}

	init() {
		this.play_button = undefined
		this.logo = undefined
		this.level_select_button = undefined
		this.play_level_1 = undefined
		this.play_level_2 = undefined
		this.play_level_3 = undefined
		this.play_level_4 = undefined
		this.play_level_5 = undefined
	}

	preload() {
		this.load.image("sky", "/Images/sky.png")
		this.load.image("logo", "/Images/Logos/Graveblade Text.png")
		this.load.image("play_button", "/Images/Play Button.png.png")
		this.load.image("level_select", "/Images/Level Select.png")

		this.load.image(
			"ground",
			"/Images/Assets/Environments/mist-forest-background/layers/mist-forest-ground.png"
			//../..\public\Images\Assets\Environments\mist-forest-background\layers\mist-forest-ground.png
		)
	}

	create() {
		this.add.image(0, 0, "sky").setOrigin(0, 0).setDisplaySize(800, 600)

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
		this.logo = this.add.image(106, 0, "logo").setOrigin(0, 0).setDisplaySize(588, 127)
		this.play_button = this.add.image(424, 180, "play_button").setInteractive().setDisplaySize(150, 80)
		this.play_button.once("pointerup", () => {
			// this.scene.start("Level")
			this.play_button.destroy()
			this.logo.destroy()
			this.level_select_button = this.logo = this.add
				.image(106, 0, "level_select")
				.setOrigin(0, 0)
				.setDisplaySize(588, 127)
			this.level_select() // This is the code to switch scenes. Filled with the key written in the super code in the constructor method
		})
	}

	level_select() {
		;(this.play_level_1 = this.add.text(300, 120, "Level 1")).setScale(3.0).setInteractive(),
			{
				fontSize: "120px",
				color: "white",
				fontFamily: "Arial",
			}
		;(this.play_level_2 = this.add.text(300, 170, "Level 2")).setScale(3.0).setInteractive(),
			{
				fontSize: "120px",
				color: "white",
				fontFamily: "Arial",
			}
		;(this.play_level_3 = this.add.text(300, 220, "Level 3")).setScale(3.0).setInteractive(),
			{
				fontSize: "120px",
				color: "white",
				fontFamily: "Arial",
			}
		;(this.play_level_4 = this.add.text(300, 270, "Level 4")).setScale(3.0).setInteractive(),
			{
				fontSize: "120px",
				color: "white",
				fontFamily: "Arial",
			}
		;(this.play_level_5 = this.add.text(300, 320, "Level 5")).setScale(3.0).setInteractive(),
			{
				fontSize: "120px",
				color: "white",
				fontFamily: "Arial",
			}
		this.play_level_1.once("pointerup", () => {
			this.scene.start("Level")
		})
		this.play_level_2.once("pointerup", () => {
			this.scene.start("level2")
		})
		this.play_level_3.once("pointerup", () => {
			this.scene.start("Level3")
		})
		this.play_level_4.once("pointerup", () => {
			this.scene.start("Level4")
		})
		this.play_level_5.once("pointerup", () => {
			this.scene.start("Level5")
		})
	}
}
