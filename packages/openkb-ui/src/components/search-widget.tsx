/**
 * Search widget component using Preact and Fuse.js
 * Client-side search across all KB content
 */
import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import Fuse from 'fuse.js';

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
  const [fuse, setFuse] = useState<Fuse<any> | null>(null);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Load KB data and build search index on mount
  useEffect(() => {
    async function loadKB() {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/kb/default`);
        if (!response.ok) return;

        const data = await response.json();

        // Build searchable items from sections
        const items = Object.entries(data.sections || {}).map(([key, section]: [string, any]) => ({
          section: key,
          title: section.title || key,
          content: typeof section.content === 'string'
            ? section.content
            : JSON.stringify(section.content)
        }));

        // Initialize Fuse.js
        const fuseInstance = new Fuse(items, {
          keys: ['title', 'content'],
          threshold: 0.3,
          includeScore: true,
          minMatchCharLength: 2
        });

        setFuse(fuseInstance);
      } catch (error) {
        console.error('Failed to load KB for search:', error);
      } finally {
        setLoading(false);
      }
    }

    loadKB();
  }, []);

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

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!query.trim() || !fuse) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(() => {
      const searchResults = fuse.search(query, { limit: 8 });

      const formatted = searchResults.map(result => {
        const item = result.item;
        const snippet = item.content.substring(0, 120);

        return {
          section: item.section,
          title: item.title,
          snippet: snippet + (snippet.length >= 120 ? '...' : ''),
          score: result.score || 0
        };
      });

      setResults(formatted);
      setIsOpen(formatted.length > 0);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query, fuse]);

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
          placeholder={loading ? 'Loading search...' : 'Search knowledge base...'}
          value={query}
          onInput={handleInputChange}
          disabled={loading}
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
              <div class="result-snippet">{result.snippet}</div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
