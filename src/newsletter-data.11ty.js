// Publishes the notices that staff ticked "Email this notice to newsletter
// subscribers" as /assets/newsletter.json. The school's Google Apps Script
// reads this every 15 minutes and emails each notice once (apps-script/Code.gs,
// sendNewsletters). Drafts are never in the news collection, so never sent.
export default class {
  data() {
    return { permalink: "/assets/newsletter.json", eleventyExcludeFromCollections: true };
  }
  render({ collections }) {
    const notices = collections.news
      .filter((post) => post.data.emailSubscribers === true)
      .slice(0, 10)
      .map((post) => ({
        id: post.url,
        url: post.url,
        title: post.data.title,
        titleZh: post.data.titleZh || "",
        date: post.date.toISOString().slice(0, 10),
        html: post.content,
      }));
    return JSON.stringify({ notices }, null, 2);
  }
}
