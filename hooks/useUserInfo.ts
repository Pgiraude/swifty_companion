import { useAuth } from "@/context/AuthContext";
import { getUserInfo, isTokenExpired } from "@/services/userService";
import {
	type CursusUser,
	PROJECTS_FIELDS,
	type ProjectUser,
	USER_FIELDS,
	type User,
} from "@/types/user";
import { useState } from "react";

export const useUserInfo = () => {
	const { tokens, refreshToken, initializing, setUserInfos } = useAuth();
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const loadUserData = async () => {
		if (!tokens || initializing) {
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			if (isTokenExpired(tokens)) {
				await refreshToken();
				return;
			}

			const userData = await getUserInfo(
				tokens.access_token,
				USER_FIELDS + "," + PROJECTS_FIELDS,
			);

			if (userData) {
				setUser(userData);

				const activeCursusData =
					userData.cursus_users?.find((cursus: CursusUser) => !cursus.end_at) ||
					userData.cursus_users?.[0];

				const skills = activeCursusData?.skills || [];
				const activeCursus = activeCursusData || null;

				const completedProjects =
					userData.projects_users?.filter(
						(project: ProjectUser) =>
							project.status === "finished" || project.status === "failed",
					) || [];

				const stats = {
					total: completedProjects.length,
					successful: completedProjects.filter(
						(project: ProjectUser) => project["validated?"] === true,
					).length,
					failed: completedProjects.filter(
						(project: ProjectUser) => project["validated?"] === false,
					).length,
					successRate:
						completedProjects.length > 0
							? (completedProjects.filter(
									(project: ProjectUser) => project["validated?"] === true,
								).length /
									completedProjects.length) *
								100
							: 0,
				};

				setUserInfos({
					user: userData,
					skills,
					activeCursus,
					completedProjects,
					stats,
				});
				console.log("UserInfos update avec succès");
			}
		} catch (error) {
			console.error("Erreur lors du chargement des données:", error);
			setError("Erreur lors du chargement des données");
		} finally {
			setLoading(false);
		}
	};

	return {
		user,
		loading,
		error,
		refetch: loadUserData,
	};
};
