/**
 * End-to-end check of the two-step admin sign-in.
 *
 *   bun scripts/test-signin.ts
 *
 * With no provider key set the development code is printed, so the whole flow
 * can run unattended. Once RESEND_API_KEY is set the code only exists in the
 * inbox: the script stops after step one and tells you to resume with the
 * challenge id it printed:
 *   CHALLENGE_ID=<id> CODE=123456 bun scripts/test-signin.ts
 */

export {};

const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
const password = process.env.ADMIN_PASSWORD ?? "";
const typedCode = process.env.CODE ?? "";

let failures = 0;

function check(label: string, pass: boolean, detail = "") {
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failures += 1;
}

async function post(path: string, body: unknown) {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  return { response, data };
}

async function main() {
  console.log(`Testing ${base}\n`);

  const loginPage = await fetch(`${base}/studio/login`);
  check("sign-in page loads", loginPage.status === 200, `HTTP ${loginPage.status}`);

  const wrongPassword = await post("/api/login", { password: `${password}-nope` });
  check("wrong password is rejected", wrongPassword.response.status === 401, `HTTP ${wrongPassword.response.status}`);

  const foreignOrigin = await fetch(`${base}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
    body: JSON.stringify({ password }),
  });
  check("cross-origin sign-in is blocked", foreignOrigin.status === 403, `HTTP ${foreignOrigin.status}`);

  const resumed = process.env.CHALLENGE_ID ?? "";
  let challengeId = resumed;
  let devCode = "";

  if (resumed) {
    console.log(`      resuming challenge ${resumed}`);
  } else {
    const stepOne = await post("/api/login", { password });
    challengeId = String(stepOne.data.challengeId ?? "");
    devCode = typeof stepOne.data.devCode === "string" ? stepOne.data.devCode : "";
    check("password starts a challenge", stepOne.response.ok && Boolean(challengeId), `HTTP ${stepOne.response.status}`);
    check(
      "no session before the code",
      !stepOne.response.headers.get("set-cookie"),
      stepOne.response.headers.get("set-cookie") ?? "no cookie",
    );
    console.log(`      code goes ${String(stepOne.data.channel ?? "nowhere")} · target ${String(stepOne.data.target ?? "-")}`);
    if (!devCode) console.log(`      challenge id: ${challengeId}`);
  }

  const wrongCode = await post("/api/login/verify", {
    challengeId,
    code: devCode === "000000" ? "111111" : "000000",
  });
  check("wrong code is rejected", wrongCode.response.status === 401, `HTTP ${wrongCode.response.status}`);

  const code = typedCode || devCode;
  if (!code) {
    console.log(
      "\nSTOP: delivery is live, so the code was emailed — not shown here.\n" +
        `Read it from the inbox, then run:\n  CHALLENGE_ID=${challengeId} CODE=<code> bun scripts/test-signin.ts`,
    );
    return;
  }

  const stepTwo = await post("/api/login/verify", { challengeId, code });
  const cookie = stepTwo.response.headers.get("set-cookie") ?? "";
  check("correct code signs in", stepTwo.response.ok && cookie.includes("duinecraft_admin="), `HTTP ${stepTwo.response.status}`);

  const session = cookie.split(";")[0] ?? "";
  const admin = await fetch(`${base}/studio`, { headers: { cookie: session }, redirect: "manual" });
  check("admin panel opens with the session", admin.status === 200, `HTTP ${admin.status}`);

  const anonymous = await fetch(`${base}/studio`, { redirect: "manual" });
  check("admin panel is closed without it", anonymous.status === 307, `HTTP ${anonymous.status}`);

  const replay = await post("/api/login/verify", { challengeId, code });
  check("the code cannot be used twice", replay.response.status === 410, `HTTP ${replay.response.status}`);

  console.log(`\n${failures === 0 ? "All checks passed." : `${failures} check(s) failed.`}`);
  process.exit(failures === 0 ? 0 : 1);
}

await main();
