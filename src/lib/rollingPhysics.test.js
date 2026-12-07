import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
	advanceCookieRoll,
	cookieDisc,
	pushingContact,
	rollingAngle,
	stopForFlavour,
	WALK,
	walkingRig,
} from "./rollingPhysics.js";

const clips = JSON.parse(
	fs.readFileSync(new URL("./rollingCookieClips.json", import.meta.url)),
);
const close = (a, b, tolerance = 1e-6) =>
	assert.ok(Math.abs(a - b) < tolerance, `${a} ≠ ${b}`);

test("a full turn travels exactly one circumference, in either direction", () => {
	for (const radius of [160, 279, 345]) {
		close(rollingAngle(2 * Math.PI * radius, radius), 2 * Math.PI);
		close(rollingAngle(-2 * Math.PI * radius, radius), -2 * Math.PI);
	}
});
test("every cookie has the same circular support boundary throughout rotation", () => {
	for (const clip of Object.values(clips)) {
		const disc = cookieDisc(clip);
		const [x, y, w, h] = disc.viewBox.split(" ").map(Number);
		close(w, h);
		close(x + w / 2, disc.cx);
		close(y + h / 2, disc.cy);
		close(w, disc.radius * 2);
		// Rotating a circle leaves its contact point one radius below its centre.
		for (const angle of [0, 0.7, Math.PI, 5.2]) {
			const localX = disc.radius * Math.sin(angle),
				localY = disc.radius * Math.cos(angle);
			const worldY = localX * Math.sin(angle) + localY * Math.cos(angle);
			close(worldY, disc.radius);
		}
	}
});
test("the palms stay on the circular surface with the shoes at ground level", () => {
	for (const radius of [160, 279, 345]) {
		const spriteHeight = radius * 2 * 0.32;
		const p = pushingContact(radius, spriteHeight);
		close((p.handX - radius) ** 2 + (p.handHeight - radius) ** 2, radius ** 2);
		close(p.left + (WALK.palmX * spriteHeight) / WALK.height, p.handX);
	}
});
test("articulated knees preserve both bone lengths across forward and reverse travel", () => {
	for (const height of [90, 139.5, 180]) {
		for (let travel = -300; travel < 300; travel += 1.3) {
			for (const { hip, knee, ankle } of walkingRig(travel, height)) {
				close(Math.hypot(knee.x - hip.x, knee.y - hip.y), WALK.thigh);
				close(Math.hypot(ankle.x - knee.x, ankle.y - knee.y), WALK.shin);
			}
		}
	}
});
// Position a point on the outsole after mirroring the SVG and moving the cookie.
function shoePoint(pose, x, y, travel, scale) {
	const angle = (pose.shoeAngle * Math.PI) / 180;
	const px = pose.sole.x + x * Math.cos(angle) - y * Math.sin(angle);
	const py = pose.sole.y + x * Math.sin(angle) + y * Math.cos(angle);
	return { x: (WALK.width - px) * scale - travel, y: py * scale };
}

test("the supporting heel, flat sole and trailing toe stay planted as weight transfers", () => {
	const scale = 139.5 / WALK.height;
	const stride = 2 * WALK.stepTravel * scale;
	for (const leg of [0, 1]) {
		for (const cycle of [-2, 0, 2]) {
			for (const fraction of [0.001, 0.12, 0.35, 0.58, 0.77, 0.999]) {
				const at = (cycle - leg / 2 + fraction * WALK.stanceFraction) * stride;
				const pose = walkingRig(at, 139.5)[leg];
				assert.ok(pose.planted);
				const pivot = pose.shoeAngle < 0 ? WALK.heel : WALK.toe;
				const contact = shoePoint(pose, pivot, 0, at, scale);
				close(contact.y, 139.5);
				const expectedX =
					(WALK.width - WALK.stanceStart - pivot) * scale -
					(cycle - leg / 2) * stride;
				close(contact.x, expectedX);
			}
		}
	}
});

test("the swing foot clears the floor and at least one foot supports every pose", () => {
	const stride = 2 * WALK.stepTravel;
	let doubleSupport = 0;
	for (let sample = 0; sample < 1000; sample++) {
		const travel = (stride * (sample + 0.5)) / 1000;
		const legs = walkingRig(travel, WALK.height);
		assert.ok(legs.some((leg) => leg.planted));
		if (legs.every((leg) => leg.planted)) doubleSupport++;
		for (const leg of legs) {
			for (const [x, y] of [
				[-46, -38],
				[-44, -5],
				[WALK.heel, 0],
				[WALK.toe, 0],
				[101, -5],
				[126, -28],
			]) {
				const soleY = shoePoint(leg, x, y, travel, 1).y;
				assert.ok(soleY <= WALK.height + 1e-6);
				if (!leg.planted) assert.ok(soleY < WALK.height);
			}
		}
	}
	close(doubleSupport / 1000, 2 * WALK.stanceFraction - 1);
});

test("ankles ease into and out of ground contact without a jump in velocity", () => {
	const stride = 2 * WALK.stepTravel;
	const delta = 0.001;
	for (const phase of [0, WALK.stanceFraction]) {
		const at = phase * stride;
		const [before, now, after] = [-delta, 0, delta].map(
			(offset) => walkingRig(at + offset, WALK.height)[0].ankle,
		);
		for (const axis of ["x", "y"]) {
			close(
				(now[axis] - before[axis]) / delta,
				(after[axis] - now[axis]) / delta,
				0.001,
			);
		}
	}
});
test("stopping and reversing scroll retraces the same pose without a timer", () => {
	for (const travel of [-150, 0, 39, 184, 575]) {
		const pose = walkingRig(travel, 139.5);
		walkingRig(travel + 50, 139.5);
		assert.deepEqual(walkingRig(travel, 139.5), pose);
	}
});

test("a full-viewport scroll snap rolls in gradually, even if the scroll offset jumps", () => {
	for (const sign of [-1, 1]) {
		for (const hz of [60, 120, 144]) {
			const motion = { position: 0, velocity: 0 };
			let maxSpeed = 0;
			for (let frame = 0; frame < 2 * hz; frame++) {
				const before = motion.position;
				advanceCookieRoll(motion, sign, 1 / hz);
				assert.ok((motion.position - before) * sign >= 0);
				maxSpeed = Math.max(maxSpeed, Math.abs(motion.velocity));
				if (frame === Math.floor(hz / 3))
					assert.ok(Math.abs(motion.position) < 0.5);
			}
			assert.ok(maxSpeed < 1.5);
			close(motion.position, sign, 0.0001);
		}
	}
});

test("rotation stays continuous through a flavour centre and carries momentum into a reversal", () => {
	const motion = { position: 0.95, velocity: 1 };
	advanceCookieRoll(motion, 1.25, 0.06);
	assert.ok(motion.position > 1 && motion.velocity > 0);
	const before = { ...motion };
	advanceCookieRoll(motion, 0, 0);
	close(motion.position, before.position);
	close(motion.velocity, before.velocity);
	advanceCookieRoll(motion, 0, 0.001);
	assert.ok(motion.position > before.position);
	for (let i = 0; i < 240; i++) advanceCookieRoll(motion, 0, 1 / 120);
	close(motion.position, 0, 0.0001);
});

test("a direct pick uses the nearest visible route and breaks ties in the picker's order", () => {
	assert.equal(stopForFlavour(3, 6, 6), 9);
	assert.equal(stopForFlavour(0, 9, 6), 6);
	assert.equal(stopForFlavour(5, 6.2, 6), 5);
	assert.equal(stopForFlavour(0, 11.4, 6), 12);
});

test("a roll crosses acceleration, cruising and braking phases equally at different frame rates", () => {
	for (const [position, velocity, target] of [
		[0, 0, 2],
		[1.2, 1, -1],
		[0, 1.2, 0.01],
	]) {
		const singleFrame = { position, velocity };
		advanceCookieRoll(singleFrame, target, 0.83);
		for (const frames of [24, 60, 120]) {
			const motion = { position, velocity };
			for (let i = 0; i < frames; i++)
				advanceCookieRoll(motion, target, 0.83 / frames);
			close(motion.position, singleFrame.position);
			close(motion.velocity, singleFrame.velocity);
			advanceCookieRoll(motion, target, 5);
			close(motion.position, target);
			close(motion.velocity, 0);
		}
	}
});
