from mcp.server.fastmcp import FastMCP
import pyautogui as pg
import subprocess
import time

mcp = FastMCP("paint-server")

pg.FAILSAFE = True
pg.PAUSE = 0.2


@mcp.tool()
def open_paint() -> str:
    """Открывает Microsoft Paint."""
    subprocess.Popen(["mspaint.exe"])
    time.sleep(2)
    return "Paint открыт"


@mcp.tool()
def draw_line(
    x1: int,
    y1: int,
    x2: int,
    y2: int
) -> str:
    """Рисует линию по экранным координатам."""
    pg.moveTo(x1, y1)
    pg.dragTo(x2, y2, duration=0.5, button="left")
    return "Линия нарисована"


@mcp.tool()
def draw_rectangle(
    x: int,
    y: int,
    width: int,
    height: int
) -> str:
    """Рисует прямоугольник четырьмя линиями."""
    pg.moveTo(x, y)

    pg.mouseDown()
    try:
        pg.moveTo(x + width, y, duration=0.3)
        pg.moveTo(x + width, y + height, duration=0.3)
        pg.moveTo(x, y + height, duration=0.3)
        pg.moveTo(x, y, duration=0.3)
    finally:
        pg.mouseUp()

    return "Прямоугольник нарисован"


if __name__ == "__main__":
    mcp.run(transport="stdio")
