import { defineConfig } from "vite";
export default defineConfig({
  server: { host: "127.0.0.1" },
  plugins: [
    {
      name: "stayfill-api",
      configureServer(server) {
        server.middlewares.use("/api/stay", async (req, res, next) => {
          try {
            const { default: handler } =
              await server.ssrLoadModule("/api/stay.js");
            await handler(req, res);
          } catch (e) {
            next(e);
          }
        });
      },
    },
  ],
});
