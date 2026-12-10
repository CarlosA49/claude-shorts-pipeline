"""Voice-over finishing chain for TTS narration (added 2026-12-09: raw ElevenLabs voice read thin/robotic in the mix).

Usage:  python -I tools/voice_polish.py <in.wav> <out.wav>

Timing-neutral (no tempo or trim change), so words.json, captions and picture stay valid.
Chain: low-cut 80 Hz -> body +2 dB @140 -> mud -2 dB @320 -> presence +2.5 dB @3.2k -> air shelf +2 dB @10k
       -> de-esser -> gentle compression (3:1) -> very short early-reflection room -> peak limit 0.89.
"""
import subprocess
import sys

CHAIN = ",".join([
    "highpass=f=80:poles=2",
    "equalizer=f=140:t=q:w=0.9:g=2",
    "equalizer=f=320:t=q:w=1.2:g=-2",
    "equalizer=f=3200:t=q:w=1.0:g=2.5",
    "highshelf=f=10000:g=2",
    "deesser=i=0.35:m=0.5:f=0.5",
    "acompressor=threshold=-20dB:ratio=3:attack=6:release=120:knee=4:makeup=2.5",
    "aecho=1.0:1.0:17|31:0.07|0.04",
    "alimiter=limit=0.89:level=false",
])


def main():
    src, dst = sys.argv[1], sys.argv[2]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af", CHAIN, "-ac", "1", "-ar", "48000",
                    "-c:a", "pcm_s16le", dst], check=True)
    print(f"polished -> {dst}")


if __name__ == "__main__":
    main()
