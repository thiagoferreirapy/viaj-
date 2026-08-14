from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math


ROOT = Path(__file__).resolve().parents[1]
FRAMES_DIR = ROOT / "artifacts" / "viajo-video" / "frames"
OUTPUT_DIR = ROOT / "artifacts" / "viajo-video"
GIF_PATH = OUTPUT_DIR / "viajo-walkthrough.gif"
WEBP_PATH = OUTPUT_DIR / "viajo-walkthrough.webp"

W, H = 960, 540
SOURCE_W, SOURCE_H = 1280, 720
NAVY = "#132238"
BLUE = "#246BFD"
CYAN = "#5CC8FF"
WHITE = "#FFFFFF"
MUTED = "#B7C5D8"


SCENES = [
    ("01-user-home.png", "Início · busca principal", "USUÁRIO", (470, 420)),
    ("02-user-origin-modal.png", "Seleção de origem", "USUÁRIO", (485, 470)),
    ("03-user-date-modal.png", "Seleção rápida de data", "USUÁRIO", (875, 440)),
    ("04-user-calendar-expanded.png", "Calendário completo", "USUÁRIO", (805, 500)),
    ("05-user-passengers-modal.png", "Quem vai viajar", "USUÁRIO", (975, 505)),
    ("06-user-search-results.png", "Resultados da busca", "USUÁRIO", (1135, 445)),
    ("07-user-search-calendar.png", "Datas disponíveis nos resultados", "USUÁRIO", (920, 350)),
    ("08-user-trip-details.png", "Detalhes da viagem", "USUÁRIO", (1085, 625)),
    ("09-user-seat-map.png", "Mapa de assentos", "USUÁRIO", (455, 300)),
    ("10-user-seats-selected.png", "Dois assentos selecionados", "USUÁRIO", (510, 300)),
    ("11-user-auth-required.png", "Login obrigatório antes da compra", "USUÁRIO", (640, 410)),
    ("12-user-login.png", "Login da conta", "USUÁRIO", (830, 560)),
    ("13-user-checkout.png", "Dados dos dois passageiros", "USUÁRIO", (645, 420)),
    ("14-user-pix-payment.png", "Pagamento por PIX", "USUÁRIO", (665, 520)),
    ("15-user-confirmation.png", "Confirmação e bilhetes", "USUÁRIO", (640, 640)),
    ("16-user-my-trips.png", "Minhas viagens", "USUÁRIO", (640, 345)),
    ("17-user-profile.png", "Perfil e saída da conta", "USUÁRIO", (1060, 620)),
    ("18-admin-dashboard.png", "Dashboard operacional", "ADMIN", (1125, 205)),
    ("19-admin-new-trip-modal.png", "Programar nova viagem", "ADMIN", (905, 260)),
    ("20-admin-trip-calendar.png", "Calendário da viagem", "ADMIN", (905, 365)),
    ("21-admin-schedule.png", "Agenda de saídas", "ADMIN", (105, 170)),
    ("22-admin-trips.png", "Gestão de viagens", "ADMIN", (105, 215)),
    ("23-admin-routes.png", "Gestão de rotas", "ADMIN", (105, 265)),
    ("24-admin-new-route-modal.png", "Criar nova rota", "ADMIN", (1090, 165)),
    ("25-admin-fleet.png", "Gestão de frota", "ADMIN", (105, 310)),
    ("26-admin-new-bus-modal.png", "Cadastrar ônibus e comodidades", "ADMIN", (1085, 165)),
    ("27-admin-bookings.png", "Reservas e pagamentos", "ADMIN", (105, 360)),
    ("28-admin-passengers.png", "Cadastro de passageiros", "ADMIN", (105, 405)),
    ("29-admin-finance.png", "Painel financeiro", "ADMIN", (105, 452)),
    ("30-admin-settings.png", "Configurações da operação", "ADMIN", (105, 500)),
]


def font(size: int, bold: bool = False):
    name = "segoeuib.ttf" if bold else "segoeui.ttf"
    path = Path("C:/Windows/Fonts") / name
    return ImageFont.truetype(str(path), size)


FONT_SMALL = font(15, True)
FONT_CAPTION = font(23, True)
FONT_TITLE = font(54, True)
FONT_SUBTITLE = font(23)
FONT_BRAND = font(21, True)


def cover(image: Image.Image) -> Image.Image:
    return image.convert("RGB").resize((W, H), Image.Resampling.LANCZOS)


def add_caption(image: Image.Image, title: str, section: str, index: int) -> Image.Image:
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    draw.rounded_rectangle((24, H - 83, W - 24, H - 20), radius=17, fill=(13, 28, 48, 232))
    draw.rounded_rectangle((42, H - 64, 126, H - 39), radius=12, fill=BLUE)
    label = section
    box = draw.textbbox((0, 0), label, font=FONT_SMALL)
    draw.text((84 - (box[2] - box[0]) / 2, H - 62), label, font=FONT_SMALL, fill=WHITE)
    draw.text((144, H - 67), title, font=FONT_CAPTION, fill=WHITE)
    count = f"{index:02d}/{len(SCENES):02d}"
    count_box = draw.textbbox((0, 0), count, font=FONT_SMALL)
    draw.text((W - 45 - (count_box[2] - count_box[0]), H - 59), count, font=FONT_SMALL, fill=MUTED)
    return Image.alpha_composite(image.convert("RGBA"), overlay).convert("RGB")


def draw_cursor(image: Image.Image, point, click_progress=None) -> Image.Image:
    x, y = point
    result = image.convert("RGBA")
    overlay = Image.new("RGBA", result.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    if click_progress is not None:
        radius = 10 + int(22 * click_progress)
        alpha = max(0, int(210 * (1 - click_progress)))
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), outline=(36, 107, 253, alpha), width=5)
        draw.ellipse((x - 6, y - 6, x + 6, y + 6), fill=(36, 107, 253, 215))

    shadow = [(x + 3, y + 3), (x + 3, y + 31), (x + 11, y + 24), (x + 18, y + 38), (x + 26, y + 34), (x + 18, y + 20), (x + 31, y + 20)]
    arrow = [(x, y), (x, y + 28), (x + 8, y + 21), (x + 15, y + 35), (x + 23, y + 31), (x + 15, y + 17), (x + 28, y + 17)]
    draw.polygon(shadow, fill=(0, 0, 0, 120))
    draw.polygon(arrow, fill=(255, 255, 255, 255), outline=(20, 34, 54, 255))
    return Image.alpha_composite(result, overlay).convert("RGB")


def title_card(kicker: str, title: str, subtitle: str) -> Image.Image:
    base = Image.new("RGB", (W, H), NAVY)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((W - 370, -170, W + 100, 300), fill=(36, 107, 253, 120))
    g.ellipse((-250, H - 260, 250, H + 240), fill=(92, 200, 255, 58))
    glow = glow.filter(ImageFilter.GaussianBlur(60))
    base = Image.alpha_composite(base.convert("RGBA"), glow)
    draw = ImageDraw.Draw(base)
    draw.rounded_rectangle((64, 62, 175, 94), radius=16, fill=BLUE)
    draw.text((85, 66), "VIAJÔ", font=FONT_BRAND, fill=WHITE)
    draw.text((64, 160), kicker.upper(), font=FONT_SMALL, fill=CYAN)
    draw.text((64, 202), title, font=FONT_TITLE, fill=WHITE)
    draw.text((67, 286), subtitle, font=FONT_SUBTITLE, fill=MUTED)
    draw.rounded_rectangle((67, 362, 405, 416), radius=27, fill="#21354F", outline="#50647E", width=1)
    draw.ellipse((88, 378, 108, 398), fill=BLUE)
    draw.text((123, 373), "cliques e modais em ação", font=font(18, True), fill=WHITE)
    return base.convert("RGB")


def scaled(point):
    return point[0] * W / SOURCE_W, point[1] * H / SOURCE_H


def ease(t):
    return 1 - (1 - t) ** 3


def build():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    rendered = []
    durations = []

    intro = title_card("Demonstração completa", "VIAJÔ em movimento", "Fluxo do passageiro + central administrativa")
    rendered.extend([intro] * 2)
    durations.extend([1000, 700])

    previous = (W * 0.54, H * 0.58)
    inserted_admin_card = False

    for index, (filename, title, section, click) in enumerate(SCENES, start=1):
        if section == "ADMIN" and not inserted_admin_card:
            card = title_card("Central administrativa", "Controle total da operação", "Agenda, viagens, rotas, frota, reservas e financeiro")
            rendered.extend([card] * 2)
            durations.extend([900, 650])
            inserted_admin_card = True

        path = FRAMES_DIR / filename
        if not path.exists():
            raise FileNotFoundError(path)

        base = add_caption(cover(Image.open(path)), title, section, index)
        target = scaled(click)

        for step in range(1, 5):
            p = ease(step / 4)
            x = previous[0] + (target[0] - previous[0]) * p
            y = previous[1] + (target[1] - previous[1]) * p
            rendered.append(draw_cursor(base, (x, y)))
            durations.append(75)

        for progress in (0.1, 0.45, 0.85):
            rendered.append(draw_cursor(base, target, progress))
            durations.append(90)

        rendered.append(draw_cursor(base, target))
        durations.append(720 if section == "USUÁRIO" else 650)
        previous = target

    outro = title_card("Projeto completo", "Pronto para apresentação", "30 cenas reais do sistema, do início à gestão")
    rendered.extend([outro] * 2)
    durations.extend([1000, 1600])

    palette_seed = rendered[0].convert("P", palette=Image.Palette.ADAPTIVE, colors=112)
    gif_frames = [frame.quantize(palette=palette_seed, dither=Image.Dither.FLOYDSTEINBERG) for frame in rendered]
    gif_frames[0].save(
        GIF_PATH,
        save_all=True,
        append_images=gif_frames[1:],
        duration=durations,
        loop=0,
        optimize=True,
        disposal=2,
    )

    webp_frames = [frame.resize((800, 450), Image.Resampling.LANCZOS) for frame in rendered]
    webp_frames[0].save(
        WEBP_PATH,
        save_all=True,
        append_images=webp_frames[1:],
        duration=durations,
        loop=0,
        quality=76,
        method=6,
    )
    print(f"GIF: {GIF_PATH}")
    print(f"WEBP: {WEBP_PATH}")
    print(f"Scenes: {len(SCENES)} | Animated frames: {len(rendered)} | Duration: {sum(durations)/1000:.1f}s")


if __name__ == "__main__":
    build()
