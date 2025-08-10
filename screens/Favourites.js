import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Alert } from 'react-native';
import { doc, onSnapshot, getDoc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db, auth } from '../firebase';
import EventItem from '../components/EventItem';

export default function Favourites({ navigation }) {
  const user = auth.currentUser;
  const [userDoc, setUserDoc] = useState(null);
  const [favEvents, setFavEvents] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'users', user.uid), async (snap) => {
      if (!snap.exists()) return setUserDoc(null);
      const data = snap.data();
      setUserDoc({ id: snap.id, ...data });

      // load events for favorites
      if (data.favorites && data.favorites.length > 0) {
        const events = await Promise.all(
          data.favorites.map(async (id) => {
            const eSnap = await getDoc(doc(db, 'events', id));
            return eSnap.exists() ? { id: eSnap.id, ...eSnap.data() } : null;
          })
        );
        setFavEvents(events.filter(Boolean));
      } else {
        setFavEvents([]);
      }
    });

    return () => unsub();
  }, []);

  const confirmRemove = (eventId) => {
    Alert.alert('Confirm', 'Remove from favourites?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeFav(eventId) }
    ]);
  };

  const removeFav = async (eventId) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), { favorites: arrayRemove(eventId) });
    } catch (err) { Alert.alert('Error', err.message); }
  };

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ margin: 8, fontWeight: 'bold' }}>Favourite Events</Text>
      {favEvents.length === 0 && <Text style={{ margin: 8 }}>No favourites yet.</Text>}
      <FlatList data={favEvents} keyExtractor={i => i.id} renderItem={({ item }) => (
        <EventItem
          item={item}
          isOwner={item.ownerId === user.uid}
          isFav={true}
          onPress={() => navigation.navigate('EventForm', { eventId: item.id, mode: 'view' })}
          onEdit={() => navigation.navigate('EventForm', { eventId: item.id, mode: 'edit' })}
          onDelete={() => Alert.alert('You must remove favourite or owner delete from Dashboard')}
          onToggleFav={() => confirmRemove(item.id)}
        />
      )} />
    </View>
  );
}
