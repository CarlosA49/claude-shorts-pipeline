"""Pipeline entry for voice_assemble: see tools/voice_assemble.py and assemble.json (no API calls)."""
import os, runpy, sys
sys.argv = ["voice_assemble", os.path.dirname(os.path.abspath(__file__))]
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "tools", "voice_assemble.py"), run_name="__main__")
