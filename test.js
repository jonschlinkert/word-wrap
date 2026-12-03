'use strict';

require('mocha');
var assert = require('assert');
var wrap = require('./');

var str = 'A project without documentation is like a project that doesn\'t exist. Verb solves this by making it dead simple to generate project documentation, using simple markdown templates, with zero configuration required.        ';

describe('wrap', function () {
  it('should use defaults to wrap words in the given string:', function () {
    assert.equal(wrap(str), '  A project without documentation is like a project \n  that doesn\'t exist. Verb solves this by making it \n  dead simple to generate project documentation, \n  using simple markdown templates, with zero \n  configuration required.        ');
  });

  it('should wrap to the specified width:', function () {
    assert.equal(wrap(str, {width: 40}), '  A project without documentation is like \n  a project that doesn\'t exist. Verb \n  solves this by making it dead simple to \n  generate project documentation, using \n  simple markdown templates, with zero \n  configuration required.        ');
  });

  it('should indent the specified amount:', function () {
    assert.equal(wrap(str, {indent: '      '}), '      A project without documentation is like a project \n      that doesn\'t exist. Verb solves this by making it \n      dead simple to generate project documentation, \n      using simple markdown templates, with zero \n      configuration required.        ');
  });

  it('should use the given string for newlines:', function () {
    assert.equal(wrap(str, {newline: '\n\n-'}), '  A project without documentation is like a project \n\n-that doesn\'t exist. Verb solves this by making it \n\n-dead simple to generate project documentation, \n\n-using simple markdown templates, with zero \n\n-configuration required.        ');
  });

  it('should run the escape function on each line', function () {
    assert.equal(
      wrap(str, {escape: function(e) {return e.replace('\'', '\\\'')}}),
      '  A project without documentation is like a project \n  that doesn\\\'t exist. Verb solves this by making it \n  dead simple to generate project documentation, \n  using simple markdown templates, with zero \n  configuration required.        '
    )
  });

  it('should trim trailing whitespace:', function () {
    assert.equal(wrap(str, {trim: true}), '  A project without documentation is like a project\n  that doesn\'t exist. Verb solves this by making it\n  dead simple to generate project documentation,\n  using simple markdown templates, with zero\n  configuration required.');
  });

  it('should trim trailing whitespace (even for empty lines):', function () {
    assert.equal(wrap("a \n\nb \n \nc\t", {trim: true}), '  a\n\n  b\n\n  c');
  });

  it('should handle strings with just newlines', function () {
    assert.equal(wrap('\r\n', {indent: '\r\n', width: 18}), '\r\n');
  });

  it('should handle newlines that occur at the same position as `options.width`', function () {
    assert.equal(wrap('asdfg\nqwert', {width:5}), '  asdfg\n  qwert');
    assert.equal(wrap('aaaaaa\nbbbbbb\ncccccc', {width:6}), '  aaaaaa\n  bbbbbb\n  cccccc');
  });

  it('should handle strings that break where there are multiple spaces', function() {
    assert.equal(wrap('foo foo.  bar', {width:8}), '  foo foo.  \n  bar');
    assert.equal(wrap('foo foo.  bar', {width:8, trim: true}), '  foo foo.\n  bar');
  });

  it('should cut one long word', function() {
    assert.equal(wrap('Supercalifragilisticexpialidocious', {width:24, cut:true}), '  Supercalifragilisticexpi\n  alidocious');
  });

  it('should cut long words', function() {
    assert.equal(wrap('Supercalifragilisticexpialidocious and Supercalifragilisticexpialidocious', {width:24, cut:true}), '  Supercalifragilisticexpi\n  alidocious and Supercali\n  fragilisticexpialidociou\n  s');
  });

  it('should wrap on zero space characters', function () {
    assert.equal(
      wrap('Supercalifragilistic\u200Bexpialidocious', {width: 24}),
      '  Supercalifragilistic\u200B\n  expialidocious'
    );
  });

  it('should ignore ANSI colour codes when measuring wrap width:', function () {
    var green = '\u001b[32m';
    var red = '\u001b[31m';
    var reset = '\u001b[39m';
    var bold = '\u001b[1m';
    var unbold = '\u001b[22m';
    var yellow = '\u001b[33m';

    // Visible text fits in width; ANSI must not force an early wrap.
    assert.equal(
      wrap(green + 'hello' + reset + ' world', {width: 11, indent: ''}),
      green + 'hello' + reset + ' world'
    );

    // Same wrapping as the plain string, with colours preserved in output.
    var plain = 'this is a long string';
    var colored = green + 'this' + reset + ' ' + red + 'is' + reset + ' a long string';
    assert.equal(
      wrap(colored, {width: 20, indent: ''}).replace(/\u001b\[[\d;]*m/g, ''),
      wrap(plain, {width: 20, indent: ''})
    );
    assert.equal(
      wrap(colored, {width: 20, indent: ''}),
      green + 'this' + reset + ' ' + red + 'is' + reset + ' a long \nstring'
    );

    // Issue #28 example: chalk-style coloured words wrap on visible width.
    var issue = green + 'this' + reset + ' ' + red + 'is' + reset +
      ' a long string ' + bold + 'to be' + unbold + ' ' + yellow + 'wrapped' + reset;
    assert.equal(
      wrap(issue, {width: 5, indent: '', trim: true}).replace(/\u001b\[[\d;]*[A-Za-z]/g, ''),
      wrap('this is a long string to be wrapped', {width: 5, indent: '', trim: true})
    );
  });

  it('should preserve ANSI codes when cutting long words:', function () {
    var red = '\u001b[31m';
    var reset = '\u001b[39m';
    var word = red + 'Supercalifragilisticexpialidocious' + reset;
    assert.equal(
      wrap(word, {width: 24, cut: true, indent: ''}),
      red + 'Supercalifragilisticexpi\nalidocious' + reset
    );
  });
});
