"""What a room's look says of its light, handed to the marcher as RK3_LOOK (room3/unite.h): sun strength and colour, lamps, dark strength and colour."""
def lk(L):
    c = lambda h: [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return " ".join("%.4f" % v for v in [L.get("sunk", 1.5), *c(L.get("sun", "#dfeeea")), L.get("lampk", 1.25), L.get("ambk", .42), *c(L.get("amb", "#33424e"))])
