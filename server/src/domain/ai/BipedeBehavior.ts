import { SCROLL_SPEED } from '../../../../common/constant.ts';
import { Vector } from '../../../../common/types.ts';
import type Enemy from '../Enemy.ts';
import { AIBehavior } from './AIBehavior.ts';
import type { AIContext } from './AIContext.ts';

export class BipedeBehavior extends AIBehavior {
	inAir: boolean = false;
	jumpHeight: number = 150;
	chanceofJump = 0.25;

	private timeSinceLastJumpCheck: number = 0;
	private startY: number =-1;
	private vy: number = 0;
    private vx:number = -SCROLL_SPEED;
	private GRAVITY: number = 1;
	update(context: AIContext): void {
		const owner = context.owner;

		let dx = -SCROLL_SPEED;
		let dy = 0;

		if (!this.inAir) {
			this.timeSinceLastJumpCheck += context.deltaTime;
			if (this.timeSinceLastJumpCheck >= 1000) {
				this.timeSinceLastJumpCheck = 0;
				if (Math.random() < this.chanceofJump) {
					this.jump(context);
				}
			}
		} else {
			this.vy += this.GRAVITY;
			dy = this.vy;
            dx=this.vx;

			if (this.startY !== -1 && owner.position.y + dy >= this.startY) {
				dy = this.startY - owner.position.y;
				this.inAir = false;
				this.vy = 0;
				this.startY = -1;
			}
		}

		owner.applyVector(new Vector(dx, dy));
	}

	private jump(context: AIContext): void {
		this.inAir = true;
		this.startY = context.owner.position.y;
		this.vy = -Math.sqrt(2 * this.GRAVITY * this.jumpHeight);
        this.vx*=2.5;
    }
}
