import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class attackSpeedBonus extends Bonus {
    static BASE_SPAWNRATE=15;
    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }


  
    efficiency: number;
    duration: number;
    spawnRate: number;

    constructor(position: Coordinates) {
        super(position)
        this.efficiency = 2;
        this.duration = 15;
        this.spawnRate = 0.05
    }

    applyBonus(player: Player): void {
        player.cooldownDuration -= Player.BASE_COOLDOWN / this.efficiency;
    }

    clearEffect(player: Player): void {
        player.cooldownDuration += Player.BASE_COOLDOWN / this.efficiency;
    }
}