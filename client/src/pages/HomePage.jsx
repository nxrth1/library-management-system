import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [genreError, setGenreError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_URL}/genres`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Genre request failed (${response.status})`);
        return response.json();
      })
      .then(setGenres)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setGenreError('Genre filters are temporarily unavailable.');
        }
      });
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  return (
    <section className="catalog-page">
      <div className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> THE COMMUNITY LIBRARY</span>
          <h1>Find a story<br />worth <em>getting lost in.</em></h1>
          <p>Good books, good company, and a little room to wander.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sun-shape" />
          <div className="floating-book book-one"><span>THE ART<br />OF READING</span></div>
          <div className="floating-book book-two"><span>WILD<br />PLACES</span></div>
          <div className="floating-book book-three"><span>SMALL<br />WONDERS</span></div>
          <span className="sparkle sparkle-one">✳</span>
          <span className="sparkle sparkle-two">✳</span>
        </div>
      </div>

      <section className="catalog-section" aria-labelledby="catalog-heading">
        <div className="catalog-heading-row">
          <div>
            <span className="eyebrow">A SHELF FOR EVERY MOOD</span>
            <h2 id="catalog-heading">Explore the collection<span className="brand-period">.</span></h2>
          </div>
          <span className="collection-note">Made for curious minds</span>
        </div>

        <div className="catalog-controls">
          <SearchBar onSearch={handleSearch} />
          <label className="genre-select-label">
            <span className="sr-only">Filter by genre</span>
            <select
              value={genreId}
              onChange={(event) => {
                setGenreId(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by genre"
            >
              <option value="">All genres</option>
              {genres.map((genre) => (
                <option key={genre.id} value={genre.id}>{genre.name}</option>
              ))}
            </select>
            <span className="select-chevron" aria-hidden="true">⌄</span>
          </label>
        </div>
        {genreError && <p className="inline-error" role="alert">{genreError}</p>}

        <BookGrid
          genreId={genreId}
          search={search}
          page={page}
          onPageChange={setPage}
        />
      </section>
    </section>
  );
}
