import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import type Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class speedBonus extends Bonus {

    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }

    efficiency: number;
    duration: number;
    spawnRate: number;

    constructor(position: Coordinates) {
        super(position);
        this.efficiency = 1.50
        this.duration = 30
        this.spawnRate = 0.1
    }

    clearEffect(player: Player): void {
        player.max_Player_Speed = player.max_Player_Speed / this.efficiency;
    }

    applyBonus(player: Player) {
        player.max_Player_Speed = (player.max_Player_Speed * this.efficiency);
    }
}