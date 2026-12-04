"""Recompute every number checked in research/week6-faithfulness.md.

Standard library only: python3 research/week6-verify.py
Inputs are typed in from the sources named in the doc (Waymo CSV3 202009-202606,
Li et al. 2025 Fig. 3 and Table 5, Eykholt et al. 2018 Table 2, lessons/week6.html).
"""
from math import comb, erfc, exp, lgamma, log, log10, sqrt


def pois_cdf(k, lam):
    return sum(exp(-lam + j * log(lam) - lgamma(j + 1)) for j in range(k + 1))


def negbin_cdf(k, mean, cv):
    """Gamma-Poisson: the benchmark rate itself varies with coefficient of variation cv."""
    r = 1 / cv ** 2
    p = r / (r + mean)
    return sum(exp(lgamma(j + r) - lgamma(r) - lgamma(j + 1) + r * log(p) + j * log(1 - p))
               for j in range(k + 1))


def two_sided_normal(z):
    return erfc(abs(z) / sqrt(2))


def fisher_two_sided(a, n1, b, n2):
    """Fisher's exact test, two-sided: sum tables no more likely than the observed one."""
    m, N = a + b, n1 + n2

    def pmf(x):
        return comb(n1, x) * comb(n2, m - x) / comb(N, m)

    obs = pmf(a)
    return sum(pmf(x) for x in range(max(0, m - n2), min(n1, m) + 1) if pmf(x) <= obs * (1 + 1e-9))


print("== Crash (Waymo CSV3, Suspected Serious Injury+, All Locations (mileage blended)) ==")
waymo_count, waymo_ipmm = 3, 0.01105668347800265
miles = waymo_count / waymo_ipmm
print(f"implied RO miles: {miles:.3f} M")
bench = {"dynamic (lesson's 57.876)": 0.2133071093764415,
         "dynamic, 95% CI low": 0.20645170571585433,
         "dynamic, 95% CI high": 0.22033214760473477,
         "non-dynamic benchmark": 0.1750331409619064}
for name, rate in bench.items():
    lam = rate * miles
    p = pois_cdf(3, lam)
    print(f"{name:28s} rate {rate:.5f}  lambda {lam:7.3f}  P(X<=3) {p:.3e}  log10 {log10(p):.2f}")
for k in (57, 40, 20, 3):
    print(f"  Poi(57.876): P(X<={k}) = {pois_cdf(k, 57.876):.3g}")
print("Gamma-Poisson (illustrative spread in the benchmark rate, not from any source):")
for cv in (0.1, 0.25, 0.5):
    print(f"  cv {cv:.2f}: P(X<=3) = {negbin_cdf(3, 57.876, cv):.3e}")

print("\n== Misses (Li et al. 2025 Fig. 3, YOLOX; children per Table 5) ==")
fig3 = {"BDD100K": (5.2, 23.7, 190), "CityPersons": (16.5, 48.9, 233),
        "EuroCity-Day": (11.9, 55.0, 100), "EuroCity-Night": (20.4, 54.4, 68)}
for name, (adult, child, n_child) in fig3.items():
    se = 100 * sqrt(child / 100 * (1 - child / 100) / n_child)
    print(f"{name:15s} gap {child - adult:5.1f} pp   child n={n_child:3d}  child SE ~{se:.1f} pp")

print("\n== Stop sign (Eykholt et al. 2018 Table 2, camouflage art column, target SL45) ==")
art = [0.64, 0.39, 0.43, 0.37, 0.53, 0.77, 0.71, 0.47, 0.79, 0.79, 0.68, 0.67, 0.67, 0.76, 0.68]
print(f"{len(art)} rows, all SL45; confidence {min(art)}-{max(art)}, mean {sum(art) / len(art):.3f}")
print(f"graffiti column: 10/15 = {10 / 15:.2%}")

print("\n== Check 2 (illustrative 12/200 adults vs 6/30 children) ==")
pa, pc = 12 / 200, 6 / 30
se_child = sqrt(pc * (1 - pc) / 30)
se_diff = sqrt(pa * (1 - pa) / 200 + pc * (1 - pc) / 30)
pool = 18 / 230
se_pool = sqrt(pool * (1 - pool) * (1 / 200 + 1 / 30))
print(f"child SE {se_child:.4f}; gap / child SE {(pc - pa) / se_child:.2f}")
print(f"unpooled SE of the gap {se_diff:.4f}; z {(pc - pa) / se_diff:.2f}; p {two_sided_normal((pc - pa) / se_diff):.3f}")
print(f"pooled SE {se_pool:.4f}; z {(pc - pa) / se_pool:.2f}; p {two_sided_normal((pc - pa) / se_pool):.4f}")
print(f"expected child misses under the pool: {30 * pool:.2f}")
print(f"Fisher exact two-sided p {fisher_two_sided(6, 30, 12, 200):.4f}")

print("\n== Rain audit (illustrative 8/100 rain vs 3/100 dry) ==")
pool = 11 / 200
se = sqrt(pool * (1 - pool) * (2 / 100))
z = 0.05 / se
print(f"pooled p {pool}; SE {se:.4f}; z {z:.3f}; two-sided p {two_sided_normal(z):.3f}")
print(f"Fisher exact two-sided p {fisher_two_sided(8, 100, 3, 100):.3f}")
for n in (100, 200, 400, 1000):
    s = sqrt(pool * (1 - pool) * (2 / n))
    print(f"  same 8% vs 3% with n={n} per arm: z {0.05 / s:.2f}, p {two_sided_normal(0.05 / s):.4f}")

print("\n== Calibration (synthetic, observed = 0.75 x confidence) ==")
for c in (20, 40, 60, 80):
    print(f"  {c}% -> observed {0.75 * c:.0f}%, gap {0.25 * c:.0f} pp")
print(f"  ECE with equal bin weights: {sum(0.25 * c for c in (20, 40, 60, 80)) / 4:.1f} pp")

print("\n== Going deeper ==")
print(f"log10(0.005) = {log10(0.005):.4f}")
print(f"log10(2.49e-21) = {log10(2.49e-21):.2f}")
