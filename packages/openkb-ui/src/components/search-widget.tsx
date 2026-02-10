/**
 * Search widget component using Preact with server-side FTS5 search
 * Sends queries to the API search endpoint instead of client-side Fuse.js
 */
import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';

interface SearchResult {
  section: string;
  title: string;
  snippet: string;
  score: number;
}

const API_BASE_URL = import.meta.env.PUBLIC_API_URL || 'http://localhost:4101';

export default function SearchWidget() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search via API
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/search?q=${encodeURIComponent(query)}&kb_id=default`,
          { credentials: 'include' }
        );
        if (!response.ok) {
          setResults([]);
          setIsOpen(false);
          return;
        }
        const { data } = await response.json();
        const formatted = (data || []).map((r: any) => ({
          section: r.key,
          title: r.title,
          snippet: r.snippet,
          score: r.rank,
        }));
        setResults(formatted);
        setIsOpen(formatted.length > 0);
      } catch {
        setResults([]);
        setIsOpen(false);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  function handleInputChange(e: Event) {
    const target = e.target as HTMLInputElement;
    setQuery(target.value);
  }

  function handleResultClick() {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  }

  return (
    <div class="search-widget" ref={wrapperRef}>
      <div class="search-input-wrapper">
        <svg
          class="search-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          class="search-input"
          placeholder={loading ? 'Searching...' : 'Search knowledge base...'}
          value={query}
          onInput={handleInputChange}
        />
      </div>

      {isOpen && results.length > 0 && (
        <div class="search-results">
          {results.map(result => (
            <a
              key={result.section}
              href={`/sections/${result.section}`}
              class="search-result-item"
              onClick={handleResultClick}
            >
              <div class="result-title">{result.title}</div>
              <div class="result-snippet" dangerouslySetInnerHTML={{ __html: result.snippet }} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
