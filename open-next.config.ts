import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every page reads live data, so no page cache is needed yet.
export default defineCloudflareConfig({});
