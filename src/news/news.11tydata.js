// Settings shared by every notice in this folder.
// The web address comes from the file name, so staff never type one:
//   2026-11-25-happy-thanksgiving-2026.md  ->  /news/happy-thanksgiving-2026/
// A notice marked as a draft is not published.
export default {
  layout: "post.njk",
  eleventyComputed: {
    permalink: (data) => {
      if (data.draft) return false;
      if (data.permalink) return data.permalink;
      let slug = (data.page.fileSlug || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      // A file named only in Chinese (or anything else) still gets a working address.
      if (!slug) slug = "notice-" + data.page.date.toISOString().slice(0, 10);
      return `/news/${slug}/`;
    },
  },
};
