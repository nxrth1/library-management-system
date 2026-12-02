import { Link, Route, Routes } from 'react-router-dom';
import BookDetail from './pages/BookDetail';
import HomePage from './pages/HomePage';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Stacks home">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>stacks<span className="brand-period">.</span></span>
        </Link>
        <span className="header-note">Your next chapter starts here</span>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <footer className="site-footer">A little more curiosity, every day.</footer>
    </div>
  );
}
