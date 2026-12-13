// @ts-check

/**
 * Wraps every Markdown table in `<div class="table-wrap">` (the scroll box) and
 * copies each column's header text onto its body cells as `data-label`.
 *
 * Tables whose cells hold sentences rather than values get `table-dense` on the
 * wrapper. CSS then lets them grow past the reading column on wide screens and
 * turns each row into a labelled card on phones (see `.table-wrap` in global.css),
 * where a sideways-scrolling grid of paragraphs is unreadable.
 *
 * Astro caches rendered posts in .astro/data-store.json and does not notice a
 * change to this file: delete that cache to see an edit here take effect.
 */

/** Average characters per body row at or above which a table counts as dense:
 *  past this, most cells wrap to several lines inside the 48rem reading column. */
const DENSE_AVG_ROW = 90;
/** Characters in one body row at or above which a table counts as dense. */
const DENSE_ROW = 160;

/** @param {any} node @returns {any} */
const clone = (node) => {
  /** @type {any} */
  const out = { type: node.type };
  if ('tagName' in node) out.tagName = node.tagName;
  if ('value' in node) out.value = node.value;
  if (node.properties) out.properties = { ...node.properties };
  if (node.children) out.children = node.children.map(clone);
  return out;
};

/** @param {any} node @returns {string} */
const text = (node) =>
  node.type === 'text' ? node.value : (node.children ?? []).map(text).join('');

/** @param {any} node @param {string} tag @returns {any[]} */
const elements = (node, tag) => (node.children ?? []).filter((c) => c.type === 'element' && c.tagName === tag);

/** @type {import('satteri').HastPluginEntry} */
export const tablesPlugin = () => ({
  name: 'tables',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      const table = clone(node);
      const thead = elements(table, 'thead')[0];
      const headRow = thead ? elements(thead, 'tr')[0] : undefined;
      const labels = headRow ? [...elements(headRow, 'th'), ...elements(headRow, 'td')].map((c) => text(c).trim()) : [];

      let rows = 0;
      let chars = 0;
      let longestRow = 0;
      for (const tbody of elements(table, 'tbody')) {
        for (const tr of elements(tbody, 'tr')) {
          let row = 0;
          elements(tr, 'td').forEach((td, i) => {
            const len = text(td).trim().length;
            chars += len;
            row += len;
            if (labels[i]) td.properties = { ...td.properties, dataLabel: labels[i] };
          });
          rows += 1;
          longestRow = Math.max(longestRow, row);
        }
      }

      const dense = rows > 0 && (chars / rows >= DENSE_AVG_ROW || longestRow >= DENSE_ROW);
      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'div',
        properties: { className: dense ? ['table-wrap', 'table-dense'] : ['table-wrap'] },
        children: [table],
      });
    },
  },
});
