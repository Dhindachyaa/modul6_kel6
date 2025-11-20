// app/src/screens/LoginScreen.js (File BARU)
import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';

export function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { signIn, loading, user, signOut } = useAuth();

    const handleLogin = async () => {
        setError('');
        try {
            await signIn(email, password);
        } catch (err) {
            setError(err.message || 'Login gagal.');
        }
    };

    if (user) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Anda sudah login sebagai {user.email}</Text>
          <Button title="Logout" onPress={signOut} color="#dc2626" />
        </View>
      )
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Silakan Login untuk Akses Control</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TextInput
                style={styles.input}
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />
            {loading ? (
                <ActivityIndicator size="large" color="#2563eb" />
            ) : (
                <Button title="Sign In" onPress={handleLogin} color="#2563eb" />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { padding: 20, alignItems: 'center' },
    title: { fontSize: 18, marginBottom: 20, fontWeight: 'bold' },
    input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 15, width: '80%', borderRadius: 5 },
    error: { color: 'red', marginBottom: 10 },
});