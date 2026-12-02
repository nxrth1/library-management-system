import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SpaceBookingPage() {
  const [space, setSpace] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (startTime >= endTime) {
      setError('End time must be later than start time.');
      return;
    }
    setLoading(true);
    try {
      const token =
        localStorage.getItem('token') || localStorage.getItem('access_token');
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ space, date, startTime, endTime }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Booking could not be submitted.');
      }
      setSuccess('Your space booking has been submitted.');
      setSpace('');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (requestError) {
      setError(requestError.message || 'Unable to submit your booking.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="booking-page">
      <form className="booking-form" onSubmit={handleSubmit}>
        <span className="eyebrow">RESERVE A QUIET SPACE</span>
        <h1>Book a space</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        {success && <p className="form-success" role="status">{success}</p>}
        <label htmlFor="booking-space">Space</label>
        <select id="booking-space" value={space} onChange={(event) => setSpace(event.target.value)} required>
          <option value="">Select a space</option>
          <option value="quiet-room">Quiet Reading Room</option>
          <option value="study-room-a">Study Room A</option>
          <option value="study-room-b">Study Room B</option>
          <option value="collaboration-space">Collaboration Space</option>
        </select>
        <label htmlFor="booking-date">Date</label>
        <input id="booking-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
        <div className="booking-time-row">
          <div>
            <label htmlFor="booking-start">Start time</label>
            <input id="booking-start" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} required />
          </div>
          <div>
            <label htmlFor="booking-end">End time</label>
            <input id="booking-end" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} required />
          </div>
        </div>
        <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit booking'}</button>
      </form>
    </section>
  );
}
