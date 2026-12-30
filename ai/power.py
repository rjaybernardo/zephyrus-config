from pathlib import Path

AC = Path('/sys/class/power_supply')


def keep_alive():
    for source in AC.glob('*'):
        try:
            if (source/'type').read_text().strip() == 'Mains' and (source/'online').read_text().strip() == '1':
                return '10m'
        except OSError:
            continue
    return '2m'


