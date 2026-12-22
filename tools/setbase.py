"""Writes the numbers printed by tune.ts into match.ts."""
import re,sys
p='src/sim/match.ts'; s=open(p,encoding='utf8').read()
for l in open(sys.argv[1]):
    a=l.split()
    if len(a)>4: s=re.sub(r"(id: '%s',.*?base: )-?[\d.]+"%a[0], lambda m:m.group(1)+a[1], s, count=1)
open(p,'w',encoding='utf8',newline='\n').write(s)
