import { useAuth } from "@/context/AuthContext";
import { LinearGradient } from "expo-linear-gradient";
import { ScrollView, StyleSheet, Text, View } from "react-native";

const Projects = () => {
	const { userInfos, initializing } = useAuth();

	const {
		skills = [],
		activeCursus,
		completedProjects = [],
		stats = {
			total: 0,
			successful: 0,
			failed: 0,
			successRate: 0,
		},
	} = userInfos || {};

	if (initializing) {
		return (
			<View style={styles.container}>
				<Text style={styles.loadingText}>Chargement...</Text>
			</View>
		);
	}

	if (!userInfos) {
		return (
			<View style={styles.container}>
				<Text style={styles.loadingText}>Aucune donnée utilisateur</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<LinearGradient
				colors={["rgba(0,0,0,0.8)", "rgba(0,0,0,0.6)"]}
				style={styles.header}
			>
				<Text style={styles.title}>Projets & Compétences</Text>
				{activeCursus && (
					<Text style={styles.subtitle}>
						Niveau global: {activeCursus.level.toFixed(2)}
					</Text>
				)}
			</LinearGradient>
			<ScrollView style={styles.container}>
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Compétences</Text>

					{skills.length > 0 ? (
						skills.map((skill) => (
							<View key={skill.id} style={styles.skillItem}>
								<View style={styles.skillHeader}>
									<Text style={styles.skillName}>{skill.name}</Text>
									<Text style={styles.skillLevel}>
										Niveau {skill.level.toFixed(2)}
									</Text>
								</View>
								<View style={styles.progressBar}>
									<View
										style={[
											styles.progressFill,
											{ width: `${(skill.level % 1) * 100}%` },
										]}
									/>
								</View>
							</View>
						))
					) : (
						<Text style={styles.noDataText}>Aucune compétence disponible</Text>
					)}
				</View>
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Projets Terminés</Text>
					<View style={styles.statsContainer}>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.total}</Text>
							<Text style={styles.statLabel}>Total</Text>
						</View>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>{stats.successful}</Text>
							<Text style={styles.statLabel}>Réussis</Text>
						</View>
						<View style={styles.statItem}>
							<Text style={styles.statNumber}>
								{stats.successRate.toFixed(1)}%
							</Text>
							<Text style={styles.statLabel}>Taux de réussite</Text>
						</View>
					</View>

					{completedProjects.length > 0 ? (
						completedProjects.map((projectUser) => (
							<View key={projectUser.id} style={styles.projectItem}>
								<View style={styles.projectHeader}>
									<Text style={styles.projectName}>
										{projectUser.project?.name || "Projet inconnu"}
									</Text>
									<View
										style={[
											styles.statusBadge,
											{
												backgroundColor: projectUser["validated?"]
													? "#4CAF50"
													: "#F44336",
											},
										]}
									>
										<Text style={styles.statusText}>
											{projectUser["validated?"] ? "Réussi" : "Échoué"}
										</Text>
									</View>
								</View>

								{projectUser.final_mark !== null && (
									<Text style={styles.projectMark}>
										Note: {projectUser.final_mark}/100
									</Text>
								)}

								<Text style={styles.projectDate}>
									Terminé le:{" "}
									{new Date(projectUser.updated_at).toLocaleDateString("fr-FR")}
								</Text>
							</View>
						))
					) : (
						<Text style={styles.noDataText}>Aucun projet terminé</Text>
					)}
				</View>
			</ScrollView>
		</View>
	);
};

export default Projects;

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "transparent",
	},
	header: {
		padding: 20,
		paddingTop: 40,
		borderBottomLeftRadius: 20,
		borderBottomRightRadius: 20,
	},
	title: {
		fontSize: 28,
		fontWeight: "bold",
		color: "#fff",
		textAlign: "center",
		marginBottom: 5,
	},
	subtitle: {
		fontSize: 16,
		color: "#ccc",
		textAlign: "center",
	},
	section: {
		padding: 20,
		marginBottom: 20,
	},
	sectionTitle: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#fff",
		marginBottom: 10,
	},
	sectionSubtitle: {
		fontSize: 16,
		color: "#ccc",
		marginBottom: 20,
	},
	skillItem: {
		backgroundColor: "rgba(255,255,255,0.1)",
		padding: 15,
		borderRadius: 10,
		marginBottom: 15,
	},
	skillHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 10,
	},
	skillName: {
		fontSize: 16,
		fontWeight: "600",
		color: "#fff",
		flex: 1,
	},
	skillLevel: {
		fontSize: 14,
		color: "#4CAF50",
		fontWeight: "600",
	},
	progressBar: {
		height: 6,
		backgroundColor: "rgba(255,255,255,0.2)",
		borderRadius: 3,
		overflow: "hidden",
	},
	progressFill: {
		height: "100%",
		backgroundColor: "#4CAF50",
		borderRadius: 3,
	},
	statsContainer: {
		flexDirection: "row",
		justifyContent: "space-around",
		marginBottom: 20,
	},
	statItem: {
		alignItems: "center",
		backgroundColor: "rgba(255,255,255,0.1)",
		padding: 15,
		borderRadius: 10,
		minWidth: 80,
	},
	statNumber: {
		fontSize: 24,
		fontWeight: "bold",
		color: "#4CAF50",
	},
	statLabel: {
		fontSize: 12,
		color: "#ccc",
		marginTop: 5,
	},
	projectItem: {
		backgroundColor: "rgba(255,255,255,0.1)",
		padding: 15,
		borderRadius: 10,
		marginBottom: 15,
	},
	projectHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 10,
	},
	projectName: {
		fontSize: 16,
		fontWeight: "600",
		color: "#fff",
		flex: 1,
		marginRight: 10,
	},
	statusBadge: {
		paddingHorizontal: 10,
		paddingVertical: 5,
		borderRadius: 15,
	},
	statusText: {
		color: "#fff",
		fontSize: 12,
		fontWeight: "600",
	},
	projectMark: {
		fontSize: 14,
		color: "#4CAF50",
		marginBottom: 5,
	},
	projectDate: {
		fontSize: 12,
		color: "#ccc",
	},
	noDataText: {
		textAlign: "center",
		color: "#ccc",
		fontStyle: "italic",
		marginTop: 20,
	},
	errorText: {
		textAlign: "center",
		color: "#F44336",
		fontSize: 16,
		marginTop: 50,
	},
	loadingText: {
		textAlign: "center",
		color: "#ccc",
		fontSize: 16,
		marginTop: 50,
	},
});
