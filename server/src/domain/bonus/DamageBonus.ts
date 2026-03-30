import type {Coordinates} from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import Player from "../Player.ts";
import Bonus from "./Bonus.ts";

export default class damageBonus extends Bonus {
    static TEXTURE_NAME = 'damage'

    efficiency: number;
    duration: number
    spawnRate: number
    texture: string;

    constructor(position: Coordinates) {
        super(position);
        this.efficiency = 2.5;
        this.duration = 6.7;
        this.spawnRate = 0.67
        this.texture = damageBonus.TEXTURE_NAME;
    }

    applyBonus(player: Player): void {
        player.baseDamage += Player.BASE_DAMAGE * this.efficiency;
    }

    clearEffect(player: Player): void {
        player.baseDamage -= Player.BASE_DAMAGE * this.efficiency;
    }

    applyDamage(_damage: number): void {
        this.destroy();
    }

    recoil(_other: Entity): void {
    }
}