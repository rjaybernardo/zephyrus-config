# Restore the Zephyrus G14 GA403UV

Snapshot from 2026-12-30 with asusctl 6.5.0 and power-profiles-daemon 0.30.
Use these fan curves only on this laptop. Compare the new asusd file format
with the snapshot if the installed version changes.

## Desktop

After cloning the repository to ~/.config/nvim on CachyOS, run these commands
as your normal user in a Niri installation.

```bash
cd ~/.config/nvim
sudo pacman -S --needed asusctl power-profiles-daemon wl-mirror jq libnotify util-linux
./link.sh -n
./link.sh
niri validate
```

Review the preview first. The installer links all configured dotfiles.
Fn+F4 advances Aura. Fn+F9 or Super+P cycles laptop, mirror, extend and TV.
Keep both GPUs available to Niri for HDMI. To check the next mode without
switching displays, run `~/.local/bin/g14-display-cycle next`.
For TV sound select the LG HDMI output in the audio panel when connected.

## Cooling and lighting

The saved settings use Quiet on battery and Balanced on AC, with an 80%
charge limit. Quiet uses custom CPU and GPU curves and firmware control
for the middle fan. The captured Aura effect is Static at medium brightness.
The ASUS files are snapshots. The daemon writes its own copies in /etc/asusd.

On a fresh installation of this G14, run the following in Bash. Keep the
printed backup directory for rollback. The existing power profile setup
script briefly tests the profiles, then selects one based on AC power.

```bash
set -e
cd ~/.config/nvim
grep -q GA403UV /sys/class/dmi/id/product_name
sudo systemctl enable --now asusd power-profiles-daemon
sudo mkdir -p /var/backups
backup=$(sudo mktemp -d /var/backups/g14-asusd.XXXXXX)
echo "$backup"
sudo systemctl stop asusd
sudo cp -a /etc/asusd "$backup/"
sudo install -m644 system/asusd/{asusd,fan_curves,aura_19b6}.ron /etc/asusd/
sudo bash system/cpu-boost/setup.sh
sudo bash system/cpu-boost/ppd-fix.sh
asusctl leds get
powerprofilesctl get
cat /sys/firmware/acpi/platform_profile /sys/devices/system/cpu/cpufreq/boost
```

On battery expect power-saver, quiet and boost 0. Check the fan curves
with `asusctl fan-curve --mod-profile quiet`. Fan speeds vary with heat.

For rollback on that fresh install, use the same backup variable or assign
it the printed path. These commands undo the two CPU changes and restore the
previous ASUS configuration.

```bash
cd ~/.config/nvim
sudo test -d "${backup:?}/asusd" || exit 1
sudo bash system/cpu-boost/ppd-fix-rollback.sh
sudo bash system/cpu-boost/rollback.sh
sudo systemctl stop asusd
sudo cp -a "$backup/asusd/." /etc/asusd/
sudo systemctl start asusd
```

## CPU limits and battery brightness

After the ASUS setup, restore the [G14 cooling helper](../g14-cool) on a
fresh GA403UV installation. It caps CPU frequency at 2.4 GHz on battery
and 3.4 GHz on AC. When switching to battery it dims the panel to at most
22%. Reconnecting power restores the previous level if you left it unchanged.
The service runs at boot, the udev rule handles AC changes, and the post
hook starts the service again after wake.

```bash
cd ~/.config/nvim
grep -qx GA403UV /sys/class/dmi/id/board_name || exit 1
sudo install -Dm755 system/g14-cool/g14-cool /usr/local/lib/g14-cool
sudo install -Dm644 system/g14-cool/g14-cool.service /etc/systemd/system/g14-cool.service
sudo install -Dm644 system/g14-cool/90-g14-cool.rules /etc/udev/rules.d/90-g14-cool.rules
sudo install -Dm755 system/g14-cool/95-g14-cool /usr/lib/systemd/system-sleep/95-g14-cool
sudo systemctl daemon-reload
sudo udevadm control --reload-rules
sudo systemctl enable --now g14-cool.service
cat /sys/devices/system/cpu/cpufreq/policy*/scaling_max_freq | sort | uniq -c
```

Check for 2400000 on battery or 3400000 on AC. To undo on a fresh install,
disable g14-cool.service, remove the four installed files, reload systemd
and udev rules, and reboot to clear the CPU limits.
