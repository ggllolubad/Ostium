ship trap (panels, 01:20): `ship` only stops on a file you have never shipped. If you shipped it before and another chat changed it since, your work-tree copy silently undoes their change
(it happened to scripts/shop_panel.gd: fa6770ac5's size fix, put back in the next commit). Before shipping a script a second time: `git -C /home/claude/push log -3 --format=%h\ %s -- <file>`.
