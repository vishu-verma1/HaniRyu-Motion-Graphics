# Regenerating the sound effects
```
ffmpeg -f lavfi -i "anoisesrc=d=1.4:c=pink:a=0.5" -af "highpass=f=300,lowpass=f=3500,afade=t=in:d=0.5,afade=t=out:st=0.5:d=0.9,volume=0.8" whoosh_soft.wav
ffmpeg -f lavfi -i "sine=f=55:d=1.2" -af "afade=t=out:d=1.2:curve=exp,volume=1.6,lowpass=f=140" impact_low.wav
ffmpeg -f lavfi -i "sine=f=1800:d=0.12" -af "afade=t=out:d=0.12,volume=0.5" ui_tick.wav
ffmpeg -f lavfi -i "aevalsrc='0.35*sin(2*PI*(60+140*t/3)*t)*min(1,t/2.6)':d=3:s=44100" -af "afade=t=out:st=2.7:d=0.3,lowpass=f=900" riser_dark.wav
ffmpeg -f lavfi -i "sine=f=660:d=0.9" -af "afade=t=out:d=0.9:curve=exp,volume=0.35,aecho=0.8:0.6:120:0.4" reveal_chime.wav
```
