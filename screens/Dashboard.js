import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, Text, Button, FlatList, Alert } from 'react-native';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  where,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  writeBatch,
  deleteDoc,
  getDocs
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import EventItem from '../components/EventItem';
import { signOut } from 'firebase/auth';

export default function Dashboard({ navigation }) {
  const user = auth.currentUser;
  const [allEvents, setAllEvents] = useState([]);
  const [userEvents, setUserEvents] = useState([]);
  const [userDoc, setUserDoc] = useState(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row' }}>
          <Button title="Favourites" onPress={() => navigation.navigate('Favourites')} />
          <Button title="Create" onPress={() => navigation.navigate('EventForm')} />
          <Button title="Logout" onPress={handleLogout} />
        </View>
      ),
    });
  }, [navigation]);

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
    const unsubAll = onSnapshot(q, (snap) => {
      const arr = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllEvents(arr);
    });

    const qUser = query(collection(db, 'events'), where('ownerId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubUser = onSnapshot(qUser, (snap) => {
      const arr = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setUserEvents(arr);
    });

    // listen to user document for favorites
    const userRef = doc(db, 'users', user.uid);
    const unsubUserDoc = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) setUserDoc({ id: docSnap.id, ...docSnap.data() });
    });

    return () => { unsubAll(); unsubUser(); unsubUserDoc(); };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const isFav = (eventId) => {
    return userDoc && userDoc.favorites && userDoc.favorites.includes(eventId);
  };

  const toggleFavorite = async (eventId) => {
    const userRef = doc(db, 'users', user.uid);
    try {
      if (isFav(eventId)) {
        await updateDoc(userRef, { favorites: arrayRemove(eventId) });
      } else {
        await updateDoc(userRef, { favorites: arrayUnion(eventId) });
      }
    } catch (err) { Alert.alert('Error', err.message); }
  };

  const handleDelete = (item) => {
    Alert.alert('Confirm', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteEvent(item.id) }
    ]);
  };

  const deleteEvent = async (eventId) => {
    try {
      // delete event doc
      await deleteDoc(doc(db, 'events', eventId));

      // remove from any user favorites that contain it (small scale approach)
      const usersSnap = await getDocs(collection(db, 'users'));
      const batch = writeBatch(db);
      usersSnap.forEach(u => {
        const data = u.data();
        if (data.favorites && data.favorites.includes(eventId)) {
          batch.update(doc(db, 'users', u.id), { favorites: arrayRemove(eventId) });
        }
      });
      await batch.commit();
    } catch (err) { Alert.alert('Delete failed', err.message); }
  };

  const renderEvent = ({ item }) => (
    <EventItem
      item={item}
      isOwner={item.ownerId === user.uid}
      isFav={isFav(item.id)}
      onPress={() => navigation.navigate('EventForm', { eventId: item.id, mode: 'view' })}
      onEdit={() => navigation.navigate('EventForm', { eventId: item.id, mode: 'edit' })}
      onDelete={() => handleDelete(item)}
      onToggleFav={() => toggleFavorite(item.id)}
    />
  );

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ margin: 8, fontWeight: 'bold' }}>Your Events</Text>
      {userEvents.length === 0 && <Text style={{ marginLeft: 8 }}>You have no events yet.</Text>}
      <FlatList data={userEvents} keyExtractor={i => i.id} renderItem={renderEvent} />

      <Text style={{ margin: 8, fontWeight: 'bold' }}>All Events</Text>
      <FlatList data={allEvents} keyExtractor={i => i.id} renderItem={renderEvent} />
    </View>
  );
}
