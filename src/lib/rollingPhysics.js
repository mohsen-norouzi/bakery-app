export const WALK = Object.freeze({
	width: 1500,
	height: 1150,
	palmX: 110,
	palmY: 500,
	stanceStart: 720,
	stepTravel: 340,
	stanceFraction: 0.6,
	heel: -33,
	toe: 85,
	thigh: 210,
	shin: 204,
});

/** Roll in track intervals, with a finite braking distance and continuous velocity. */
export function advanceCookieRoll(motion, target, seconds) {
	if (seconds <= 0) return;
	const acceleration = 4.8;
	const maxSpeed = 1.4;
	const { position, velocity } = motion;
	const stoppingPoint =
		position + (velocity * Math.abs(velocity)) / (2 * acceleration);
	const direction = Math.sign(target - stoppingPoint) || Math.sign(velocity);
	if (!direction) return;

	// If the destination changes, brake from the speed already on screen.
	const speed = direction * velocity;
	const distance = direction * (target - position);
	const peak = Math.min(
		maxSpeed,
		Math.sqrt(Math.max(0, acceleration * distance + speed ** 2 / 2)),
	);
	const rampTime = (peak - speed) / acceleration;
	if (seconds < rampTime) {
		motion.position +=
			direction * seconds * (speed + (acceleration * seconds) / 2);
		motion.velocity += direction * acceleration * seconds;
		return;
	}

	const rampDistance = (peak ** 2 - speed ** 2) / (2 * acceleration);
	const brakingDistance = peak ** 2 / (2 * acceleration);
	const cruiseTime =
		peak > 0
			? Math.max(0, distance - rampDistance - brakingDistance) / peak
			: 0;
	const cruiseElapsed = seconds - rampTime;
	if (cruiseElapsed < cruiseTime) {
		motion.position =
			position + direction * (rampDistance + peak * cruiseElapsed);
		motion.velocity = direction * peak;
		return;
	}
	const brakingTimeLeft = Math.max(
		0,
		peak / acceleration - (cruiseElapsed - cruiseTime),
	);
	motion.velocity = direction * acceleration * brakingTimeLeft;
	motion.position = target - (motion.velocity * brakingTimeLeft) / 2;
}

/** Nearest copy on the circular track. Equal routes follow the order in the picker. */
export function stopForFlavour(index, position, count) {
	const stop = Math.floor(position / count) * count + index;
	const delta = stop - position;
	return Math.abs(delta) > count / 2 ? stop - Math.sign(delta) * count : stop;
}

export function rollingAngle(travel, radius) {
	return travel / radius;
}

export function pushingContact(radius, characterHeight) {
	const scale = characterHeight / WALK.height;
	const handHeight = (WALK.height - WALK.palmY) * scale;
	const handX =
		radius + Math.sqrt(Math.max(0, radius ** 2 - (radius - handHeight) ** 2));
	return { left: handX - WALK.palmX * scale, handX, handHeight };
}

export function solveKnee(hip, ankle) {
	const dx = ankle.x - hip.x,
		dy = ankle.y - hip.y;
	const distance = Math.hypot(dx, dy);
	const along =
		(WALK.thigh ** 2 - WALK.shin ** 2 + distance ** 2) / (2 * distance);
	const bend = Math.sqrt(Math.max(0, WALK.thigh ** 2 - along ** 2));
	return {
		x: hip.x + (dx / distance) * along + (dy / distance) * bend,
		y: hip.y + (dy / distance) * along - (dx / distance) * bend,
	};
}

function smoothStep(t) {
	return t * t * (3 - 2 * t);
}

/** A stride is measured on the ground, so pausing or reversing retraces it. */
export function walkingRig(travel, characterHeight) {
	const stride = 2 * WALK.stepTravel;
	const cycle = travel / ((characterHeight / WALK.height) * stride);
	return [0, 0.5].map((offset, i) => {
		const phase = (((cycle + offset) % 1) + 1) % 1;
		const planted = phase < WALK.stanceFraction;
		let footX = WALK.stanceStart - phase * stride;
		let lift = 0;
		let shoeAngle;
		let pivotX;
		if (planted) {
			// Overlapping stances transfer the load before the back toe leaves.
			const stance = phase / WALK.stanceFraction;
			const heelStrike = Math.max(0, 1 - stance / 0.22);
			const toeOff = Math.max(0, (stance - 0.64) / 0.36);
			shoeAngle = -8 * smoothStep(heelStrike) + 16 * smoothStep(toeOff);
			pivotX = shoeAngle < 0 ? WALK.heel : WALK.toe;
		} else {
			const t = (phase - WALK.stanceFraction) / (1 - WALK.stanceFraction);
			// Ease the foot's *world* travel to zero velocity at both contacts.
			footX += stride * (t - Math.sin(2 * Math.PI * t) / (2 * Math.PI));
			lift = 54 * Math.sin(Math.PI * t) ** 2;
			const swing = smoothStep(t);
			shoeAngle = 16 - 24 * swing;
			pivotX = WALK.toe + (WALK.heel - WALK.toe) * swing;
		}
		// Rotate about the actual outsole contact. The ankle and hem follow
		// the shoe, even while the heel is peeling off the floor.
		const radians = (shoeAngle * Math.PI) / 180;
		const sin = Math.sin(radians);
		const cos = Math.cos(radians);
		const sole = {
			x: footX + pivotX * (1 - cos),
			y: WALK.height - lift - pivotX * sin,
		};
		const ankle = { x: sole.x + 52 * sin, y: sole.y - 52 * cos };
		const hip = i === 0 ? { x: 574, y: 782 } : { x: 578, y: 777 };
		return {
			hip,
			knee: solveKnee(hip, ankle),
			ankle,
			sole,
			planted,
			shoeAngle,
		};
	});
}

/** Each trouser leg runs from under the jacket hem through the seat to its cuff. */
export function trouserPaths({ hip, knee, ankle, shoeAngle }) {
	const unit = (x, y) => {
		const length = Math.hypot(x, y);
		return { x: x / length, y: y / length };
	};
	const thigh = unit(knee.x - hip.x, knee.y - hip.y);
	const shin = unit(ankle.x - knee.x, ankle.y - knee.y);
	const tangent = unit(thigh.x + shin.x, thigh.y + shin.y);
	const shift = (p, axis, amount) => ({
		x: p.x + axis.x * amount,
		y: p.y + axis.y * amount,
	});
	const kneeNormal = { x: -tangent.y, y: tangent.x };
	const rear = shift(knee, kneeNormal, 57);
	const front = shift(knee, kneeNormal, -62);
	const angle = (shoeAngle * Math.PI) / 180;
	const cuffAxis = { x: Math.cos(angle), y: Math.sin(angle) };
	const hem = { x: ankle.x, y: ankle.y + 13 };
	const heel = shift(hem, cuffAxis, -59);
	const toe = shift(hem, cuffAxis, 59);
	const inseam = { x: 705, y: 808 };
	const xy = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
	// The back of the jacket meets the seat tangentially. Both legs share
	// that seam. Only the cloth below the seat changes with the knee.
	return {
		outline: [
			"M641 616 C601 622 557 627 535 669 C523 691 519 722 521 752",
			`C523 789 ${xy(shift(rear, tangent, -51))} ${xy(rear)}`,
			`C${xy(shift(rear, tangent, 46))} ${xy(shift(heel, shin, -53))} ${xy(shift(heel, shin, -10))}`,
			`Q${xy(heel)} ${xy(shift(heel, cuffAxis, 10))} Q${xy({ x: hem.x, y: hem.y + 14 })} ${xy(shift(toe, cuffAxis, -10))} Q${xy(toe)} ${xy(shift(toe, shin, -10))}`,
			`C${xy(shift(toe, shin, -50))} ${xy(shift(front, tangent, 43))} ${xy(front)}`,
			`C${xy(shift(front, tangent, -48))} ${xy(shift(inseam, thigh, 42))} ${xy(inseam)}Z`,
		].join(" "),
	};
}

export function cookieDisc(clip) {
	const [x, y, width, height] = clip.viewBox.split(" ").map(Number);
	const cx = x + width / 2,
		cy = y + height / 2;
	const radius = Math.floor(
		Math.min(
			...clip.points.split(" ").map((point) => {
				const [px, py] = point.split(",").map(Number);
				return Math.hypot(px - cx, py - cy);
			}),
		),
	);
	return {
		cx,
		cy,
		radius,
		viewBox: `${cx - radius} ${cy - radius} ${radius * 2} ${radius * 2}`,
	};
}
