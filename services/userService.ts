import type { User } from "@/types/user";
import { Auth42Service } from "./42AuthService";

export class UserService {
	private accessToken: string;
	private refreshToken: string;
	private tokenExpiry: number;

	constructor(accessToken: string, refreshToken: string, expiresIn: number) {
		this.accessToken = accessToken;
		this.refreshToken = refreshToken;
		this.tokenExpiry = Date.now() + expiresIn * 1000;
	}

	private isTokenExpired(): boolean {
		return Date.now() >= this.tokenExpiry;
	}

	private async ensureValidToken(
		refreshCallback: () => Promise<void>,
	): Promise<void> {
		if (this.isTokenExpired()) {
			await refreshCallback();
		}
	}

	async getUserInfo(
		refreshCallback: () => Promise<void>,
		fields?: string,
	): Promise<User | null> {
		try {
			await this.ensureValidToken(refreshCallback);
			return await Auth42Service.getUserInfo(this.accessToken, fields);
		} catch (error) {
			console.error(
				"❌ Erreur lors de la récupération des infos utilisateur:",
				error,
			);
			throw error;
		}
	}

	updateTokens(
		accessToken: string,
		refreshToken: string,
		expiresIn: number,
	): void {
		this.accessToken = accessToken;
		this.refreshToken = refreshToken;
		this.tokenExpiry = Date.now() + expiresIn * 1000;
	}
}
