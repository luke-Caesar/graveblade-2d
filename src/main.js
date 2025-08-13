import Phaser from "phaser"

import level from "./Scenes/Level"
import stage2 from "./Scenes/Level2"
import _level3 from "./Scenes/Level3"
import chapter4 from "./Scenes/Level4"
import FinalLevel from "./Scenes/Level5"
import main_menu from "./Scenes/Main Menu"
const config = {
	type: Phaser.AUTO,
	parent: "app",
	width: 800,
	height: 600,
	physics: {
		default: "arcade",
		arcade: {
			gravity: { y: 900 },
			debug: true,
		},
	},

	scene: [main_menu, level, stage2, _level3, chapter4, FinalLevel],
}
export default new Phaser.Game(config)
