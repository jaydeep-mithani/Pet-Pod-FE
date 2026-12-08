const VERCEL_VARS = [
  "VERCEL_ENV",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "VERCEL_BRANCH_URL",
  "VERCEL_URL",
  "VERCEL_GIT_COMMIT_REF",
  "PORT",
];

/** Loads the module, and robots.txt, as a deployment with these variables. */
async function load(vars: Record<string, string>) {
  jest.resetModules();
  for (const name of VERCEL_VARS) delete process.env[name];
  Object.assign(process.env, vars);
  const site = await import("./site");
  const robots = (await import("@/app/robots")).default();
  return { ...site, robots };
}

describe("site config", () => {
  const original = { ...process.env };
  afterAll(() => {
    process.env = original;
  });

  it("uses the project's domain and opens up on production", async () => {
    const site = await load({
      VERCEL_ENV: "production",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_PRODUCTION_URL: "petpod.test",
      VERCEL_URL: "pet-pod-abc123.vercel.app",
    });
    expect(site.SITE_URL).toBe("https://petpod.test");
    expect(site.IS_PUBLIC_SITE).toBe(true);
    expect(site.robots.sitemap).toBe("https://petpod.test/sitemap.xml");
  });

  it.each(["dev", "stage"])(
    "keeps the %s site out of search engines",
    async (branch) => {
      const site = await load({
        VERCEL_ENV: "production",
        VERCEL_GIT_COMMIT_REF: branch,
        VERCEL_PROJECT_PRODUCTION_URL: `${branch}.petpod.test`,
      });
      expect(site.SITE_URL).toBe(`https://${branch}.petpod.test`);
      expect(site.IS_PUBLIC_SITE).toBe(false);
      expect(site.robots.sitemap).toBeUndefined();
    },
  );

  it("uses a preview's own address, not the live site's", async () => {
    const site = await load({
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "main",
      VERCEL_PROJECT_PRODUCTION_URL: "petpod.test",
      VERCEL_BRANCH_URL: "pet-pod-git-x.vercel.app",
      VERCEL_URL: "pet-pod-abc123.vercel.app",
    });
    expect(site.SITE_URL).toBe("https://pet-pod-git-x.vercel.app");
    expect(site.IS_PUBLIC_SITE).toBe(false);
  });

  it("falls back to localhost", async () => {
    expect((await load({ PORT: "5500" })).SITE_URL).toBe(
      "http://localhost:5500",
    );
  });

  // A crawler that may not load a page never sees its noindex tag.
  it("lets crawlers load the pages that rely on a noindex tag", async () => {
    const { robots } = await load({});
    const rules = [robots.rules].flat();
    const blocked = rules.flatMap((rule) => rule.disallow ?? []);
    expect(blocked).toContain("/chat");
    for (const path of ["/profile/u1", "/pets/p1", "/admin/reports"]) {
      expect(blocked.filter((prefix) => path.startsWith(prefix))).toEqual([]);
    }
  });
});
