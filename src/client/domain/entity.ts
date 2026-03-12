export default class entity{
    width:number
    height:number
    x:number;
    y:number;
    hitbox:number[][]
    speed:number
    constructor(width:number,height:number,x:number,y:number,speed:number){
        this.width=width
        this.height=height
        this.x=x;
        this.y=y;
        this.speed=speed
    }

    getHitbox(){ // si la hitbox est centrée au millieu
        this.hitbox[0][0]= this.x+(this.height/2) // en bas a gauche x
        this.hitbox[0][1]= this.y-(this.height/2)// en bas a gauche y
        this.hitbox[1][0]= this.x+(this.height/2)// en bas a droite x
        this.hitbox[1][1]= this.y+(this.height/2)// en bas a droite y
        this.hitbox[2][0]= this.x-(this.height/2)// en haut a gauche x
        this.hitbox[2][1]= this.y-(this.height/2)// en haut a gauche y
        this.hitbox[3][0]= this.x-(this.height/2)// en haut a droite x
        this.hitbox[3][1]= this.y+(this.height/2)// en haut a droite y
    }

    getHitboxOther(){ // si centrée au coin en haut a gauche
        this.hitbox[0][0]= this.x+this.height// en bas a gauche x
        this.hitbox[0][1]= this.y// en bas a gauche y
        this.hitbox[1][0]= this.x+this.height// en bas a droite x
        this.hitbox[1][1]= this.y+this.width// en bas a droite y
        this.hitbox[2][0]= this.x// en haut a gauche x
        this.hitbox[2][1]= this.y// en haut a gauche y
        this.hitbox[3][0]= this.x// en haut a droite x
        this.hitbox[3][1]= this.y+this.width// en haut a droite y
    }

    hasCollision(targetX:number,targetY:number){
        if(this.hitbox[0][0]<targetX && this.hitbox[2][0]>targetX && this.hitbox[0][1]> targetY&& this.hitbox[1][1]< targetY){
            return true;
        }return false;

    }

}
