const express = require('express');
const router = express.Router();
const { addBlog, updateBlog, getAllBlogs, getBlogById, deleteBlog } = require('../controllers/blogController');

router.post('/add', addBlog);
router.put('/:id', updateBlog);
router.get('/all', getAllBlogs);
router.get('/:id', getBlogById);
router.delete('/:id', deleteBlog);

module.exports = router;