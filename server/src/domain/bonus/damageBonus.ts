import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import PlayerData from "../PlayerData.ts";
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

    applyBonus(player: PlayerData): void {
        player.baseDamage += PlayerData.BASE_DAMAGE * this.efficiency;
    }

    clearEffect(player: PlayerData): void {
        player.baseDamage -= PlayerData.BASE_DAMAGE * this.efficiency;
    }


}