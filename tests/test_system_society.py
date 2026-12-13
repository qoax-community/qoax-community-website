import importlib.util
import json
from datetime import datetime
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location("society", Path(__file__).parents[1] / "scripts/refresh-system-society.py")
society = importlib.util.module_from_spec(spec)
spec.loader.exec_module(society)
NOW = datetime.fromisoformat("2026-12-13T10:00:00+02:00")


def page(entries, calendar=society.CALENDAR):
    data = {"calendar": {"api_id": calendar}, "upcoming": {"entries": entries}, "upcoming_event_count": len(entries)}
    payload = {"props": {"pageProps": {"initialData": {"data": data}}}}
    return '<script id="__NEXT_DATA__" type="application/json">' + json.dumps(payload) + '</script>'


def item(slug, **fields):
    event = dict(name="Test meeting", url=slug, start_at="2027-01-01T22:30:00Z",
                 end_at="2027-01-02T00:00:00Z", visibility="public")
    return dict(status="approved", calendar_api_id=society.CALENDAR, event={**event, **fields})


class Meetings(unittest.TestCase):
    def test_only_public_confirmed_dates(self):
        rows = [item("first"), item("first"), item("private", visibility="private"),
                item("cancelled", cancelled_at="2026-12-12"), {**item("draft"), "status": "pending"},
                item("past", start_at="2026-11-12T16:00:00Z", end_at="2026-11-12T19:00:00Z")]
        meetings = society.parse_calendar(page(rows), NOW)
        self.assertEqual([m["slug"] for m in meetings], ["first"])
        self.assertEqual(meetings[0]["startsAt"], "2027-01-02T00:30:00+02:00")

    def test_empty_is_distinct_from_failed_refresh(self):
        self.assertEqual(society.parse_calendar(page([]), NOW), [])
        for html in ["bad response", page([], "different"), page([item("../other")])]:
            with self.assertRaises(ValueError):
                society.parse_calendar(html, NOW)
