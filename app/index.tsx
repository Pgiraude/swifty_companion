import { useAuth } from "@/context/AuthContext";
import LButton, { LButtonVariant } from "@/design-system/LButton";
import { StyleSheet, Text, View } from "react-native";

export default function Home() {
	const { login } = useAuth();

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Swifty Companion</Text>
			<Text style={styles.subtitle}>Connectez-vous avec votre compte 42</Text>
			<LButton onPress={login} variant={LButtonVariant.GOOGLE}>
				Se connecter avec 42
			</LButton>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		gap: 10,
	},
	title: {
		color: "#fff",
		fontSize: 40,
		textAlign: "center",
	},
	subtitle: {
		color: "#fff",
		fontSize: 20,
		textAlign: "center",
	},
	loginButton: {
		width: 200,
		marginTop: 20,
		alignItems: "center",
		justifyContent: "center",
	},
});
