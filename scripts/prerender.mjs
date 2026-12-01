
import puppeteer from "puppeteer";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE_URL = "http://127.0.0.1:4173";

const routes = [
  "/",
  "/referees",
  "/books",
  "/videos",
  "/webinars",
  "/coaches",
  "/vault",
];

const server = spawn(
  "pnpm",
  ["exec", "vite", "preview", "--host", "127.0.0.1", "--port", "4173", "--strictPort"],
  {
    stdio: "inherit",
    shell: true,
  }
);

let browser;

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(BASE_URL);
      if (response.ok) return;
    } catch {
      // Server is not ready yet.
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error("Vite preview server did not start.");
}

async function prerender() {
  try {
    console.log("Starting Vite preview...");
    await waitForServer();

    browser = await puppeteer.launch({
      headless: true,
    });

    const page = await browser.newPage();

    for (const route of routes) {
      console.log(`Prerendering: ${route}`);

      await page.goto(`${BASE_URL}${route}`, {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });

      // Wait for React and the page-specific SEO hook.
      await page.waitForFunction(
        (expectedPath) => {
          const canonical = document.querySelector(
            'link[rel="canonical"]'
          );

          const canonicalPath = canonical
            ? new URL(canonical.href).pathname.replace(/\/$/, "") || "/"
            : "";

          const actualPath =
            window.location.pathname.replace(/\/$/, "") || "/";

          const hasPageContent =
            document.querySelector("#root")?.innerText.trim().length > 0;

          return (
            actualPath === expectedPath &&
            canonicalPath === expectedPath &&
            document.title.length > 0 &&
            hasPageContent
          );
        },
        { timeout: 30000 },
        route
      );

      // Allow final React updates to settle.
      await new Promise((resolve) => setTimeout(resolve, 500));

      const html = await page.content();

      const outputDirectory =
        route === "/"
          ? path.resolve("dist")
          : path.resolve("dist", route.slice(1));

      await mkdir(outputDirectory, { recursive: true });

      const outputFile = path.join(outputDirectory, "index.html");

      await writeFile(outputFile, html, "utf8");

      console.log(`Saved: ${outputFile}`);
      console.log(`Title: ${await page.title()}`);
    }

    console.log("\nAll seven routes prerendered successfully.");
  } finally {
    if (browser) {
      await browser.close();
    }

    server.kill();
  }
}

prerender().catch((error) => {
  console.error("Prerendering failed:", error);
  process.exit(1);
});
