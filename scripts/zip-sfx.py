"""zip-sfx.py -> public/sfx/zip.wav: bunyi zip disintesis sendiri (gigi zip berdetik makin laju + desis). Puncak ~0.26s."""
import os, numpy as np, soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
r = 48000; n = int(.42*r); g = np.random.default_rng(3); t = np.arange(n)/r; x = np.zeros(n)
p = .01
while p < .3:
    k = int(p*r); m = min(n-k, 260); d = np.arange(m)/r
    x[k:k+m] += g.normal(size=m)*np.exp(-d*1400)*(.5+1.6*p) + .5*np.sin(2*np.pi*(2600+5200*p)*d)*np.exp(-d*1800)
    p += .0085-.014*p
h = np.diff(g.normal(size=n+1))*.09*np.clip(t/.25, 0, 1)*np.exp(-np.clip(t-.29, 0, 1)*40)
x = np.tanh((x+h)*1.3); sf.write("public/sfx/zip.wav", x/abs(x).max()*.8, r)
