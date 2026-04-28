"""
Fuzzy Logic Sustainability Scoring Model
─────────────────────────────────────────
Uses scikit-fuzzy to compute an eco score (0–100) from five input dimensions:
  • Carbon footprint (inverted — lower is better)
  • Recyclability
  • Durability
  • Reusability
  • Price efficiency

Each input gets triangular/trapezoidal membership functions mapped to
linguistic variables (low/medium/high). Fuzzy rules combine them into
a composite sustainability grade.
"""
from __future__ import annotations

import numpy as np

try:
    import skfuzzy as fuzz
    from skfuzzy import control as ctrl
    FUZZY_AVAILABLE = True
except ImportError:
    FUZZY_AVAILABLE = False


def _build_fuzzy_system():
    """Build the fuzzy inference system with membership functions and rules."""
    # Antecedent (input) variables on [0, 100]
    carbon = ctrl.Antecedent(np.arange(0, 101, 1), "carbon_footprint")
    recyclability = ctrl.Antecedent(np.arange(0, 101, 1), "recyclability")
    durability = ctrl.Antecedent(np.arange(0, 101, 1), "durability")
    reusability = ctrl.Antecedent(np.arange(0, 101, 1), "reusability")
    price_eff = ctrl.Antecedent(np.arange(0, 101, 1), "price_efficiency")

    # Consequent (output) variable
    eco_score = ctrl.Consequent(np.arange(0, 101, 1), "eco_score")

    # Membership functions — triangular
    for var in [carbon, recyclability, durability, reusability, price_eff]:
        var["low"] = fuzz.trimf(var.universe, [0, 0, 40])
        var["medium"] = fuzz.trimf(var.universe, [20, 50, 80])
        var["high"] = fuzz.trimf(var.universe, [60, 100, 100])

    eco_score["very_low"] = fuzz.trimf(eco_score.universe, [0, 0, 25])
    eco_score["low"] = fuzz.trimf(eco_score.universe, [10, 30, 50])
    eco_score["medium"] = fuzz.trimf(eco_score.universe, [30, 50, 70])
    eco_score["high"] = fuzz.trimf(eco_score.universe, [50, 75, 90])
    eco_score["excellent"] = fuzz.trimf(eco_score.universe, [75, 100, 100])

    # ── Fuzzy Rules ──────────────────────────────────────────────────────
    # Carbon footprint is inverted: HIGH carbon = BAD for eco score
    rules = [
        # Excellent: low carbon + high everything else
        ctrl.Rule(
            carbon["low"] & recyclability["high"] & durability["high"],
            eco_score["excellent"],
        ),
        ctrl.Rule(
            carbon["low"] & reusability["high"] & price_eff["high"],
            eco_score["excellent"],
        ),
        # High: low carbon + medium-high features
        ctrl.Rule(
            carbon["low"] & recyclability["medium"] & durability["high"],
            eco_score["high"],
        ),
        ctrl.Rule(
            carbon["medium"] & recyclability["high"] & reusability["high"],
            eco_score["high"],
        ),
        ctrl.Rule(
            carbon["low"] & durability["medium"] & reusability["high"],
            eco_score["high"],
        ),
        # Medium: mixed signals
        ctrl.Rule(
            carbon["medium"] & recyclability["medium"] & durability["medium"],
            eco_score["medium"],
        ),
        ctrl.Rule(
            carbon["medium"] & reusability["medium"] & price_eff["medium"],
            eco_score["medium"],
        ),
        ctrl.Rule(
            carbon["low"] & recyclability["low"] & durability["medium"],
            eco_score["medium"],
        ),
        # Low: high carbon or low features
        ctrl.Rule(
            carbon["high"] & recyclability["low"],
            eco_score["low"],
        ),
        ctrl.Rule(
            carbon["high"] & durability["low"] & reusability["low"],
            eco_score["very_low"],
        ),
        ctrl.Rule(
            carbon["high"] & recyclability["medium"] & durability["low"],
            eco_score["low"],
        ),
        # Fallback medium
        ctrl.Rule(
            carbon["medium"] & recyclability["low"] & price_eff["high"],
            eco_score["medium"],
        ),
    ]

    system = ctrl.ControlSystem(rules)
    return ctrl.ControlSystemSimulation(system)


# Cache the simulation instance
_fuzzy_sim = None


def get_fuzzy_sim():
    global _fuzzy_sim
    if _fuzzy_sim is None and FUZZY_AVAILABLE:
        _fuzzy_sim = _build_fuzzy_system()
    return _fuzzy_sim


def compute_eco_score(
    carbon_footprint: float,
    recyclability: float,
    durability: float,
    reusability: float,
    price_efficiency: float,
) -> dict:
    """
    Compute eco score using fuzzy logic inference.

    Args:
        carbon_footprint: 0–100 (0 = low carbon, 100 = high carbon)
        recyclability: 0–100
        durability: 0–100
        reusability: 0–100
        price_efficiency: 0–100

    Returns:
        dict with eco_score, grade, and breakdown
    """
    if not FUZZY_AVAILABLE:
        # Fallback weighted average when skfuzzy not installed
        inverted_carbon = 100 - carbon_footprint
        score = (
            inverted_carbon * 0.25
            + recyclability * 0.20
            + durability * 0.20
            + reusability * 0.20
            + price_efficiency * 0.15
        )
        score = float(np.clip(score, 0, 100))
        return {
            "eco_score": round(score, 2),
            "grade": _grade(score),
            "breakdown": {
                "carbon_footprint_impact": round(inverted_carbon * 0.25, 2),
                "recyclability_impact": round(recyclability * 0.20, 2),
                "durability_impact": round(durability * 0.20, 2),
                "reusability_impact": round(reusability * 0.20, 2),
                "price_efficiency_impact": round(price_efficiency * 0.15, 2),
            },
        }

    sim = get_fuzzy_sim()
    sim.input["carbon_footprint"] = np.clip(carbon_footprint, 0, 100)
    sim.input["recyclability"] = np.clip(recyclability, 0, 100)
    sim.input["durability"] = np.clip(durability, 0, 100)
    sim.input["reusability"] = np.clip(reusability, 0, 100)
    sim.input["price_efficiency"] = np.clip(price_efficiency, 0, 100)

    try:
        sim.compute()
        score = float(sim.output["eco_score"])
    except Exception:
        # Fallback if fuzzy rules don't fire
        inverted_carbon = 100 - carbon_footprint
        score = (
            inverted_carbon * 0.25
            + recyclability * 0.20
            + durability * 0.20
            + reusability * 0.20
            + price_efficiency * 0.15
        )

    score = float(np.clip(score, 0, 100))
    return {
        "eco_score": round(score, 2),
        "grade": _grade(score),
        "breakdown": {
            "carbon_footprint_impact": round((100 - carbon_footprint) * 0.25, 2),
            "recyclability_impact": round(recyclability * 0.20, 2),
            "durability_impact": round(durability * 0.20, 2),
            "reusability_impact": round(reusability * 0.20, 2),
            "price_efficiency_impact": round(price_efficiency * 0.15, 2),
        },
    }


def _grade(score: float) -> str:
    if score >= 85:
        return "A+"
    elif score >= 70:
        return "A"
    elif score >= 55:
        return "B"
    elif score >= 40:
        return "C"
    elif score >= 25:
        return "D"
    return "F"
