import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class attackSpeedBonus extends Bonus {
    static TEXTURE_NAME = 'attack-speed'

    efficiency: number;
    duration: number;
    spawnRate: number;
    texture: string;

    constructor(position: Coordinates) {
        super(position)
        this.efficiency = 2;
        this.duration = 3;
        this.spawnRate = 1
        this.texture = attackSpeedBonus.TEXTURE_NAME;
    }

    applyBonus(player: Player): void {
        player.cooldownDuration -= Player.BASE_COOLDOWN / this.efficiency;
    }

    clearEffect(player: Player): void {
        player.cooldownDuration += Player.BASE_COOLDOWN / this.efficiency;
    }

    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }
}