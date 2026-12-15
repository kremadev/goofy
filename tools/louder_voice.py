"""
What if your voice got 2x louder every minute?
Render (vertical 1080x1920, 30fps):
    manim -qh louder_voice.py LouderVoice
Quick preview:
    manim -pql louder_voice.py LouderVoice
"""
from manim import *
import random

config.pixel_width = 1080
config.pixel_height = 1920
config.frame_width = 9
config.frame_height = 16
config.frame_rate = 30
config.background_color = "#101014"

random.seed(7)

# +10 dB ~= "twice as loud" to human hearing
STAGES = [
    (0, 60, "Normal talking"),
    (1, 70, "Vacuum cleaner"),
    (2, 80, "Busy traffic"),
    (3, 90, "Lawnmower"),
    (4, 100, "Motorcycle"),
    (5, 110, "Front row at a concert"),
    (6, 120, "Thunderclap. It hurts now."),
    (7, 130, "Jet engine, up close"),
    (8, 140, "Gunshot. Instant hearing damage."),
    (9, 150, "Eardrums rupture"),
    (11, 170, "Nearby windows shatter"),
    (13, 190, "Lethal. To YOU."),
]

METER_MIN, METER_MAX = 60, 200
METER_H = 7.0
METER_X = 3.3
METER_BOTTOM = np.array([METER_X, -3.0, 0])
MOUTH = np.array([-1.3, 1.25, 0])


def clamp01(x):
    return max(0.0, min(1.0, x))


def db_color(db):
    t = clamp01((db - METER_MIN) / (METER_MAX - METER_MIN))
    if t < 0.5:
        return interpolate_color(GREEN, YELLOW, t * 2)
    return interpolate_color(YELLOW, RED, (t - 0.5) * 2)


def fit(mob, w=8.4):
    if mob.width > w:
        mob.scale_to_fit_width(w)
    return mob


def make_fill(db):
    t = clamp01((db - METER_MIN) / (METER_MAX - METER_MIN))
    h = max(0.05, t * METER_H)
    return Rectangle(width=0.6, height=h, fill_color=db_color(db),
                     fill_opacity=1, stroke_width=0).move_to(METER_BOTTOM, aligned_edge=DOWN)


def make_mouth(db):
    s = 0.12 + 0.03 * (db - 60) / 10
    return Ellipse(width=s, height=s * 1.3, color=WHITE,
                   fill_color=BLACK, fill_opacity=1, stroke_width=3).move_to([-1.6, 1.25, 0])


class LouderVoice(Scene):
    def shake(self, mob, amp, times=5):
        for _ in range(times):
            v = np.array([random.uniform(-amp, amp), random.uniform(-amp, amp), 0])
            self.play(mob.animate.shift(v), run_time=2 / 30)
            self.play(mob.animate.shift(-v), run_time=2 / 30)

    def wave_burst(self, n, color, width):
        arcs = VGroup(*[
            Arc(radius=0.3 + 0.25 * i, start_angle=-PI / 4, angle=PI / 2,
                arc_center=MOUTH, color=color, stroke_width=width)
            for i in range(n)
        ])
        self.add(arcs)
        self.play(LaggedStart(*[
            a.animate.scale(2.5, about_point=MOUTH).set_stroke(opacity=0) for a in arcs
        ], lag_ratio=0.12), run_time=0.7)
        self.remove(arcs)

    def construct(self):
        # background tint that goes red as it gets louder
        bg = Rectangle(width=9.2, height=16.2, stroke_width=0).set_fill(RED, 0)
        self.add(bg)

        # title
        title = fit(Text("What if your voice got\n2× louder every minute?",
                         font_size=52, weight=BOLD, line_spacing=0.8)).move_to([0, 6.2, 0])
        note = Text("(+10 dB ≈ twice as loud to your brain)",
                    font_size=26, color=GRAY_B).next_to(title, DOWN, buff=0.3)

        # stick person
        head = Circle(radius=0.7, color=WHITE, stroke_width=5).move_to([-2, 1.5, 0])
        eyes = VGroup(Dot([-2.2, 1.7, 0], radius=0.07), Dot([-1.75, 1.7, 0], radius=0.07))
        mouth = make_mouth(60)
        body = VGroup(
            Line([-2, 0.8, 0], [-2, -1.2, 0]),
            Line([-2, 0.3, 0], [-2.8, -0.5, 0]),
            Line([-2, 0.3, 0], [-1.2, -0.5, 0]),
            Line([-2, -1.2, 0], [-2.6, -2.4, 0]),
            Line([-2, -1.2, 0], [-1.4, -2.4, 0]),
        ).set_stroke(WHITE, 5)
        person = VGroup(head, eyes, mouth, body)

        # dB meter
        frame = Rectangle(width=0.7, height=METER_H, color=WHITE, stroke_width=4) \
            .move_to(METER_BOTTOM, aligned_edge=DOWN)
        ticks = VGroup()
        for d in (60, 100, 140, 180):
            y = METER_BOTTOM[1] + (d - METER_MIN) / (METER_MAX - METER_MIN) * METER_H
            ticks.add(Text(str(d), font_size=22, color=GRAY_B).move_to([METER_X - 0.8, y, 0]))
        meter_label = Text("dB", font_size=28).next_to(frame, UP, buff=0.2)
        fill = make_fill(60)
        meter = VGroup(frame, ticks, meter_label, fill)

        # captions
        m0, d0, l0 = STAGES[0]
        min_txt = Text(f"Minute {m0}", font_size=44, color=GRAY_A).move_to([0, -4.3, 0])
        db_txt = Text(f"{d0} dB", font_size=110, weight=BOLD, color=db_color(d0)).move_to([0, -5.5, 0])
        lab_txt = fit(Text(l0, font_size=40)).move_to([0, -6.8, 0])

        world = VGroup(person, meter, min_txt, db_txt, lab_txt)

        # intro
        self.play(Write(title), run_time=1.2)
        self.play(FadeIn(note), FadeIn(person), FadeIn(meter), run_time=0.6)
        self.play(FadeIn(min_txt), FadeIn(db_txt), FadeIn(lab_txt), run_time=0.4)
        self.wave_burst(2, db_color(60), 4)
        self.play(FadeOut(note), run_time=0.3)

        # the climb
        for minute, db, label in STAGES[1:]:
            c = db_color(db)
            self.play(
                Transform(min_txt, Text(f"Minute {minute}", font_size=44, color=GRAY_A).move_to(min_txt)),
                Transform(db_txt, Text(f"{db} dB", font_size=110, weight=BOLD, color=c).move_to([0, -5.5, 0])),
                Transform(lab_txt, fit(Text(label, font_size=40)).move_to([0, -6.8, 0])),
                Transform(fill, make_fill(db)),
                Transform(mouth, make_mouth(db)),
                bg.animate.set_fill(opacity=0.35 * clamp01((db - 100) / 90)),
                run_time=0.35,
            )
            n = 2 + (db - 60) // 25
            self.wave_burst(int(n), c, 4 + (db - 60) / 15)
            if db >= 120:
                self.shake(world, 0.02 * (db - 110) / 10, times=3 + (db - 120) // 20)
            self.wait(0.35)

        # minute 14: meter can't handle it
        self.play(
            Transform(min_txt, Text("Minute 14", font_size=44, color=GRAY_A).move_to(min_txt)),
            Transform(db_txt, Text("200 dB", font_size=110, weight=BOLD, color=RED).move_to([0, -5.5, 0])),
            Transform(lab_txt, fit(Text("That's not sound anymore.\nThat's a shockwave.",
                                        font_size=38, line_spacing=0.8)).move_to([0, -6.9, 0])),
            run_time=0.35,
        )
        ring = Circle(radius=0.3, color=WHITE, stroke_width=10).move_to(MOUTH)
        self.add(ring)
        self.play(
            ring.animate.scale(30).set_stroke(opacity=0),
            *[FadeOut(m, shift=np.array([random.uniform(-3, 3), random.uniform(1, 4), 0]))
              for m in [frame, meter_label, fill, *ticks]],
            run_time=0.8,
        )
        world.remove(meter)
        self.shake(world, 0.15, times=6)
        self.wait(0.5)

        # minute 25: Krakatoa
        self.play(
            Transform(min_txt, Text("Minute 25", font_size=44, color=GRAY_A).move_to(min_txt)),
            Transform(db_txt, Text("310 dB", font_size=110, weight=BOLD, color=RED).move_to([0, -5.5, 0])),
            Transform(lab_txt, fit(Text("Krakatoa eruption level", font_size=40)).move_to([0, -6.8, 0])),
            run_time=0.35,
        )
        self.shake(world, 0.3, times=8)
        flash = Rectangle(width=9.2, height=16.2, stroke_width=0).set_fill(WHITE, 1)
        self.play(FadeIn(flash), run_time=0.15)
        self.remove(bg, title, *world)
        self.wait(0.4)

        # outro
        moral = Text("Moral of the story:", font_size=48, color=BLACK).move_to([0, 0.6, 0])
        inside = Text("use your inside voice.", font_size=60, weight=BOLD, color=BLACK).move_to([0, -0.4, 0])
        fit(inside)
        self.play(FadeIn(moral, shift=UP * 0.3), run_time=0.4)
        self.play(FadeIn(inside, shift=UP * 0.3), run_time=0.4)
        self.wait(1.5)
