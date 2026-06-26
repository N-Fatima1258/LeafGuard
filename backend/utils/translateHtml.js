// utils/translateHtml.js
const { parse } = require('node-html-parser');
const translate = require('google-translate-api-x');

const TEXT_NODE = 3; // node-html-parser: TextNode.nodeType === 3

// Translate plain text (e.g. a blog title) to Urdu. Falls back to English.
async function translateTextToUrdu(text) {
  if (!text || !text.trim()) return '';
  try {
    const res = await translate(text, { from: 'en', to: 'ur', forceTo: true, client: 'gtx' });
    return res?.text || text;
  } catch (e) {
    console.warn('Title translation failed, keeping English:', e.message);
    return text;
  }
}

// Translate the human-readable text of an HTML string to Urdu while leaving
// ALL tags/attributes exactly in place. One batched request per blog.
async function translateHtmlToUrdu(html) {
  if (!html || !html.trim()) return '';

  const root = parse(html);

  // Collect every non-empty text node in the tree
  const textNodes = [];
  const walk = (node) => {
    for (const child of node.childNodes || []) {
      if (child.nodeType === TEXT_NODE) {
        if (child.rawText && child.rawText.trim()) textNodes.push(child);
      } else {
        walk(child);
      }
    }
  };
  walk(root);

  if (textNodes.length === 0) return html;

  // Batch object: { "0": "...", "1": "..." } → one translate call
  const batch = {};
  textNodes.forEach((n, i) => { batch[i] = n.rawText; });

  try {
    const res = await translate(batch, {
      from: 'en', to: 'ur', forceTo: true, client: 'gtx', rejectOnPartialFail: false
    });
    textNodes.forEach((n, i) => {
      const out = res?.[i]?.text;
      if (out) n.rawText = out; // put the Urdu back into the same node
    });
  } catch (e) {
    console.warn('Blog HTML translation failed, keeping English:', e.message);
    return html; // fall back to the original
  }

  return root.toString(); // tags preserved, text now Urdu
}

module.exports = { translateTextToUrdu, translateHtmlToUrdu };