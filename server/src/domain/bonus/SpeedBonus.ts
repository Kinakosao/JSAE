import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import type Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class speedBonus extends Bonus {
    static TEXTURE_NAME = 'speed'

    efficiency: number;
    duration: number;
    spawnRate: number;
    texture: string;

    constructor(position: Coordinates) {
        super(position);
        this.efficiency = 1.25;
        this.duration = 6.7;
        this.spawnRate = 0.67;
        this.texture = speedBonus.TEXTURE_NAME;
    }

    clearEffect(player: Player): void {
        player.max_Player_Speed = player.max_Player_Speed / this.efficiency;
    }

    applyBonus(player: Player) {
        player.max_Player_Speed = (player.max_Player_Speed * this.efficiency);
    }

    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }
}