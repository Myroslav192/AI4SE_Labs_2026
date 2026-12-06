# plugins

- Bundled jqPlot extensions include bar/pie/donut renderers, date/category/log axes, canvas labels, cursor/highlighter and point-label helpers.
- These minified vendor files register symbols on `$.jqplot`; view scripts select the required plugins. Preserve dependency ordering and avoid duplicating application chart logic here.
