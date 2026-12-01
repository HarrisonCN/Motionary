'use strict';

var indexTags = require('./index-tags-B5-di3wJ.cjs');

const categoryByTag = /*#__PURE__*/ new Map();
for (const [category, tags] of Object.entries(indexTags.COMPONENT_CATEGORIES)) {
    for (const tag of tags)
        categoryByTag.set(tag, category);
}
/** Resolve either default element name without loading its component implementation. */
function categoryForTag(tag) {
    return categoryByTag.get(tag.replace(/^mo-/, 'usa-'));
}

exports.categoryForTag = categoryForTag;
//# sourceMappingURL=https://raw.githubusercontent.com/HarrisonCN/Motionary/v17.24.0/dist/chunks/category-for-tag-hISuGuYY.cjs.map