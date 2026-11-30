#!/bin/sh
set -eu

upload_name=$1
site_host=$2
case "$upload_name" in
  .portfolio-upload.*) ;;
  *) exit 1 ;;
esac
case "$upload_name" in *[!a-zA-Z0-9._-]*) exit 1 ;; esac
case "$site_host" in ''|*[!a-zA-Z0-9.-]*) exit 1 ;; esac

home=$(cd "$HOME" && pwd -P)
case "$home" in *[!a-zA-Z0-9/._-]*) exit 1 ;; esac
upload_dir="$home/$upload_name"
target="$home/www/portfolio-next"
auth_file="$home/.portfolio-auth/htpasswd"
state_dir="$home/.portfolio-deploy"

test -d "$upload_dir"
test ! -L "$upload_dir"
test -s "$auth_file"
test -d "$home/www"
test ! -L "$home/www"
mkdir -p -m 700 "$state_dir"
# A lock older than 30 minutes was left by a deploy that was killed before its EXIT trap ran.
if [ -n "$(find "$state_dir/lock" -maxdepth 0 -mmin +30 2>/dev/null)" ]; then
  rmdir "$state_dir/lock"
fi
if ! mkdir "$state_dir/lock"; then
  echo 'Another portfolio deployment holds the lock.' >&2
  exit 1
fi

backup=
trap 'if [ -n "$backup" ] && [ -d "$backup/site" ] && [ ! -e "$target" ]; then
  mv "$backup/site" "$target" || echo "Restore the previous release from $backup/site." >&2
fi
rm -rf "$upload_dir"
rmdir "$state_dir/lock"' EXIT
trap 'exit 1' HUP INT TERM

if [ -L "$target" ] || { [ -e "$target" ] && [ ! -f "$target/.portfolio-release" ]; }; then
  echo 'The target is already in use. Choose a clean portfolio-next directory.' >&2
  exit 1
fi

site="$upload_dir/site"
mkdir "$site"
tar -xf "$upload_dir/site.tar.gz" -C "$site"
for required in index.html en.html clientworks.html clientworks_jp.html clientworks.txt clientworks_jp.txt; do
  test -f "$site/$required"
done

write_auth() {
  cat <<AUTH
AuthType Basic
AuthName "Secure Area"
AuthUserFile "$auth_file"
<RequireAll>
    Require expr "%{HTTPS} == 'on' || reqenv('HTTPS') == 'on'"
    Require valid-user
</RequireAll>
Header always set Cache-Control "private, no-store"
Header always merge Vary Authorization
AUTH
}

cat > "$site/.htaccess" <<APACHE
Options -Indexes -MultiViews
DirectorySlash Off
DirectoryIndex index.html
ErrorDocument 404 /404.html

Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "DENY"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
Header always set Strict-Transport-Security "max-age=31536000" "expr=%{HTTPS} == 'on' || reqenv('HTTPS') == 'on'"

RewriteEngine On
RewriteOptions AllowNoSlash
RewriteRule ^\.well-known/acme-challenge/ - [END]
RewriteCond %{HTTPS} !=on
RewriteCond %{ENV:HTTPS} !=on
RewriteRule ^ https://${site_host}%{REQUEST_URI} [R=302,END,NE]
RewriteRule ^jp(?:/jp)?/?$ / [R=301,END]
RewriteCond %{THE_REQUEST} "[[:space:]]/+index\.html[/[:space:]?]"
RewriteRule ^index\.html/?$ / [R=301,END]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond ${target}/\$1.html -f
RewriteRule ^(.+?)/?$ \$1.html [L]

<FilesMatch "^opengraph-image-[a-z0-9]+$">
    ForceType image/png
</FilesMatch>

<FilesMatch "^\.">
    Require all denied
</FilesMatch>

<FilesMatch "^clientworks(_jp)?\.(html|txt)$">
APACHE
write_auth >> "$site/.htaccess"
printf '%s\n' '</FilesMatch>' >> "$site/.htaccess"
for protected_dir in \
  'clientworks' 'clientworks_jp' \
  '_next/static/chunks/app/(en)/clientworks' \
  '_next/static/chunks/app/(jp)/clientworks_jp'
do
  test -d "$site/$protected_dir"
  write_auth > "$site/$protected_dir/.htaccess"
done

touch "$site/.portfolio-release"
if [ -d "$target" ]; then
  if [ -d "$target/.well-known" ]; then
    cp -Rp "$target/.well-known" "$site/.well-known"
  fi
  backup=$(mktemp -d "$state_dir/release.XXXXXXXX")
  mv "$target" "$backup/site"
fi

mv "$site" "$target"
# Keep the immediately preceding release outside the public directory.
for previous in "$state_dir"/release.*; do
  if [ -d "$previous" ] && [ "$previous" != "$backup" ]; then
    rm -rf "$previous"
  fi
done
printf 'Published to %s\n' "$target"
