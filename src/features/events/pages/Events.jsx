import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Plus, User, Image as ImageIcon, CheckCircle, Users } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { PageHeader } from '@/components/layout/Breadcrumbs';
import { uploadImage } from '@/config/cloudinary';
import {
  subscribeToEvents,
  addAttendeeToEvent,
  removeAttendeeFromEvent,
  sendRsvpNotification,
  addEvent,
} from '@/features/events/services/events.service';
import LazyImage from '@/components/ui/LazyImage';

import { motion } from 'framer-motion';

function EventSkeleton() {
  return (
    <div className="card overflow-hidden flex flex-col h-full bg-white border border-gray-100 p-4 space-y-4">
      <div className="aspect-[16/9] w-full rounded-2xl bg-gray-200 animate-shimmer" />
      <div className="h-6 w-3/4 rounded-lg bg-gray-200 animate-shimmer" />
      <div className="h-4 w-5/6 rounded-lg bg-gray-200 animate-shimmer" />
      <div className="space-y-2 pt-2">
        <div className="h-4 w-1/2 rounded bg-gray-200 animate-shimmer" />
        <div className="h-4 w-1/2 rounded bg-gray-200 animate-shimmer" />
      </div>
    </div>
  );
}

export default function Events() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('browse');

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [organizedBy, setOrganizedBy] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Fetch events in real-time
  useEffect(() => {
    const unsubscribe = subscribeToEvents((list) => {
      setEvents(list);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRsvp = async (event) => {
    if (!user) {
      showToast('Please sign in to RSVP for events', 'error');
      return;
    }

    const isGoing = event.attendees.includes(user.id);

    try {
      if (isGoing) {
        await removeAttendeeFromEvent(event.id, user.id);
        showToast('RSVP cancelled', 'info');
      } else {
        await addAttendeeToEvent(event.id, user.id);
        if (event.createdBy !== user.id) {
          await sendRsvpNotification(event.createdBy, event.title, user.name, event.id, user.id);
        }
        showToast('You are RSVPed!', 'success');
      }
    } catch (e) {
      console.error(e);
      showToast('Action failed. Please try again.', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('You must be signed in to create an event.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80';
      if (imageFile) {
        showToast('Uploading poster image...', 'info');
        imageUrl = await uploadImage(imageFile);
      }

      const newEvent = {
        title,
        organizedBy,
        date,
        time,
        location,
        description,
        imageUrl,
        attendees: [user.id],
        createdBy: user.id,
        createdAt: Date.now(),
      };

      await addEvent(newEvent);
      showToast('Event created successfully!', 'success');
      
      // Reset Form
      setTitle('');
      setOrganizedBy('');
      setDate('');
      setTime('');
      setLocation('');
      setDescription('');
      setImageFile(null);
      setImagePreview(null);
      setActiveTab('browse');
    } catch (e) {
      console.error(e);
      showToast('Failed to create event. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-4xl mx-auto px-6 py-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8 text-left">
        <PageHeader title="Acadkart Events" subtitle="Connect with students through activities, workshops, and meets" />
        
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-8 text-left">
        <PageHeader title="Acadkart Events" subtitle="Connect with students through activities, workshops, and meets" />
        
        <div className="bg-slate-100 p-1 rounded-2xl flex gap-1 shrink-0 self-start sm:self-center">
          <button
            onClick={() => setActiveTab('browse')}
            className={`px-4 py-2 text-body-sm font-semibold rounded-xl transition-all ${
              activeTab === 'browse' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Browse Events
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 text-body-sm font-semibold rounded-xl transition-all ${
                activeTab === 'add' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Add Event
            </button>
          )}
        </div>
      </div>

      {activeTab === 'browse' ? (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <EventSkeleton />
            <EventSkeleton />
          </div>
        ) : events.length === 0 ? (
          <div className="card p-16 text-center bg-white border border-slate-200/80 rounded-2xl">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="font-display text-body-lg font-bold text-slate-900 mb-1">No events scheduled</h3>
            <p className="text-body-sm text-slate-500">Check back later or organize your own event!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((ev) => {
              const isGoing = user ? ev.attendees.includes(user.id) : false;
              return (
                <motion.div
                  key={ev.id}
                  whileHover={{ y: -4 }}
                  className="card bg-white border border-slate-200/80 rounded-2xl flex flex-col h-full hover:shadow-md transition-all text-left overflow-hidden"
                >
                  <div className="aspect-[16/9] bg-slate-50 relative overflow-hidden">
                    <LazyImage src={ev.imageUrl} alt={ev.title} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md border border-slate-200/80 px-3 py-1 rounded-full text-[11px] font-bold text-indigo-600">
                      {ev.organizedBy}
                    </div>
                  </div>
                  
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-xl font-bold text-slate-900 leading-tight mb-2">
                        {ev.title}
                      </h3>
                      <p className="text-body-sm text-slate-600 line-clamp-3 mb-6">
                        {ev.description}
                      </p>
                    </div>
                    
                    <div className="space-y-3 mb-6 pt-4 border-t border-slate-100 text-body-sm text-slate-600">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{ev.date}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span>{ev.time}</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-1.5 text-body-sm text-slate-500 font-medium">
                        <Users className="w-4 h-4 text-slate-400" />
                        <span>{ev.attendees.length} attending</span>
                      </div>
                      
                      <button
                        onClick={() => handleRsvp(ev)}
                        className={`flex items-center gap-1.5 px-4 py-2 text-body-sm font-semibold rounded-xl transition-all ${
                          isGoing 
                            ? 'bg-slate-100 text-slate-900 hover:bg-slate-200' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs'
                        }`}
                      >
                        {isGoing ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            Going
                          </>
                        ) : (
                          'RSVP'
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )
      ) : (
        <form onSubmit={handleSubmit} className="card p-8 bg-white border border-slate-200/80 rounded-2xl space-y-5 max-w-xl mx-auto text-left shadow-xs">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Organize Acadkart Event</h2>
          
          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Event Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Hackathon Prep Session"
              className="input-base"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Organized By *</label>
            <input
              value={organizedBy}
              onChange={(e) => setOrganizedBy(e.target.value)}
              placeholder="e.g. Coding Club, Student Senate"
              className="input-base"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-body-sm font-semibold text-slate-700">Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-base"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-body-sm font-semibold text-slate-700">Time *</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="input-base"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Location *</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Seminar Hall 3, Block 2"
              className="input-base"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detail what the event is about, guidelines, etc."
              rows={4}
              className="input-base resize-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-body-sm font-semibold text-slate-700">Event Poster Image</label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="event-image-upload"
              />
              <label
                htmlFor="event-image-upload"
                className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-600 hover:bg-slate-50/60 transition-all"
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="max-h-40 rounded-xl object-cover" />
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="text-body-sm font-semibold text-slate-700">Upload Image Poster</span>
                    <span className="text-[10px] text-slate-400 mt-1">JPG, PNG up to 5MB</span>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full disabled:opacity-50 mt-4 rounded-xl py-3"
          >
            {submitting ? 'Creating event...' : 'Publish Event'}
          </button>
        </form>
      )}
    </motion.div>
  );
}
