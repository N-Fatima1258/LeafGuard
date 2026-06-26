import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from "../../context/AppContext";
import { Link } from 'react-router-dom';
import axios from 'axios';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
};

const blogsCache = { data: null, timestamp: null };
const CACHE_TTL = 60 * 1000;

const BlogSection = () => {
  const { t, language } = useContext(AppContext);
  const [blogs, setBlogs] = useState(blogsCache.data || []);
  const [loading, setLoading] = useState(!blogsCache.data);
  const isRTL = language === 'ur';

  useEffect(() => {
    window.scrollTo(0, 0);

    const now = Date.now();
    const cacheValid = blogsCache.data && blogsCache.timestamp && (now - blogsCache.timestamp < CACHE_TTL);

    // State is already seeded from the cache via the useState initializers above,
    // so on a fresh cache there's nothing to set here — just skip the re-fetch.
    if (cacheValid) return;

    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const res = await axios.get('http://localhost:3000/api/blogs/all');
        blogsCache.data = res.data;
        blogsCache.timestamp = Date.now();
        setBlogs(res.data);
      } catch (err) {
        console.log("Error fetching blogs", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  return (
    <section
      id="blogs"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="py-12 sm:py-16 md:py-20 bg-gray-50 dark:bg-slate-950 min-h-screen"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold dark:text-white mb-8 sm:mb-10 md:mb-12">
          {t('blogTitle')}
        </h2>

        {loading && <LoadingSpinner message="Loading Blogs..." inline />}

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 md:gap-8">
            {blogs.map((blog) => (
              <Link
                key={blog._id}
                to={`/blog/${blog._id}`}
                className="group bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-slate-800 block"
              >
                <img
                  src={blog.image || "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2"}
                  className="w-full h-44 sm:h-48 md:h-52 object-cover group-hover:scale-105 transition-transform duration-300"
                  alt={blog.title}
                  onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2"; }}
                />
                <div className="p-4 sm:p-5 md:p-6">
                  <span className="text-xs text-green-600 font-bold uppercase tracking-wider">
                    {t(`blog_cat_${blog.category?.toLowerCase()}`) || t('farming_cat')}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold mt-2 mb-3 sm:mb-4 dark:text-white line-clamp-2 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
                    {isRTL ? (blog.title_ur || blog.title) : blog.title}
                  </h3>
                  <p className="text-gray-500 text-sm mb-3 sm:mb-4 line-clamp-3 leading-relaxed">
                    {stripHtml(blog.content)}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-400 italic">
                      {new Date(blog.createdAt).toLocaleDateString(isRTL ? 'ur-PK' : 'en-US')}
                    </span>
                    <span className={`text-green-700 font-bold group-hover:translate-x-2 transition-transform inline-block ${isRTL ? 'rotate-180' : ''}`}>
                      →
                    </span>
                  </div>
                </div>
              </Link>
            ))}

            {blogs.length === 0 && (
              <p className="col-span-1 sm:col-span-2 md:col-span-3 text-center text-gray-400 py-10 text-sm sm:text-base">
                {t('no_blogs_found')}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default BlogSection;