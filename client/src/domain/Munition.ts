import type {Coordinates} from "../../../common/types.ts";
import Entity from "./Entity.ts";

export default class Munition extends Entity{
    damage:number
    from:string
    constructor(width:number, height:number, coordinates: Coordinates, damage:number, from:string){
        super(height, width, coordinates);
        this.damage=damage;
        this.from=from;
    }
}