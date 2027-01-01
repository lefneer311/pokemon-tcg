"""Numeric support geometry for the disposable studio rehearsals only."""


def add_support(project):
    names = ["Neck turn", "Trapezius", "Shoulder slope", "Clavicle hollow",
             "Clavicle crossing", "Clavicle", "Chest plane", "Lower chest"]
    for side, sign in [("L", -1), ("R", 1)]:
        points = [dict(x=2 + sign * x, y=y) for x, y in
                  [(0.4, 1), (1, 2), (1.8, 2.5), (0.3, 3), (1, 3),
                   (1.8, 3), (1, 4), (1, 5)]]
        project["points"].extend(dict(name=f"{name} {side}", **p)
                                 for name, p in zip(names, points))
        for i, segment in enumerate(["inner", "outer"]):
            project["paths"].append(dict(name=f"Clavicle {segment} {side}", kind="curve",
                vertices=[points[3+i], dict(x=2+sign*(0.6+i*0.8), y=2.8), points[4+i]]))
