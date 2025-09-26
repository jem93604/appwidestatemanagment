import React, { useLayoutEffect, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useAuth } from '../../authContext';
import TodoCard from '../components/TodoCard';
import AuthService from '../../services/authServices';

const status_options = ['Pending', 'Confirmed', 'Canceled'];

const DashboardScreen = ({ navigation }) => {
  const { logout } = useAuth();
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completionStatus, setCompletionStatus] = useState(status_options[0]);

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await AuthService.authenticatedRequest(
          `${AuthService.baseURL}/tasks/`
        );
        if (response.ok) {
          const data = await response.json();
          setTodos(data);
        } else {
          console.error('Failed to fetch todos');
        }
      } catch (error) {
        console.error('Error fetching todos:', error);
      }
    };

    fetchTodos();
  }, []);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => <Button onPress={logout} title="Logout" />,
    });
  }, [navigation, logout]);

  const handleAddTodo = async () => {
    if (title.trim() === '') return;

    try {
      const response = await AuthService.authenticatedRequest(
        `${AuthService.baseURL}/tasks/`,
        {
          method: 'POST',
          body: JSON.stringify({
            title,
            description,
            completion_status: completionStatus,
          }),
        }
      );

      if (response.ok) {
        const newTodo = await response.json();
        setTodos([...todos, newTodo]);
        setTitle('');
        setDescription('');
        setCompletionStatus(status_options[0]);
      } else {
        console.error('Failed to add todo');
      }
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  };

  const handleStatusChange = async (todoId, newStatus) => {
    try {
      const response = await AuthService.authenticatedRequest(
        `${AuthService.baseURL}/tasks/${todoId}/`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            completion_status: newStatus,
          }),
        }
      );

      if (response.ok) {
        setTodos(
          todos.map((todo) =>
            todo.id === todoId ? { ...todo, completion_status: newStatus } : todo
          )
        );
      } else {
        console.error('Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    try {
      const response = await AuthService.authenticatedRequest(
        `${AuthService.baseURL}/tasks/${todoId}/`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        setTodos(todos.filter((todo) => todo.id !== todoId));
      } else {
        console.error('Failed to delete todo');
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Title"
          value={title}
          onChangeText={setTitle}
          placeholderTextColor={'gray'}
        />
        <TextInput
          style={styles.input}
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          placeholderTextColor={'gray'}
        />
        <View style={styles.statusSelector}>
          {status_options.map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.statusButton,
                completionStatus === status && styles.selectedStatus,
              ]}
              onPress={() => setCompletionStatus(status)}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  completionStatus === status && styles.selectedStatusText,
                ]}
              >
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Button title="Add Todo" onPress={handleAddTodo} />
      </View>
      <FlatList
        data={todos}
        renderItem={({ item }) => (
          <TodoCard
            todo={item}
            onStatusChange={handleStatusChange}
            onDelete={handleDeleteTodo}
          />
        )}
        keyExtractor={(item) => item.id}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  formContainer: {
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  statusSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
  },
  statusButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: 'gray',
    borderRadius: 5,
  },
  selectedStatus: {
    backgroundColor: 'blue',
  },
  statusButtonText: {
    color: 'black',
  },
  selectedStatusText: {
    color: 'white',
  },
  list: {
    flex: 1,
  },
});

export default DashboardScreen;