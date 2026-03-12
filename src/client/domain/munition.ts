import entity from "./entity";

export default class munition extends entity{
    damage:number
    from:string
    constructor(width:number,height:number,x:number,y:number,damage:number,speed:number,from:string){
        super(width,height,x,y,speed);
        this.damage=damage;
        this.speed=speed;
        this.from=from;
    }
}