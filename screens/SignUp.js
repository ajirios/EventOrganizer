import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function SignUp({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const validate = () => {
    if (!email || !password || !confirm) {
      Alert.alert('Validation', 'Please fill all fields');
      return false;
    }
    const re = /^\S+@\S+\.\S+$/;
    if (!re.test(email)) {
      Alert.alert('Validation', 'Please enter a valid email');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Validation', 'Password must be at least 6 characters');
      return false;
    }
    if (password !== confirm) {
      Alert.alert('Validation', 'Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSignUp = async () => {
    if (!validate()) return;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      // create a user document with empty favorites
      await setDoc(doc(db, 'users', cred.user.uid), { email: email.trim(), favorites: [] });
    } catch (err) {
      Alert.alert('Sign Up Failed', err.message);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Email</Text>
      <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={{ borderWidth: 1, padding: 8, marginBottom: 12 }} />

      <Text>Password</Text>
      <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 8, marginBottom: 12 }} />

      <Text>Confirm Password</Text>
      <TextInput value={confirm} onChangeText={setConfirm} secureTextEntry style={{ borderWidth: 1, padding: 8, marginBottom: 12 }} />

      <Button title="Create account" onPress={handleSignUp} />
      <View style={{ height: 12 }} />
      <Button title="Have an account? Sign in" onPress={() => navigation.navigate('SignIn')} />
    </View>
  );
}