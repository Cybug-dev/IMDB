import { useId, useRef, useState } from "react";
import { ArrowRight, Bookmark, ChevronDown, Heart, Search, Trash2, X } from "lucide-react";
import { NavLink } from "react-router-dom";
import CollectionEmpty from "./CollectionEmpty";
import CollectionItem from "./CollectionItem";
import { posterUrl } from "../../queries/movieQueries";
import { getMovieKey, getMovieTitle } from "../../utils/movieCollections";
import "./CollectionPage.scss";

const collections = {
  watchlist: {
    Icon: Bookmark,
    title: "Watchlist",
    description: "Keep movies and shows you want to watch in one place.",
    emptyDescription: "Use the bookmark on any title to save it for later.",
  },
  favorites: {
    Icon: Heart,
    title: "Favorites",
    description: "Find the movies and shows you love, all in one place.",
    emptyDescription: "Use the heart on any title to add it to your favorites.",
  },
};

const PAGE_SIZE = 12;
const titles = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

function CollectionPage({ type, watchlist, favorites, onClear, onRemove }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const heading = useRef(null);
  const clearDialog = useRef(null);
  const search = useRef(null);
  const dialogTitle = useId();
  const dialogDescription = useId();
  const saved = { watchlist, favorites };
  const items = saved[type];
  const { Icon, title, description, emptyDescription } = collections[type];

  const searchTerm = query.trim().toLocaleLowerCase();
  const results = items
    .filter((movie) => getMovieTitle(movie).toLocaleLowerCase().includes(searchTerm))
    .reverse();

  if (sort === "title") {
    results.sort((a, b) => titles.compare(getMovieTitle(a), getMovieTitle(b)));
  }
  if (sort === "rating") {
    results.sort((a, b) => (Number(b.vote_average) || 0) - (Number(a.vote_average) || 0));
  }

  const backdrop = posterUrl(items.findLast((movie) => movie.backdrop_path)?.backdrop_path, "w780");
  const resetSearch = () => {
    setQuery("");
    setLimit(PAGE_SIZE);
    search.current?.focus();
  };

  function removeTitle(event, movie) {
    const row = event.currentTarget.closest("li");
    const neighbor = row.nextElementSibling ?? row.previousElementSibling;
    const nextControl = neighbor?.querySelector(".collection-item__remove") ?? heading.current;
    nextControl.focus({ preventScroll: true });
    onRemove(type, movie);
  }

  return (
    <main className={`collection-page collection-page--${type}`}>
      <header className="collection-hero">
        {backdrop && <img src={backdrop} alt="" className="collection-hero__backdrop" />}
        <div className="collection-hero__inner">
          <span className="collection-hero__icon"><Icon size={24} aria-hidden="true" /></span>
          <h1 ref={heading} tabIndex={-1}>{title}</h1>
          <p>{description}</p>
        </div>
      </header>

      <div className="collection-page__inner">
        <nav className="collection-nav" aria-label="Saved collections">
          {Object.entries(collections).map(([key, entry]) => {
            const TabIcon = entry.Icon;
            return (
              <NavLink key={key} to={`/${key}`} end className="collection-nav__link">
                <TabIcon size={17} aria-hidden="true" />
                {entry.title}
                <span className="collection-nav__count">{saved[key].length}</span>
              </NavLink>
            );
          })}
        </nav>

        {items.length === 0 ? (
          <CollectionEmpty Icon={Icon} title={`Your ${title.toLowerCase()} is empty`} description={emptyDescription} />
        ) : (
          <>
            <div className="collection-tools">
              <div className="collection-search">
                <Search size={18} aria-hidden="true" />
                <input
                  ref={search}
                  type="search"
                  aria-label={`Search ${title.toLowerCase()}`}
                  placeholder="Search saved titles"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setLimit(PAGE_SIZE);
                  }}
                />
                {query && (
                  <button type="button" className="collection-search__reset" aria-label="Clear search" onClick={resetSearch}>
                    <X size={17} aria-hidden="true" />
                  </button>
                )}
              </div>

              <label className="collection-sort">
                <span className="sr-only">Sort saved titles</span>
                <select value={sort} onChange={(event) => {
                  setSort(event.target.value);
                  setLimit(PAGE_SIZE);
                }}>
                  <option value="recent">Recently added</option>
                  <option value="title">Title A–Z</option>
                  <option value="rating">Highest rated</option>
                </select>
                <ChevronDown size={16} aria-hidden="true" />
              </label>
            </div>

            <div className="collection-summary">
              <p role="status">
                {searchTerm ? `${results.length} of ${items.length}` : items.length}
                {items.length === 1 ? " title" : " titles"}
              </p>
              <button type="button" className="collection-clear" onClick={() => clearDialog.current.showModal()}>
                <Trash2 size={15} aria-hidden="true" />
                Clear {title.toLowerCase()}
              </button>
            </div>

            {results.length === 0 ? (
              <div className="collection-empty collection-empty--filtered">
                <Search size={24} aria-hidden="true" />
                <h2>No matching titles</h2>
                <p>Try another title or clear your search.</p>
                <button type="button" className="collection-button" onClick={resetSearch}>Clear search</button>
              </div>
            ) : (
              <ul className="collection-grid" aria-label={`Titles in ${title.toLowerCase()}`}>
                {results.slice(0, limit).map((movie) => (
                  <li key={getMovieKey(movie)}>
                    <CollectionItem movie={movie} type={type} onRemove={(event) => removeTitle(event, movie)} />
                  </li>
                ))}
              </ul>
            )}

            {limit < results.length && (
              <div className="collection-more">
                <button type="button" className="collection-button" onClick={() => setLimit(limit + PAGE_SIZE)}>
                  Show more <ChevronDown size={16} aria-hidden="true" />
                </button>
              </div>
            )}

            <dialog ref={clearDialog} className="collection-dialog" aria-labelledby={dialogTitle} aria-describedby={dialogDescription}>
              <h2 id={dialogTitle}>Clear {title.toLowerCase()}?</h2>
              <p id={dialogDescription}>This removes every title from your {title.toLowerCase()}.</p>
              <div className="collection-dialog__actions">
                <form method="dialog">
                  <button type="submit" className="collection-button">Cancel</button>
                </form>
                <button type="button" className="collection-button collection-button--danger" onClick={() => {
                  clearDialog.current.close();
                  heading.current.focus();
                  onClear(type);
                  setQuery("");
                  setLimit(PAGE_SIZE);
                }}>
                  Clear all
                </button>
              </div>
            </dialog>
          </>
        )}

        {items.length > 0 && (
          <div className="collection-page__browse">
            <NavLink to="/movies">Browse movies <ArrowRight size={16} aria-hidden="true" /></NavLink>
          </div>
        )}
      </div>
    </main>
  );
}

export default CollectionPage;
