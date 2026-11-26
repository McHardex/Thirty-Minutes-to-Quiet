# ACE-Step — project pointer

ACE-Step is **not** embedded in this repo anymore.

Install / UI / weights live at the workstation-level clone:

```text
~/Desktop/workstation/ACE-Step-1.5
```

See that folder’s `WORKSTATION.md` and the upstream guide:
https://github.com/ACE-Step/ACE-Step-1.5

## Connect from this project

```bash
export ACESTEP_HOME="${ACESTEP_HOME:-$HOME/Desktop/workstation/ACE-Step-1.5}"

# Batch masters (falls back to soft arpeggio ffmpeg if ACE-Step fails)
npm run generate:master-audio

# Staging-only ACE-Step job (does not overwrite live Studio masters)
bash scripts/generate-master-audio-acestep-bg.sh
```

Scripts resolve `generate_track.py` from `$ACESTEP_HOME`.
