import React, { useState, useEffect } from 'react';
import EventCard from './EventCard';
import BookingModal from './BookingModal';
import './EventList.css';

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  image: string;
  tickets: {
    gold?: { price: number; available: number };
    silver?: { price: number; available: number };
    platinum?: { price: number; available: number };
  };
}

interface Booking {
  eventId: number;
  ticketType: string;
  quantity: number;
  email: string;
  paymentMethod: string;
}

interface EventListProps {
  selectedCategory?: string | null;
}

const EventList: React.FC<EventListProps> = ({ selectedCategory }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  const filteredEvents = selectedCategory
    ? events.filter(event => event.category === selectedCategory)
    : events;

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/events`);
      console.log('Fetch response:', response);
      if (!response.ok) throw new Error('Failed to fetch events');
      const data = await response.json();
      console.log('Fetch data:', data);

      setEvents(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (booking: Booking) => {
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking),
      });

      if (!response.ok) throw new Error('Booking failed');

      setShowModal(false);
      setSelectedEvent(null);
      await fetchEvents();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Booking failed');
    }
  };

  return (
    <div className="event-list-container">
      {loading && <div className="loading">⏳ Loading events...</div>}
      {error && <div className="error">❌ Error: {error}</div>}
      {!loading && !error && (
        <>
          <h2 className="events-heading">🎭 {selectedCategory ? selectedCategory : 'Upcoming Events'}</h2>
          <div className="event-list">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onBook={(event) => {
                    setSelectedEvent(event);
                    setShowModal(true);
                  }}
                />
              ))
            ) : (
              <p style={{ textAlign: 'center', fontSize: '18px', color: '#999' }}>No events available</p>
            )}
          </div>
        </>
      )}

      {showModal && selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => {
            setShowModal(false);
            setSelectedEvent(null);
          }}
          onBook={handleBooking}
        />
      )}
    </div>
  );
};

export default EventList;
