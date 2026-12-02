import { useEffect, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search, page, onPageChange }) {
  const [books, setBooks] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: '12' });
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/books?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
        const result = await response.json();
        setBooks(Array.isArray(result) ? result : result.data || []);
        setMeta(result.meta || null);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError('We couldn’t load the catalog. Check your connection and try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, search, page]);

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="book-skeleton" key={index}>
            <div className="skeleton-cover" />
            <div className="skeleton-line short" />
            <div className="skeleton-line" />
            <div className="skeleton-line medium" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="state-card error-state" role="alert">{error}</div>;
  }

  if (!books.length) {
    return (
      <div className="state-card empty-state">
        <span className="empty-icon" aria-hidden="true">⌕</span>
        <h3>No books found</h3>
        <p>Try a different search or choose another genre.</p>
      </div>
    );
  }

  return (
    <>
      <div className="book-grid">
        {books.map((book, index) => (
          <BookCard key={book.id} book={book} index={index} />
        ))}
      </div>
      {meta?.totalPages > 1 && (
        <nav className="pagination" aria-label="Catalog pages">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            Previous
          </button>
          <span>Page {page} of {meta.totalPages}</span>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= meta.totalPages}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}
