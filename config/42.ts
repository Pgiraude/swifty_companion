export const CONFIG_42 = {
	CLIENT_ID: process.env.EXPO_PUBLIC_42_CLIENT_ID || "",
	CLIENT_SECRET: process.env.EXPO_PUBLIC_42_CLIENT_SECRET || "",
	REDIRECT_URI: "swiftycompanion://auth/callback",
	AUTH_URL: "https://api.intra.42.fr/oauth/authorize",
	TOKEN_URL: "https://api.intra.42.fr/oauth/token",
	SCOPE: "public",
};
