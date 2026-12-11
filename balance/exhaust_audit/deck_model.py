"""Deck model for the power audit: one hero, vigour-bound. Each round the hero draws 4 and can afford `plays` cost-1
cards. A repeatable card is worth 1.0 per play; an Exhaust card `prem` per play, once. The hero plays the best cards
in hand. Output: total value over a fight of R rounds, relative to an all-repeatable deck."""
import random, statistics as st
def fight(n_deck, k_ex, prem, rounds, plays=2, draw=4, seed=0, payoff=0, pay_at=4, pay_val=1.0):
    rng = random.Random(seed)
    deck = ['E'] * k_ex + ['P'] * payoff + ['N'] * (n_deck - k_ex - payoff)
    rng.shuffle(deck)
    drawp, disc, burnt, total = deck[:], [], 0, 0.0
    for r in range(rounds):
        hand = []
        for _ in range(draw):
            if not drawp:
                drawp, disc = disc, []
                rng.shuffle(drawp)
            if not drawp: break
            hand.append(drawp.pop())
        val = lambda c: prem if c == 'E' else (pay_val if burnt >= pay_at else 0.9) if c == 'P' else 1.0
        hand.sort(key=val, reverse=True)
        for c in hand[:plays]:
            total += val(c)
            if c == 'E': burnt += 1
            else: disc.append(c)
        disc += hand[plays:]
    return total
def rel(n, k, prem, R, **kw):
    a = st.mean(fight(n, k, prem, R, seed=i, **kw) for i in range(4000))
    return a / (2.0 * R)
if __name__ == "__main__":
    print("value over the fight, relative to a deck with no Exhaust cards (1.00). Deck of 14, 2 plays a round.")
    print("Exhaust cards at 1.5:")
    print("  in deck |  foe 4 rounds | elite 6 | guardian 8 | boss 11")
    for k in (0, 2, 4, 6, 8, 10, 12, 14):
        print(f"   {k:2}     |  " + " | ".join(f"{rel(14, k, 1.5, R):.2f}" for R in (4, 6, 8, 11)))
    print("Exhaust cards at 1.25 (a Kept card that is never kept):")
    for k in (4, 8):
        print(f"   {k:2}     |  " + " | ".join(f"{rel(14, k, 1.25, R):.2f}" for R in (4, 6, 8, 11)))
    print("6 Exhaust cards at 1.5 plus 3 pile-count cards worth 0.9 until 4 are exhausted, then 1.4:")
    print("          |  " + " | ".join(f"{rel(14, 6, 1.5, R, payoff=3, pay_at=4, pay_val=1.4):.2f}" for R in (4, 6, 8, 11)))
    print("the same with the pile cards worth 1.7 once 4 are exhausted:")
    print("          |  " + " | ".join(f"{rel(14, 6, 1.5, R, payoff=3, pay_at=4, pay_val=1.7):.2f}" for R in (4, 6, 8, 11)))
