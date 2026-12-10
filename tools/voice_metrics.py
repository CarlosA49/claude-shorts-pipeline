"""Measure vocal delivery from audio + word timings, so voice auditions can be compared with a track's profile.

Usage:
  python -I tools/voice_metrics.py <audio.wav|video.mp4> --words words.json [--json out.json] [--start s --end s]
words.json: [{"w"|"word", "s"|"start", "e"|"end"}, ...] (our words.json or a faster-whisper word list).
Use a voice-only stem when the source has music (reverse-video measure writes Demucs stems).

Metrics (numpy/scipy only):
  rate      words/s overall, per phrase (phrases split at pauses >= 0.25 s): median, IQR
  pauses    gaps >= 0.15 s between words: count/min, median, p90
  phrases   words per phrase: median, max
  pitch     F0 (autocorrelation, 70-400 Hz) median Hz, p10-p90 range in semitones, std in semitones
  energy    speech RMS dB std over 100 ms windows (dynamics), crest factor dB (peak vs RMS; low = compressed)
  timbre    spectral centroid median Hz (brightness)
These are measurements of delivery, not identification of a speaker.
"""
import argparse
import json
import subprocess
import sys

import numpy as np

SR = 16000


def load_audio(path, start=None, end=None):
    cmd = ["ffmpeg", "-v", "error"]
    if start is not None:
        cmd += ["-ss", str(start)]
    if end is not None:
        cmd += ["-to", str(end)]
    cmd += ["-i", path, "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float64) / 32768.0


def load_words(p, start=0.0, end=None):
    d = json.load(open(p, encoding="utf-8"))
    if isinstance(d, dict):
        d = d.get("words") or [w for seg in d.get("segments", []) for w in seg.get("words", [])]
    out = []
    for w in d:
        s = float(w.get("s", w.get("start")))
        e = float(w.get("e", w.get("end")))
        if s >= start and (end is None or e <= end):
            out.append((str(w.get("w", w.get("word", ""))).strip(), s - start, e - start))
    return out


def f0_track(x, frame=0.04, hop=0.01, fmin=70, fmax=400):
    n, h = int(frame * SR), int(hop * SR)
    lo, hi = int(SR / fmax), int(SR / fmin)
    rms_all = np.sqrt(np.mean(x ** 2) + 1e-12)
    f0 = []
    for i in range(0, len(x) - n, h):
        seg = x[i:i + n] * np.hanning(n)
        if np.sqrt(np.mean(seg ** 2)) < 0.5 * rms_all:
            continue
        ac = np.correlate(seg, seg, "full")[n - 1:]
        ac /= ac[0] + 1e-12
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] > 0.45:  # voiced
            f0.append(SR / k)
    return np.array(f0)


def metrics(audio, words):
    res = {}
    if words:
        t0, t1 = words[0][1], words[-1][2]
        res["words"] = len(words)
        res["speech_span_s"] = round(t1 - t0, 2)
        res["rate_wps"] = round(len(words) / max(t1 - t0, 1e-6), 2)
        gaps = np.array([words[i + 1][1] - words[i][2] for i in range(len(words) - 1)])
        p = gaps[gaps >= 0.15]
        res["pauses_per_min"] = round(len(p) / ((t1 - t0) / 60), 1)
        res["pause_median_s"] = round(float(np.median(p)), 2) if len(p) else 0.0
        res["pause_p90_s"] = round(float(np.percentile(p, 90)), 2) if len(p) else 0.0
        phrases, cur = [], [words[0]]
        for i, g in enumerate(gaps):
            if g >= 0.25:
                phrases.append(cur)
                cur = []
            cur.append(words[i + 1])
        phrases.append(cur)
        lens = [len(ph) for ph in phrases]
        rates = [len(ph) / max(ph[-1][2] - ph[0][1], 0.2) for ph in phrases if len(ph) >= 3]
        res["phrase_words_median"] = float(np.median(lens))
        res["phrase_words_max"] = int(max(lens))
        if rates:
            res["phrase_rate_median_wps"] = round(float(np.median(rates)), 2)
            res["phrase_rate_iqr_wps"] = round(float(np.percentile(rates, 75) - np.percentile(rates, 25)), 2)
    f0 = f0_track(audio)
    if len(f0) > 20:  # drop octave errors (outside ~+/-10 semitones of the median)
        m = np.median(f0)
        f0 = f0[(f0 > m / 1.8) & (f0 < m * 1.8)]
        res["f0_voiced_frames"] = int(len(f0))
        st = 12 * np.log2(f0 / np.median(f0))
        res["f0_median_hz"] = round(float(np.median(f0)), 1)
        res["f0_range_p10_p90_st"] = round(float(np.percentile(st, 90) - np.percentile(st, 10)), 1)
        res["f0_std_st"] = round(float(np.std(st)), 2)
    win = int(0.1 * SR)
    frames = audio[: len(audio) // win * win].reshape(-1, win)
    rms = 20 * np.log10(np.sqrt(np.mean(frames ** 2, axis=1)) + 1e-9)
    sp = rms[rms > np.max(rms) - 30]
    res["energy_std_db"] = round(float(np.std(sp)), 2)
    res["crest_db"] = round(float(20 * np.log10(np.max(np.abs(audio)) / (np.sqrt(np.mean(audio ** 2)) + 1e-9))), 1)
    spec = np.abs(np.fft.rfft(frames * np.hanning(win), axis=1))
    freqs = np.fft.rfftfreq(win, 1 / SR)
    cent = (spec * freqs).sum(1) / (spec.sum(1) + 1e-9)
    res["centroid_median_hz"] = round(float(np.median(cent[rms > np.max(rms) - 30])), 0)
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio"); ap.add_argument("--words"); ap.add_argument("--json")
    ap.add_argument("--start", type=float); ap.add_argument("--end", type=float)
    a = ap.parse_args()
    audio = load_audio(a.audio, a.start, a.end)
    if not len(audio):
        sys.exit("no audio decoded")
    words = load_words(a.words, a.start or 0.0, a.end) if a.words else []
    res = metrics(audio, words)
    print(json.dumps(res, indent=1))
    if a.json:
        json.dump(res, open(a.json, "w"), indent=1)


if __name__ == "__main__":
    main()
