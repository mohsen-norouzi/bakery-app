import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

function PageEnter({ children }) {
	const location = useLocation();

	useLayoutEffect(() => {
		const { hash } = location;
		if (hash) {
			const target = document.getElementById(hash.slice(1));
			target?.scrollIntoView({ behavior: "instant", block: "start" });
		} else {
			window.scrollTo({ top: 0, behavior: "instant" });
		}
	}, [location]);

	return <div>{children}</div>;
}

export default PageEnter;
