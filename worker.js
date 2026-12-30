
const OWNER = "izame76";
const REPO = "PETARD";
const FILE = "memories.json";
const BRANCH = "main";
const ORIGIN = "https://izame76.github.io";

export default {
  async fetch(request, env) {
    const headers = {
      "Access-Control-Allow-Origin": ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Content-Type": "application/json",
      "Vary": "Origin"
    };

    const respond = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers });

    if (request.headers.get("Origin") &&
        request.headers.get("Origin") !== ORIGIN) {
      return respond({ error: "Origine interdite" }, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    if (new URL(request.url).pathname.replace(/\/+$/, "") !== "/memories") {
      return respond({ error: "Route inconnue" }, 404);
    }

    if (request.method === "GET") {
      const result = await fetch(
        `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}`
      );

      if (!result.ok) return respond({ error: "Lecture GitHub impossible" }, 502);

      return new Response(await result.text(), { headers });
    }

    if (request.method !== "POST") {
      return respond({ error: "Méthode interdite" }, 405);
    }

    if (!env.GITHUB_TOKEN || !env.APP_PASSWORD) {
      return respond({ error: "Secrets manquants" }, 500);
    }

    if (request.headers.get("Authorization") !== `Bearer ${env.APP_PASSWORD}`) {
      return respond({ error: "Mot de passe incorrect" }, 401);
    }

    let data;

    try {
      data = await request.json();
      if (!data || !Array.isArray(data.memories)) throw new Error();
    } catch {
      return respond({ error: "JSON invalide" }, 400);
    }

    const api = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}`;

    const ghHeaders = {
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "PETARD-SYNC"
    };

    try {
      const current = await fetch(api, { headers: ghHeaders });
      let sha;

      if (current.ok) {
        sha = (await current.json()).sha;
      } else if (current.status !== 404) {
        return respond({ error: "Impossible de lire GitHub" }, 502);
      }

      const bytes = new TextEncoder().encode(JSON.stringify(data, null, 2));
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);

      const body = {
        message: "Sauvegarde des souvenirs PETARD",
        content: btoa(binary),
        branch: BRANCH
      };

      if (sha) body.sha = sha;

      const saved = await fetch(api, {
        method: "PUT",
        headers: {
          ...ghHeaders,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!saved.ok) {
        return respond({
          error: "Erreur GitHub",
          details: await saved.text()
        }, 502);
      }

      return respond({ success: true });
    } catch (error) {
      return respond({ error: String(error) }, 500);
    }
  }
};
