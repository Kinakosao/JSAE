import { canvasDimensions, ENEMY_SPAWN_X, floorHeight } from "../../../../../common/constant.ts";
import { Coordinates2D } from "../../../../../common/types.ts";
import { DefaultBehavior } from "../../ai/DefaultBehavior.ts";
import Enemy from "../../Enemy.ts";

export default class bodyBoss extends Enemy{
    static INFO = {dimensions: {width: 160, height: 220}, offset: {x: 20, y: 15}};
    static HP = 500;
    static DAMAGE = 10;
    static ASSET = "boss";
    static DEFAULT_TEXTURE = "body";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.01;

    constructor(){
        super(
                bodyBoss.INFO,
                new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(bodyBoss.SPAWN_HEIGHT)),
                bodyBoss.HP,
                bodyBoss.DAMAGE,
                bodyBoss.ASSET,
                bodyBoss.DEFAULT_TEXTURE,
                [new DefaultBehavior()]
            );
    }
    
}