import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import { Auth42Service } from "@/services/42AuthService";
import type { CursusUser, ProjectUser, Skill, User } from "@/types/user";
import { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";

export interface AuthTokens {
	access_token: string;
	refresh_token: string;
	expires_in: number;
	created_at: number;
}

export interface UserInfos {
	user: User | null;
	skills: Skill[];
	activeCursus: CursusUser | null;
	completedProjects: ProjectUser[];
	stats: {
		total: number;
		successful: number;
		failed: number;
		successRate: number;
	};
}

export interface AuthContextType {
	tokens: AuthTokens | null;
	initializing: boolean;
	userInfos: UserInfos | null;
	setUserInfos: (userInfos: UserInfos | null) => void;
	setTokens: (tokens: AuthTokens | null) => void;
	login: () => Promise<void>;
	logout: () => Promise<void>;
	killToken: () => void;
	refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth doit être utilisé dans un AuthProvider");
	}
	return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
	const [tokens, setTokens] = useState<AuthTokens | null>(null);
	const [initializing, setInitializing] = useState(false);
	const [userInfos, setUserInfos] = useState<UserInfos | null>(null);

	const { safeNavigate } = useSafeNavigation();

	useEffect(() => {
		if (tokens && !initializing) {
			safeNavigate("/(protected)/profile");
		} else if (!tokens && !initializing) {
			safeNavigate("/");
		}
	}, [tokens, initializing, safeNavigate]);

	const login = async () => {
		setInitializing(true);
		try {
			const result = await Auth42Service.signInWith42();

			if (Platform.OS === "web") {
				console.log("🌐 Redirection vers 42 sur le web...");
				return;
			}

			if (result?.access_token) {
				const authTokens: AuthTokens = {
					access_token: result.access_token,
					refresh_token: result.refresh_token || "",
					expires_in: result.expires_in,
					created_at: Date.now(),
				};
				setTokens(authTokens);
				console.log("✅ Login terminé avec succès");
			}
		} catch (error) {
			console.error("❌ Erreur lors du login:", error);
			throw error;
		} finally {
			setInitializing(false);
		}
	};

	const logout = async () => {
		try {
			await Auth42Service.forceLogout();
		} catch (error) {
			console.error("Erreur lors du logout:", error);
		} finally {
			setTokens(null);
			setUserInfos(null);
			console.log(
				"🚪 Logout effectué - Session 42 fermée et données réinitialisées",
			);
		}
	};

	const killToken = async () => {
		if (!tokens) return;
		setTokens({
			...tokens,
			access_token: "",
		});
	};

	const refreshToken = async () => {
		if (initializing) {
			console.log("🔄 Refresh déjà en cours, attente...");
			return;
		}

		setInitializing(true);
		if (!tokens?.refresh_token) {
			throw new Error("Pas de refresh token disponible");
		}

		try {
			const result = await Auth42Service.refreshAccessToken(
				tokens.refresh_token,
			);
			if (result?.access_token) {
				const newTokens: AuthTokens = {
					access_token: result.access_token,
					refresh_token: result.refresh_token || tokens.refresh_token,
					expires_in: result.expires_in,
					created_at: Date.now(),
				};
				setTokens(newTokens);
				console.log("🔄 Token rafraîchi avec succès");
			} else {
				logout();
			}
		} catch (error) {
			console.error("❌ Erreur lors du rafraîchissement du token:", error);
			setTokens(null);
			setUserInfos(null);
			console.log(
				"🚪 Logout effectué - Session 42 fermée et données réinitialisées",
			);
			throw error;
		} finally {
			setInitializing(false);
		}
	};

	const value = {
		tokens,
		initializing,
		userInfos,
		setUserInfos,
		setTokens,
		login,
		logout,
		killToken,
		refreshToken,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
