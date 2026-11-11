type Ctx = CanvasRenderingContext2D
export const FISHER_BOUNDS = { x: 638, y: 420, width: 100, height: 180 }
function face(g: Ctx, outline: string, color: string) {
  g.fillStyle = color
  g.fill(new Path2D(outline))
}
export function fisherPose(t: number) {
  return { handX: 709, handY: 536 + Math.sin(t * 0.85) * 0.35 }
}
/** Cached, code-drawn isometric rabbit. Each face has its own light plane. */
export function createFisher() {
  const body = document.createElement("canvas")
  body.width = FISHER_BOUNDS.width
  body.height = FISHER_BOUNDS.height
  const b = body.getContext("2d")!
  b.translate(-FISHER_BOUNDS.x, -FISHER_BOUNDS.y)
  // Seated thighs, softly bent shins and rounded, overlapping hind paws.
  face(b, "M664 542 L693 533 714 547 714 563 690 573 665 558 Z", "#213e45")
  face(
    b,
    "M687 551 L703 547 715 552 715 569 703 574 695 568 695 558 Z",
    "#3a5559"
  )
  face(
    b,
    "M703 553 Q709 548 715 551 Q722 553 722 560 L722 569 Q729 571 728 575 Q726 579 717 578 Q710 577 710 570 L710 560 Q704 560 703 553 Z",
    "#f6f0d9"
  )
  face(
    b,
    "M704 555 Q708 558 713 558 L714 569 Q714 575 722 576 L727 575 Q724 581 714 576 Q710 574 710 568 L710 560 Q705 559 704 555 Z",
    "#93a9a5"
  )
  face(
    b,
    "M683 562 Q689 557 695 559 Q702 561 703 567 L703 576 Q711 579 709 583 Q706 587 696 586 Q688 584 687 578 L687 569 Q681 567 683 562 Z",
    "#f7f1df"
  )
  face(
    b,
    "M683 564 Q688 568 693 567 L694 577 Q695 583 705 584 Q702 588 694 584 Q688 582 687 577 L687 569 Q683 568 683 564 Z",
    "#9eb3ad"
  )
  face(
    b,
    "M698 578 Q702 576 707 580 L706 582 Q701 583 698 581 Z M718 571 Q722 570 726 573 L725 575 719 574 Z",
    "#fff8e4"
  )
  b.fillStyle = "#7d969080"
  for (const [x, y] of [
    [702, 581],
    [706, 580],
    [722, 574],
    [725, 573],
  ])
    b.fillRect(x, y, 1, 2)
  // Red jumper with a cool left face and a deep seated fold.
  face(
    b,
    "M653 515 Q654 509 673 502 L690 509 Q696 511 697 518 L702 534 Q703 539 697 544 L689 551 Q685 555 679 552 L661 546 Q657 545 654 539 L650 532 Q648 526 653 515 Z",
    "#9d3725"
  )
  face(b, "M672 508 L693 511 701 535 683 546 670 537 Z", "#df542b")
  face(b, "M653 513 L665 517 669 539 660 540 652 530 Z", "#b34426")
  face(b, "M667 510 L675 512 679 529 671 525 Z", "#f06b36")
  face(b, "M661 540 L681 548 694 542 690 550 679 555 662 548 Z", "#71382b")
  face(b, "M691 519 L700 516 710 529 704 537 694 533 Z", "#b74527")
  const head = document.createElement("canvas")
  head.width = body.width
  head.height = body.height
  const h = head.getContext("2d")!
  h.translate(-FISHER_BOUNDS.x, -FISHER_BOUNDS.y)
  const ears = [0, 1].map(() => {
    const canvas = document.createElement("canvas")
    canvas.width = body.width
    canvas.height = body.height
    const context = canvas.getContext("2d")!
    context.translate(-FISHER_BOUNDS.x, -FISHER_BOUNDS.y)
    return { canvas, context }
  })
  // Independent ear sprites hinge at their roots, behind the smaller head.
  face(
    ears[0].context,
    "M651 478 L649 446 Q648 435 657 434 Q667 432 670 443 L671 478 Z",
    "#e4e6d5"
  )
  face(
    ears[0].context,
    "M650 442 Q650 437 654 436 L655 446 657 477 651 478 Z",
    "#9eb8b4"
  )
  face(
    ears[0].context,
    "M657 447 Q656 439 661 442 Q665 443 665 449 L666 471 Q664 476 660 472 Z",
    "#ddb49a"
  )
  face(
    ears[1].context,
    "M676 471 L675 438 Q674 427 682 426 Q691 425 694 435 L694 474 Z",
    "#faf4de"
  )
  face(
    ears[1].context,
    "M676 434 Q676 429 680 428 L681 437 682 470 676 473 Z",
    "#b0c4b9"
  )
  face(
    ears[1].context,
    "M683 441 Q682 432 687 435 Q690 437 690 443 L690 466 Q689 471 685 468 Z",
    "#e5b99c"
  )
  // Rounded crown and cheeks retain the isometric light planes.
  const headOutline =
    "M647 481 Q646 476 652 472 L660 467 Q664 464 671 464 L681 463 Q686 463 691 467 L697 472 Q701 475 701 482 L700 494 Q700 500 695 504 L688 510 Q683 514 677 512 L660 506 Q655 504 651 499 L648 494 Q646 490 647 481 Z"
  face(h, headOutline, "#d9dfcf")
  h.save()
  h.clip(new Path2D(headOutline))
  face(h, "M646 478 L664 483 665 506 657 504 646 492 Z", "#a5beb9")
  face(h, "M664 483 L681 473 701 475 701 499 684 512 665 506 Z", "#f5f0dc")
  face(h, "M646 478 L662 465 684 463 701 475 681 473 664 483 Z", "#e9edda")
  face(h, "M665 503 L684 508 700 497 697 504 684 514 665 508 Z", "#c7d5c6")
  face(h, "M683 499 L689 497 690 500 686 503 683 502 Z", "#ae7557")
  face(h, "M684 504 L690 502 690 504 686 506 Z", "#66574a")
  h.restore()
  // Both paws clasp the grip with ivory tops and cool undersides.
  face(
    b,
    "M678 539 Q678 535 687 532 Q695 533 695 539 L695 543 Q694 547 686 550 Q678 549 678 544 Z",
    "#aec3b8"
  )
  face(
    b,
    "M681 538 Q681 535 687 533 Q694 534 694 538 L694 541 Q693 545 687 547 Q681 546 681 542 Z",
    "#f6f0dc"
  )
  face(
    b,
    "M702 532 Q702 528 709 526 Q716 528 716 533 L716 536 Q715 540 709 542 Q702 540 702 536 Z",
    "#a9bfb4"
  )
  face(
    b,
    "M705 531 Q705 528 710 527 Q715 529 715 532 Q715 536 709 539 Q705 537 705 534 Z",
    "#fff5df"
  )
  // Cache material-specific two-pixel grain on the fur and knitted jumper.
  // Alpha stays untouched, so dithering cannot punch holes in the silhouette.
  const ordered = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
  for (const context of [b, h, ...ears.map((ear) => ear.context)]) {
    const pixels = context.getImageData(0, 0, body.width, body.height)
    const d = pixels.data
    for (let y = 0; y < body.height; y++) {
      for (let x = 0; x < body.width; x++) {
        const i = (y * body.width + x) * 4
        if (d[i + 3] < 240) continue
        const fur = d[i] > 140 && d[i + 1] > 150
        const jumper = d[i] > d[i + 1] * 1.5 && d[i] > 100
        if (!fur && !jumper) continue
        const cx = Math.floor(x / 2),
          cy = Math.floor(y / 2)
        const cell = ordered[(cy % 4) * 4 + (cx % 4)]
        const grain = (cx * 13 + cy * 7) % 17
        const delta = cell < 7 ? (fur ? -24 : -26) : cell > 10 ? 12 : 0
        if (grain > 15) continue
        // Fine fur fibres sit between the larger ordered clusters.
        const fibre = fur && (x * 7 + Math.floor(y / 3) * 11) % 23 < 5 ? -10 : 0
        d[i] += delta + fibre
        d[i + 1] += delta * (fur ? 0.8 : 0.65) + fibre * 0.65
        d[i + 2] += delta * 0.55
      }
    }
    context.putImageData(pixels, 0, 0)
  }
  const frame = document.createElement("canvas")
  frame.width = body.width
  frame.height = body.height
  const g = frame.getContext("2d")!
  return {
    frame,
    draw(t: number) {
      g.clearRect(0, 0, frame.width, frame.height)
      const breath = Math.sin(t * 0.85) * 0.35
      g.imageSmoothingEnabled = false
      g.drawImage(body, 0, breath)
      // The neck stays seated on the jumper while the smaller head gently
      // nods. Independent, brief eyelid closures keep the blink readable.
      g.save()
      g.translate(684 - FISHER_BOUNDS.x, 508 - FISHER_BOUNDS.y + breath)
      g.rotate(Math.sin(t * 0.7) * 0.018 + Math.sin(t * 0.23) * 0.009)
      g.scale(0.9, 0.92)
      g.translate(-(684 - FISHER_BOUNDS.x), -(508 - FISHER_BOUNDS.y))
      ears.forEach((ear, index) => {
        const rootX = (index === 0 ? 661 : 685) - FISHER_BOUNDS.x
        const rootY = (index === 0 ? 477 : 472) - FISHER_BOUNDS.y
        const age = (t + index * 2.3) % (7.6 + index * 1.3)
        const envelope = age < 1.15 ? Math.sin((age / 1.15) * Math.PI) ** 2 : 0
        const twitch = Math.sin(age * 13) * envelope * (index ? -0.14 : 0.16)
        g.save()
        g.translate(rootX, rootY)
        g.rotate(Math.sin(t * 1.2 + index) * 0.022 + twitch)
        g.drawImage(ear.canvas, -rootX, -rootY)
        g.restore()
      })
      g.drawImage(head, 0, 0)
      g.translate(-FISHER_BOUNDS.x, -FISHER_BOUNDS.y)
      const pulse = (age: number, center: number, duration: number) =>
        Math.max(0, 1 - Math.abs(age - center) / duration)
      const blink = Math.max(
        pulse(t % 5.7, 3.8, 0.13),
        pulse(t % 11.4, 4.15, 0.1)
      )
      for (const [x, y] of [
        [675, 494],
        [695, 489],
      ]) {
        g.save()
        g.translate(x, y)
        g.scale(1, Math.max(0.17, 1 - blink))
        face(g, "M-2 -3 L2 -3 2 2 0 4 -2 2 Z", "#293d38")
        if (blink < 0.4) {
          g.fillStyle = "#d7e5d6"
          g.fillRect(0, -2, 1, 1)
        }
        g.restore()
      }
      g.restore()
    },
    dispose() {
      for (const ear of ears) ear.canvas.width = ear.canvas.height = 1
      body.width =
        body.height =
        head.width =
        head.height =
        frame.width =
        frame.height =
          1
    },
  }
}
