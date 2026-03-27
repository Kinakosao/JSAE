import Enemy from "../Enemy.ts";
import {Coordinates2D} from "../../../../common/types.ts";
import {ENEMY_SPAWN_X, floorHeight, gameViewDimensions} from "../../../../common/constant.ts";
import PlaneBehavior from "../ai/PlaneBehavior.ts";

export class Plane extends Enemy {

    static DIMENSIONS = {dimensions: {width: 130, height: 30}, offset: {x: 15, y: 30}};
    static HP = 5;
    static DAMAGE = 1;
    static ASSET = "plane";
    static DEFAULT_TEXTURE = "plane-right";
    static SPAWN_HEIGHT = [50, gameViewDimensions.height - floorHeight - 300];
    isGoingLeft;

    constructor(hpMultiplicator:number) {
        super(
            Plane.DIMENSIONS,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(Plane.SPAWN_HEIGHT)),
            Math.floor(Plane.HP*hpMultiplicator),
            Plane.DAMAGE,
            Plane.ASSET,
            Plane.DEFAULT_TEXTURE,
            [new PlaneBehavior()]
        );
        this.isGoingLeft = true;
    }

    toString(): string {
        return "Plane";
    }

    goingLeft(): void {
        this.isGoingLeft = true;
        this.texture = "left";
    }

    goingRight(): void {
        this.isGoingLeft = false;
        this.texture = "right";
    }
}