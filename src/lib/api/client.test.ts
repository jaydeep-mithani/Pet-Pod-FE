/** @jest-environment node */
// The client only needs fetch/Response, which Node provides natively.
import { api } from "./client";
import { ApiError } from "./errors";

const json = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const fetchMock = jest.fn<Promise<Response>, [string, RequestInit?]>();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock as unknown as typeof fetch;
});

const calls = () =>
  fetchMock.mock.calls.map(([url, init]) => `${init?.method ?? "GET"} ${url}`);

describe("api client", () => {
  it("sends JSON with cookies to the configured base URL", async () => {
    fetchMock.mockResolvedValueOnce(json(200, { ok: true }));
    await expect(api.post("/things", { a: 1 })).resolves.toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/things");
    expect(init).toMatchObject({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ a: 1 }),
    });
  });

  it("refreshes once on 401 and retries the original request", async () => {
    fetchMock
      .mockResolvedValueOnce(json(401))
      .mockResolvedValueOnce(json(200)) // /auth/refresh
      .mockResolvedValueOnce(json(200, { id: "me" }));

    await expect(api.get("/users/me")).resolves.toEqual({ id: "me" });
    expect(calls()).toEqual([
      "GET http://api.test/users/me",
      "POST http://api.test/auth/refresh",
      "GET http://api.test/users/me",
    ]);
  });

  it("surfaces the original 401 when the refresh itself fails", async () => {
    fetchMock
      .mockResolvedValueOnce(json(401, { message: "Unauthorized" }))
      .mockResolvedValueOnce(json(401)); // refresh rejected

    const err = await api.get("/users/me").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry forever when the retried request is 401 again", async () => {
    fetchMock
      .mockResolvedValueOnce(json(401))
      .mockResolvedValueOnce(json(200)) // refresh ok
      .mockResolvedValueOnce(json(401)); // still unauthorized

    await expect(api.get("/users/me")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does NOT refresh on 403 (e.g. a wrong re-entered password)", async () => {
    fetchMock.mockResolvedValueOnce(
      json(403, { message: "Current password is incorrect" }),
    );

    await expect(
      api.patch("/auth/password", { currentPassword: "x", newPassword: "y" }),
    ).rejects.toMatchObject({
      status: 403,
      message: "Current password is incorrect",
    });
    expect(calls()).toEqual(["PATCH http://api.test/auth/password"]);
  });

  it("shares one refresh between concurrent 401s", async () => {
    let releaseRefresh!: () => void;
    fetchMock.mockImplementation((url) => {
      if (url.endsWith("/auth/refresh")) {
        return new Promise((resolve) => {
          releaseRefresh = () => resolve(json(200));
        });
      }
      const seen = fetchMock.mock.calls.filter(([u]) => u === url).length;
      return Promise.resolve(seen === 1 ? json(401) : json(200, { url }));
    });

    const both = Promise.all([api.get("/a"), api.get("/b")]);
    await new Promise((r) => setTimeout(r, 0));
    releaseRefresh();
    await expect(both).resolves.toEqual([
      { url: "http://api.test/a" },
      { url: "http://api.test/b" },
    ]);
    expect(calls().filter((c) => c.endsWith("/auth/refresh"))).toHaveLength(1);
  });

  it("uses the first validation message and exposes all of them", async () => {
    fetchMock.mockResolvedValueOnce(
      json(400, { message: ["name is too short", "city is required"] }),
    );
    const err = (await api
      .post("/pets", {})
      .catch((e: unknown) => e)) as ApiError;
    expect(err.message).toBe("name is too short");
    expect(err.fieldErrors).toEqual(["name is too short", "city is required"]);
  });

  it("sends a JSON body with DELETE (account deletion needs one)", async () => {
    fetchMock.mockResolvedValueOnce(json(200, { ok: true }));
    await api.delete("/users/me", { password: "secret" });
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: "DELETE",
      body: JSON.stringify({ password: "secret" }),
    });
  });
});
