import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      const token = data.access_token || data.token || data.jwt;
      if (!token) throw new Error('The API did not return a registration token.');
      localStorage.setItem('token', token);
      localStorage.setItem('access_token', token);
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Unable to register.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <span className="eyebrow">JOIN THE COLLECTION</span>
        <h1>Create account</h1>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label htmlFor="register-email">Email</label>
        <input id="register-email" name="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="register-password">Password</label>
        <input id="register-password" name="password" type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
        <button type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Register'}</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </section>
  );
}
