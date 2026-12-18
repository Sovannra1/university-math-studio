/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Lesson JSON is read from disk at request time, so ship it with the route
  outputFileTracingIncludes: {
    "/api/lesson": ["./src/data/subjects.json", "./src/data/calculus/*.json"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
