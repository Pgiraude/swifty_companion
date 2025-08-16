import "ts-node/register";

module.exports = () => {
	return {
		expo: {
			version: "1.0.0",
			orientation: "portrait",
			icon: "./assets/images/icon.png",
			userInterfaceStyle: "automatic",
			newArchEnabled: true,
			scheme: "swiftycompanion",
			assetBundlePatterns: ["**/*"],
			name: "Swifty-Companion",
			ios: {
				bundleIdentifier: "com.giraudeau.swiftycompanion",
			},
			android: {
				package: "com.giraudeau.swiftycompanion",
			},
		},
	};
};
