import {
  View,
  TextInput,
  StyleSheet,
  Button,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../authContext';
import { useState } from 'react';

const LoginScreen = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const authCtx = useAuth();

  const submithandler = () => {
    authCtx.login(username, password);
  };

  const setCredentials = (user, pass) => {
    setUsername(user);
    setPassword(pass);
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={username}
        style={styles.input}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor={'black'}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        value={password}
        placeholder="Password"
        secureTextEntry
        placeholderTextColor={'black'}
        onChangeText={setPassword}
      />
      {authCtx.isLoading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <Button title="Login" onPress={submithandler} />
      )}
      <View style={styles.quickLoginContainer}>
        <Button title="jem9 / 1234" onPress={() => setCredentials('jem9', '1234')} />
        <Button title="jos1 / Password3604" onPress={() => setCredentials('jos1', 'Password3604')} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  input: {
    height: 40,
    width: '80%',
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
    color: 'black',
  },
  quickLoginContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '80%',
    marginTop: 20,
  },
});

export default LoginScreen;