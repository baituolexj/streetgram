# /// script
# requires-python = ">=3.11"
# ///
"""Google jobs that need a signed-in desktop browser, driven through bb.

uv run google.py index --machine <host-id> --log <file> <url>...
    Ask Search Console to index each URL that is not on Google yet. Stops at the daily limit.
    Logs "<date> <url>" for each accepted request and each page already on Google.
uv run google.py link --machine <host-id> <video-id> <street-url> [--dry-run]
    Put the street page link on the first line of a Short's description. Changes nothing else.
"""
import argparse
import datetime
import json
import subprocess
import sys
import urllib.request
from pathlib import Path

PROPERTY = "sc-domain:streetgram.liongkj.com"

INDEX_JS = """
const p = await browser.getPage("main");
const { url, property } = __ARGS__;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const text = () => p.evaluate(() => document.body.innerText).catch(() => "");
const press = (label) => p.evaluate((label) => {
  const el = [...document.querySelectorAll("span,div,button")].filter((e) => e.offsetParent && e.innerText?.trim().toLowerCase() === label).pop();
  (el?.closest("[role=button],button") ?? el)?.click();
  return Boolean(el);
}, label);
await p.goto("https://search.google.com/search-console?resource_id=" + encodeURIComponent(property));
await wait(5000);
const box = 'input[aria-label^="Inspect any URL"]';
if (!(await p.evaluate((s) => Boolean(document.querySelector(s)), box))) {
  console.log(JSON.stringify({ url, status: "", result: "no access: " + p.url() }));
} else {
  await p.click(box);
  await p.fill(box, url);
  await p.keyboard.press("Enter");
  let t = "";
  for (let i = 0; i < 16; i++) { await wait(2500); t = await text(); if (/request indexing/i.test(t) && /on Google/.test(t)) break; }
  const status = (t.match(/URL is[^\\n]*/) ?? [""])[0];
  let result = "no request button";
  if (/^URL is on Google/.test(status)) result = "already on Google";
  else if (await press("request indexing")) {
    for (let i = 0; i < 20; i++) { await wait(3000); t = await text(); if (/indexing requested|quota|something went wrong/i.test(t)) break; }
    result = (t.match(/indexing requested|[^\\n]*quota[^\\n]*|something went wrong/i) ?? ["timed out"])[0];
    (await press("got it")) || (await press("dismiss"));
  }
  console.log(JSON.stringify({ url, status, result }));
}
"""

LINK_JS = """
const p = await browser.getPage("main");
const { video, street, dry } = __ARGS__;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const boxes = () => p.evaluate(() => [...document.querySelectorAll("#textbox")].map((e) => e.innerText.trim())).catch(() => []);
const open = async () => {
  await p.goto("https://studio.youtube.com/video/" + video + "/edit").catch(() => {});
  for (let i = 0; i < 12; i++) { await wait(2500); const b = await boxes(); if (b.length >= 2 && b[0]) return b; }
  return null;
};
const before = await open();
const done = (result, now) => console.log(JSON.stringify({ video, title: before?.[0], result, description: (now ?? before)?.[1]?.slice(0, 300) }));
if (!before) done("no access: " + p.url());
else if (before[1].includes(street)) done("already linked");
else {
  await p.evaluate((line) => {
    const el = document.querySelectorAll("#textbox")[1];
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("insertText", false, line);
  }, "📍 Kisah penuh dan sumber: " + street + "\\n\\n");
  await wait(1000);
  const edited = await boxes();
  const squash = (s) => s.replace(/\\s+/g, " ").trim();
  const kept = edited[0] === before[0] && edited[1].startsWith("📍") && squash(edited[1]).endsWith(squash(before[1]));
  if (!kept) done("not saved: the edit changed other text", edited);
  else if (dry) done("dry run, not saved", edited);
  else {
    await p.click("#save");
    await wait(6000);
    const after = await open();
    done(after?.[0] === before[0] && after[1].includes(street) ? "linked" : "check by hand: the saved page does not match", after);
  }
}
"""


def bb(*args: str) -> dict:
    run = subprocess.run(["bb", *args, "--json"], capture_output=True, text=True)
    if run.returncode:
        sys.exit(f"bb {args[0]} {args[1]} failed: {(run.stderr or run.stdout).strip()[:400]}")
    return json.loads(run.stdout)


def script(session: str, source: str, args: dict) -> dict:
    out = bb("browser-automation", "run", session, "--timeout", "120s", "--script", source.replace("__ARGS__", json.dumps(args)))
    result = json.loads(out["text"].strip().splitlines()[-1])
    print(json.dumps(result, ensure_ascii=False), flush=True)
    return result


def index(session: str, urls: list[str], log: Path) -> bool:
    for url in urls:
        result = script(session, INDEX_JS, {"url": url, "property": PROPERTY})["result"].lower()
        if "indexing requested" in result or "already on google" in result:
            log.parent.mkdir(parents=True, exist_ok=True)
            with log.open("a") as f:
                f.write(f"{datetime.date.today()} {url}\n")
        elif "quota" in result:
            return True
        elif "no access" in result:
            return False
    return True


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="job", required=True)
    i = sub.add_parser("index")
    i.add_argument("--log", type=Path, required=True)
    i.add_argument("urls", nargs="+")
    k = sub.add_parser("link")
    k.add_argument("video")
    k.add_argument("street")
    k.add_argument("--dry-run", action="store_true")
    for s in (i, k):
        s.add_argument("--machine", required=True)
    a = p.parse_args()

    if a.job == "link":
        with urllib.request.urlopen(urllib.request.Request(a.street, headers={"user-agent": "streetgram-daily"}), timeout=15) as r:
            if r.status != 200:
                sys.exit(f"{a.street} answered {r.status}")
    desktops = bb("browser", "instances", "--host", a.machine)["instances"]
    if not desktops:
        sys.exit("No bb desktop window is open on that machine, so nothing was sent.")
    session = bb("browser-automation", "open", "--backend", "desktop", "--machine", a.machine, "--desktop", desktops[0]["instanceId"])["id"]
    try:
        if a.job == "index":
            ok = index(session, a.urls, a.log)
        else:
            ok = script(session, LINK_JS, {"video": a.video, "street": a.street, "dry": a.dry_run})["result"] in ("linked", "already linked", "dry run, not saved")
    finally:
        bb("browser-automation", "close", session)
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
