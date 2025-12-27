import React from 'react';
import './EventCard.css';

interface TicketType {
  price: number;
  available: number;
}

interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  image: string;
  tickets: {
    gold?: TicketType;
    silver?: TicketType;
    platinum?: TicketType;
  };
}

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

const EventCard: React.FC<EventCardProps> = ({ event, onBook }) => {
  const allSoldOut = 
    (!event.tickets.gold || event.tickets.gold.available === 0) &&
    (!event.tickets.silver || event.tickets.silver.available === 0) &&
    (!event.tickets.platinum || event.tickets.platinum.available === 0);

  return (
    <div className="event-card">
      <div className="event-image">
        <img src={event.image} alt={event.title} />
        <span className="category-badge">{event.category}</span>
      </div>

      <div className="event-content">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-description">{event.description}</p>

        <div className="event-details">
          <div className="detail-item">
            <span className="icon">📅</span>
            <span>{new Date(event.date).toLocaleDateString()}</span>
          </div>
          <div className="detail-item">
            <span className="icon">📍</span>
            <span>{event.location}</span>
          </div>
        </div>

        <div className="ticket-types">
          {event.tickets.platinum && (
            <div className="ticket-option platinum">
              <div className="ticket-label">💎 Platinum</div>
              <div className="ticket-price">${event.tickets.platinum.price}</div>
              <div className={`ticket-availability ${event.tickets.platinum.available === 0 ? 'sold-out' : ''}`}>
                {event.tickets.platinum.available === 0 ? 'Sold Out' : `${event.tickets.platinum.available} left`}
              </div>
            </div>
          )}
          {event.tickets.gold && (
            <div className="ticket-option gold">
              <div className="ticket-label">🥇 Gold</div>
              <div className="ticket-price">${event.tickets.gold.price}</div>
              <div className={`ticket-availability ${event.tickets.gold.available === 0 ? 'sold-out' : ''}`}>
                {event.tickets.gold.available === 0 ? 'Sold Out' : `${event.tickets.gold.available} left`}
              </div>
            </div>
          )}
          {event.tickets.silver && (
            <div className="ticket-option silver">
              <div className="ticket-label">🥈 Silver</div>
              <div className="ticket-price">${event.tickets.silver.price}</div>
              <div className={`ticket-availability ${event.tickets.silver.available === 0 ? 'sold-out' : ''}`}>
                {event.tickets.silver.available === 0 ? 'Sold Out' : `${event.tickets.silver.available} left`}
              </div>
            </div>
          )}
        </div>

        <button
          className={`book-btn ${allSoldOut ? 'disabled' : ''}`}
          onClick={() => onBook(event)}
          disabled={allSoldOut}
        >
          {allSoldOut ? 'Sold Out' : 'Book Now'}
        </button>
      </div>
    </div>
  );
};

export default EventCard;
