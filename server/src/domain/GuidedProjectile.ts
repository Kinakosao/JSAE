import {
	getNearestPlayer,
	Vector,
	type Coordinates,
} from '../../../common/types.ts';
import type Player from './Player.ts';
import Projectile from './Projectile.ts';

export default class GuidedProjectile extends Projectile {
	hp: number;
	lifetime: number;

	constructor(
		position: Coordinates,
		direction: Vector,
		damage: number,
		isFriendly: boolean,
		speed: number = 20
	) {
		super(position, direction, damage, isFriendly, speed);
		this.hp = 1;
		this.lifetime = 5000;
	}

	guide(players: Player[]) {
		if (players.length === 0) return;

		let closestPlayer = getNearestPlayer(this, players);

		if (closestPlayer) {
			const targetVector = new Vector(
				closestPlayer.position.x - this.position.x,
				closestPlayer.position.y - this.position.y
			).normalize();
			this.direction.x += (targetVector.x - this.direction.x) * 0.4;
			this.direction.y += (targetVector.y - this.direction.y) * 0.4;
			this.direction = this.direction.normalize();
		}
	}

	updateLifeTime(ms: number) {
		this.lifetime -= ms;
		if (this.lifetime <= 0) {
			this.destroy();
		}
	}
}
