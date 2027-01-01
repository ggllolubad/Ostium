#!/bin/bash
# menus_all.sh <opengl3|vulkan> <WxH> [films]: every menu that is a place (handover/immersive_menus.md), for a reviewer, in one window shape. Comes home as art/process/shots/menus_all/<driver>-<size>[-films]/
# With `films` the things that move instead: the knife, the hammer, the seals, the great door, as mp4 and as the frames the film is made of (every second one).
G=~/godot/Godot_v4.3-stable_linux.x86_64
if [ ! -x $G ]; then mkdir -p ~/godot; wget -q https://github.com/godotengine/godot-builds/releases/download/4.3-stable/Godot_v4.3-stable_linux.x86_64.zip -O /tmp/g.zip; unzip -q /tmp/g.zip -d ~/godot; fi
sudo apt-get update -qq || true
sudo apt-get install -y -qq xvfb ffmpeg libgl1-mesa-dri libglx-mesa0 mesa-vulkan-drivers > /tmp/apt.log 2>&1 || tail -5 /tmp/apt.log
$G --headless --path . --import > /tmp/import.log 2>&1 || true
D=$1; export SIZE=$2 SHOT_SIZE=$2; B=/tmp/shots/menus_all/$1-$2${3:+-$3}; mkdir -p $B
run() { t=$1; O=$B/$2; shift 2; mkdir -p $O; timeout 2400 xvfb-run -a -s "-screen 0 ${SIZE}x24" $G --path . --rendering-driver $D $FPS --script res://tests/$t.gd -- $O "$@" > $O/$t.log 2>&1 || echo "$t did not end well"; grep -E "SCRIPT ERROR|FAIL|saved|PASS|clip|no button" $O/$t.log | tail -30; }
if [ -n "$3" ]; then
  FPS="--fixed-fps 24" run fate_shot fate hone strike merchant_hone floor_strike
  FPS="--fixed-fps 24" run end_shot seals film
  FPS="--fixed-fps 24" run great_door_shot door 1
  cd $B; for c in fate/hone fate/strike fate/merchant_hone fate/floor_strike seals/f door/d; do ffmpeg -loglevel error -y -framerate 24 -i ${c}_%04d.jpg -c:v libx264 -crf 19 -pix_fmt yuv420p ${c//\//_}.mp4 || true; done
  for f in */*_[0-9][0-9][0-9][0-9].jpg; do n=${f##*_}; n=$((10#${n%.jpg})); [ $((n % 2)) = 0 ] || rm $f; done
else
  run setting_out_shot out prepare few packs tuned press press_big
  WORLD=foundry run setting_out_shot out_foundry prepare press
  WORLD=sky run setting_out_shot out_sky prepare press
  run pages_shot pages path path_match talent talent2 talent_boss event_card hone_floor hone_merchant hone_sure strike_floor cull_merchant swap
  for h in duelist bulwark hexweaver; do HERO=$h WORLD=mire run pages_shot pages_$h path talent; done
  FPS="--fixed-fps 60" run endless_shot endless
  run end_shot end home home_loss turned fell fell_second cards cards_open cards_one
  HOLD=1 WORLD=pyre run end_shot end_pyre home fell
  run stops_shot finds cache cache:open shrine shrine:blood shrine:fear shrine:prayer
  for w in rime foundry; do WORLD=$w run stops_shot finds_$w cache shrine; done
  run fight_sheets_shot anchor deck                        # the piece that holds the mark (A-): a deck opened in a fight
  FPS="--fixed-fps 24" run great_door_shot door 24
  for f in $(find $B -name "*.png"); do ffmpeg -loglevel error -y -i "$f" -q:v 2 "${f%.png}.jpg" && rm "$f"; done
fi
ls -R $B | head -150
