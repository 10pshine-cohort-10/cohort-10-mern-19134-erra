// Removes the part after "?" so secrets in the query are never logged
function getPathOnly(url) {
  const queryStart = url.indexOf("?");
  if (queryStart === -1) {
    return url;
  }
  return url.slice(0, queryStart);
}

module.exports = getPathOnly;
