import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function Navbar() {
  const { readingList } = useReadingList();
  const token =
    localStorage.getItem('token') || localStorage.getItem('access_token');

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Stacks home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>stacks<span className="brand-period">.</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link to="/">Collection</Link>
        <Link to="/booking">Space booking</Link>
        <Link className="reading-list-link" to="/reading-list">
          Reading list <span className="reading-count">{readingList.length}</span>
        </Link>
        {token ? (
          <Link to="/login">Account</Link>
        ) : (
          <Link to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}
