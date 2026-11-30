import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

function PageEnter({ children }) {
	const location = useLocation();
	const navigation = useNavigationType();

	useLayoutEffect(() => {
		const { hash } = location;
		if (hash) {
			const target = document.getElementById(hash.slice(1));
			target?.scrollIntoView({ behavior: "instant", block: "start" });
		} else if (navigation !== "POP") {
			window.scrollTo({ top: 0, behavior: "instant" });
		}
	}, [location, navigation]);

	return <div>{children}</div>;
}

export default PageEnter;
