import {Coordinates2D, type Dimensions} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class extends Entity {
    hp: number
    isDead: boolean

    constructor(dimensions: Dimensions, hp: number, coordinates: Coordinates2D) {
        super(dimensions, coordinates);
        this.hp = hp;
        this.isDead = false;
    }

    takeDamage(dmg: number) {
        this.hp -= dmg;
        if (this.hp <= 0) {
            this.isDead = true;
        }
    }

}