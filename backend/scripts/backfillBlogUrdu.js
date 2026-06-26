// Run from backend root:  node scripts/backfillBlogUrdu.js
const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Blog = require('../models/Blog');
const { translateTextToUrdu, translateHtmlToUrdu } = require('../utils/translateHtml');

(async () => {
  await connectDB();
  const blogs = await Blog.find();
  console.log(`Re-translating ${blogs.length} blog(s)…`);

  for (const b of blogs) {
    const [title_ur, content_ur] = await Promise.all([
      translateTextToUrdu(b.title),
      translateHtmlToUrdu(b.content),
    ]);
    b.title_ur = title_ur;
    b.content_ur = content_ur;
    await b.save();
    console.log(`  ✓ ${b.title}`);
    await new Promise(r => setTimeout(r, 1000)); // be gentle on the free endpoint
  }

  console.log('Done.');
  await mongoose.disconnect();
  process.exit(0);
})();