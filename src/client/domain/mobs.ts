import  entity  from "./entity";
export default class extends entity{
    hp:number
    isDead:boolean

    constructor(hight:number,wight:number,hp:number,x:number,y:number,speed:number){
        super(hight,wight,x,y,speed);
        this.hp=hp;
        this.isDead=false;
    }

    takeDamage(dmg:number){
        this.hp-=dmg;
        if(this.hp<0){
            this.isDead=true;
        }
    }

}