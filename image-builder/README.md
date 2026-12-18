# Image Builder

## USB drives

The Pi mounts USB drives formatted as FAT, exFAT or NTFS, read-only. It ignores any other filesystem, including ext4, and logs why to the system journal. On Linux, format the drive as exFAT.

## Testing

```bash
sudo apt install qemu-system-arm

bin/test-image
```

### USB automount

Checks that the automount script mounts FAT, exFAT and NTFS drives with `ro,nosuid,nodev,noexec,nosymfollow`, that the app's user can read them, and that it refuses an ext4 drive.
Needs Docker, and runs a privileged container to use loop devices.

```bash
bin/test-usb-mount
```
