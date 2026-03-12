import mobs from "./mobs";
export default class player extends mobs{
    score:number;
    name:string
    constructor(hight:number,wight:number,hp:number,x:number,y:number,name:string,speed:number){
        super(hight,wight,x,y,hp,speed);
        this.name=name
    }

}