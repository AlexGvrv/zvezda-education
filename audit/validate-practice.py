"""Independently recompute supported question families from the active lesson packs."""
from fractions import Fraction
from pathlib import Path
from math import ceil, floor, isqrt
from collections import defaultdict
import argparse
import ast
import json
import operator
import re

OPERATIONS = {
    ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
    ast.Div: operator.truediv, ast.Pow: operator.pow, ast.UAdd: operator.pos, ast.USub: operator.neg,
}


def fraction(text):
    return Fraction(str(text).strip().replace('−', '-').replace(',', '.'))


def arithmetic(text):
    notation = text.replace('−', '-').replace('·', '*').replace('×', '*').replace('÷', '/').replace(':', '/')
    notation = notation.replace(',', '.').replace('²', '**2').replace('³', '**3')
    if not re.fullmatch(r'[\d.\s()+*/-]+', notation):
        return None

    def value(node):
        if isinstance(node, ast.BinOp) and type(node.op) in OPERATIONS:
            left, right = value(node.left), value(node.right)
            if isinstance(node.op, ast.Pow) and (right.denominator != 1 or abs(right) > 8):
                raise ValueError('unsupported exponent')
            return OPERATIONS[type(node.op)](left, int(right) if isinstance(node.op, ast.Pow) else right)
        if isinstance(node, ast.UnaryOp) and type(node.op) in OPERATIONS:
            return OPERATIONS[type(node.op)](value(node.operand))
        if isinstance(node, ast.Constant) and type(node.value) in (float, int):
            return fraction(ast.get_source_segment(notation, node))
        raise ValueError('unsupported expression')

    try:
        return value(ast.parse(notation.strip(), mode='eval').body)
    except (ValueError, SyntaxError, ZeroDivisionError, TypeError):
        return None


PATTERNS = [
    ('арифметика', r'Вычисли\s*[: ]\s*([\d.,+−\-×·*/÷: ()²³]+)\.?', arithmetic),
    ('сокращение дроби', r'Сократи дробь (\d+/\d+)\. Запиши несократимую дробь\.', fraction),
    ('целое по проценту', r'(\d+)% числа составляют (\d+(?:,\d+)?)\. Найди число\.',
     lambda p,b:fraction(b)*100/fraction(p)),
    ('пропорция смеси', r'В (\d+) кг смеси вещества A и B находятся в отношении (\d+):(\d+)\. Сколько кг вещества ([AB])\?',
     lambda total,a,b,which:fraction(total)*int(a if which=='A' else b)/(int(a)+int(b))),
    ('линейное уравнение', r'(?:Найди x: )?x\s*([+−-])\s*(\d+)\s*=\s*(\d+)\.?',
     lambda sign,b,c:fraction(c)-int(b)*(1 if sign=='+' else -1)),
    ('линейное уравнение', r'(\d+)x\s*([+−-])\s*(\d+)\s*=\s*([−-]?\d+)\.?',
     lambda a,sign,b,c:(fraction(c)-int(b)*(1 if sign=='+' else -1))/int(a)),
    ('система', r'Реши систему x\+y=([−-]?\d+); x−y=([−-]?\d+)\. Введи x;y\.',
     lambda s,d:((fraction(s)+fraction(d))/2,(fraction(s)-fraction(d))/2)),
    ('квадратные корни', r'Реши (\d+)x²=0\.', lambda _:Fraction(0)),
    ('корни квадратного уравнения', r'Реши: x² ([+−-]) (\d+)x ([+−-]) (\d+) = 0\. Запиши два корня через точку с запятой\.',
     lambda sb,b,sc,c: quadratic(int(b)*(1 if sb=='+' else -1),int(c)*(1 if sc=='+' else -1))),
    ('линейное неравенство', r'Найди наименьшее целое решение неравенства (\d+)x≥([−-]?\d+)\.',
     lambda a,b:Fraction(ceil(fraction(b)/int(a)))),
    ('сумма углов', r'Углы треугольника (\d+)° и (\d+)°\. Найди третий угол\.', lambda a,b:Fraction(180-int(a)-int(b))),
    ('площадь треугольника', r'Основание треугольника (\d+) см, высота к нему (\d+) см\. Найди площадь в см²\.',
     lambda a,h:Fraction(int(a)*int(h),2)),
    ('средняя линия', r'Сторона треугольника (\d+) см\. Найди параллельную ей среднюю линию\.', lambda a:Fraction(int(a),2)),
    ('подобие', r'Сторона меньшего из подобных треугольников (\d+) см, коэффициент подобия большего к меньшему (\d+)\. Найди соответствующую большую сторону\.',
     lambda a,k:Fraction(int(a)*int(k))),
    ('вероятность', r'В коробке (\d+) красных и (\d+) синих шаров\. Найди вероятность извлечь (красный|синий) шар\.',
     lambda a,b,c:Fraction(int(a if c=='красный' else b),int(a)+int(b))),
    ('среднее', r'Найди среднее арифметическое чисел ([\d, ]+)\.',
     lambda raw:Fraction(sum(map(int,raw.split(','))),len(raw.split(',')))),
    ('период синуса', r'Найди наименьший положительный период sin\((\d+)x\)\. Ответ — коэффициент при π\.',
     lambda k:Fraction(2,int(k))),
    ('период тангенса', r'Найди наименьший положительный период tg\((\d+)x\)\. Ответ — коэффициент при π\.',
     lambda k:Fraction(1,int(k))),
    ('вершина параболы', r'Найди абсциссу вершины параболы y=x²([+−-])(\d+)x([+−-])(\d+)\.',
     lambda sign,b,_,c:Fraction(-int(b)*(1 if sign=='+' else -1),2)),
    ('минимум параболы', r'Найди наименьшее значение y=\(x[+−-]\d+\)²([+−-])(\d+)\.',
     lambda sign,n:Fraction(int(n)*(1 if sign=='+' else -1))),
    ('интервал знаков', r'Сколько целых x удовлетворяют \(x−(\d+)\)\(x−(\d+)\)<0\?',
     lambda a,b:Fraction(max(0,abs(int(b)-int(a))-1))),
    ('производная многочлена', r'Найди f′\(([−-]?\d+)\), если f\(x\)=(\d+)x²([+−-])(\d+)x([+−-])(\d+)\.',
     lambda x,a,sign,b,_,c:2*int(a)*fraction(x)+int(b)*(1 if sign=='+' else -1)),
    ('объём пирамиды', r'Пирамида с квадратным основанием стороны (\d+) см имеет высоту (\d+) см\. Найди объём в см³\.',
     lambda a,h:Fraction(int(a)**2*int(h),3)),
]


def quadratic(b,c):
    discriminant=b*b-4*c
    d=isqrt(discriminant)
    if d*d!=discriminant:
        return None
    return tuple(sorted([Fraction(-b-d,2),Fraction(-b+d,2)]))


def converted(answer, expected, unordered):
    if isinstance(expected, tuple):
        values=tuple(fraction(piece) for piece in str(answer).split(';'))
        return tuple(sorted(values)) if unordered else values
    return fraction(answer)


def inspect(root):
    index=(root/'education-pack-index.js').read_text()
    totals=defaultdict(int)
    by_grade=defaultdict(int)
    failures=[]
    used=set()
    for path in re.findall(r'"url": "(education/class-[^"]+)"',index):
        pack=json.loads((root/path).read_text())
        for bank in ('practice','legacy'):
            for rule,groups in pack[bank].items():
                entries=(entry for group in groups for entry in group) if bank=='practice' else iter(groups)
                for entry in entries:
                    identity=(pack['grade'],rule,entry.get('text'),str(entry.get('answer')))
                    if identity in used:
                        continue
                    used.add(identity)
                    for name,pattern,calculate in PATTERNS:
                        match=re.fullmatch(pattern,entry.get('text',''))
                        if not match:
                            continue
                        try:
                            result=calculate(*match.groups())
                            if result is None:continue
                            expected=converted(entry['answer'],result,entry.get('kind')=='set')
                        except (TypeError, ValueError, ZeroDivisionError):
                            continue
                        totals[name]+=1
                        by_grade[pack['grade']]+=1
                        if result!=expected:
                            failures.append({'grade':pack['grade'],'id':rule,'text':entry['text'],'stored':entry['answer'],'computed':str(result)})
                        break
    return {'verified':sum(totals.values()),'families':dict(totals),'grades':dict(by_grade),'failures':failures}


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--output',type=Path)
    arguments=parser.parse_args()
    report=inspect(arguments.root)
    result=json.dumps(report,ensure_ascii=False,indent=2)+'\n'
    if arguments.output:arguments.output.write_text(result)
    print(result)
    if report['failures']:raise SystemExit(1)
