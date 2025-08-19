import { useAuth } from "@/context/AuthContext";
import { useSafeNavigation } from "@/hooks/useSafeNavigation";
import { Auth42Service } from "@/services/42AuthService";
import { useEffect } from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";

export default function AuthCallback() {
	const { safeNavigate } = useSafeNavigation();
	const { setTokens } = useAuth();

	useEffect(() => {
		if (Platform.OS !== "web") {
			console.log("📱 Route de callback appelée sur mobile");
			return;
		}

		const handleAuth = async () => {
			const urlParams = new URLSearchParams(window.location.search);
			const code = urlParams.get("code");

			if (code) {
				try {
					console.log("Code reçu sur le web");
					const result = await Auth42Service.exchangeCodeForToken(code);

					if (result?.access_token) {
						const authTokens = {
							access_token: result.access_token,
							refresh_token: result.refresh_token || "",
							expires_in: result.expires_in,
							created_at: Date.now(),
						};

						setTokens(authTokens);
						console.log("✅ Authentification web terminée avec succès");

						safeNavigate("/(protected)/profile");
					} else {
						console.error("Échec de l'échange du code");
						safeNavigate("/");
					}
				} catch (error) {
					console.error("Erreur lors de l'authentification:", error);
					safeNavigate("/");
				}
			} else {
				console.error("Aucun code reçu sur le web");
				safeNavigate("/");
			}
		};

		handleAuth();
	}, [safeNavigate, setTokens]);

	return (
		<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
			<ActivityIndicator size="large" color="#0000ff" />
			<Text>Authentification en cours...</Text>
		</View>
	);
}
