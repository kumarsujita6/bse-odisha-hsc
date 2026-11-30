"""Recalculate selected worked answers and count atoms in neutral equations in model answers."""
import itertools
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
    all_tosses = list(itertools.product("HT", repeat=2))
    probability = Fraction(sum("H" in pair for pair in all_tosses), len(all_tosses))
    series_sum = sum(15 + 5*n for n in range(12))
    volume = Fraction(22,7)*Fraction(7,10)**2*2*1000
    heat = Fraction(2*100,1000)*5*30
    values = {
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
    return len(equations), len(values)

