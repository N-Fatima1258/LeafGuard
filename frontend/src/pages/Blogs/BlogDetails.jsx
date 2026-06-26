import React, { useContext, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import LoadingSpinner from '../../components/shared/LoadingSpinner';

const BlogDetails = () => {
  const { id } = useParams();
  const { t, language } = useContext(AppContext);
  const [blog, setBlog] = useState(null);
  const [error, setError] = useState(false);
  const isRTL = language === 'ur';

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/api/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        console.error('Error fetching blog details', err);
        setError(true);
      }
    };
    fetchBlog();
  }, [id]);

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="py-12 sm:py-16 md:py-20 bg-gray-50 dark:bg-slate-950 min-h-screen overflow-x-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        {/* Back link */}
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold mb-6 sm:mb-8 transition-all group text-sm sm:text-base"
        >
          {isRTL
            ? <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            : <FaArrowLeft className="transition-transform group-hover:-translate-x-1" />
          }
          {t('back_to_blogs')}
        </Link>

        {/* Error state */}
        {error && (
          <div className="flex items-center justify-center py-16 sm:py-20">
            <p className="text-red-500 font-bold text-sm sm:text-base">{t('no_blogs_found')}</p>
          </div>
        )}

        {/* Loading spinner */}
        {!error && !blog && <LoadingSpinner message="Loading Blog..." inline />}

        {/* Blog content */}
        {!error && blog && (
          <>
            <img
              src={blog.image || 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2'}
              className="w-full h-52 sm:h-72 md:h-96 object-cover rounded-2xl sm:rounded-3xl shadow-lg mb-6 sm:mb-8 md:mb-10"
              alt={blog.title}
            />

            {blog.category && (
              <span className="inline-block text-xs text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400 font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3 sm:mb-4">
                {t(`blog_cat_${blog.category?.toLowerCase()}`) || blog.category}
              </span>
            )}

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold dark:text-white mb-3 sm:mb-4 leading-tight">
              {isRTL ? (blog.title_ur || blog.title) : blog.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-8 sm:mb-10 text-gray-400 text-xs sm:text-sm">
              {blog.author && (
                <>
                  <span>{blog.author}</span>
                  <span>•</span>
                </>
              )}
              <span>
                {new Date(blog.createdAt).toLocaleDateString(
                  isRTL ? 'ur-PK' : 'en-US',
                  { year: 'numeric', month: 'long', day: 'numeric' }
                )}
              </span>
            </div>

            <div
              dir={isRTL ? 'rtl' : 'ltr'}
              className="prose prose-sm sm:prose-base md:prose-lg dark:prose-invert max-w-none break-words text-gray-700 dark:text-gray-300 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: isRTL ? (blog.content_ur || blog.content) : blog.content }}
            />
          </>
        )}

      </div>
    </div>
  );
};

export default BlogDetails;