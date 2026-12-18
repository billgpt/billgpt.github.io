// Blank lines separate sets; indentation keeps wrapped lines aligned.
// A line introducing more-indented content is an existing set heading.
export function workoutBlocks(text) {
  return text.trimEnd().split(/\n[ \t]*\n/).filter(block => block.trim()).map(block => {
    const lines = block.split('\n').map(raw => {
      const whitespace = raw.match(/^[ \t]*/)[0];
      return { indent: whitespace.replace(/\t/g, '    ').length, text: raw.slice(whitespace.length) };
    });
    return lines.map((line, index) => ({ ...line, heading: (lines[index + 1]?.indent ?? 0) > line.indent }));
  });
}
