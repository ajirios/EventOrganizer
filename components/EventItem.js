import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { format } from 'date-fns';

export default function EventItem({ item, onPress, onEdit, onDelete, isOwner, onToggleFav, isFav }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text>{item.ownerEmail ? item.ownerEmail : ''}</Text>
      </View>

      <Text style={styles.date}>{item.date ? format(item.date.toDate(), 'PPpp') : ''}</Text>
      <Text numberOfLines={2}>{item.location}</Text>
      <Text numberOfLines={3} style={{ marginTop: 6 }}>{item.description}</Text>

      <View style={styles.row}>
        <TouchableOpacity onPress={onToggleFav} style={styles.actionBtn}>
          <Text>{isFav ? '★ Favourite' : '☆ Add'}</Text>
        </TouchableOpacity>

        {isOwner && (
          <>
            <TouchableOpacity onPress={onEdit} style={styles.actionBtn}>
              <Text>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={[styles.actionBtn, { backgroundColor: '#ffdede' }]}>
              <Text>Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    margin: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fff'
  },
  title: { fontSize: 16, fontWeight: 'bold' },
  date: { color: '#666', marginTop: 4 },
  row: { flexDirection: 'row', marginTop: 10, alignItems: 'center' },
  actionBtn: { padding: 8, marginRight: 10, borderRadius: 6, borderWidth: 1, borderColor: '#ccc' }
});