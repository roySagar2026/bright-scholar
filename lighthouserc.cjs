module.exports = {
  ci: {
    collect: {
      // Starts the production server (run `pnpm build` first) and tests these pages as a phone.
      startServerCommand: "pnpm start",
      startServerReadyPattern: "Ready",
      startServerReadyTimeout: 60000,
      url: [
        "http://localhost:3000/",
        "http://localhost:3000/about",
        "http://localhost:3000/academics/fees",
        "http://localhost:3000/admissions",
        "http://localhost:3000/contact",
      ],
      numberOfRuns: 2,
      settings: { chromeFlags: "--no-sandbox --headless=new" },
    },
    assert: {
      assertions: {
        // Speed depends on the machine, so these warn instead of failing the build.
        "categories:performance": ["warn", { minScore: 0.85 }],
        "categories:best-practices": ["warn", { minScore: 0.9 }],
        "largest-contentful-paint": ["warn", { maxNumericValue: 2500 }],
        "total-blocking-time": ["warn", { maxNumericValue: 300 }],

        // These fail the build.
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],

        // The basics search engines need. ("is-crawlable" is left out: test sites are deliberately noindex.)
        "document-title": ["error", { minScore: 1 }],
        "meta-description": ["error", { minScore: 1 }],
        canonical: ["error", { minScore: 1 }],
        "html-has-lang": ["error", { minScore: 1 }],
        viewport: ["error", { minScore: 1 }],
        "image-alt": ["error", { minScore: 1 }],
        "link-text": ["error", { minScore: 1 }],
        "crawlable-anchors": ["error", { minScore: 1 }],
        "robots-txt": ["error", { minScore: 1 }],
      },
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};
