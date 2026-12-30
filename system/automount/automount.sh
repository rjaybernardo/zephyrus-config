#!/usr/bin/env bash
# Auto-mount external drives (USB disks, sticks, SD cards) when plugged in,
# at /run/media/$USER/<label>. Run by systemd/user/automount.service.
# Uses udisks2 only (no udiskie). Internal disks are never touched.
# If the normal mount fails, try a read-only mount and notify the user.
set -uo pipefail

notify() { notify-send -a "Automount" -i drive-removable-media "$@" 2>/dev/null || true; }

try_mount() {
  local dev=/dev/$1 hotplug fstype mnt out
  [[ -b $dev ]] || return
  read -r hotplug fstype < <(lsblk -dno HOTPLUG,FSTYPE "$dev")
  [[ $hotplug == 1 && -n ${fstype:-} ]] || return
  case $fstype in swap|crypto_LUKS|LVM2_member|linux_raid_member) return ;; esac
  [[ -z $(lsblk -dno MOUNTPOINTS "$dev") ]] || return

  if out=$(timeout 30s udisksctl mount -b "$dev" --no-user-interaction 2>&1); then
    printf '%s\n' "$out"
    mnt=$(lsblk -dno MOUNTPOINTS "$dev")
    notify "Mounted $(lsblk -dno LABEL "$dev" || echo "$dev")" "$mnt"
  elif [[ -n $(lsblk -dno MOUNTPOINTS "$dev") ]]; then
    return
  elif out=$(timeout 30s udisksctl mount -b "$dev" -o ro --no-user-interaction 2>&1); then
    printf '%s (read-only)\n' "$out"
    mnt=$(lsblk -dno MOUNTPOINTS "$dev")
    notify -u critical "Mounted read-only: $mnt" "$dev could not be mounted writable."
  else
    notify -u critical "Couldn't mount $dev" "$out"
  fi
}

# Check drives already plugged in at login without blocking the event monitor.
(
  for d in $(lsblk -lno NAME); do try_mount "$d"; done
) &

# Newly plugged drives. udisks reports either a new device object
#   "Added /org/freedesktop/UDisks2/block_devices/sda1"
# or a filesystem appearing on an existing one.
#   "/org/freedesktop/UDisks2/block_devices/sda1: Added interface org.freedesktop.UDisks2.Filesystem"
re='(Added |^)/org/freedesktop/UDisks2/block_devices/([^:[:space:]]+)(: Added interface org\.freedesktop\.UDisks2\.Filesystem)?$'
block_changed='^/org/freedesktop/UDisks2/block_devices/([^:[:space:]]+): org\.freedesktop\.UDisks2\.Block: Properties Changed$'
changed_device=
stdbuf -oL udisksctl monitor 2>/dev/null | while read -r field line; do
  case $field in
    IdType:)
      # A delayed filesystem probe can update an existing block device.
      if [[ -n $changed_device && -n $line ]]; then
        try_mount "$changed_device"
      fi
      changed_device=
      ;;
    ??:??:??.???:)
      changed_device=
      if [[ $line =~ $re && ( -n ${BASH_REMATCH[1]} || -n ${BASH_REMATCH[3]} ) ]]; then
        sleep 1
        try_mount "${BASH_REMATCH[2]}"
      elif [[ $line =~ $block_changed ]]; then
        changed_device=${BASH_REMATCH[1]}
      fi
      ;;
  esac
done
