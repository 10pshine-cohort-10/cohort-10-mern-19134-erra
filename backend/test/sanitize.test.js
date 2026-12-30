const { expect } = require("chai");
const cleanHtml = require("../src/utils/sanitize");

describe("cleanHtml", () => {
  it("should keep normal formatting", () => {
    const html = "<p>Hello <strong>bold</strong> and <em>italic</em></p><ul><li>one</li></ul>";
    expect(cleanHtml(html)).to.equal(html);
  });

  it("should remove script tags", () => {
    expect(cleanHtml("<p>Hi</p><script>alert(1)</script>")).to.equal("<p>Hi</p>");
  });

  it("should remove event attributes", () => {
    expect(cleanHtml('<p onclick="alert(1)">Hi</p>')).to.equal("<p>Hi</p>");
  });

  it("should remove javascript links", () => {
    expect(cleanHtml('<a href="javascript:alert(1)">click</a>')).to.equal("<a>click</a>");
  });

  it("should keep normal links", () => {
    const html = '<a href="https://example.com">site</a>';
    expect(cleanHtml(html)).to.equal(html);
  });

  it("should remove images and iframes", () => {
    expect(cleanHtml('<img src="x" onerror="alert(1)"><iframe src="https://bad.com"></iframe>')).to.equal("");
  });
});
