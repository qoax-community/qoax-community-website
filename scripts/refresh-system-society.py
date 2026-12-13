"""Read only approved public meetings from System Society Bulgaria's Luma calendar."""
import argparse
from datetime import datetime
import json
import os
from pathlib import Path
import re
import sys
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

CALENDAR = "cal-Skex6lFuBSReFQt"
SOURCE = "https://luma.com/system-society-bulgaria"
SNAPSHOT = Path(__file__).resolve().parents[1] / "public/data/system-society.json"
SOFIA = ZoneInfo("Europe/Sofia")


def download(url):
    request = Request(url, headers={"User-Agent": "Qoax-calendar/1.0 (+https://qo.ax)"})
    with urlopen(request, timeout=15) as response:
        raw = response.read(2_000_001)
        if len(raw) > 2_000_000:
            raise ValueError("Calendar response is too large")
        return raw.decode()


def local_time(value):
    instant = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if instant.tzinfo is None:
        raise ValueError("Missing timezone")
    return instant.astimezone(SOFIA)


def live_meetings(items, now):
    meetings = {}
    for item in items:
        slug = item["slug"]
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,128}", slug):
            raise ValueError("Invalid Luma event slug")
        title = item["title"].strip()
        start, end = local_time(item["startsAt"]), local_time(item["endsAt"])
        if not title or len(title) > 300 or end <= start:
            raise ValueError("Invalid meeting")
        if end > now:
            meetings[slug] = dict(slug=slug, title=title, startsAt=start.isoformat(), endsAt=end.isoformat())
    return sorted(meetings.values(), key=lambda item: item["startsAt"])


def parse_calendar(html, now):
    match = re.search(r'<script\b[^>]*\bid="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
    if not match:
        raise ValueError("Missing Luma calendar data")
    data = json.loads(match[1])["props"]["pageProps"]["initialData"]["data"]
    if data["calendar"]["api_id"] != CALENDAR:
        raise ValueError("Wrong calendar")
    entries = data["upcoming"]["entries"]
    if not isinstance(entries, list) or (not entries and data["upcoming_event_count"] != 0):
        raise ValueError("Incomplete calendar")
    results = []
    for row in entries:
        event = row["event"]
        if (row["calendar_api_id"] != CALENDAR or row["status"] != "approved"
                or event["visibility"] != "public" or event.get("cancelled_at")
                or event.get("canceled_at")):
            continue
        results.append(dict(slug=event["url"], title=event["name"],
                            startsAt=event["start_at"], endsAt=event["end_at"]))
    return live_meetings(results, now)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--restore-live", action="store_true")
    args = parser.parse_args()
    now = datetime.now(SOFIA)
    previous = json.loads(SNAPSHOT.read_text())
    if args.restore_live:
        try:
            restored = json.loads(download("https://qo.ax/data/system-society.json"))
            live_meetings(restored, now)
            previous = restored
        except Exception as error:
            print(f"Live calendar snapshot unavailable: {error}", file=sys.stderr)
    try:
        current = parse_calendar(download(SOURCE), now)
    except Exception as error:
        print(f"Luma unavailable, keeping unexpired dates: {error}", file=sys.stderr)
        current = live_meetings(previous, now)
    SNAPSHOT.write_text(json.dumps(current, indent=2, ensure_ascii=False) + "\n")
    print(f"System Society Bulgaria: {len(current)} public meetings.")
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as output:
            output.write(f"changed={str(current != previous).lower()}\n")


if __name__ == "__main__":
    main()
