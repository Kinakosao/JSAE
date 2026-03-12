import entity from "./entity";
import type {Coordinates} from "../../common/types.ts";

export default class munition extends entity{
    damage:number
    from:string
    constructor(width:number, height:number, coordinates: Coordinates, damage:number, speed:number, from:string){
        super(height, width, coordinates, speed);
        this.damage=damage;
        this.speed=speed;
        this.from=from;
    }
}