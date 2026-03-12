import entity from "./entity";
import {Coordinates} from "../../common/types.ts";

export default class extends entity {
    hp: number
    isDead: boolean

    constructor(height: number, width: number, hp: number, coordinates: Coordinates) {
        super(height, width, coordinates);
        this.hp = hp;
        this.isDead = false;
    }

    takeDamage(dmg: number) {
        this.hp -= dmg;
        if (this.hp < 0) {
            this.isDead = true;
        }
    }

}