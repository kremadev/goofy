#!/bin/sh
# one-time setup for the `goofy` command (Arch Linux)
set -e
echo "==> packages"
sudo pacman -S --needed --noconfirm ffmpeg rclone wl-clipboard python

echo "==> python venv + playwright (own Chromium build with H.264 encoding)"
VENV="$HOME/.local/share/goofy-venv"
python -m venv "$VENV"
"$VENV/bin/pip" install -q --upgrade pip playwright
"$VENV/bin/python" -m playwright install chromium

echo "==> install command"
mkdir -p "$HOME/.local/bin"
cp "$(dirname "$0")/goofy.py" "$HOME/.local/bin/goofy.py"
cat > "$HOME/.local/bin/goofy" <<EOF
#!/bin/sh
exec "$VENV/bin/python" "$HOME/.local/bin/goofy.py" "\$@"
EOF
chmod +x "$HOME/.local/bin/goofy"

if ! rclone listremotes | grep -q '^gdrive:'; then
  echo "==> connecting Google Drive (a browser opens once)"
  rclone config create gdrive drive scope=drive
fi

case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) echo; echo "add this to your shell rc:  export PATH=\"\$HOME/.local/bin:\$PATH\"";; esac
echo; echo "done. try:  goofy visible_wifi.html"
