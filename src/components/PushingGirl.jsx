import { WALK } from "../lib/rollingPhysics";

const ink = "#30261b";
const skin = "#fff7e9";

function Shoe({ side }) {
	return (
		<g className={`girl-shoe-${side}`}>
			<path
				d="M-46-38Q-20-43 9-66Q22-73 33-64Q51-48 75-46Q111-44 126-28Q136-14 101-5L85 0H-33L-44-5Q-51-16-46-38Z"
				fill={ink}
			/>
			<path
				d="M-39-34Q-14-40 13-60Q19-64 25-59Q44-42 75-39Q111-36 119-23Q123-16 96-10L83-7H-31L-38-10Q-43-20-39-34Z"
				fill={skin}
			/>
			<path
				d="M-38-18Q-4-11 46-22Q64-27 72-41"
				fill="none"
				stroke={ink}
				strokeWidth="7"
				strokeLinecap="round"
			/>
		</g>
	);
}

function Leg({ side }) {
	return (
		<g>
			<Shoe side={side} />
			<path className={`girl-leg-${side}`} fill={ink} />
		</g>
	);
}

export default function PushingGirl() {
	return (
		<svg
			className="rolling-girl"
			viewBox={`0 0 ${WALK.width} ${WALK.height}`}
			aria-hidden="true"
		>
			<g
				className="girl-pushing-left"
				transform={`translate(${WALK.width} 0) scale(-1 1)`}
			>
				<Leg side="far" />
				<Leg side="near" />
				{/* The far arm converges behind the near palm in profile. */}
				<g fill={skin} stroke={ink} strokeWidth="8" strokeLinejoin="round">
					<path d="M1105 572C1180 552 1274 518 1354 494L1365 508C1277 546 1174 583 1106 597Z" />
					{/* Fingers, wrist and forearm share one outline. */}
					<path
						className="girl-arm-near"
						d="M1081 582C1163 569 1260 538 1336 516Q1347 513 1346 502L1344 487Q1343 480 1347 479Q1351 478 1354 485L1358 493L1352 473Q1351 467 1355 466Q1359 465 1362 472L1368 485L1361 465Q1359 459 1363 458Q1367 457 1370 464L1380 484L1377 476Q1376 471 1380 471Q1384 471 1387 479L1390 491Q1394 505 1384 515Q1377 522 1365 528C1281 559 1187 593 1090 617Z"
					/>
				</g>

				{/* Keep the approved head in its original pushing-pose position. */}
				<g transform="translate(293.8 199.8)">
					<path
						d="M670 340L669 431Q695 449 725 431L725 340Z"
						fill={skin}
						stroke={ink}
						strokeWidth="8"
					/>
					<use
						href="/img/rolling/chef-girl-parts.svg#chef-faceFill"
						fill={skin}
					/>
					<use
						href="/img/rolling/chef-girl-parts.svg#chef-head"
						fill={ink}
						fillRule="evenodd"
					/>
				</g>

				{/* One fabric silhouette from the cuff over the shoulder to the hem. */}
				<path
					d="M1119 567Q1070 573 1021 574C983 575 958 561 929 561C901 561 879 568 845 577Q753 605 611.4 620.3Q629.5 739.4 716.4 856.1Q853 763 971 648Q979 641 991 639L1112 636Z"
					fill="#fff"
					stroke={ink}
					strokeWidth="9"
					strokeLinejoin="round"
				/>
				<g transform="rotate(64 650 745)">
					{/* Three complete rows from the original jacket fit below the arm. */}
					<svg
						x="620"
						y="515"
						width="120"
						height="180"
						viewBox="620 515 120 180"
						overflow="hidden"
					>
						<use
							href="/img/rolling/chef-girl-parts.svg#chef-buttons"
							fill={ink}
							fillRule="evenodd"
						/>
					</svg>
				</g>
			</g>
		</svg>
	);
}
