import type {Coordinates2D, Dimensions} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class Munition extends Entity {
    damage: number;
    from: string;
    isDead: boolean;

    constructor(dimensions: Dimensions, coordinates: Coordinates2D, damage: number, from: string) {
        super(dimensions, coordinates);
        this.damage = damage;
        this.from = from;
        this.isDead = false;
    }
}