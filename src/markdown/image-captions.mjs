// @ts-check

/**
 * Turns standalone Markdown image paragraphs (`![caption](path)`) into
 * `<figure class="prose-figure"><img ...><figcaption>caption</figcaption></figure>`
 * so alt text renders as a terminal-styled caption underneath the image.
 */
/** @type {import('satteri').HastPluginEntry} */
export const imageCaptionsPlugin = () => ({
  name: 'image-captions',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const meaningful = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
      if (meaningful.length !== 1) return;
      const img = meaningful[0];
      if (img.type !== 'element' || img.tagName !== 'img') return;

      const alt = typeof img.properties?.alt === 'string' ? img.properties.alt.trim() : '';
      /** @type {any[]} */
      const children = [{ type: 'element', tagName: 'img', properties: { ...img.properties }, children: [] }];
      if (alt) {
        children.push({
          type: 'element',
          tagName: 'figcaption',
          properties: {},
          children: [{ type: 'text', value: alt }],
        });
      }

      ctx.replaceNode(node, {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['prose-figure'] },
        children,
      });
    },
  },
});
