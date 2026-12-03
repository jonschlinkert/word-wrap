/*!
 * word-wrap <https://github.com/jonschlinkert/word-wrap>
 *
 * Copyright (c) 2014-2023, Jon Schlinkert.
 * Released under the MIT License.
 */

// CSI / Fe escape sequences (chalk colors, styles, etc.)
var ANSI_RE = /[\u001B\u009B][[\]()#;?]*(?:\d{1,4}(?:;\d{0,4})*)?[0-9A-ORZcf-nqry=><~]/g;

function trimEnd(str) {
  let lastCharPos = str.length - 1;
  let lastChar = str[lastCharPos];
  while(lastChar === ' ' || lastChar === '\t') {
    lastChar = str[--lastCharPos];
  }
  return str.substring(0, lastCharPos + 1);
}

function trimTabAndSpaces(str) {
  const lines = str.split('\n');
  const trimmedLines = lines.map((line) => trimEnd(line));
  return trimmedLines.join('\n');
}

/**
 * Build a string with ANSI sequences removed, plus a map from each
 * visible-character index back to its index in the original string.
 * map[visibleLength] === original.length (sentinel).
 */
function buildVisibleMap(str) {
  var stripped = '';
  var map = [];
  var lastIndex = 0;
  ANSI_RE.lastIndex = 0;
  var match;
  while ((match = ANSI_RE.exec(str)) !== null) {
    for (var i = lastIndex; i < match.index; i++) {
      map.push(i);
      stripped += str.charAt(i);
    }
    lastIndex = match.index + match[0].length;
  }
  for (var j = lastIndex; j < str.length; j++) {
    map.push(j);
    stripped += str.charAt(j);
  }
  map.push(str.length);
  return { stripped: stripped, map: map };
}

module.exports = function(str, options) {
  options = options || {};
  if (str == null) {
    return str;
  }

  var width = options.width || 50;
  var indent = (typeof options.indent === 'string')
    ? options.indent
    : '  ';

  var newline = options.newline || '\n' + indent;
  var escape = typeof options.escape === 'function'
    ? options.escape
    : identity;

  var regexString = '.{1,' + width + '}';
  if (options.cut !== true) {
    regexString += '([\\s\u200B]+|$)|[^\\s\u200B]+?([\\s\u200B]+|$)';
  }

  var re = new RegExp(regexString, 'g');
  var visible = buildVisibleMap(str);
  var matches = visible.stripped.match(re) || [];
  var lines = [];
  var strippedPos = 0;
  var origPos = 0;

  // Slice ends just past the last visible character of each match so that
  // ANSI sequences meant for the next visible character stay on that line.
  for (var m = 0; m < matches.length; m++) {
    strippedPos += matches[m].length;
    var end = visible.map[strippedPos - 1] + 1;
    lines.push(str.slice(origPos, end));
    origPos = end;
  }

  // Trailing ANSI (or other non-visible) after the last wrapped character.
  if (lines.length > 0 && origPos < str.length) {
    lines[lines.length - 1] += str.slice(origPos);
  }

  var result = indent + lines.map(function(line) {
    if (line.slice(-1) === '\n') {
      line = line.slice(0, line.length - 1);
    }
    return escape(line);
  }).join(newline);

  if (options.trim === true) {
    result = trimTabAndSpaces(result);
  }
  return result;
};

function identity(str) {
  return str;
}
