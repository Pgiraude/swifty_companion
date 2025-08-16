import { useAuth } from "@/context/AuthContext";
import LButton, { LButtonVariant } from "@/design-system/LButton";
import { useUserInfo } from "@/hooks/useUserInfo";
import { LinearGradient } from "expo-linear-gradient";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";

const Profile = () => {
	const { logout } = useAuth();
	const { user, loading, error } = useUserInfo();

	if (loading) {
		return (
			<View style={styles.container}>
				<Text style={styles.loadingText}>Chargement...</Text>
			</View>
		);
	}

	if (error) {
		return (
			<View style={styles.container}>
				<Text style={styles.errorText}>{error}</Text>
			</View>
		);
	}

	if (!user) {
		return (
			<View style={styles.container}>
				<Text style={styles.errorText}>Aucune donnée utilisateur</Text>
			</View>
		);
	}

	const activeCursus =
		user.cursus_users?.find((cursus: any) => !cursus.end_at) ||
		user.cursus_users?.[0];

	return (
		<View style={styles.container}>
			<ScrollView>
				<LinearGradient
					colors={["rgba(0,0,0,0.8)", "rgba(0,0,0,0.6)"]}
					style={styles.header}
				>
					<View style={styles.profileHeader}>
						<Image source={{ uri: user.image }} style={styles.profileImage} />
						<View style={styles.profileInfo}>
							<Text style={styles.displayName}>{user.displayname}</Text>
							<Text style={styles.login}>@{user.login}</Text>
							<Text style={styles.level}>
								Niveau {activeCursus?.level?.toFixed(2) || "0"}
							</Text>
						</View>
					</View>
				</LinearGradient>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Informations</Text>
					<View style={styles.infoItem}>
						<Text style={styles.infoLabel}>Email:</Text>
						<Text style={styles.infoValue}>{user.email}</Text>
					</View>
					<View style={styles.infoItem}>
						<Text style={styles.infoLabel}>Points de correction:</Text>
						<Text style={styles.infoValue}>{user.correction_point}</Text>
					</View>
					<View style={styles.infoItem}>
						<Text style={styles.infoLabel}>Wallet:</Text>
						<Text style={styles.infoValue}>{user.wallet}</Text>
					</View>
					{activeCursus && (
						<View style={styles.infoItem}>
							<Text style={styles.infoLabel}>Grade:</Text>
							<Text style={styles.infoValue}>{activeCursus.grade}</Text>
						</View>
					)}
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Actions</Text>
					<LButton onPress={logout} variant={LButtonVariant.DELETE}>
						Se déconnecter
					</LButton>
				</View>
			</ScrollView>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 20,
		justifyContent: "center",
	},
	header: {
		padding: 20,
		borderRadius: 20,
	},
	profileHeader: {
		flexDirection: "row",
		alignItems: "center",
	},
	profileImage: {
		width: 80,
		height: 80,
		borderRadius: 40,
		marginRight: 15,
	},
	profileInfo: {
		flex: 1,
	},
	displayName: {
		color: "#fff",
		fontSize: 24,
		fontWeight: "bold",
	},
	login: {
		color: "#888",
		fontSize: 18,
	},
	level: {
		color: "#007bff",
		fontSize: 16,
		marginTop: 5,
	},
	section: {
		padding: 20,
	},
	sectionTitle: {
		color: "#fff",
		fontSize: 20,
		fontWeight: "bold",
		marginBottom: 15,
	},
	infoItem: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 10,
	},
	infoLabel: {
		color: "#888",
		fontSize: 16,
	},
	infoValue: {
		color: "#fff",
		fontSize: 16,
		fontWeight: "bold",
	},
	buttonContainer: {
		marginTop: 20,
	},
	errorText: {
		color: "#fff",
		fontSize: 18,
		textAlign: "center",
		padding: 20,
	},
	loadingText: {
		color: "#fff",
		fontSize: 18,
		textAlign: "center",
		padding: 20,
	},
});

export default Profile;
