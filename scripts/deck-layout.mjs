export const DETAIL = Object.freeze({
  top: 1.15,
  bottom: 6.95,
  rowPadding: 0.53,
  title: { fontSize: 13, lineHeight: 0.25, bold: true },
  body: { fontSize: 11, lineHeight: 0.21, bold: false },
});

export function wrapText(text, fits) {
  if (!text?.trim()) return [];
  return text.replace(/\r\n?/g, "\n").trim().split("\n").flatMap(paragraph => {
    const lines = [];
    let line = "";
    for (const word of paragraph.trim().split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      // URLs and other unbroken words may need a line break too.
      for (const char of word) {
        if (line && !fits(line + char)) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
    return lines;
  });
}

export function detailPages(items, fits) {
  const capacity = DETAIL.bottom - DETAIL.top;
  const pages = [];
  let page = [], used = 0;
  function flush() {
    if (page.length) pages.push(page);
    page = [];
    used = 0;
  }
  for (const item of items) {
    const body = [item.description, item.gccNote, item.platforms].filter(Boolean).join("\n");
    const lines = [
      ...wrapText(item.title, text => fits(text, DETAIL.title)).map(text => ({ type: "title", text })),
      ...wrapText(body, text => fits(text, DETAIL.body)).map(text => ({ type: "body", text })),
    ];
    let row = { item, continued: false, title: [], body: [], height: DETAIL.rowPadding };
    function place() {
      if (page.length === 6 || used + row.height > capacity) flush();
      page.push(row);
      used += row.height;
    }
    // Keep each item together unless its text exceeds an entire slide.
    for (const { type, text } of lines) {
      const lineHeight = DETAIL[type].lineHeight;
      if (row.height + lineHeight > capacity) {
        place();
        flush();
        row = { item, continued: true, title: [], body: [], height: DETAIL.rowPadding };
      }
      row[type].push(text);
      row.height += lineHeight;
    }
    place();
  }
  flush();
  return pages;
}
