const sanitizeHtml = require("sanitize-html");

const options = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "s",
    "h1", "h2", "h3", "ul", "ol", "li",
    "blockquote", "pre", "code", "a"
  ],
  allowedAttributes: {
    a: ["href"]
  },
  allowedSchemes: ["http", "https", "mailto"]
};

function cleanHtml(html) {
  return sanitizeHtml(html, options);
}

module.exports = cleanHtml;
