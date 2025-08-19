import { CONFIG_42 } from "@/config/42";
import * as WebBrowser from "expo-web-browser";
import { Platform } from "react-native";

export interface TokenResponse {
	access_token: string;
	token_type: string;
	expires_in: number;
	refresh_token?: string;
	scope: string;
	created_at: number;
}

export const Auth42Service = {
	signInWith42: async (): Promise<TokenResponse | null> => {
		try {
			if (Platform.OS === "web") {
				const state = Math.random().toString(36).substring(7);
				const authUrl = `${CONFIG_42.AUTH_URL}?client_id=${CONFIG_42.CLIENT_ID}&redirect_uri=${encodeURIComponent(CONFIG_42.REDIRECT_URI)}&response_type=code&scope=${CONFIG_42.SCOPE}&prompt=login&state=${state}`;

				window.location.href = authUrl;
				return null;
			}

			await WebBrowser.coolDownAsync();

			const state = Math.random().toString(36).substring(7);
			const authUrl = `${CONFIG_42.AUTH_URL}?client_id=${CONFIG_42.CLIENT_ID}&redirect_uri=${encodeURIComponent(CONFIG_42.REDIRECT_URI)}&response_type=code&scope=${CONFIG_42.SCOPE}&prompt=login&state=${state}`;

			const result = await WebBrowser.openAuthSessionAsync(
				authUrl,
				CONFIG_42.REDIRECT_URI,
				{
					preferEphemeralSession: true,
				},
			);

			if (result.type === "success" && result.url) {
				const url = new URL(result.url);
				const code = url.searchParams.get("code");

				if (code) {
					console.log("Code d'autorisation reçu avec succès");
					return await Auth42Service.exchangeCodeForToken(code);
				} else {
					console.log("Aucun code d'autorisation trouvé dans l'URL");
				}
			} else if (result.type === "cancel") {
				console.log("Authentification annulée par l'utilisateur");
			} else if (result.type === "dismiss") {
				console.log("Authentification fermée par l'utilisateur");
			} else {
				console.error("Erreur d'authentification:", result);
			}

			return null;
		} catch (error) {
			console.error("Erreur lors de l'authentification 42:", error);
			return null;
		}
	},

	exchangeCodeForToken: async (code: string): Promise<TokenResponse | null> => {
		try {
			console.log("Échange du code contre un token...");

			const response = await fetch(CONFIG_42.TOKEN_URL, {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
				},
				body: new URLSearchParams({
					grant_type: "authorization_code",
					client_id: CONFIG_42.CLIENT_ID,
					client_secret: CONFIG_42.CLIENT_SECRET,
					code: code,
					redirect_uri: CONFIG_42.REDIRECT_URI,
				}).toString(),
			});

			if (!response.ok) {
				throw new Error(
					"Erreur lors de la récupération des informations utilisateur",
				);
			}

			const tokenData: TokenResponse = await response.json();
			console.log("Token reçu avec succès");
			return tokenData;
		} catch (error) {
			console.error("Erreur lors de l'échange du code:", error);
			return null;
		}
	},

	refreshAccessToken: async (
		refreshToken: string,
	): Promise<TokenResponse | null> => {
		try {
			console.log("🔄 Renouvellement du token d'accès...");

			const response = await fetch(CONFIG_42.TOKEN_URL, {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
				},
				body: new URLSearchParams({
					grant_type: "refresh_token",
					client_id: CONFIG_42.CLIENT_ID,
					client_secret: CONFIG_42.CLIENT_SECRET,
					refresh_token: refreshToken,
				}).toString(),
			});

			if (!response.ok) {
				const errorText = await response.text();
				console.log("Erreur lors du renouvellement du token:", errorText);
				return null;
			}

			const tokenData: TokenResponse = await response.json();
			console.log("✅ Token renouvelé avec succès");
			return tokenData;
		} catch (error) {
			console.error("❌ Erreur lors du renouvellement du token:", error);
			return null;
		}
	},

	getUserInfo: async (accessToken: string, fields?: string) => {
		try {
			const fieldsParam =
				fields ||
				"id,login,email,image,displayname,correction_point,cursus_users,projects_users,wallet";
			const response = await fetch(
				`https://api.intra.42.fr/v2/me?fields=${fieldsParam}`,
				{
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				},
			);

			if (!response.ok) {
				throw new Error(
					"Erreur lors de la récupération des informations utilisateur",
				);
			}

			const userData = await response.json();

			let level = 0;
			if (userData.cursus_users && userData.cursus_users.length > 0) {
				const activeCursus =
					userData.cursus_users.find((cursus: any) => !cursus.end_at) ||
					userData.cursus_users[userData.cursus_users.length - 1];

				if (activeCursus?.level) {
					level = activeCursus.level;
				}
			}

			const filteredUser = {
				id: userData.id,
				login: userData.login,
				email: userData.email,
				image: userData.image?.link || "",
				displayname: userData.displayname,
				level: level,
				correction_point: userData.correction_point,
				wallet: userData.wallet,
				cursus_users: userData.cursus_users || [],
				projects_users: userData.projects_users || [],
			};

			return filteredUser;
		} catch (error) {
			console.error(
				"Erreur lors de la récupération des informations utilisateur:",
				error,
			);
			return null;
		}
	},

	forceLogout: async (): Promise<void> => {
		try {
			if (Platform.OS !== "web") {
				await WebBrowser.coolDownAsync();
				console.log("✅ Session mobile fermée avec succès");
			} else {
				console.log("🌐 Session web - pas de fermeture nécessaire");
			}
		} catch (error) {
			console.error("❌ Erreur lors de la fermeture de session:", error);
		}
	},
};
