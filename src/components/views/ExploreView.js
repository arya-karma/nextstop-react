import React, { useState, useEffect, useMemo, useRef } from "react";
import { useStore } from "../../store/travelStore";
import { useDebounce } from "../../hooks/useDebounce";
import { SelectDropdown } from "../ui/SelectDropdown";
import { Modal } from "../ui/Modal";
import { BookingForm } from "../BookingForm";

export const ExploreView = () => {
  const { state, actions } = useStore();

  // Local filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("rating-desc");
  const [priceRange, setPriceRange] = useState(450);

  // View modes: "paginated" vs "infinite"
  const [viewMode, setViewMode] = useState("paginated");

  // Booking modal trigger
  const [bookingModalDest, setBookingModalDest] = useState(null);

  // --- 1. Debounced Search ---
  // Debounce keystrokes by 350ms so filtering isn't executed on every keystroke
  const debouncedSearch = useDebounce(searchTerm, 350);

  // --- 2. Numeric Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // --- 3. Infinite Scroll State & Sentinel Observer ---
  const [infiniteCount, setInfiniteCount] = useState(6);
  const observerTarget = useRef(null);

  // Reset pagination & infinite counters whenever any search or filter parameter changes
  useEffect(() => {
    setCurrentPage(1);
    setInfiniteCount(6);
  }, [debouncedSearch, selectedCategory, sortBy, priceRange]);

  // --- 4. Filtering & Sorting Pipeline ---
  const filteredDestinations = useMemo(() => {
    let list = [...(state.destinations || [])];

    // Search query matching title, country, or tag keywords
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.title?.toLowerCase().includes(q) ||
          item.country?.toLowerCase().includes(q) ||
          item.tags?.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Category filter
    if (selectedCategory !== "All") {
      list = list.filter((item) => item.category === selectedCategory);
    }

    // Max nightly budget filter
    list = list.filter((item) => item.pricePerNight <= priceRange);

    // Sorting logic
    list.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.pricePerNight - b.pricePerNight;
        case "price-desc":
          return b.pricePerNight - a.pricePerNight;
        case "rating-desc":
          return b.rating - a.rating;
        case "name-asc":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return list;
  }, [state.destinations, debouncedSearch, selectedCategory, priceRange, sortBy]);

  // --- 5. True Numeric Pagination Slice ---
  const totalPages = Math.max(1, Math.ceil(filteredDestinations.length / itemsPerPage));
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredDestinations.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDestinations, currentPage, itemsPerPage]);

  // --- 6. Infinite Scroll Slice & Observer Setup ---
  const infiniteItems = useMemo(() => {
    return filteredDestinations.slice(0, infiniteCount);
  }, [filteredDestinations, infiniteCount]);

  useEffect(() => {
    if (viewMode !== "infinite") return;

    const currentSentinel = observerTarget.current;
    if (!currentSentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // When the sentinel is scrolled into view, batch-load next set of items
        if (entries[0].isIntersecting && infiniteCount < filteredDestinations.length) {
          setInfiniteCount((prev) => prev + 3);
        }
      },
      { threshold: 0.8 }
    );

    observer.observe(currentSentinel);
    return () => {
      observer.unobserve(currentSentinel);
    };
  }, [viewMode, infiniteCount, filteredDestinations.length]);

  return (
    <div className="space-y-8 text-left">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-600 to-indigo-800 text-white p-8 md:p-12 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider">
            Explore The Planet
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Where will your next stop take you?
          </h1>
          <p className="text-indigo-100 text-sm md:text-base leading-relaxed">
            Browse boutique stays, plan itineraries, and manage reservations with live state synchronization.
          </p>
        </div>
      </div>

      {/* Search, Filter & Controls Panel */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          {/* Debounced Search Input */}
          <div className="md:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold tracking-wide uppercase text-slate-600 dark:text-slate-400">
                Search Destination or Tag
              </label>
              {searchTerm !== debouncedSearch && (
                <span className="text-[10px] text-indigo-500 font-medium animate-pulse">
                  Searching...
                </span>
              )}
            </div>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="E.g. Greece, Kyoto, Ski, Luxury..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950 focus:border-indigo-500 transition-colors"
              />
              <span className="absolute left-3 top-3 text-slate-400 text-xs">🔍</span>
            </div>
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-3">
            <SelectDropdown
              label="Category"
              name="category"
              value={selectedCategory}
              options={[
                { value: "All", label: "All Categories" },
                { value: "Beach", label: "Beach & Coastal" },
                { value: "Mountains", label: "Alpine & Mountains" },
                { value: "Cultural", label: "Heritage & Cultural" },
                { value: "Adventure", label: "Arctic & Adventure" },
                { value: "Nature", label: "Rainforest & Nature" }
              ]}
              onChange={setSelectedCategory}
            />
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-2">
            <SelectDropdown
              label="Sort By"
              name="sortBy"
              value={sortBy}
              options={[
                { value: "rating-desc", label: "Top Rated ★" },
                { value: "price-asc", label: "Price: Low to High" },
                { value: "price-desc", label: "Price: High to Low" },
                { value: "name-asc", label: "Name (A-Z)" }
              ]}
              onChange={setSortBy}
            />
          </div>

          {/* View Mode Switcher: Pagination vs. Infinite Scroll */}
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <span className="text-xs font-semibold tracking-wide uppercase text-slate-600 dark:text-slate-400">
              Browse Mode
            </span>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode("paginated")}
                className={`flex-1 text-xs py-1.5 font-semibold rounded-lg transition-all ${
                  viewMode === "paginated"
                    ? "bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-white"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                Pages
              </button>
              <button
                type="button"
                onClick={() => setViewMode("infinite")}
                className={`flex-1 text-xs py-1.5 font-semibold rounded-lg transition-all ${
                  viewMode === "infinite"
                    ? "bg-white dark:bg-slate-700 shadow text-indigo-600 dark:text-white"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                Infinite
              </button>
            </div>
          </div>
        </div>

        {/* Budget Range & Result Counter */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <span className="text-xs font-medium text-slate-500">Max Nightly Price:</span>
            <input
              type="range"
              min="100"
              max="450"
              step="10"
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-48 accent-indigo-600 cursor-pointer"
            />
            <span className="font-bold text-indigo-600 dark:text-indigo-400">
              ${priceRange} / night
            </span>
          </div>
          <div className="text-xs text-slate-400">
            Showing <strong className="text-slate-700 dark:text-slate-200">
              {viewMode === "paginated" ? paginatedItems.length : infiniteItems.length}
            </strong> of <strong className="text-slate-700 dark:text-slate-200">{filteredDestinations.length}</strong> matching stays
          </div>
        </div>
      </div>

      {/* Destinations Grid Presentation */}
      {filteredDestinations.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-sm text-slate-500">No destinations match your search or filter criteria.</p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
              setPriceRange(450);
            }}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(viewMode === "paginated" ? paginatedItems : infiniteItems).map((dest) => {
            const isWishlisted = state.wishlist?.includes(dest.id);
            return (
              <div
                key={dest.id}
                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Image Banner & Wishlist Button */}
                <div className="relative h-52 overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={dest.image}
                    alt={dest.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <button
                    onClick={() => {
                      actions.toggleWishlist(dest.id);
                      actions.notify(
                        isWishlisted
                          ? `Removed ${dest.title} from wishlist`
                          : `Added ${dest.title} to wishlist!`,
                        isWishlisted ? "info" : "success"
                      );
                    }}
                    className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition-all shadow-md ${
                      isWishlisted
                        ? "bg-rose-500 text-white"
                        : "bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-200"
                    }`}
                    title="Save to Wishlist"
                    aria-label="Save to Wishlist"
                  >
                    ♥
                  </button>
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-slate-900/70 backdrop-blur-md rounded-lg text-white text-xs font-medium">
                    {dest.category}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                      <span>📍 {dest.country}</span>
                      <span className="font-semibold text-amber-500 flex items-center gap-1">
                        ★ {dest.rating}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 transition-colors">
                      {dest.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {dest.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {dest.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                        ${dest.pricePerNight}
                      </span>
                      <span className="text-xs text-slate-500"> / night</span>
                    </div>
                    <button
                      onClick={() => setBookingModalDest(dest)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-sm"
                    >
                      Book Stay
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- Numeric Pagination Controls --- */}
      {viewMode === "paginated" && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                currentPage === page
                  ? "bg-indigo-600 text-white shadow-md"
                  : "border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Next
          </button>
        </div>
      )}

      {/* --- Infinite Scroll Sentinel Element --- */}
      {viewMode === "infinite" && (
        <div ref={observerTarget} className="py-8 text-center text-xs text-slate-400">
          {infiniteCount < filteredDestinations.length ? (
            <span className="inline-flex items-center gap-2 animate-pulse">
              <span>Scroll down to reveal more destinations...</span>
            </span>
          ) : (
            <span>All {filteredDestinations.length} available destinations loaded.</span>
          )}
        </div>
      )}

      {/* Booking Modal */}
      <Modal
        isOpen={!!bookingModalDest}
        onClose={() => setBookingModalDest(null)}
        title={`Reserve: ${bookingModalDest?.title}`}
      >
        {bookingModalDest && (
          <BookingForm
            destination={bookingModalDest}
            onSuccess={() => setBookingModalDest(null)}
          />
        )}
      </Modal>
    </div>
  );
};