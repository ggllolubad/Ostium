# The work desk of the figures chat: run from anywhere in the clone. Everything it makes goes to $DESK (default /tmp/ostium_desk), never into the repository.
#   source tools/anim/desk/desk.sh           sets ROOT and DESK
ROOT=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel); export ROOT DESK=${DESK:-/tmp/ostium_desk}; mkdir -p "$DESK/films" "$DESK/p" "$DESK/grade"; cd "$ROOT"
