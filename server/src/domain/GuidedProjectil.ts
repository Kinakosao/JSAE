import {
	getNearestPlayer,
	Vector,
	type Coordinates,
} from '../../../common/types.ts';
import type Player from './Player.ts';
import Projectile from './Projectile.ts';

export default class GuidedProjectil extends Projectile {
	hp: number;

	constructor(
		position: Coordinates,
		direction: Vector,
		damage: number,
		isFriendly: boolean,
		speed: number = 20
	) {
		super(position, direction, damage, isFriendly, speed);
		this.hp = 5;
	}

	guide(players: Player[]) {
		if (players.length === 0) return;

		// 1. Trouver le joueur le plus proche
		let closestPlayer = getNearestPlayer(this, players);

		// 2. Calculer le nouveau vecteur de direction vers ce joueur
		if (closestPlayer) {
			const targetVector = new Vector(
				closestPlayer.position.x - this.position.x,
				closestPlayer.position.y - this.position.y
			).normalize();

			this.direction = targetVector;
		}
		// OPTIONNEL : Si tu veux un guidage fluide (le projectile "tourne" lentement) :
		// this.direction.x += (targetVector.x - this.direction.x) * 0.1;
		// this.direction.y += (targetVector.y - this.direction.y) * 0.1;
		// this.direction = this.direction.normalize();
	}
}
