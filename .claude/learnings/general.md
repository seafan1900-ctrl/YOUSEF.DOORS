# General Learnings

Lessons that apply across projects and technologies.

<!-- Entries will be added here as you work -->

### Arabic voice-over in a cloud session (2026-12)
**Problem:** Piper's Arabic voice mispronounces dialect words even with full diacritics, and sherpa-onnx cannot read the text without a phoneme frontend.
**Fix:** Use `piper-tts` with `use_tashkeel=False` and write the lines as phonemes inside `[[ ]]`, then check them with Whisper. Both models download from the sherpa-onnx GitHub releases.
**Source:** YOUSEF.DOORS
