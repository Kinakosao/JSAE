import {AIBehavior} from './AIBehavior.ts';
import type {AIContext} from './AIContext.ts';
import {Vector} from '../../../../common/types.ts';
import {SCROLL_SPEED} from '../../../../common/constant.ts';
import GuidedProjectile from '../GuidedProjectile.ts';
import type Enemy from '../Enemy.ts';

export class TankBehavior extends AIBehavior {
    static SHOOT_CHANCE = 0.5;
    static BULLET_SHOOT = 3;
    timeSinceLastCheck = 0;

    update(context: AIContext): void {
        const owner = context.owner;
        const deltaTime = context.deltaTime;
        owner.applyVector(new Vector(-SCROLL_SPEED, 0));
        this.timeSinceLastCheck += deltaTime;
        if (this.timeSinceLastCheck >= 1000) {
            this.timeSinceLastCheck = 0;

            if (Math.random() < TankBehavior.SHOOT_CHANCE) {
                this.shootGuidedMissiles(context);
            }
        }
    }

    private shootGuidedMissiles(context: AIContext): void {
        const owner = context.owner as Enemy;
        const players = context.players;

        if (players.length === 0) return;
        for (let i = 0; i < TankBehavior.BULLET_SHOOT; i++) {
            this.fireBullet(owner);
        }
    }

    private fireBullet(owner: Enemy): void {
        const bullet = new GuidedProjectile(
            owner.getHitboxCenter(),
            new Vector(-1, 0),
            2,
            false,
            12
        );
        owner.addProjectile(bullet);
    }
}
