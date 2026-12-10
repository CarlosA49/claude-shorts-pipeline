"""Check a Shorts narration against the shorts-producer rules.

Usage: python -I check_narration.py narration.txt --length 30|45|60

Prints PASS / WARN / FAIL lines and exits 1 if any FAIL.
Covers only what can be counted; jokes, logic, tense and visibility still need a human read.
"""
import argparse
import re
import sys

TARGETS = {30: (100, (7, 8)), 45: (150, (10, 12)), 60: (205, (14, 16))}
BANNED_OPENERS = ("how", "what", "why", "did you", "imagine", "ever")
LINKERS = ("so", "but", "then", "meanwhile")
NUMBER_WORDS = {
    "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
    "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
    "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred", "thousand",
    "million", "billion", "dozen",
}


def words(text):
    return [w for w in text.split() if re.search(r"[A-Za-z0-9]", w)]


def sentences(text):
    """Split on . ! ? followed by space + capital, but never inside a quote."""
    text = " ".join(text.split())
    out, buf, inq = [], [], False
    for i, ch in enumerate(text):
        buf.append(ch)
        if ch == '"':
            inq = not inq
        elif ch == "“":
            inq = True
        elif ch == "”":
            inq = False
        if inq:
            continue
        prev = text[i - 1] if i else ""
        ends = ch in ".!?" or (ch in '"”' and prev in ".!?")
        nxt = text[i + 1:i + 3]
        if ends and (not nxt or (nxt[0] == " " and re.match(r' ["“]?[A-Z0-9]', text[i + 1:i + 4]))):
            out.append("".join(buf).strip())
            buf = []
    if "".join(buf).strip():
        out.append("".join(buf).strip())
    return out


def outside_quotes(text):
    return re.sub(r'"[^"]*"|“[^”]*”', " ", text)


def has_number(text):
    if re.search(r"\d", text):
        return True
    toks = re.findall(r"[a-z]+", text.lower())
    return any(t in NUMBER_WORDS for t in toks)


def first_word(s):
    m = re.match(r'["“‘]?([A-Za-z]+)', s)
    return m.group(1).lower() if m else ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--length", type=int, choices=sorted(TARGETS), required=True)
    a = ap.parse_args()

    text = open(a.file, encoding="utf-8").read().strip()
    target, (smin, smax) = TARGETS[a.length]
    sents = sentences(text)
    out = []

    def rep(level, msg):
        out.append((level, msg))

    # Word count
    n = len(words(text))
    lvl = "PASS" if abs(n - target) <= 10 else "FAIL"
    rep(lvl, f"word count {n} (target {target} +/- 10)")

    # Shot count = sentence count
    lvl = "PASS" if smin <= len(sents) <= smax else "WARN"
    rep(lvl, f"{len(sents)} sentences = shots (target {smin}-{smax})")

    # Hook
    hook = sents[0] if sents else ""
    hw = len(words(hook))
    rep("PASS" if 5 <= hw <= 18 else "FAIL", f"hook {hw} words (5-18): {hook!r}")
    low = hook.lower().lstrip('"“‘')
    bad = [b for b in BANNED_OPENERS if low.startswith(b + " ") or low.startswith(b + ",")]
    rep("FAIL" if bad else "PASS", "hook opener " + (f"banned: {bad[0]!r}" if bad else "ok"))
    if first_word(hook) in LINKERS:
        rep("FAIL", "hook starts with a linker (So/But/Then/Meanwhile)")
    rep("FAIL" if "?" in hook else "PASS", "hook is a statement")
    rep("PASS" if has_number(hook) else "FAIL", "hook contains a specific number")

    # Questions anywhere
    q = outside_quotes(text).count("?")
    rep("FAIL" if q else "PASS", f"narrator questions: {q} (doubters' quotes may ask)")

    # Years
    years = re.findall(r"\b(1[0-9]{3}|20[0-9]{2})\b", text)
    years = [y for y in years if 1000 <= int(y) <= 2099]
    rep("WARN" if years else "PASS", "years: " + (", ".join(years) + " (say 'back then'; ignore if it's a quantity)" if years else "none"))

    # Numbers overall
    nums = re.findall(r"\b\d[\d,.]*\b", text)
    numw = [t for t in re.findall(r"[a-z]+", text.lower()) if t in NUMBER_WORDS]
    total = len(nums) + len(numw)
    rep("PASS" if total >= 2 else "FAIL", f"specific numbers found: {total} (need 2+)")

    # Reveal
    rep("PASS" if re.search(r"\bYou see,", text) else "FAIL", "narrator says 'You see,'")

    # Sentence lengths
    punch = []
    for i, s in enumerate(sents, 1):
        w = len(words(s))
        if 3 <= w <= 6:
            punch.append(i)
        elif i == 1:
            continue
        elif i == len(sents):
            if w > 25:
                rep("FAIL", f"S{i} last sentence {w} words (max 25)")
            elif not 10 <= w <= 25:
                rep("WARN", f"S{i} last sentence {w} words")
        elif not 10 <= w <= 17:
            rep("FAIL", f"S{i} {w} words (10-17): {s!r}")
    rep("PASS" if punch else "FAIL", f"punch lines (3-6 words): {['S%d' % i for i in punch] or 'none'}")
    if len(punch) > 2:
        rep("WARN", "more than 2 short sentences; the rules ask for one punch line")

    # Linkers
    linked = [i for i, s in enumerate(sents, 1) if first_word(s) in LINKERS]
    share = len(linked) / max(len(sents), 1)
    rep("WARN" if share > 0.5 else "PASS", f"sentences opening with a linker: {len(linked)}/{len(sents)}")

    # Mocking quote
    quotes = re.findall(r'["“]([^"”]+)["”]', text)
    if not quotes:
        rep("WARN", "no quoted mocking line found (DOUBT beat)")
    for qt in quotes:
        qw = len(words(qt))
        rep("PASS" if qw <= 14 else "FAIL", f"quote {qw} words (max 14): {qt!r}")

    # Banned endings
    if re.search(r"\b(subscribe|like and|follow for|comment below)\b", text, re.I):
        rep("FAIL", "call to action found")

    print("\n".join(f"{lvl:4}  {msg}" for lvl, msg in out))
    print()
    print("Sentences:")
    for i, s in enumerate(sents, 1):
        print(f"  S{i:<2} ({len(words(s)):>2}w) {s}")
    fails = sum(1 for lvl, _ in out if lvl == "FAIL")
    print(f"\n{fails} FAIL, {sum(1 for l, _ in out if l == 'WARN')} WARN")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
