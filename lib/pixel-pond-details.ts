/**
 * The same clipped-reference technique used by fishing-tree-sprites.ts.
 * The reference remains intact. Silhouettes sample a shared detail atlas;
 * the pond, reflections, fish, and animation are independently drawn.
 */
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
type Surface = HTMLCanvasElement | OffscreenCanvas
type Sprite = { canvas: Surface; x: number; y: number }

const SHAPES = [
  // Back grove. White between branches is removed when the sprites are cached.
  {
    x: 302,
    y: 55,
    width: 193,
    height: 296,
    path: "M398 59 L406 62 410 85 433 116 427 128 449 160 439 174 465 209 455 224 484 255 478 273 494 289 485 307 460 318 434 324 414 318 414 350 378 350 377 320 348 325 320 313 304 295 311 271 328 252 317 225 326 204 346 182 340 164 358 145 353 125 377 100 387 76 Z",
  },
  {
    x: 437,
    y: 155,
    width: 88,
    height: 195,
    path: "M474 158 L482 158 487 185 502 205 498 215 516 236 511 247 524 269 521 290 505 306 490 308 493 347 466 348 463 307 443 306 439 287 449 266 439 249 453 227 448 213 461 192 Z",
  },
  {
    x: 514,
    y: 152,
    width: 142,
    height: 228,
    path: "M580 156 L587 157 592 184 610 208 606 219 629 247 620 260 645 286 653 300 648 319 631 330 600 335 599 375 567 379 564 336 538 340 515 323 518 299 534 282 527 263 540 242 535 225 554 208 550 196 568 181 Z",
  },
  {
    x: 170,
    y: 175,
    width: 181,
    height: 287,
    path: "M259 178 L269 180 272 211 289 229 306 239 300 252 320 273 312 289 335 307 323 325 344 348 351 365 340 387 316 400 286 408 281 458 244 459 240 407 209 414 177 397 170 373 181 347 212 325 194 313 194 288 222 267 215 250 235 228 242 210 Z",
  },
  {
    x: 1128,
    y: 286,
    width: 143,
    height: 305,
    path: "M1190 291 L1200 292 1205 319 1220 338 1217 351 1237 374 1227 388 1255 417 1244 434 1265 460 1268 480 1257 510 1244 529 1223 537 1222 580 1189 588 1180 540 1151 529 1134 504 1130 477 1145 449 1140 426 1154 404 1150 383 1165 362 1160 344 1178 322 Z",
  },
  {
    x: 1215,
    y: 373,
    width: 165,
    height: 268,
    path: "M1289 375 L1298 376 1302 407 1320 432 1331 447 1320 463 1350 490 1342 506 1368 531 1378 549 1376 568 1357 582 1320 591 1320 635 1282 638 1275 590 1245 590 1221 573 1215 551 1229 528 1249 508 1239 490 1255 467 1245 451 1267 427 1278 402 Z",
  },
  {
    x: 1056,
    y: 397,
    width: 145,
    height: 226,
    path: "M1118 399 L1131 401 1138 424 1156 445 1152 459 1173 481 1165 498 1184 519 1198 540 1194 559 1171 576 1147 578 1146 614 1113 621 1105 579 1080 578 1060 564 1057 545 1065 523 1084 506 1076 488 1094 469 1088 453 1105 432 Z",
  },
  {
    x: 643,
    y: 442,
    width: 86,
    height: 151,
    path: "M650 454 L658 453 674 475 678 479 673 453 677 444 685 446 693 466 694 482 703 493 711 507 707 518 700 523 713 529 718 540 711 549 724 562 725 575 719 581 707 577 708 585 699 591 690 586 678 574 665 563 650 551 648 535 658 518 665 511 659 490 650 472 Z",
  },
  {
    x: 1075,
    y: 349,
    width: 75,
    height: 65,
    path: "M1077 365 L1088 363 1092 354 1103 350 1113 354 1115 364 1126 371 1136 384 1144 397 1138 402 1130 400 1128 411 1124 411 1123 403 1117 402 1116 411 1112 410 1111 402 1101 399 1093 390 1088 377 1077 374 Z",
  },
  {
    x: 509,
    y: 353,
    width: 64,
    height: 48,
    path: "M511 382 L523 367 536 354 550 357 565 370 572 391 560 398 525 397 510 390 Z",
  },
  {
    x: 674,
    y: 328,
    width: 55,
    height: 46,
    path: "M675 355 L686 338 700 329 713 336 722 349 728 365 715 373 689 371 674 363 Z",
  },
  {
    x: 1156,
    y: 594,
    width: 64,
    height: 47,
    path: "M1157 621 L1170 604 1184 595 1201 598 1212 613 1219 630 1206 640 1175 638 Z",
  },
  {
    x: 557,
    y: 531,
    width: 72,
    height: 56,
    path: "M559 545 L581 533 598 534 625 546 628 571 605 585 561 569 Z",
  },
  {
    x: 150,
    y: 320,
    width: 615,
    height: 211,
    path: "M155 463 L196 438 247 424 284 407 328 375 362 347 407 329 454 330 485 321 551 326 605 330 654 333 702 343 737 351 760 370 760 396 696 416 601 447 552 431 486 405 438 399 389 423 344 450 300 474 272 487 271 508 216 528 155 505 Z",
  },
  {
    x: 1039,
    y: 570,
    width: 355,
    height: 135,
    path: "M1044 608 L1082 583 1122 575 1159 581 1192 573 1236 580 1270 586 1305 588 1344 607 1388 638 1389 660 1329 686 1276 702 1220 685 1196 698 1146 679 1104 665 1044 641 Z",
  },
  {
    x: 270,
    y: 340,
    width: 513,
    height: 359,
    path: "M275 400 L413 344 772 553 772 574 628 632 275 424 Z M274 417 L289 424 289 503 276 508 Z M398 480 L416 488 416 573 403 581 Z M504 540 L522 536 527 543 522 617 509 623 Z M614 607 L633 611 632 687 618 696 Z M759 540 L766 527 779 534 779 627 766 637 Z",
  },
]

function makeSurface(w: number, h: number): Surface {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h)
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  return c
}

/** Remove foreground sprites when sampling only the reference's water plane. */
export function clearPondForeground(ctx: Ctx) {
  ctx.save()
  ctx.globalCompositeOperation = "destination-out"
  for (const shape of SHAPES) ctx.fill(new Path2D(shape.path))
  ctx.restore()
}

export function createPondDetails(reference: CanvasImageSource) {
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  const sprites: Sprite[] = SHAPES.map((shape, index) => {
    const canvas = makeSurface(shape.width, shape.height)
    const ctx = canvas.getContext("2d", { willReadFrequently: true }) as Ctx
    ctx.translate(-shape.x, -shape.y)
    ctx.save()
    ctx.clip(new Path2D(shape.path))
    ctx.drawImage(reference, 0, 0)
    if (index === 15) {
      // Restore the timber beneath the old atlas character. Offset along the
      // deck axis to sample a clean plank with matching lighting and grain.
      ctx.clip(new Path2D(SHAPES[7].path))
      ctx.drawImage(reference, 100, 59)
    }
    ctx.restore()
    const pixels = ctx.getImageData(0, 0, shape.width, shape.height)
    // Remove only the neutral reference background, leaving pale bark tips.
    for (let i = 0; i < pixels.data.length; i += 4) {
      const r = pixels.data[i],
        g = pixels.data[i + 1],
        b = pixels.data[i + 2]
      if (
        index < 7 &&
        r > 223 &&
        g > 223 &&
        b > 223 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 18
      )
        pixels.data[i + 3] = 0
      // Never chroma-key blue/green: those colors are the shaded foliage.
      // The dock meets the foreground tree on this diagonal in the source.
      if (index === 3) {
        const x = shape.x + ((i / 4) % shape.width)
        const y = shape.y + Math.floor(i / 4 / shape.width)
        if (x > 275 && y > 402 - (x - 275) * 0.41) pixels.data[i + 3] = 0
      }
      // A small material-specific contrast curve preserves the sampled grain
      // and fur pixels while separating lit faces from cool recesses. Bake it
      // into these two sprites only; foliage and landscape colors stay intact.
      if ((index === 7 || index === 15) && pixels.data[i + 3]) {
        const luminance = r * 0.2126 + g * 0.7152 + b * 0.0722
        const shadow = Math.max(0, (145 - luminance) / 145)
        const highlight = Math.max(0, (luminance - 150) / 105)
        pixels.data[i] = r - shadow * 9 + highlight * 4
        pixels.data[i + 1] = g - shadow * 5 + highlight * 3
        pixels.data[i + 2] = b - shadow * 2 + highlight
      }
      if (index === 15 && pixels.data[i + 3] && r > g * 1.13 && g > b * 1.1) {
        // Restrict ordered grain to timber pixels, preserving plank seams,
        // the existing shaded posts, and any overlapping character pixels.
        const x = Math.floor(((i / 4) % shape.width) / 3)
        const y = Math.floor(Math.floor(i / 4 / shape.width) / 3)
        const threshold = (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16
        for (let channel = 0; channel < 3; channel++) {
          const value = pixels.data[i + channel] / 22
          pixels.data[i + channel] =
            (Math.floor(value) + (value % 1 > threshold ? 1 : 0)) * 22
        }
      }
    }
    ctx.putImageData(pixels, 0, 0)
    return { canvas, x: shape.x, y: shape.y }
  })
  return {
    draw(g: Ctx, index: number) {
      const s = sprites[index]
      g.drawImage(s.canvas, s.x, s.y)
    },
    dispose() {
      for (const s of sprites) s.canvas.width = s.canvas.height = 1
    },
  }
}

export async function loadPondReference(): Promise<ImageBitmap | undefined> {
  try {
    const response = await fetch("/pond-detail-reference.webp", {
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return undefined
    return await createImageBitmap(await response.blob())
  } catch {
    return undefined
  }
}
