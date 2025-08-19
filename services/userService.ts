import type { AuthTokens } from "@/context/AuthContext";
import type { User } from "@/types/user";
import { Auth42Service } from "./42AuthService";

export const isTokenExpired = (token: AuthTokens): boolean => {
	if (
		Date.now() >=
		new Date(token.created_at).getTime() + token.expires_in * 1000
	) {
		return true;
	}
	if (!token.access_token && token.refresh_token) {
		return true;
	}
	return false;
};

export const getUserInfo = async (
	accessToken: string,
	fields?: string,
): Promise<User | null> => {
	try {
		return await Auth42Service.getUserInfo(accessToken, fields);
	} catch (error) {
		console.error(
			"❌ Erreur lors de la récupération des infos utilisateur:",
			error,
		);
		throw error;
	}
};
