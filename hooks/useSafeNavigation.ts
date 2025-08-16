import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";

export const useSafeNavigation = () => {
	const [isReady, setIsReady] = useState(false);

	useEffect(() => {
		const checkRouter = () => {
			if (router.canGoBack !== undefined) {
				setIsReady(true);
			} else {
				setTimeout(checkRouter, 100);
			}
		};
		checkRouter();
	}, []);

	const safeNavigate = useCallback(
		(route: string) => {
			if (isReady) {
				router.replace(route);
			}
		},
		[isReady],
	);

	return { isReady, safeNavigate };
};
