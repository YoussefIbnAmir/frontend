import React, { useState } from 'react';
import './BookingModal.css';

interface TicketType {
  price: number;
  available: number;
}

interface Event {
  id: number;
  title: string;
  tickets: Record<string, TicketType | undefined>;
}

interface BookingModalProps {
  event: Event;
  onClose: () => void;
  onBook: (booking: { eventId: number; ticketType: string; quantity: number; email: string; paymentMethod: string }) => void;
}

const BookingModal: React.FC<BookingModalProps> = ({ event, onClose, onBook }) => {
  const [selectedTicketType, setSelectedTicketType] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('cash');
  const [error, setError] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  const getSelectedTicket = (): TicketType | undefined => {
    if (!selectedTicketType) return undefined;
    return event.tickets[selectedTicketType as keyof typeof event.tickets];
  };

  const selectedTicket = getSelectedTicket();
  const totalPrice = selectedTicket ? quantity * selectedTicket.price : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return;
    }
    if (!selectedTicketType) {
      setError('Please select a ticket type');
      return;
    }
    if (quantity < 1 || !selectedTicket || quantity > selectedTicket.available) {
      setError(`Please select between 1 and ${selectedTicket?.available || 0} tickets`);
      return;
    }
    if (!paymentMethod) {
      setError('Please select a payment method');
      return;
    }

    // Validate credit card if selected
    if (paymentMethod === 'creditcard') {
      if (!cardHolder.trim()) {
        setError('Card holder name is required');
        return;
      }
      if (!cardNumber.trim() || cardNumber.replace(/\s/g, '').length !== 16) {
        setError('Please enter a valid 16-digit card number');
        return;
      }
      if (!expiryDate.trim() || !/^\d{2}\/\d{2}$/.test(expiryDate)) {
        setError('Please enter valid expiry date (MM/YY)');
        return;
      }
      if (!cvv.trim() || !/^\d{3,4}$/.test(cvv)) {
        setError('Please enter a valid CVV');
        return;
      }
    }

    onBook({
      eventId: event.id,
      ticketType: selectedTicketType,
      quantity,
      email,
      paymentMethod,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>×</button>

        <h2>Book Tickets for {event.title}</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Ticket Type</label>
            <div className="ticket-type-selector">
              {Object.entries(event.tickets).filter((entry): entry is [string, TicketType] => entry[1] !== undefined).map(([type, details]) => (
                <button
                  key={type}
                  type="button"
                  className={`ticket-type-btn ${type} ${selectedTicketType === type ? 'selected' : ''} ${details.available === 0 ? 'disabled' : ''}`}
                  onClick={() => setSelectedTicketType(type)}
                  disabled={details.available === 0}
                >
                  <div className="type-name">{type.charAt(0).toUpperCase() + type.slice(1)}</div>
                  <div className="type-price">${details.price}</div>
                  <div className="type-available">{details.available === 0 ? 'Sold Out' : `${details.available} left`}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              required
            />
            <small>We'll send your booking confirmation here</small>
          </div>

          <div className="form-group">
            <label>Payment Method</label>
            <div className="payment-method-selector">
              <button
                type="button"
                className={`payment-btn cash ${paymentMethod === 'cash' ? 'selected' : ''}`}
                onClick={() => setPaymentMethod('cash')}
              >
                💰 Cash
              </button>
              <button
                type="button"
                className={`payment-btn creditcard ${paymentMethod === 'creditcard' ? 'selected' : ''}`}
                onClick={() => setPaymentMethod('creditcard')}
              >
                💳 Credit Card
              </button>
            </div>
          </div>

          {paymentMethod === 'creditcard' && (
            <div className="credit-card-form">
              <h3>💳 Credit Card Details</h3>
              
              <div className="form-group">
                <label htmlFor="cardHolder">Card Holder Name</label>
                <input
                  id="cardHolder"
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cardNumber">Card Number</label>
                <input
                  id="cardNumber"
                  type="text"
                  value={cardNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, '');
                    if (value.length <= 16 && /^\d*$/.test(value)) {
                      const formatted = value.replace(/(\d{4})/g, '$1 ').trim();
                      setCardNumber(formatted);
                    }
                  }}
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="expiryDate">Expiry Date</label>
                  <input
                    id="expiryDate"
                    type="text"
                    value={expiryDate}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 4) {
                        if (value.length >= 2) {
                          setExpiryDate(value.slice(0, 2) + '/' + value.slice(2, 4));
                        } else {
                          setExpiryDate(value);
                        }
                      }
                    }}
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cvv">CVV</label>
                  <input
                    id="cvv"
                    type="password"
                    value={cvv}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 4) {
                        setCvv(value);
                      }
                    }}
                    placeholder="123"
                    maxLength={4}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="quantity">Number of Tickets</label>
            <div className="ticket-selector">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={!selectedTicket || selectedTicket.available === 0}
              >
                −
              </button>
              <input
                id="quantity"
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.min(Math.max(1, parseInt(e.target.value) || 1), selectedTicket?.available || 1))}
                min="1"
                max={selectedTicket?.available || 1}
              />
              <button
                type="button"
                onClick={() => setQuantity(Math.min(quantity + 1, selectedTicket?.available || 1))}
                disabled={!selectedTicket || quantity >= selectedTicket.available || selectedTicket.available === 0}
              >
                +
              </button>
            </div>
          </div>

          <div className="price-summary">
            <div className="summary-row">
              <span>Ticket Price:</span>
              <span>${selectedTicket?.price || 0}</span>
            </div>
            <div className="summary-row">
              <span>Quantity:</span>
              <span>{quantity}</span>
            </div>
            <div className="summary-row total">
              <span>Total Price:</span>
              <span>${totalPrice}</span>
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={!selectedTicketType || !email || quantity < 1}
          >
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
