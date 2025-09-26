import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';

const TodoCard = ({ todo, onStatusChange, onDelete }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{todo.title}</Text>
      <Text>{todo.description}</Text>
      <Text style={styles.status}>{todo.completion_status}</Text>
      <View style={styles.buttonContainer}>
        <Button title="Pending" onPress={() => onStatusChange(todo.id, 'Pending')} />
        <Button title="Confirmed" onPress={() => onStatusChange(todo.id, 'Confirmed')} />
        <Button title="Canceled" onPress={() => onStatusChange(todo.id, 'Canceled')} />
      </View>
      <Button title="Delete" onPress={() => onDelete(todo.id)} color="red" />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    padding: 20,
    marginVertical: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  status: {
    marginTop: 10,
    fontStyle: 'italic',
    color: 'gray',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});

export default TodoCard;