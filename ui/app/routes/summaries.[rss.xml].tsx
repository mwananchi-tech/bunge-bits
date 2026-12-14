import { latestStreams } from "~/lib/streams.server";
import { toRssFeed } from "~/lib/utils";

export const loader = async () => {
  const summaries = latestStreams(20);

  const feed = toRssFeed({
    title: "Bunge Bits – Parliamentary Summaries",
    description: "Bite-sized summaries of Kenyan parliamentary proceedings.",
    baseUrl: "https://bunge-bits.mwananchi.tech",
    items: summaries.map((s) => ({
      title: s.title,
      slug: `/summaries/${s.video_id}`,
      date: new Date(s.stream_timestamp),
    })),
  });

  return new Response(feed, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml",
    },
  });
};
