import React, { useState } from 'react';
import './MyBookings.css';

interface Booking {
  id: number;
  eventId: number;
  email: string;
  tickets: number;
  totalPrice: number;
  bookingDate: string;
  eventTitle: string;
  eventDate: string;
  status: string;
}

interface MyBookingsProps {
  onClose: () => void;
}

const MyBookings: React.FC<MyBookingsProps> = ({ onClose }) => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/bookings?email=${encodeURIComponent(email)}`
      );

      if (!response.ok) throw new Error('Failed to fetch bookings');

      const data = await response.json();
      // Map backend 'bookingId' to 'id' and 'quantity' to 'tickets' for frontend compatibility
      const mapped = data.map((b: any) => ({
        ...b,
        id: b.bookingId,
        tickets: b.quantity
      }));
      setBookings(mapped);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: number) => {
    // eslint-disable-next-line no-restricted-globals
    if (!confirm('Are you sure you want to cancel this booking?')) return;

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/bookings/${bookingId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Canceled' })
        }
      );

      if (!response.ok) throw new Error('Failed to cancel booking');

      setBookings(bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'Canceled' } : b
      ));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  };

  return (
    <div className="my-bookings-overlay" onClick={onClose}>
      <div className="my-bookings-modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>
        <h2>My Bookings</h2>

        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <p>Enter your email to see your bookings:</p>
            <div className="form-group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                required
              />
            </div>
            {error && <div className="error-message">{error}</div>}
            <button type="submit" disabled={loading}>
              {loading ? 'Loading...' : 'View My Bookings'}
            </button>
          </form>
        ) : (
          <>
            {error && <div className="error-message">{error}</div>}
            {bookings.length > 0 ? (
              <div className="bookings-list">
                {bookings.map((booking) => (
                  <div key={booking.id} className="booking-item">
                    <div className="booking-header">
                      <h3>{booking.eventTitle}</h3>
                      <span className={`status ${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </div>
                    <div className="booking-details">
                      <p>
                        <strong>Date:</strong> {new Date(booking.eventDate).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Tickets:</strong> {booking.tickets}
                      </p>
                      <p>
                        <strong>Total Price:</strong> ${booking.totalPrice}
                      </p>
                    </div>
                    {booking.status === 'Confirmed' && (
                      <button
                        className="cancel-btn"
                        onClick={() => handleCancel(booking.id)}
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-bookings">No bookings found for this email.</p>
            )}
            <button
              className="back-btn"
              onClick={() => {
                setSubmitted(false);
                setEmail('');
                setBookings([]);
              }}
            >
              Back
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
