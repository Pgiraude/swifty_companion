import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import { Auth42Service } from "@/services/42AuthService";
import { createContext, useContext, useEffect, useState } from "react";

export interface AuthTokens {
	access_token: string;
	refresh_token: string;
	expires_in: number;
	created_at: number;
}

export interface AuthContextType {
	tokens: AuthTokens | null;
	initializing: boolean;
	login: () => Promise<void>;
	logout: () => void;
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
			// Forcer la déconnexion de la session 42
			await Auth42Service.forceLogout();

			// Nettoyer complètement l'état
			setTokens(null);
			console.log("🚪 Logout effectué - Session 42 fermée");
		} catch (error) {
			console.error("Erreur lors du logout:", error);
			// Forcer le nettoyage même en cas d'erreur
			setTokens(null);
		}
	};

	const refreshToken = async () => {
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
			}
		} catch (error) {
			console.error("❌ Erreur lors du rafraîchissement du token:", error);
			logout();
			throw error;
		} finally {
			setInitializing(false);
		}
	};

	const isTokenExpired = () => {
		if (!tokens) return true;
		const now = Date.now();
		const expiresAt = tokens.created_at + tokens.expires_in * 1000;
		return now >= expiresAt;
	};

	const ensureValidToken = async () => {
		if (isTokenExpired()) {
			await refreshToken();
		}
	};

	const value = {
		tokens,
		initializing,
		login,
		logout,
		refreshToken,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
