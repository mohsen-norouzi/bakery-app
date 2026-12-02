import { Fragment, useEffect, useLayoutEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

function PageEnter({ children }) {
	const location = useLocation();
	const navigation = useNavigationType();
	const [restores, setRestores] = useState(0);

	useEffect(() => {
		// A browser back/forward cache restore resumes the already-finished document.
		function onPageShow(event) {
			if (event.persisted) setRestores(count => count + 1);
		}
		window.addEventListener("pageshow", onPageShow);
		return () => window.removeEventListener("pageshow", onPageShow);
	}, []);

	useLayoutEffect(() => {
		const { hash } = location;
		if (hash) {
			const target = document.getElementById(hash.slice(1));
			target?.scrollIntoView({ behavior: "instant", block: "start" });
		} else if (navigation !== "POP") {
			window.scrollTo({ top: 0, behavior: "instant" });
		}
	}, [location, navigation]);

	return <Fragment key={`${location.key}-${restores}`}>{children}</Fragment>;
}

export default PageEnter;
