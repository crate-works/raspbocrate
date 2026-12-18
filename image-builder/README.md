# Image Builder

## Testing

```bash
sudo apt install qemu-system-arm

bin/test-image
```

### USB automount

Checks that the automount script mounts ext4, FAT and exFAT drives with `ro,nosuid,nodev,noexec,nosymfollow`, and that the app's user can read them.
Needs Docker, and runs a privileged container to use loop devices.

```bash
bin/test-usb-mount
```
