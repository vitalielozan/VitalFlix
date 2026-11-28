import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  auth: false,
  functions: {
    favorites: {
      name: "VitalFlix favorites API",
      source: "server/favorites.js",
      env: {
        CLERK_PUBLISHABLE_KEY: {
          value: process.env.VITE_CLERK_PUBLISHABLE_KEY,
          required: true,
        },
        APP_ORIGINS: {
          value: process.env.APP_ORIGINS,
          required: false,
        },
      },
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
