"""Store ElevenLabs MCP speech takes in a production's sha1 voice cache and pick one take per segment.

  .venv\\Scripts\\python.exe -I tools/el_takes.py <status.json> productions/<slug>/voice [--model eleven_v4]

<status.json> is a saved `creative_get_flow_run_status` result (its `media` list carries url, prompt, voice and the
word timestamps). Segments come from <voice dir>/segments.json, either the list form
[{"key", "speaker", "voice_id", "text"}] or the PoC form {"voices", "segments": [{"id", "voice", "text"}]}.
Each segment is matched to its takes by exact text. Both takes are kept in takes/cand/; the pick is the take with
the smallest longest internal gap between words (the profiles cap pauses), then the shorter one, and it is copied to
takes/<key>.mp3 + takes/<key>.words.json, where key = sha1(voice_id|model_id|{}|text)[:16] as in the PoC.
A segment that already has a cached take is left alone (no re-pick, no download). Writes voice/ledger.json entries.
No API calls except downloading the finished files.
"""
import argparse, hashlib, json, os, shutil, sys, urllib.request


def gaps(words):
    ws = [w for w in words if w.get("type", "word") == "word" and not w["text"].startswith("[")]
    return ws, max([b["start"] - a["end"] for a, b in zip(ws, ws[1:])] or [0.0])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("status"); ap.add_argument("voice_dir"); ap.add_argument("--model", default="eleven_v4")
    a = ap.parse_args()
    vd = a.voice_dir
    st = json.load(open(a.status, encoding="utf-8"))
    if not st.get("all_completed") or st.get("has_failures"):
        sys.exit("run not complete or has failures; poll again")
    spec_path = os.path.join(vd, "segments.json")
    spec = json.load(open(spec_path, encoding="utf-8"))
    segs = spec if isinstance(spec, list) else spec["segments"]
    voices = {} if isinstance(spec, list) else spec["voices"]
    ledger_path = os.path.join(vd, "ledger.json")
    ledger = json.load(open(ledger_path)) if os.path.exists(ledger_path) else []
    os.makedirs(os.path.join(vd, "takes", "cand"), exist_ok=True)
    credits = {g["id"]: g["price"]["credits"] for g in st.get("generations", [])}
    for s in segs:
        sid = s.get("key") or s["id"]
        vid = s.get("voice_id") or voices[s["voice"]]["voice_id"]
        key = hashlib.sha1(f'{vid}|{a.model}|{json.dumps(s.get("settings", {}), sort_keys=True)}|{s["text"]}'.encode()).hexdigest()[:16]
        if s.get("cache") and os.path.exists(os.path.join(vd, "takes", f'{s["cache"]}.mp3')):
            continue
        takes = [m for m in st["media"] if m.get("prompt") == s["text"] and m["voice"]["voice_id"] == vid]
        if not takes:
            continue
        scored = []
        for m in takes:
            p = os.path.join(vd, "takes", "cand", f'{m["generation_id"]}.mp3')
            if not os.path.exists(p):
                urllib.request.urlretrieve(m["url"], p)
            ws, g = gaps(m["words"])
            json.dump(ws, open(p[:-4] + ".words.json", "w"), indent=0)
            scored.append((round(g, 3), m["duration_secs"], m["generation_id"], len(ws)))
        scored.sort()
        g, dur, gid, n = scored[0]
        shutil.copy(os.path.join(vd, "takes", "cand", f"{gid}.mp3"), os.path.join(vd, "takes", f"{key}.mp3"))
        shutil.copy(os.path.join(vd, "takes", "cand", f"{gid}.words.json"), os.path.join(vd, "takes", f"{key}.words.json"))
        s.update(cache=key, generation_id=gid, voice_id=vid, takes=[{"generation_id": x[2], "max_gap_s": x[0], "dur_s": x[1], "words": x[3]} for x in scored])
        ledger.append({"segment": sid, "key": key, "generation_id": gid, "credits": round(sum(credits.get(x[2], 0) for x in scored)),
                       "takes_generated": len(scored)})
        print(f"{sid}: picked {gid} (max gap {g}s, {dur}s, {n} words) of {len(scored)}")
    json.dump(spec, open(spec_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    json.dump(ledger, open(ledger_path, "w"), indent=1)


if __name__ == "__main__":
    main()
