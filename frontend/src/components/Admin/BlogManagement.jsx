import React, { useState, useEffect, useContext, useCallback } from 'react';
import axios from 'axios';
import { AppContext } from '../../context/AppContext';
import { FaPlus, FaTrash, FaEdit, FaImage, FaTimes, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import LoadingSpinner from '../shared/LoadingSpinner';

const blogsCache = { data: null, timestamp: null };
const CACHE_TTL = 60 * 1000;

const BlogManagement = () => {
  const { t, language } = useContext(AppContext);
  const [blogs, setBlogs] = useState(blogsCache.data || []);
  const [view, setView] = useState('list');
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(!blogsCache.data);
  const [editingId, setEditingId] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [blogData, setBlogData] = useState({
    title: '',
    content: '',
    category: 'Farming',
    image: '',
    createdAt: new Date().toISOString().split('T')[0],
  });

  const isRTL = language === 'ur';

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      [{ font: [] }],
      [{ size: ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ color: [] }, { background: [] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ indent: '-1' }, { indent: '+1' }],
      [{ align: [] }],
      ['blockquote', 'code-block'],
      ['link', 'image', 'video'],
      ['clean'],
    ],
  };

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'indent', 'align',
    'blockquote', 'code-block',
    'link', 'image', 'video',
  ];

  const fetchBlogs = useCallback(async (forceRefresh = false) => {
    await Promise.resolve(); // yield first so any setState below never runs synchronously inside an effect
    const now = Date.now();
    const cacheValid = blogsCache.data && blogsCache.timestamp && (now - blogsCache.timestamp < CACHE_TTL);
    if (cacheValid && !forceRefresh) {
      setBlogs(blogsCache.data);
      setListLoading(false);
      return;
    }
    setListLoading(true);
    try {
      const res = await axios.get('http://localhost:3000/api/blogs/all');
      blogsCache.data = res.data;
      blogsCache.timestamp = Date.now();
      setBlogs(res.data);
    } catch (err) {
      console.error('Failed to fetch blogs:', err);
    } finally {
      setListLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- standard async data-fetch on mount; fetchBlogs only sets state after an await/microtask, this rule can't trace through the promise boundary
  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const resetForm = () => {
    setBlogData({
      title: '', content: '', category: 'Farming', image: '',
      createdAt: new Date().toISOString().split('T')[0],
    });
    setImageFile(null);
    setImagePreview('');
    setEditingId(null);
    setSubmitError('');
  };

  const fileToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert('Image must be under 5MB'); return; }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleNextStep = () => {
    if (!blogData.title.trim()) { alert(t('blog_error_title_required')); return; }
    setView('editor');
  };

  const handleSubmit = async () => {
    if (!blogData.title || !blogData.content || blogData.content === '<p><br></p>') {
      alert(t('blog_error_content_required')); return;
    }
    setLoading(true);
    setSubmitError('');
    try {
      let imagePayload = blogData.image;
      if (imageFile) imagePayload = await fileToBase64(imageFile);
      const payload = { ...blogData, image: imagePayload };
      let response;
      if (editingId) {
        response = await axios.put(`http://localhost:3000/api/blogs/${editingId}`, payload, { timeout: 60000 });
        alert(t('blog_updated_success'));
      } else {
        response = await axios.post('http://localhost:3000/api/blogs/add', payload, { timeout: 60000 });
        alert(t('blog_published_success'));
      }
      console.log('Blog saved:', response.data);
      resetForm();
      setView('list');
      blogsCache.data = null;
      await fetchBlogs(true);
    } catch (err) {
      console.error('Error saving blog:', err);
      const errorMsg = err.response?.data?.error || err.message || 'Unknown error';
      setSubmitError(errorMsg);
      alert(t('blog_error_prefix') + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (blog) => {
    setBlogData({
      title: blog.title,
      content: blog.content || '',
      category: blog.category || 'Farming',
      image: blog.image || '',
      createdAt: blog.createdAt
        ? new Date(blog.createdAt).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
    });
    setImageFile(null);
    setImagePreview(blog.image || '');
    setEditingId(blog._id);
    setView('step1');
  };

  const deleteBlog = async (id) => {
    if (window.confirm(t('blog_delete_confirm'))) {
      try {
        await axios.delete(`http://localhost:3000/api/blogs/${id}`);
        blogsCache.data = null;
        await fetchBlogs(true);
      } catch (err) { console.error('Delete failed:', err); }
    }
  };

  const displayImage = imagePreview || blogData.image;

  /* ── LIST VIEW ── */
  if (view === 'list') {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="p-3 sm:p-4 md:p-8 space-y-4 sm:space-y-6">
        <div className="flex justify-between items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold dark:text-white">{t('Blogs')}</h2>
          <button
            onClick={() => { resetForm(); setView('step1'); }}
            className="flex items-center gap-2 bg-green-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold hover:bg-green-700 shadow-lg active:scale-95 transition-all text-sm sm:text-base"
          >
            <FaPlus size={13} />
            <span className="hidden xs:inline">{t('blog_new')}</span>
            <span className="xs:hidden">{t('blog_new')}</span>
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border dark:border-slate-800 shadow-sm">
          {listLoading && <LoadingSpinner message="Loading Blogs..." inline />}

          {/* Desktop table */}
          {!listLoading && (
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-gray-300 text-sm">
                  <tr>
                    <th className="p-4">{t('blog_cover_col')}</th>
                    <th className="p-4">{t('blog_title_col')}</th>
                    <th className="p-4">{t('blog_date_col')}</th>
                    <th className="p-4 text-center">{t('blog_actions_col')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-slate-800">
                  {blogs.map((blog) => (
                    <tr key={blog._id} className="dark:text-white hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-4">
                        <img
                          src={blog.image || 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=100'}
                          className="w-14 h-14 rounded-xl object-cover border dark:border-slate-700"
                          alt=""
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=100'; }}
                        />
                      </td>
                      <td className="p-4 font-medium max-w-xs">
                        <span className="line-clamp-2">{isRTL && blog.title_ur ? blog.title_ur : blog.title}</span>
                      </td>
                      <td className="p-4 text-sm text-gray-400">
                        {new Date(blog.createdAt).toLocaleDateString(isRTL ? 'ur-PK' : 'en-US')}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleEdit(blog)} className="flex items-center gap-1.5 text-blue-500 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                            <FaEdit size={13} />{t('blog_edit_btn')}
                          </button>
                          <button onClick={() => deleteBlog(blog._id)} className="flex items-center gap-1.5 text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                            <FaTrash size={13} />{t('blog_delete_btn')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Mobile card list */}
          {!listLoading && (
            <div className="sm:hidden divide-y dark:divide-slate-800">
              {blogs.map((blog) => (
                <div key={blog._id} className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  <img
                    src={blog.image || 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=100'}
                    className="w-14 h-14 rounded-xl object-cover border dark:border-slate-700 flex-shrink-0"
                    alt=""
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?w=100'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium dark:text-white text-sm line-clamp-2">{isRTL && blog.title_ur ? blog.title_ur : blog.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(blog.createdAt).toLocaleDateString(isRTL ? 'ur-PK' : 'en-US')}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <button onClick={() => handleEdit(blog)} className="text-blue-500 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg transition-colors">
                      <FaEdit size={13} />
                    </button>
                    <button onClick={() => deleteBlog(blog._id)} className="text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg transition-colors">
                      <FaTrash size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!listLoading && blogs.length === 0 && (
            <p className="text-center text-gray-400 py-16">{t('no_blogs_found')}</p>
          )}
        </div>
      </div>
    );
  }

  /* ── STEP 1 VIEW ── */
  if (view === 'step1') {
    return (
      <div dir={isRTL ? 'rtl' : 'ltr'} className="fixed inset-0 z-[100] bg-gray-50 dark:bg-slate-950 flex flex-col">
        {/* Topbar */}
        <div className="bg-white dark:bg-slate-900 border-b dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center shadow-sm flex-shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button onClick={() => { resetForm(); setView('list'); }} className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
              <FaTimes size={20} />
            </button>
            <span className="font-bold text-base sm:text-lg dark:text-white truncate">
              {editingId ? t('blog_edit') : t('blog_new')}
            </span>
          </div>
          <button
            onClick={handleNextStep}
            className="flex items-center gap-2 bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-bold hover:bg-green-700 transition-colors shadow text-sm sm:text-base flex-shrink-0"
          >
            {t('blog_next')}
            <FaArrowRight size={12} className={isRTL ? 'rotate-180' : ''} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto flex items-start justify-center p-4 sm:p-6 md:p-12">
          <div className="w-full max-w-2xl space-y-6 sm:space-y-8">
            {/* Title */}
            <div>
              <label className="block text-sm font-bold mb-2 dark:text-white text-gray-700">{t('blog_title_label')}</label>
              <input
                type="text"
                placeholder={t('blog_title_placeholder')}
                className="w-full text-xl sm:text-2xl md:text-3xl font-bold px-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                value={blogData.title}
                onChange={(e) => setBlogData({ ...blogData, title: e.target.value })}
              />
            </div>

            {/* Cover image */}
            <div>
              <label className="block text-sm font-bold mb-2 dark:text-white text-gray-700">{t('blog_cover_image')}</label>
              <div className="relative w-full h-44 sm:h-56 bg-gray-100 dark:bg-slate-800 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-slate-600 hover:border-green-500 transition-colors cursor-pointer group">
                {displayImage ? (
                  <>
                    <img src={displayImage} className="w-full h-full object-cover" alt="cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-white font-semibold flex items-center gap-2 text-sm"><FaImage /> {t('blog_change_image')}</span>
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 gap-2">
                    <FaImage size={32} />
                    <span className="text-sm font-medium">{t('blog_cover_hint')}</span>
                  </div>
                )}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleImageUpload} />
              </div>
              {imageFile && (
                <p className="text-xs text-green-600 mt-1 font-medium">{imageFile.name} selected — will upload on publish</p>
              )}
            </div>

            {/* Category + Date */}
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-sm font-bold mb-2 dark:text-white text-gray-700">{t('blog_category')}</label>
                <select
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                  value={blogData.category}
                  onChange={(e) => setBlogData({ ...blogData, category: e.target.value })}
                >
                  <option value="Farming">{t('blog_cat_farming')}</option>
                  <option value="Diseases">{t('blog_cat_diseases')}</option>
                  <option value="Tips">{t('blog_cat_tips')}</option>
                  <option value="Technology">{t('blog_cat_technology')}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 dark:text-white text-gray-700">{t('blog_date')}</label>
                <input
                  type="date"
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"
                  value={blogData.createdAt}
                  onChange={(e) => setBlogData({ ...blogData, createdAt: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── EDITOR VIEW ── */
  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className="fixed inset-0 z-[100] bg-white dark:bg-slate-950 flex flex-col">
      {/* Topbar */}
      <div className="bg-white dark:bg-slate-900 border-b dark:border-slate-800 px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center shadow-sm flex-shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button onClick={() => setView('step1')} className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors flex-shrink-0">
            <FaArrowLeft size={18} className={isRTL ? 'rotate-180' : ''} />
          </button>
          <span className="font-bold text-sm sm:text-base dark:text-white truncate max-w-[140px] xs:max-w-[200px] sm:max-w-xs md:max-w-lg">
            {blogData.title || t('blog_untitled')}
          </span>
        </div>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="bg-green-600 text-white px-5 sm:px-8 py-2 sm:py-2.5 rounded-full font-bold hover:bg-green-700 disabled:opacity-50 transition-colors shadow text-sm sm:text-base flex-shrink-0"
        >
          {loading ? t('blog_saving') : editingId ? t('blog_update') : t('blog_publish')}
        </button>
      </div>

      {submitError && (
        <div className="bg-red-50 border-b border-red-200 px-4 sm:px-6 py-2 text-red-600 text-xs sm:text-sm font-medium flex-shrink-0">
          {submitError}
        </div>
      )}

      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner message={editingId ? 'Updating Blog...' : 'Publishing Blog...'} inline />
        </div>
      )}

      {!loading && (
        <div className="flex flex-1 overflow-hidden">
          {/* Editor area */}
          <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900">
            <div className="max-w-4xl mx-auto px-3 sm:px-6 md:px-12 pt-6 sm:pt-8 pb-20">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black mb-4 sm:mb-6 dark:text-white">{blogData.title}</h1>
              <div className={`blog-editor-wrapper ${isRTL ? 'ql-rtl-wrapper' : ''}`}>
                <ReactQuill
                  theme="snow"
                  value={blogData.content}
                  onChange={(content) => setBlogData({ ...blogData, content })}
                  modules={modules}
                  formats={formats}
                  placeholder={t('blog_start_writing')}
                />
              </div>
            </div>
          </div>

          {/* Sidebar — desktop only */}
          <div className="hidden lg:flex flex-col w-72 bg-gray-50 dark:bg-slate-900 border-l dark:border-slate-800 p-6 gap-6 overflow-y-auto flex-shrink-0">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">{t('blog_cover_image')}</label>
              <div className="relative w-full h-36 bg-gray-200 dark:bg-slate-800 rounded-xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-slate-600 hover:border-green-500 transition-colors cursor-pointer group">
                {displayImage ? (
                  <>
                    <img src={displayImage} className="w-full h-full object-cover" alt="cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <FaImage className="text-white" size={20} />
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 gap-1">
                    <FaImage size={24} />
                    <span className="text-xs">{t('blog_upload_image')}</span>
                  </div>
                )}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleImageUpload} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">{t('blog_category')}</label>
              <select
                className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm outline-none focus:border-green-500"
                value={blogData.category}
                onChange={(e) => setBlogData({ ...blogData, category: e.target.value })}
              >
                <option value="Farming">{t('blog_cat_farming')}</option>
                <option value="Diseases">{t('blog_cat_diseases')}</option>
                <option value="Tips">{t('blog_cat_tips')}</option>
                <option value="Technology">{t('blog_cat_technology')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">{t('blog_publish_date')}</label>
              <input
                type="date"
                className="w-full p-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm outline-none focus:border-green-500"
                value={blogData.createdAt}
                onChange={(e) => setBlogData({ ...blogData, createdAt: e.target.value })}
              />
            </div>
            <div className="mt-auto pt-4 border-t dark:border-slate-800">
              <p className="text-xs text-gray-400">
                {t('blog_words')}{' '}
                <span className="font-bold text-gray-600 dark:text-gray-300">
                  {(blogData.content || '').replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length}
                </span>
              </p>
            </div>
          </div>

          {/* Mobile bottom bar for editor metadata (shown below lg) */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t dark:border-slate-800 px-4 py-3 flex items-center gap-3 z-10">
            <select
              className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs outline-none focus:border-green-500"
              value={blogData.category}
              onChange={(e) => setBlogData({ ...blogData, category: e.target.value })}
            >
              <option value="Farming">{t('blog_cat_farming')}</option>
              <option value="Diseases">{t('blog_cat_diseases')}</option>
              <option value="Tips">{t('blog_cat_tips')}</option>
              <option value="Technology">{t('blog_cat_technology')}</option>
            </select>
            <input
              type="date"
              className="flex-1 p-2 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-xs outline-none focus:border-green-500"
              value={blogData.createdAt}
              onChange={(e) => setBlogData({ ...blogData, createdAt: e.target.value })}
            />
            <p className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
              <span className="font-bold text-gray-600 dark:text-gray-300">
                {(blogData.content || '').replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length}
              </span>{' '}w
            </p>
          </div>
        </div>
      )}

      <style>{`
        .blog-editor-wrapper .ql-container { min-height: 400px; font-size: 1.05rem; border-bottom-left-radius: 12px; border-bottom-right-radius: 12px; }
        .blog-editor-wrapper .ql-toolbar { border-top-left-radius: 12px; border-top-right-radius: 12px; position: sticky; top: 0; z-index: 10; background: #ffffff; flex-wrap: wrap; }
        .dark .blog-editor-wrapper .ql-toolbar { background: #f1f5f9; }
        .blog-editor-wrapper .ql-editor { min-height: 400px; line-height: 1.8; }
        .ql-rtl-wrapper .ql-editor { text-align: right; direction: rtl; }
        .blog-editor-wrapper .ql-editor.ql-blank::before { font-style: normal; color: #9ca3af; }
        @media (max-width: 1023px) {
          .blog-editor-wrapper .ql-container { padding-bottom: 72px; }
        }
      `}</style>
    </div>
  );
};

export default BlogManagement;