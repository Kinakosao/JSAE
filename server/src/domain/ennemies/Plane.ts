import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {canvasDimensions, ENEMY_SPAWN_X, floorHeight} from "../../../../common/constant.ts";
import PlaneBehavior from "../ai/PlaneBehavior.ts";

export class Plane extends Enemy {

    static DIMENSIONS = {dimensions: {width: 130, height: 30}, offset: {x: 15, y: 30}};
    static HP = 5;
    static DAMAGE = 3;
    static TEXTURE = "plane";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 300];
    isGoingLeft;

    constructor(hpMultiplicator:number) {
        super(
            Plane.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Plane.SPAWN_HEIGHT)),
            Math.floor(Plane.HP*hpMultiplicator),
            Plane.DAMAGE,
            Plane.TEXTURE,
            [new PlaneBehavior()]
        );
        this.isGoingLeft = true;
    }

    toString(): string {
        return "Plane";
    }

    goingLeft(): void {
        this.isGoingLeft = true;
        this.texture = "plane";
    }

    goingRight(): void {
        this.isGoingLeft = false;
        this.texture = "plane-left";
    }
}