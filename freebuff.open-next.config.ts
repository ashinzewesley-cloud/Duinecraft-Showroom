import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2 from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import queue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import tags from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache";

export default defineCloudflareConfig({
  incrementalCache: r2,
  queue,
  tagCache: tags({ baseShardSize: 4 }),
});
