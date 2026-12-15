#!/usr/bin/env python3
"""
goofy: one command from animation HTML to a public Drive link.

    goofy last_man.html                 # export, fix audio, upload to Drive
    goofy *.html                        # do a whole batch
    goofy visible_wifi.html --fps 60    # 60fps export
    goofy last_man.html --no-upload     # just make the MP4

Output lands in ~/Videos/goofy/<name>.mp4 and on Drive at gdrive:goofy/<name>.mp4
(shared as "anyone with the link"). Then tell Claude "post <name>".
"""
import argparse, pathlib, shutil, subprocess, sys, time

from playwright.sync_api import sync_playwright

OUT = pathlib.Path.home() / "Videos" / "goofy"
REMOTE = "gdrive:goofy"


def run(cmd, **kw):
    print("  $", " ".join(map(str, cmd)))
    return subprocess.run(cmd, check=True, text=True, **kw)


def export(page, html, fps, seconds):
    q = []
    if fps == 60: q.append("fps=60")
    if seconds: q.append(f"exportsec={seconds}")
    url = html.as_uri() + ("?" + "&".join(q) if q else "")
    page.goto(url)
    page.wait_for_function("window.__louder && window.__exportMp4", timeout=60_000)
    downloads = []
    page.once("download", lambda d: downloads.append(d))
    page.evaluate("window.__lastExport = null; window.__exportMp4(); 0")
    last = ""
    while not downloads:
        page.wait_for_timeout(1000)
        res = page.evaluate("window.__lastExport")
        if res and res.get("error"):
            raise RuntimeError(f"export failed: {res['error']}")
        status = page.inner_text("#status")
        if status != last:
            print(f"\r  {status:<60}", end="", flush=True)
            last = status
    print()
    raw = OUT / f"{html.stem}_raw.mp4"
    downloads[0].save_as(raw)
    return raw


def main():
    ap = argparse.ArgumentParser(description="export + upload goofy videos")
    ap.add_argument("html", nargs="+", type=pathlib.Path)
    ap.add_argument("--fps", type=int, choices=[30, 60], default=30)
    ap.add_argument("--no-upload", action="store_true")
    ap.add_argument("--headless", action="store_true", help="no window (slower: no GPU)")
    ap.add_argument("--seconds", type=float, help="only export the first N seconds (testing)")
    args = ap.parse_args()

    for tool in ["ffmpeg"] + ([] if args.no_upload else ["rclone"]):
        if not shutil.which(tool):
            sys.exit(f"missing {tool}: sudo pacman -S {tool}")
    OUT.mkdir(parents=True, exist_ok=True)

    links = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=args.headless,
            args=["--ignore-gpu-blocklist", "--enable-gpu-rasterization", "--autoplay-policy=no-user-gesture-required"],
        )
        page = browser.new_page(viewport={"width": 540, "height": 960}, accept_downloads=True)
        page.set_default_timeout(0)
        for html in args.html:
            html = html.resolve()
            name = html.stem
            print(f"\n== {name} ==")
            t0 = time.time()
            raw = export(page, html, args.fps, args.seconds)
            final = OUT / f"{name}{'_60fps' if args.fps == 60 else ''}.mp4"
            # Chrome on Linux can only write Opus audio; Instagram/TikTok want AAC
            run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
                 "-movflags", "+faststart", final])
            raw.unlink(missing_ok=True)
            print(f"  saved {final} ({final.stat().st_size / 1e6:.1f} MB, {time.time() - t0:.0f}s)")
            if not args.no_upload:
                run(["rclone", "copyto", final, f"{REMOTE}/{final.name}", "--progress"])
                link = run(["rclone", "link", f"{REMOTE}/{final.name}"], capture_output=True).stdout.strip()
                print(f"  public link: {link}")
                links.append((final.stem, link))
        browser.close()

    if links:
        print("\nDone. Tell Claude: post " + ", ".join(n for n, _ in links))
        if shutil.which("wl-copy"):
            subprocess.run(["wl-copy"], input="\n".join(l for _, l in links), text=True)
            print("(links copied to clipboard)")


if __name__ == "__main__":
    main()
