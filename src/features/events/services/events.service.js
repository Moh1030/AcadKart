import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  setDoc,
  arrayUnion,
  arrayRemove,
  query,
} from 'firebase/firestore';
import { db } from '@/config/firebase';


/**
 * Subscribes to all events in Firestore.
 * @param {function} callback
 */
export function subscribeToEvents(callback) {
  const q = query(collection(db, 'events'));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({
      ...d.data(),
      id: d.id,
    }));
    // Sort by date (soonest first)
    list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    callback(list);
  });
}

/**
 * Adds an attendee (RSVP) to an event.
 * @param {string} eventId
 * @param {string} userId
 */
export async function addAttendeeToEvent(eventId, userId) {
  const eventRef = doc(db, 'events', eventId);
  await updateDoc(eventRef, {
    attendees: arrayUnion(userId),
  });
}

/**
 * Removes an attendee (RSVP) from an event.
 * @param {string} eventId
 * @param {string} userId
 */
export async function removeAttendeeFromEvent(eventId, userId) {
  const eventRef = doc(db, 'events', eventId);
  await updateDoc(eventRef, {
    attendees: arrayRemove(userId),
  });
}

/**
 * Creates an RSVP notification.
 * @param {string} createdBy
 * @param {string} eventTitle
 * @param {string} userName
 */
export async function sendRsvpNotification(createdBy, eventTitle, userName, eventId, fromUserId) {
  try {
    await setDoc(doc(db, 'notifications', `rsvp_${eventId}_${fromUserId}`), {
      userId: createdBy,
      fromUserId,
      type: 'rsvp',
      title: 'New RSVP',
      body: `${userName} is attending your event: ${eventTitle}`.slice(0, 200),
      read: false,
      createdAt: Date.now(),
    });
  } catch (e) {
    // A second RSVP after cancelling is expected to be rejected by rules
    console.warn('RSVP notification failed (may be duplicate):', e);
  }
}

/**
 * Creates a new event in Firestore.
 * @param {object} eventData
 */
export async function addEvent(eventData) {
  await addDoc(collection(db, 'events'), eventData);
}
