p='/home/claude/team/tmp/floors/test.sh'; s=open(p).read(); s=s.replace("rsync -a --exclude '*.import' $k/ /home/claude/play/$k/","cp -ru $k/. /home/claude/play/$k/"); open(p,'w').write(s)
