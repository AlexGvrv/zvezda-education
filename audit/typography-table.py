"""Combine JSON reports from scan-typography.cjs into a UTF-8 measurements table."""
import csv
import json
import sys
from pathlib import Path


def build(reports, destination):
    columns = ['title', 'body', 'buttons', 'inputs', 'drawn', 'math', 'examples', 'weights', 'lineHeights']
    headings = ['Версия', 'Браузер', 'Ширина', 'Тема', 'Экран', 'Заголовки', 'Абзацы и списки',
                'Текст внутри кнопок', 'Поля', 'SVG с учётом масштаба', 'MathML', 'Весь текст HTML',
                'Насыщенность', 'Высота строки', 'Семейства CSS']
    rows = []
    for report in sorted(reports, key=lambda x: (x['width'], x['name'], x['theme'])):
        if report['errors']:
            raise ValueError(report['errors'])
        for screen in report['screens']:
            theme = 'светлая' if report['theme'] == 'light' else 'тёмная'
            metrics = [' · '.join(map(str, screen['metrics'][key])) for key in columns]
            rows.append([report['release'], report['name'], report['width'], theme, screen['screen'],
                         *metrics, ' | '.join(screen['families'])])
    if not rows or len({row[0] for row in rows}) != 1:
        raise ValueError('Нужны результаты одной версии')
    with destination.open('w', encoding='utf-8', newline='') as stream:
        writer = csv.writer(stream, lineterminator='\n')
        writer.writerow(headings)
        writer.writerows(rows)


if __name__ == '__main__':
    build([json.loads(Path(arg).read_text(encoding='utf-8')) for arg in sys.argv[2:]], Path(sys.argv[1]))
