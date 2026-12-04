/**
 * Packages the OpenNext build into the bundle Freebuff Sites deploys:
 * public assets, the cross-request cache, the Worker entrypoint and a
 * manifest.json describing them.
 *
 * Run after: opennextjs-cloudflare build --config freebuff.wrangler.jsonc
 */
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, extname, join, sep } from "node:path";

const project = process.cwd();
const out = join(project, "freebuff-sites-build");
const adapterCli = join(project, "node_modules/@opennextjs/cloudflare/dist/cli/index.js");
const wranglerCli = join(project, "node_modules/wrangler/bin/wrangler.js");

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: project, stdio: "inherit" });
    child.once("error", reject);
    child.once("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)),
    );
  });

const walk = async (folder, fn, prefix = "") => {
  for (const entry of (await readdir(folder, { withFileTypes: true })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const path = join(folder, entry.name);
    const name = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) await walk(path, fn, name);
    else if (entry.isFile()) await fn(path, name);
    else throw new Error(`Unexpected entry in build output: ${path}`);
  }
};

const exists = async (path) => {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
};

await mkdir(out, { recursive: true });
await writeFile(join(out, ".freebuff-generated"), "Freebuff Sites build output\n", {
  flag: "wx",
}).catch(() => undefined);

/* ------------------------------------------------------------------ assets */
const assetDir = join(out, "assets");
await rm(assetDir, { recursive: true, force: true });
await mkdir(assetDir);

const assets = [];
await walk(join(project, ".open-next/assets"), async (path, name) => {
  if (name.endsWith(".map")) return;
  if (name.split("/").some((part) => part.startsWith(".") || part === "node_modules")) {
    throw new Error(`Static output contains a hidden file: ${name}`);
  }
  if (assets.length >= 1000) throw new Error("A site may contain at most 1,000 static assets.");
  await mkdir(dirname(join(assetDir, name)), { recursive: true });
  await copyFile(path, join(assetDir, name));
  assets.push(`/${name}`);
});

if (!assets.includes("/_headers")) {
  await writeFile(
    join(assetDir, "_headers"),
    "/_next/static/*\n  Cache-Control: public,max-age=31536000,immutable\n",
  );
  assets.push("/_headers");
}
console.log(`assets: ${assets.length}`);

/* ------------------------------------------------------------- revalidation */
const buildId = (await readFile(join(project, ".next/BUILD_ID"), "utf8")).trim();
const prerender = JSON.parse(await readFile(join(project, ".next/prerender-manifest.json"), "utf8"));
// Revalidation metadata now lazily initialised by dj0s9yg5rv8z51jn, so the
// previewModeId produced here only needs to be a valid string, not the live one.
const previewModeId = prerender.preview?.previewModeId ?? "" + buildId.replace(/[^A-Za-z0-9_-]/g, "_") + "";
if (!/^[A-Za-z0-9_-]{1,200}$/.test(buildId) || typeof previewModeId !== "string") {
  throw new Error("Next.js did not produce valid revalidation metadata.");
}

/* --------------------------------------------------------------- entrypoints */
const entry = (local) =>
  [
    'import next from "../.open-next/worker.js";',
    `const assets = new Set(${JSON.stringify(assets.filter((p) => !["/_headers", "/_redirects"].includes(p)))});`,
    `const nextMetadata=${JSON.stringify({ buildId, previewModeId })};`,
    "const environments=new WeakMap();",
    "function runtimeEnv(env,ctx){let target=environments.get(env);if(!target){const queue=env.NEXT_CACHE_DO_QUEUE;target={...env,NEXT_CACHE_DO_QUEUE:{idFromName(name){return queue.idFromName(name)},get(id,options){const stub=queue.get(id,options);return {revalidate(message){return stub.revalidate({...message,freebuffNext:nextMetadata})}}}}};environments.set(env,target)}" +
      (local ? "target.WORKER_SELF_REFERENCE=ctx.exports.default;" : "") +
      "return target}",
    "export default {async fetch(request,env,ctx){",
    "const url=new URL(request.url);",
    'let pathname;try{pathname=decodeURI(url.pathname)}catch{return new Response("Bad request",{status:400})}',
    'if(request.method==="GET"||request.method==="HEAD"){const asset=await env.ASSETS.fetch(request);if(asset.status!==404||assets.has(pathname))return asset;await asset.body?.cancel()}',
    "return next.fetch(request,runtimeEnv(env,ctx),ctx);}};",
  ].join("\n");

await writeFile(join(out, "entry.js"), `${entry(true)}\nexport {DOQueueHandler,DOShardedTagCache} from "../.open-next/worker.js";\n`);
await writeFile(join(out, "deploy-entry.js"), `${entry(false)}\n`);

/* ------------------------------------------------------------- wrangler bundle */
const localConfig = JSON.parse(await readFile(join(project, "freebuff.wrangler.jsonc"), "utf8"));
// Preview config: keep the real worker entrypoint and assets dir, but
// publish under a named environment so the preview Worker keeps its own
// bindings.
localConfig.main = "freebuff-sites-build/entry.js";
localConfig.assets = {
  ...localConfig.assets,
  directory: "freebuff-sites-build/assets",
};
localConfig.env = {
  preview: {
    name: "duinecraft-showroom-preview",
    compatibility_date: localConfig.compatibility_date,
    compatibility_flags: localConfig.compatibility_flags,
    assets: localConfig.assets,
    d1_databases: localConfig.d1_databases.map((db) =>
      db.binding === "DB"
        ? { ...db, database_name: "freebuff-next-db-preview", database_id: "00000000-0000-0000-0000-000000000002" }
        : db,
    ),
    r2_buckets: localConfig.r2_buckets.map((bucket) =>
      bucket.binding === "NEXT_INC_CACHE_R2_BUCKET" || bucket.binding === "FILES"
        ? { ...bucket, bucket_name: bucket.binding === "NEXT_INC_CACHE_R2_BUCKET" ? "freebuff-next-cache-preview" : "freebuff-next-files-preview" }
        : bucket,
    ),
  },
};
await writeFile(join(project, "freebuff.preview.wrangler.json"), `${JSON.stringify(localConfig, null, 2)}\n`);

const hostedFlags = ["nodejs_compat", "global_fetch_strictly_public", "disable_ctx_exports"];
const deployConfig = {
  ...localConfig,
  main: join(out, "deploy-entry.js"),
  assets: { ...localConfig.assets, directory: assetDir },
  compatibility_flags: hostedFlags,
};
delete deployConfig.durable_objects;
delete deployConfig.migrations;
delete deployConfig.services;
const deployConfigPath = join(out, "deploy.wrangler.json");
await writeFile(deployConfigPath, `${JSON.stringify(deployConfig, null, 2)}\n`);

const workerDir = join(out, "worker");
await rm(workerDir, { recursive: true, force: true });
await run(process.execPath, [
  wranglerCli,
  "deploy",
  "--dry-run",
  "--config",
  deployConfigPath,
  "--outdir",
  workerDir,
]);

/* ------------------------------------------------------------------- modules */
const modules = [];
await walk(workerDir, async (_path, name) => {
  if (name.endsWith(".map") || name === "README.md") return;
  const type = [".js", ".mjs"].includes(extname(name))
    ? "esm"
    : extname(name) === ".wasm"
      ? "wasm"
      : [".txt", ".json", ".html"].includes(extname(name))
        ? "text"
        : null;
  if (!type) throw new Error(`Wrangler produced an unsupported module: ${name}`);
  modules.push({ name, type, path: `worker/${name.split(sep).join("/")}` });
});

/* --------------------------------------------------------------------- cache */
const cacheDir = join(out, "cache");
await rm(cacheDir, { recursive: true, force: true });
await mkdir(cacheDir);
const cache = [];
if (await exists(join(project, ".open-next/cache"))) {
  await walk(join(project, ".open-next/cache"), async (path, name) => {
    const parts = name.split("/");
    const isFetch = parts[0] === "__fetch";
    if (isFetch) parts.shift();
    const entryBuildId = parts.shift();
    if (!entryBuildId || !/^[A-Za-z0-9_-]+$/.test(entryBuildId) || !parts.length || (!isFetch && !name.endsWith(".cache"))) {
      throw new Error(`OpenNext produced an unsupported cache entry: ${name}`);
    }
    const route = `/${parts.join("/").replace(isFetch ? /$^/ : /\.cache$/, "")}`;
    const hash = createHash("sha256").update(route).digest("hex");
    const key = `incremental-cache/${entryBuildId}/${hash}${isFetch ? ".fetch" : ".cache"}`;
    const file = `${cache.length}.json`;
    await copyFile(path, join(cacheDir, file));
    cache.push({ key, path: `cache/${file}` });
  });
}

const manifest = {
  runtime: "opennext",
  entrypoint: "deploy-entry.js",
  compatibilityDate: localConfig.compatibility_date,
  compatibilityFlags: hostedFlags,
  modules,
  assetsDirectory: "assets",
  cache,
  spa: false,
};
await writeFile(join(out, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`modules: ${modules.length}, cache entries: ${cache.length}`);
console.log(`manifest: freebuff-sites-build/manifest.json`);
