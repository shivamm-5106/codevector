'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCategories, fetchProducts, type Product } from '@/lib/api';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [category, setCategory] = useState('');
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const loaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setProducts([]);
    setCursor(null);
    setHasMore(true);
    loadProducts(true);
  }, [category]);

  async function loadProducts(reset = false) {
    if (loading || (!reset && !hasMore)) return;
    setLoading(true);

    try {
      const result = await fetchProducts({
        category: category || undefined,
        cursor: reset ? undefined : cursor ?? undefined,
        limit: 50,
      });

      if (reset) {
        setProducts(result.data);
      } else {
        setProducts((prev) => [...prev, ...result.data]);
      }
      setCursor(result.nextCursor);
      setHasMore(result.hasMore);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (target.isIntersecting && hasMore && !loading) {
        loadProducts();
      }
    },
    [hasMore, loading],
  );

  useEffect(() => {
    const el = loaderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleObserver, { rootMargin: '200px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleObserver]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900">Products</h1>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {initialLoading ? (
          <div className="text-center py-20 text-gray-500">Loading...</div>
        ) : (
          <>
            <div className="grid gap-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white border border-gray-200 rounded-lg px-5 py-4 flex items-center justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-sm text-gray-500 mt-0.5">{product.category}</p>
                  </div>
                  <div className="text-right ml-4 shrink-0">
                    <p className="font-semibold text-gray-900">
                      ${Number(product.price).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div ref={loaderRef} className="py-8 text-center text-gray-400">
              {loading ? 'Loading more...' : hasMore ? 'Scroll for more' : 'All products loaded'}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
