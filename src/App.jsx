import React, { useState, useEffect } from "react";
import SearchBar from "./components/SearchBar";
import BookList from "./components/BookList";
import Favorites from "./components/Favorites";
import "./App.css";

function App() {
  const [books, setBooks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  // Load favorites on first render
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(saved);
  }, []);

  // Save favorites when changed
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const searchBooks = async (searchQuery) => {
    setQuery(searchQuery);

    if (!searchQuery.trim()) {
      setBooks([]);
      return;
    }

    setLoading(true);
    setError("");
    setBooks([]);

    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(
          searchQuery
        )}`
      );

      if (!response.ok) throw new Error("Failed to fetch");

      const data = await response.json();
      setBooks(data.docs.slice(0, 20));
    } catch (err) {
      console.log("Error Fetching Book", err);
      setError("Unable to fetch books. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (book) => {
    const exists = favorites.some((fav) => fav.key === book.key);

    if (exists) {
      setFavorites(favorites.filter((fav) => fav.key !== book.key));
    } else {
      setFavorites([...favorites, book]);
    }
  };

  return (
    <div className="container">
      <h1>Find Your Book</h1>
      <p className="subtitle">Search and save your favorite books!</p>

      <SearchBar onSearch={searchBooks} />

      {loading && <p className="loading">Loading books…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && query && books.length === 0 && (
        <p className="no-results">No books found for “{query}”.</p>
      )}

      {!loading && !error && books.length > 0 && (
        <BookList
          books={books}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
        />
      )}

      <Favorites favorites={favorites} toggleFavorite={toggleFavorite} />
    </div>
  );
}

export default App;
