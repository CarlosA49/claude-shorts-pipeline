"""Download chosen ElevenLabs takes into the sha1 cache and store the MCP word timings.
Cache key = sha1(voice_id|model_id|settings|text). A segment with a cached take is never regenerated."""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))  # paths below are relative to voice/
import hashlib, json, sys, urllib.request, os
spec = json.load(open("segments.json", encoding="utf-8"))
picks = json.load(open(sys.argv[1], encoding="utf-8"))  # {seg_id: {"url":..., "generation_id":..., "words":[...], "credits":n}}
ledger = json.load(open("ledger.json")) if os.path.exists("ledger.json") else []
os.makedirs("takes", exist_ok=True)
for seg in spec["segments"]:
    p = picks.get(seg["id"])
    if not p: continue
    v = spec["voices"][seg["voice"]]
    key = hashlib.sha1(f'{v["voice_id"]}|{spec["model_id"]}|{json.dumps(seg.get("settings", {}), sort_keys=True)}|{seg["text"]}'.encode()).hexdigest()[:16]
    mp3 = f"takes/{key}.mp3"
    if not os.path.exists(mp3):
        urllib.request.urlretrieve(p["url"], mp3)
    json.dump([w for w in p["words"] if not w["text"].startswith("[")], open(f"takes/{key}.words.json", "w"), indent=0)
    seg["cache"] = key; seg["generation_id"] = p["generation_id"]
    ledger.append({"segment": seg["id"], "key": key, "generation_id": p["generation_id"], "credits": p["credits"], "takes_generated": 2})
json.dump(spec, open("segments.json", "w", encoding="utf-8"), indent=1)
json.dump(ledger, open("ledger.json", "w"), indent=1)
print("cached", [s.get("cache") for s in spec["segments"]])
