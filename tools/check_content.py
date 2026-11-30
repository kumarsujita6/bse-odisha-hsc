"""Recalculate selected worked answers and count atoms in neutral equations in model answers."""
import itertools
import math
import re
from collections import Counter
from fractions import Fraction

DIGITS = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")
ATOM = r"[A-Z][a-z]?[0-9]*"
GROUP = rf"(?:{ATOM}|\((?:{ATOM})+\)[0-9]*)"
SPECIES = rf"[0-9]*\s*(?:{GROUP})+(?:\((?:s|l|g|aq)\))?"
SIDE = rf"{SPECIES}(?:\s*\+\s*{SPECIES})*"
REACTION = re.compile(rf"(?<![A-Za-z0-9⁺⁻])({SIDE})\s*→\s*({SIDE})(?![A-Za-z0-9²³⁺⁻])")

def inventory(side):
    atoms = Counter()
    for substance in side.split("+"):
        formula = re.sub(r"\((?:s|l|g|aq)\)$", "", substance.strip()).replace(" ", "")
        start = re.match(r"[0-9]+", formula)
        coefficient = int(start[0]) if start else 1
        if start:
            formula = formula[start.end():]
        per_molecule = Counter()
        for token in re.finditer(GROUP, formula):
            part = token[0]
            bracket = re.fullmatch(r"\((.*)\)([0-9]*)", part)
            multiplier = int(bracket[2] or 1) if bracket else 1
            for element, number in re.findall(r"([A-Z][a-z]?)([0-9]*)", bracket[1] if bracket else part):
                per_molecule[element] += multiplier * int(number or 1)
        for element, quantity in per_molecule.items():
            atoms[element] += coefficient * quantity
    return atoms

def check(bank):
    equations = set()
    for q in bank["GSC"]:
        for match in REACTION.finditer(q["answer"].translate(DIGITS)):
            left, right = match.groups()
            a, b = inventory(left), inventory(right)
            if len(set(a) | set(b)) < 2:
                continue
            assert a == b, (q["id"], match[0], a, b)
            equations.add(match[0].strip())
    assert len(equations) >= 6, "Expected the published reaction examples to be checked"
    qmap = {q["id"]: q["answer"] for group in bank.values() for q in group}
    reviewed_answers = {"flo-raghab-439c70d10b": "ଫି ଫି", "tls-env-2f94316d8b": "वायुः"}
    questions = {q["id"]: q for group in bank.values() for q in group}
    for qid, expected in reviewed_answers.items():
        q = questions[qid]
        assert q["options"][q["correct"]] == expected and expected in q["answer"], qid
    all_tosses = list(itertools.product("HT", repeat=2))
    probability = Fraction(sum("H" in pair for pair in all_tosses), len(all_tosses))
    series_sum = sum(15 + 5*n for n in range(12))
    volume = Fraction(22,7)*Fraction(7,10)**2*2*1000
    heat = Fraction(2*100,1000)*5*30
    pi = Fraction(22,7)
    garden_radius = Fraction(864,12)/(pi+2)
    sector_radius = 100/(2+pi/2)
    cylinder_radius = 2*Fraction(980,280)
    values = {
        "written-15-mth-1-i": [str(sum(Fraction(1,k*(k+1)) for k in range(3,13)))],
        "written-15-mth-4-i": [f"{pi*garden_radius**2/2} ବର୍ଗ ମିଟର"],
        "written-15-mth-4-i-or": [f"{pi*sector_radius**2/4} ବର୍ଗ ମିଟର"],
        "written-15-mth-4-ii": [f"r={cylinder_radius} ସେମି",f"h={280/(2*cylinder_radius)} ସେମି"],
        "written-15-mth-4-ii-or": [f"{Fraction(720,432//36)} ବର୍ଗ ସେମି"],
        "mth-prob-574d548cf6": [str(probability)],
        "mth-measure-4eed997ab7": [f"{volume} ଲିଟର"],
        "mth-measure-fac83056ca": [f"{480*3//4} ଘନ ସେମି"],
        "mth-ap-265abef002": [f"{series_sum} ଟଙ୍କା"],
        "mth-ap-45b3dd811b": [f"a₅ = {3*5**2+5-(3*4**2+4)}"],
        "gsc-current-5fbfb230e8": [f"{heat} kWh", f"{heat*6} ଟଙ୍କା"],
        "gsc-current-e9f254b74a": [f"{90/(3*60):g} A"],
        "gsc-lens-3cbae8364d": [f"v = +{1/(Fraction(1,20)-Fraction(1,30))} ସେମି"],
        "gsc-lens-3e576592d1": [f"−{int(100/2.5)} ସେମି"],
    }
    for qid, targets in values.items():
        for target in targets:
            assert target in qmap[qid], (qid, target)
    # Check the displayed option itself, after shuffling, against independent calculations.
    items = {q['id']: q for q in bank['MTH']}
    coin_count = next(x for x in range(19) if 5*x + 2*(18-x) == 60)
    divisors = [x for x in range(1,19) if 18 % x == 0]
    scale = Fraction(5,12)
    results = {
        'mth-linear-2fd4055281': str(coin_count),
        'mth-ap-53fdc584a5': str(sum(n % 9 == 0 for n in range(120,311))),
        'mth-stats-28531d26db': str(Fraction(sum(divisors),len(divisors))),
        'mth-stats-a6a9803d31': str(3*24-2*26),
        'mth-prob-5816a10446': str(1-Fraction(3,8)-Fraction(1,4)),
        'mth-similar-d9259286ef': f'{36*scale} ସେମି',
        'mth-similar-1d3d1fbe49': f'{8*Fraction(15,10)} ସେମି',
        'mth-similar-ffe1a0cde9': f'{math.isqrt(4*16)} ସେମି',
        'mth-tangent-1c55f26b5b': f'{90-72//2}°',
        'mth-circle-381526873f': f'{96//2}° ଓ {(360-96)//2}°',
        'mth-trig-8c689fbb2a': f'{round(18*math.sin(math.radians(30)))} ମିଟର',
        'mth-trig-175cfd1af2': f'{(45+30)/2}°',
        'mth-similar-1f08ce9f1f': f'{next(x for x in range(1,10) if x*(x+5)==36)} ସେମି',
        'mth-measure-621ea80321': f'{Fraction(22,7)*14**2} ବର୍ଗ ମିଟର',
        'mth-measure-f7f138b50d': f'{96//(3+4+5)} ସେମି',
        'mth-measure-32fd8fcfd7': f'{2*3*(5+5)+2*3**2}π ବର୍ଗ ସେମି',
    }
    for qid,value in results.items():
        item=items[qid]
        assert item['options'][item['correct']] == value, (qid,value)
    return len(equations), len(values)+len(results)
