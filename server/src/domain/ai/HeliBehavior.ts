import { gameViewDimensions } from '../../../../common/constant.ts';
import { getNearestPlayer, Vector, type Coordinates2D } from '../../../../common/types.ts';
import type Enemy from '../Enemy.ts';
import Projectile from '../Projectile.ts';
import { AIBehavior } from './AIBehavior.ts';
import type { AIContext } from './AIContext.ts';
import { BehaviorManager } from './BehaviorManager.ts';
import { DefaultBehavior } from './DefaultBehavior.ts';

const HeliState = {
	ENTERING: 0,
	RECOILING: 1, 
	DASHING: 2,
	STOPPED: 3,
	SHOOTING: 4,
	DONE: 5,
};

type HeliStateType = (typeof HeliState)[keyof typeof HeliState];

export default class HeliBehavior extends AIBehavior {
    state = HeliState.ENTERING;
    timer = 0;
    cycleCount = 0;
    shotCount = 0;
    targetPos: Coordinates2D | null = null;

    readonly ENTER_X = gameViewDimensions.width - 150;
    readonly RECOIL_SPEED = 4;
    readonly DASH_SPEED = 20;
    readonly RECOIL_DURATION = 45;
    readonly STOP_DURATION = 30;   
    readonly SHOT_INTERVAL = 5;
    readonly MAX_CYCLE=3;

    update(context: AIContext): void {  
        const owner= context.owner as Enemy;
        const players=context.players
        const target = getNearestPlayer(owner, players);
        console.log(owner.behaviorManager)
        switch (this.state) {
            case HeliState.ENTERING:
                owner.applyVector(new Vector(-5, 0));
                if (owner.position.x <= this.ENTER_X) {
                    this.state = HeliState.RECOILING;
                }
                break;

            case HeliState.RECOILING:
                if (target) {
                    const diffX = owner.position.x - target.getCenter().x;
                    const diffY = owner.position.y - target.getCenter().y;
                    const recoilDir = new Vector(diffX, diffY).normalize().multiply(this.RECOIL_SPEED);
                    owner.applyVector(recoilDir);
                }
                this.timer++;
                if (this.timer >= this.RECOIL_DURATION) {
                    this.timer = 0;
                    if (target) this.targetPos = owner.fromCenter(target.getCenter());
                    this.state = HeliState.DASHING;
                }
                break;

            case HeliState.DASHING:
                if (this.targetPos) {
                    const reached = this.moveTo(owner, this.targetPos, this.DASH_SPEED);
                    if (reached) {
                        this.state = HeliState.STOPPED;
                        this.targetPos = null;
                    }
                } else {
                    this.state = HeliState.STOPPED;
                }
                break;

            case HeliState.STOPPED:
                this.timer++;
                if (this.timer >= this.STOP_DURATION) {
                    this.timer = 0;
                    this.state = HeliState.SHOOTING;
                    this.shotCount = 0;
                }
                break;

            case HeliState.SHOOTING:
                this.timer++;
                if (this.timer >= this.SHOT_INTERVAL) {
                    this.timer = 0;
                    this.fireBullet(owner,context);
                    this.shotCount++;
                    
                    if (this.shotCount >= 3) {
                        this.cycleCount++;
                        if (this.cycleCount >= 3) {
                            this.state = HeliState.DONE;
                        } else {
                            this.state = HeliState.RECOILING;
                        }
                    }
                }
                break;
            case HeliState.DONE:
                owner.behaviorManager.setBehaviors([new DefaultBehavior()]);
        }
    }

    private fireBullet(owner: Enemy,context:AIContext) {
        const target = getNearestPlayer(owner, context.players);
        if (!target) return;

        const dir = new Vector(
            target.getCenter().x - owner.getCenter().x,
            target.getCenter().y - owner.getCenter().y
        );

        const bullet = new Projectile(
            owner.getCenter(),
            dir,
            owner.damage,
            false 
        );
        owner.addProjectile(bullet);
    }

    private moveTo(owner: Enemy, target: Coordinates2D, speed: number):boolean {
        const dist = owner.position.getDistanceFrom(target);
        if (dist < speed) {
            owner.position.x = target.x;
            owner.position.y = target.y;
            return true;
        }
        const dir = new Vector(target.x - owner.position.x, target.y - owner.position.y)
            .normalize()
            .multiply(speed);
        owner.applyVector(dir);
        return false;   
    }
}