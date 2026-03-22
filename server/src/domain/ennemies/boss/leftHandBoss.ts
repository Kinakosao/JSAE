import { canvasDimensions, ENEMY_SPAWN_X, floorHeight } from "../../../../../common/constant";
import { Coordinates2D } from "../../../../../common/types";
import { DefaultBehavior } from "../../ai/DefaultBehavior";
import Enemy from "../../Enemy";

export default class leftHandBoss extends Enemy{
    static INFO = {dimensions: {width: 160, height: 220}, offset: {x: 20, y: 15}};
    static HP = 200;
    static DAMAGE = 3;
    static TEXTURE = "bossHandLeft";
    static SPAWN_HEIGHT = [50, canvasDimensions.height - floorHeight - 100];
    static SHOOT_PROBABILITY = 0.01;

    constructor(){
        super(
            leftHandBoss.INFO,
            new Coordinates2D(ENEMY_SPAWN_X, Enemy.getASpawnHeight(leftHandBoss.SPAWN_HEIGHT)-10),
            leftHandBoss.HP,
            leftHandBoss.DAMAGE,
            leftHandBoss.TEXTURE,
            [new DefaultBehavior()]
            );
    }
    
}