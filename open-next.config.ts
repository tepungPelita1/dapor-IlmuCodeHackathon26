import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// every page reads the session, so there is nothing to keep in a shared cache
export default defineCloudflareConfig({});
