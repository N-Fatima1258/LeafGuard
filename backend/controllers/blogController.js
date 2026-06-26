const Blog = require('../models/Blog');
const cloudinary = require('../config/cloudinary');
const { translateTextToUrdu, translateHtmlToUrdu } = require('../utils/translateHtml');

const uploadToCloudinary = async (base64Image) => {
  if (!base64Image || !base64Image.startsWith('data:')) {
    return base64Image || '';
  }
  const result = await cloudinary.uploader.upload(base64Image, {
    folder: 'leafguard/blogs',
    resource_type: 'image',
    quality: 'auto',
    fetch_format: 'auto',
  });
  return result.secure_url;
};

const addBlog = async (req, res) => {
  try {
    const { title, content, image, category, createdAt } = req.body;
    const imageUrl = await uploadToCloudinary(image);

    // Auto-translate to Urdu before saving (title = plain text, content = HTML)
    const [title_ur, content_ur] = await Promise.all([
      translateTextToUrdu(title),
      translateHtmlToUrdu(content),
    ]);

    const newBlog = new Blog({
      title,
      content,
      title_ur,
      content_ur,
      image: imageUrl,
      category: category || 'Farming',
      createdAt: createdAt || Date.now(),
    });
    await newBlog.save();
    console.log('Blog saved:', title);
    res.status(201).json({ success: true, message: 'Blog saved successfully!' });
  } catch (err) {
    console.error('Blog save error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

const updateBlog = async (req, res) => {
  try {
    const { title, content, image, category, createdAt } = req.body;
    const imageUrl = await uploadToCloudinary(image);

    // Re-translate on every edit so Urdu stays in sync with the latest English
    const [title_ur, content_ur] = await Promise.all([
      translateTextToUrdu(title),
      translateHtmlToUrdu(content),
    ]);

    const updatedBlog = await Blog.findByIdAndUpdate(
      req.params.id,
      { title, content, title_ur, content_ur, image: imageUrl, category, createdAt },
      { new: true }
    );
    if (!updatedBlog) return res.status(404).json({ error: 'Blog not found' });
    res.json({ success: true, message: 'Blog updated successfully!', blog: updatedBlog });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getAllBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find()
      .select('title title_ur image category createdAt') // ← added title_ur
      .sort({ createdAt: -1 })
      .lean();
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).lean(); // returns content_ur too
    if (!blog) return res.status(404).json({ error: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteBlog = async (req, res) => {
  try {
    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { addBlog, updateBlog, getAllBlogs, getBlogById, deleteBlog };