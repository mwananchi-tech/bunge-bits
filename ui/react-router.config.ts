import type { Config } from "@react-router/dev/config";

export default {
  ssr: true,
  // Required by @cloudflare/vite-plugin, which builds the server for workerd.
  future: { v8_viteEnvironmentApi: true },
} satisfies Config;
