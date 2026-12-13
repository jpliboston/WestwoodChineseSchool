import { HtmlBasePlugin } from "@11ty/eleventy";

export default function (eleventyConfig) {
  // Prefixes every root-relative URL with pathPrefix (see bottom of file).
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  eleventyConfig.addGlobalData("year", () => new Date().getFullYear());
  // Register buttons go to the new form once its back end is connected
  // (site.json registrationEndpoint), and to the old form until then.
  eleventyConfig.addGlobalData("registerUrl", async () => {
    const { readFile } = await import("node:fs/promises");
    const site = JSON.parse(await readFile("src/_data/site.json", "utf8"));
    return site.registrationEndpoint ? "/register/" : site.oldRegistrationUrl;
  });

  eleventyConfig.addCollection("news", (api) =>
    api
      .getFilteredByGlob("src/news/*.md")
      .filter((post) => !post.data.draft)
      .sort((a, b) => b.date - a.date)
  );

  const parse = (d) => (d instanceof Date ? d : new Date(`${d}T12:00:00Z`));
  const fmt = (d, opts) => parse(d).toLocaleDateString("en-US", { timeZone: "UTC", ...opts });

  // "September 13, 2026"
  eleventyConfig.addFilter("longDate", (d) => fmt(d, { month: "long", day: "numeric", year: "numeric" }));
  // "Sun, Sep 13"
  eleventyConfig.addFilter("shortDate", (d) => fmt(d, { weekday: "short", month: "short", day: "numeric" }));
  // "September 2026"
  eleventyConfig.addFilter("monthYear", (d) => fmt(d, { month: "long", year: "numeric" }));
  eleventyConfig.addFilter("isoDate", (d) => parse(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter("money", (n) => `$${Number(n).toLocaleString("en-US")}`);

  // Dates in calendar.json that have not passed yet, relative to build time.
  eleventyConfig.addFilter("upcoming", (dates) => {
    const today = new Date().toISOString().slice(0, 10);
    return dates.filter((d) => d.date >= today);
  });

  // Plain-text excerpt for news listings.
  eleventyConfig.addFilter("excerpt", (html = "", len = 180) => {
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return text.length > len ? text.slice(0, len).replace(/\s+\S*$/, "") + "…" : text;
  });

  eleventyConfig.addFilter("byDate", (list, date) => list.find((x) => x.date === date));
  eleventyConfig.addFilter("byId", (list, id) => list.find((x) => x.id === id));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    // Set PATH_PREFIX=/repo-name/ when the site is served from a sub-folder
    // (for example a GitHub Pages preview). Leave unset for westwoodcs.org.
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
