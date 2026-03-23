import type { Coordinates } from "../../../../common/types.ts";
import type Entity from "../Entity.ts";
import type PlayerData from "../PlayerData.ts";
import Bonus from "./Bonus.ts";

export default class speedBonus extends Bonus{
    applyDamage(damage: number): void {
        throw new Error("Method not implemented.");
    }
    recoil(other: Entity): void {
        throw new Error("Method not implemented.");
    }
    efficiency: number;
    duration:number ;
    spawnRate:number;
    constructor(position:Coordinates){
        super(position,{width:20 ,height:20});
        this.efficiency=1.50
        this.duration=30
        this.spawnRate=0.1
    }   
    clearEffect(player: PlayerData): void {
        player.max_Player_Speed=player.max_Player_Speed/this.efficiency;
    }
    applyBonus(player:PlayerData){
        player.max_Player_Speed=(player.max_Player_Speed*this.efficiency);
    }
}