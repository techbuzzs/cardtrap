import type { CapacitorConfig } from "@capacitor/cli";
import { APP_CONFIG } from "./src/lib/appConfig";

const config: CapacitorConfig = {
  appId: "xyz.apps004044.starter",
  appName: APP_CONFIG.APP_NAME,
  webDir: "dist",
};

export default config;
