import Entity from "./Entity.ts";
import {type Coordinates, Coordinates2D} from "../../../common/types.ts";

export class Cursor extends Entity {

    constructor() {
        super({width: 3, height: 3}, {x: 0, y: 0});
    }

    update(position: Coordinates): void {
        this.position = Coordinates2D.fromCoordinates(position);
    }

    applyDamage(_damage: number): void {
        return;
    }

    recoil(_other: Entity): void {
        return;
    }
}