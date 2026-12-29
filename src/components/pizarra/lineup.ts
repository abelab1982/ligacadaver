export async function imageFile(svg: SVGSVGElement, team: string, formation: string, source?: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", "1200");
  copy.setAttribute("height", "1460");
  const blob = new Blob([new XMLSerializer().serializeToString(copy)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1590;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#0b101a";
    c.fillRect(0, 0, 1200, 1590);
    c.fillStyle = "white";
    c.font = "bold 44px Arial";
    c.fillText(team + "  ·  " + formation, 40, 62, 815);
    c.fillStyle = "#b4c5da";
    c.font = "bold 25px Arial";
    c.fillText(source ? "MI ONCE  /  BASE 2026" : "PIZARRA TÁCTICA", 40, 103);
    c.fillStyle = "#ff4968";
    c.font = "italic bold 36px Arial";
    c.textAlign = "right";
    c.fillText("Liga1Calc.pe", 1160, 80);
    c.drawImage(img, 0, 130, 1200, 1460);
    const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
    if (!png) throw Error("image");
    return new File([png], "liga1calc-" + formation + ".png", { type: "image/png" });
  } finally {
    URL.revokeObjectURL(url);
  }
}
