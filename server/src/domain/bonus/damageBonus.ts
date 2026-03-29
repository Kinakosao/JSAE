import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class damageBonus extends Bonus {

    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }

    efficiency: number;
    duration: number
    spawnRate: number

    constructor(position: Coordinates) {
        super(position);
        this.efficiency = 10;
        this.duration = 0;
        this.spawnRate = 0.05
    }

    applyBonus(player: Player): void {
        player.baseDamage += Player.BASE_DAMAGE * this.efficiency;
    }

    clearEffect(player: Player): void {
        player.baseDamage -= Player.BASE_DAMAGE * this.efficiency;
    }


}