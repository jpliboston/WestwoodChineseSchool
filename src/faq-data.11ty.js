// Publishes the FAQ (src/_data/faq.js) as /assets/faq.json for the
// "Questions? 问答" helper, which loads it the first time it is opened.
export default class {
  data() {
    return { permalink: "/assets/faq.json", eleventyExcludeFromCollections: true };
  }
  render({ faq }) {
    return JSON.stringify(faq);
  }
}
