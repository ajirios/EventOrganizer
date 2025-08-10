import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function EventForm({ navigation, route }) {
  const user = auth.currentUser;
  const { eventId, mode } = route.params || {};
  const isEdit = mode === 'edit' || !!eventId;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    if (eventId) loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    try {
      const snap = await getDoc(doc(db, 'events', eventId));
      if (!snap.exists()) {
        Alert.alert('Not found', 'Event not found');
        return;
      }
      const data = snap.data();
      setTitle(data.title || '');
      setDescription(data.description || '');
      setLocation(data.location || '');
      setDate(data.date ? data.date.toDate() : new Date());
    } catch (err) { Alert.alert('Load failed', err.message); }
  };

  const validate = () => {
    if (!title.trim()) { Alert.alert('Validation', 'Title is required'); return false; }
    if (!location.trim()) { Alert.alert('Validation', 'Location is required'); return false; }
    if (!date) { Alert.alert('Validation', 'Date is required'); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      if (eventId) {
        // update
        await updateDoc(doc(db, 'events', eventId), {
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          date: date,
        });
        Alert.alert('Saved', 'Event updated');
      } else {
        await addDoc(collection(db, 'events'), {
          title: title.trim(),
          description: description.trim(),
          location: location.trim(),
          date: date,
          ownerId: user.uid,
          ownerEmail: user.email,
          createdAt: serverTimestamp()
        });
        Alert.alert('Created', 'Event created');
      }
      navigation.goBack();
    } catch (err) { Alert.alert('Save failed', err.message); }
  };

  return (
    <View style={{ padding: 16 }}>
      <Text>Title</Text>
      <TextInput value={title} onChangeText={setTitle} style={{ borderWidth: 1, padding: 8, marginBottom: 12 }} />

      <Text>Location</Text>
      <TextInput value={location} onChangeText={setLocation} style={{ borderWidth: 1, padding: 8, marginBottom: 12 }} />

      <Text>Description</Text>
      <TextInput value={description} onChangeText={setDescription} multiline style={{ borderWidth: 1, padding: 8, marginBottom: 12, minHeight: 80 }} />

      <Text>Date & Time</Text>
      <Button title={date ? date.toString() : 'Pick date'} onPress={() => setShowPicker(true)} />
      {showPicker && (
        <DateTimePicker value={date || new Date()} mode="datetime" display="default" onChange={(e, d) => { setShowPicker(false); if (d) setDate(d); }} />
      )}

      <View style={{ height: 12 }} />
      <Button title={eventId ? 'Update Event' : 'Create Event'} onPress={handleSave} />
    </View>
  );
}
