import { useAuth } from "@/context/AuthContext";
import { UserService } from "@/services/userService";
import type { User } from "@/types/user";
import { useCallback, useEffect, useState } from "react";

export const useUserInfo = () => {
	const { tokens } = useAuth();
	const [userService, setUserService] = useState<UserService | null>(null);
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Créer le service utilisateur quand les tokens changent
	useEffect(() => {
		if (tokens) {
			const service = new UserService(
				tokens.access_token,
				tokens.refresh_token,
				tokens.expires_in,
			);
			setUserService(service);
		} else {
			setUserService(null);
		}
	}, [tokens]);

	const loadUserData = useCallback(async () => {
		if (!userService || !tokens) {
			setError("Non connecté");
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			// Charger les informations utilisateur avec les fields spécifiés
			const userData = await userService.getUserInfo(async () => {
				// Callback de refresh - à implémenter si nécessaire
				console.log("Token expiré, refresh nécessaire");
			}, "id,login,email,image,displayname,correction_point,wallet,cursus_users{level,grade}");

			if (userData) {
				setUser(userData);
			}
		} catch (err) {
			console.error("Erreur lors du chargement des infos utilisateur:", err);
			setError("Erreur lors du chargement des infos utilisateur");
		} finally {
			setLoading(false);
		}
	}, [userService, tokens]);

	useEffect(() => {
		loadUserData();
	}, [loadUserData]);

	return {
		user,
		loading,
		error,
		refetch: () => {
			setLoading(true);
			// Recharger les données
			loadUserData();
		},
	};
};
