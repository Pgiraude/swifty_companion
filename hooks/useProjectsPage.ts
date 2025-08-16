import { useAuth } from "@/context/AuthContext";
import { UserService } from "@/services/userService";
import type { CursusUser, ProjectUser, Skill } from "@/types/user";
import { useCallback, useEffect, useState } from "react";

export const useProjectsPage = () => {
	const { tokens } = useAuth();
	const [userService, setUserService] = useState<UserService | null>(null);
	const [skills, setSkills] = useState<Skill[]>([]);
	const [activeCursus, setActiveCursus] = useState<CursusUser | null>(null);
	const [completedProjects, setCompletedProjects] = useState<ProjectUser[]>([]);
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

	const loadData = useCallback(async () => {
		if (!userService || !tokens) {
			setError("Non connecté");
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			// Un seul appel API avec tous les fields nécessaires
			const userData = await userService.getUserInfo(async () => {
				// Callback de refresh - à implémenter si nécessaire
				console.log("Token expiré, refresh nécessaire");
			}, "cursus_users{id,level,grade,end_at,skills{id,name,level}},projects_users{id,project{id,name,slug},final_mark,marked,marked_at,status,validated?,updated_at}");

			if (userData) {
				// Extraire les compétences
				const activeCursusData =
					userData.cursus_users?.find((cursus: CursusUser) => !cursus.end_at) ||
					userData.cursus_users?.[0];

				if (activeCursusData) {
					setActiveCursus(activeCursusData);
					setSkills(activeCursusData.skills || []);
				}

				// Filtrer les projets terminés
				const filtered =
					userData.projects_users?.filter(
						(project) =>
							project.status === "finished" || project.status === "failed",
					) || [];
				setCompletedProjects(filtered);
			}
		} catch (err) {
			console.error("Erreur lors du chargement des données:", err);
			setError("Erreur lors du chargement des données");
		} finally {
			setLoading(false);
		}
	}, [userService, tokens]);

	useEffect(() => {
		loadData();
	}, [loadData]);

	// Calculer les statistiques
	const stats = {
		total: completedProjects.length,
		successful: completedProjects.filter(
			(project) => project["validated?"] === true,
		).length,
		failed: completedProjects.filter(
			(project) => project["validated?"] === false,
		).length,
		successRate:
			completedProjects.length > 0
				? (completedProjects.filter((project) => project["validated?"] === true)
						.length /
						completedProjects.length) *
					100
				: 0,
	};

	return {
		skills,
		activeCursus,
		completedProjects,
		loading,
		error,
		stats,
		refetch: () => {
			setLoading(true);
			// Recharger les données
			loadData();
		},
	};
};
