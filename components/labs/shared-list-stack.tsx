"use client"

import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react"
import { ChevronDown, Plus } from "lucide-react"
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type FormEvent,
} from "react"
import styles from "./shared-list-stack.module.css"

type Item = { id: string; name: string; quantity?: number; member: number }
type List = {
  id: string
  name: string
  members: number[]
  groups: { name: string; items: Item[] }[]
}

function items(
  names: string[],
  members: number[],
  quantities?: number[]
): Item[] {
  return names.map((name, i) => ({
    id: name,
    name,
    member: members[i % members.length],
    quantity: quantities?.[i],
  }))
}

const initialLists: List[] = [
  {
    id: "grocery",
    name: "Grocery List",
    members: [0, 1, 2, 3, 4],
    groups: [
      {
        name: "Produce",
        items: items(["Apples", "Bananas", "Oranges"], [0, 2, 1], [4, 3, 9]),
      },
      {
        name: "Snacks",
        items: items(["Almonds", "Crackers", "Popcorn"], [1, 3, 0]),
      },
      {
        name: "Bakery",
        items: items(["Bagels", "Rye bread", "Sourdough"], [2, 0, 4]),
      },
      { name: "Misc", items: items(["Coffee", "Olive oil", "Tea"], [3, 4, 1]) },
    ],
  },
  {
    id: "todo",
    name: "To-Do List",
    members: [0, 3, 4],
    groups: [
      {
        name: "Today",
        items: items(
          ["Book a table", "Pick up keys", "Water plants"],
          [0, 3, 4]
        ),
      },
    ],
  },
  {
    id: "kumail",
    name: "Kumail’s List",
    members: [4],
    groups: [
      {
        name: "Personal",
        items: items(["Call home", "Return books", "Walk the dog"], [4]),
      },
    ],
  },
]

const grapes: Item = {
  id: "shared-grapes",
  name: "Grapes",
  quantity: 2,
  member: 3,
}
// Fit to the front card's vertical travel in the fixed-camera portion of the clip.
const spring = {
  type: "spring",
  stiffness: 127,
  damping: 17.5,
  mass: 1,
} as const
const edgeSpring = { ...spring, damping: 18.25 }
const sceneHeight = 400
const headerHeight = 44
const listPitch = 62
const maxPaperHeight = 246

function Avatar({ member }: { member: number }) {
  return (
    <span
      aria-hidden="true"
      className={styles.avatar}
      style={{ "--member": member } as CSSProperties}
    />
  )
}

function withItems(
  lists: List[],
  listId: string,
  index: number,
  update: (items: Item[]) => Item[]
) {
  return lists.map((list) =>
    list.id !== listId
      ? list
      : {
          ...list,
          groups: list.groups.map((section, i) =>
            i === index ? { ...section, items: update(section.items) } : section
          ),
        }
  )
}

function ListSection({
  section,
  expanded,
  onToggle,
  renderItem,
  transition,
}: {
  section: List["groups"][number]
  expanded: boolean
  onToggle: () => void
  renderItem: (item: Item) => ReactNode
  transition: Transition
}) {
  return (
    <div className={styles.group}>
      <button
        type="button"
        className={styles.groupTitle}
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {section.name}{" "}
        <span>
          · {section.items.length}{" "}
          {section.items.length === 1 ? "item" : "items"}
        </span>
        <ChevronDown size={12} />
      </button>
      <div inert={!expanded}>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              className={styles.rows}
              initial={{ height: 0 }}
              animate={{
                height: section.items.length * 28,
                transitionEnd: { overflow: "visible" },
              }}
              exit={{ height: 0, overflow: "clip" }}
              transition={transition}
            >
              <AnimatePresence initial={false} mode="popLayout">
                {section.items.map(renderItem)}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function SharedListStack() {
  const id = useId()
  const reduceMotion = useReducedMotion()
  const transition = reduceMotion ? { duration: 0 } : spring
  const [lists, setLists] = useState(initialLists)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [frontId, setFrontId] = useState("grocery")
  const [groupIndex, setGroupIndex] = useState<number | null>(0)
  const [fanned, setFanned] = useState(false)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [arrival, setArrival] = useState<"waiting" | "recent" | "filed">(
    "waiting"
  )
  const headerRefs = useRef(new Map<string, HTMLButtonElement>())
  const newButton = useRef<HTMLButtonElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const activeIndex = lists.findIndex((list) => list.id === activeId)
  const active = lists[activeIndex]
  const visibleBacks = Math.min(2, lists.length - 1)
  const recent = activeId === "grocery" && arrival === "recent"
  const group = groupIndex === null ? undefined : active?.groups[groupIndex]
  const groupCount = active?.groups.length ?? 0
  const paperHeight = Math.min(
    maxPaperHeight,
    12 +
      groupCount * 28 +
      Math.max(0, groupCount - 1) * 4 +
      ((group?.items.length ?? 0) + Number(recent)) * 28
  )
  const openHeight = 46 + paperHeight + 38
  const openTop = (sceneHeight - openHeight - visibleBacks * 8) / 2
  const overviewHeight = 32 + headerHeight + (lists.length - 1) * listPitch
  const overviewTop = Math.max(0, (sceneHeight - overviewHeight) / 2)

  // The clip shows a collaborator's item briefly above the groups before it files into Produce.
  useEffect(() => {
    if (activeId !== "grocery" || arrival === "filed") return
    const timer = window.setTimeout(
      () => {
        if (arrival === "waiting") {
          setArrival("recent")
          return
        }
        setLists((previous) =>
          withItems(previous, "grocery", 0, (items) =>
            [...items, grapes].sort((a, b) => a.name.localeCompare(b.name))
          )
        )
        setArrival("filed")
      },
      arrival === "waiting" ? 2950 : 1150
    )
    return () => window.clearTimeout(timer)
  }, [activeId, arrival])

  function select(listId: string) {
    setFanned(false)
    setCreating(false)
    setGroupIndex(0)
    setFrontId(listId)
    setActiveId(listId === activeId ? null : listId)
    if (deck.current) deck.current.scrollTop = 0
  }

  function createList(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(
      new FormData(event.currentTarget).get("name") ?? ""
    ).trim()
    if (!name) return
    const listId = crypto.randomUUID()
    setLists((previous) => [
      ...previous,
      {
        id: listId,
        name,
        members: [4],
        groups: [{ name: "Items", items: [] }],
      },
    ])
    select(listId)
    requestAnimationFrame(() => headerRefs.current.get(listId)?.focus())
  }

  function renderItem(
    item: Item,
    listId: string,
    index: number,
    incoming = false
  ) {
    return (
      <motion.div
        key={item.id}
        layout={!reduceMotion}
        layoutId={reduceMotion ? undefined : `${listId}-${item.id}`}
        className={styles.row}
        transition={transition}
        initial={false}
        exit={{
          opacity: 0,
          y: reduceMotion ? 0 : -14,
          scale: reduceMotion ? 1 : 0.95,
          transition: { duration: reduceMotion ? 0 : 0.15, ease: "easeIn" },
        }}
      >
        <button
          type="button"
          aria-label={`Complete ${item.name}`}
          onClick={(event) => {
            const next =
              event.currentTarget.parentElement?.nextElementSibling?.querySelector(
                "button"
              )
            const focusTarget = next ?? headerRefs.current.get(listId)
            focusTarget?.focus({ preventScroll: true })
            if (incoming) setArrival("filed")
            else
              setLists((previous) =>
                withItems(previous, listId, index, (items) =>
                  items.filter((entry) => entry.id !== item.id)
                )
              )
          }}
        >
          <span className={styles.checkbox} aria-hidden="true" />
          <span className={styles.itemName}>{item.name}</span>
          {item.quantity && (
            <span className={styles.quantity}>· {item.quantity}</span>
          )}
          <Avatar member={item.member} />
          {incoming && <small>just now</small>}
        </button>
      </motion.div>
    )
  }

  return (
    <LayoutGroup id={id}>
      <section
        className={styles.stage}
        aria-label="Shared list stack"
        onKeyDown={(event) => {
          if (event.key !== "Escape") return
          if (activeId) {
            headerRefs.current.get(activeId)?.focus({ preventScroll: true })
            select(activeId)
          } else if (creating) {
            setCreating(false)
            requestAnimationFrame(() => newButton.current?.focus())
          }
        }}
      >
        <div
          className={styles.scene}
          ref={deck}
          data-scroll={(!active && overviewHeight > sceneHeight) || undefined}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") setFanned(false)
          }}
          onPointerOver={(event) => {
            if (event.target === event.currentTarget) setFanned(false)
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setFanned(false)
          }}
        >
          <motion.div
            className={styles.toolbar}
            inert={!!active}
            initial={false}
            animate={{ y: overviewTop, opacity: active ? 0 : 1 }}
            transition={transition}
          >
            {creating ? (
              <form onSubmit={createList}>
                <input
                  name="name"
                  aria-label="New list name"
                  placeholder="List name"
                  maxLength={40}
                  autoFocus
                  required
                />
                <button type="submit">Create</button>
              </form>
            ) : (
              <>
                <strong>My Lists</strong>
                <button
                  ref={newButton}
                  type="button"
                  onClick={() => setCreating(true)}
                >
                  New
                </button>
              </>
            )}
          </motion.div>
          {lists.map((list, index) => {
            const open = list === active
            const depth =
              active && !open ? index + Number(index < activeIndex) : 0
            const hidden = depth > visibleBacks
            const scale = 1 - Math.min(depth, 2) * 0.05
            // Anchor the exposed lower edges. Scaling around the top keeps their spacing independent of card height.
            const lip = fanned ? (depth === 1 ? 35 : 62) : 8 * depth
            const y = !active
              ? overviewTop + 32 + listPitch * index
              : open
                ? openTop
                : openTop + openHeight + lip - headerHeight * scale
            const bodyId = `${id}-${list.id}`
            return (
              <motion.div
                key={list.id}
                className={styles.card}
                inert={hidden}
                data-depth={Math.min(depth, 2)}
                data-last={(!active && index === lists.length - 1) || undefined}
                style={{
                  zIndex:
                    open || (!active && frontId === list.id)
                      ? 5
                      : 4 - Math.min(depth, 3),
                }}
                initial={false}
                transition={depth && !reduceMotion ? edgeSpring : transition}
                animate={{
                  y,
                  scale:
                    pressedId === list.id && !reduceMotion
                      ? scale * 0.97
                      : scale,
                  height: open ? openHeight : headerHeight,
                  opacity: hidden ? 0 : 1,
                }}
                onPointerEnter={(event) => {
                  if (depth && event.pointerType === "mouse") setFanned(true)
                }}
              >
                <motion.button
                  type="button"
                  className={styles.header}
                  aria-label={list.name}
                  aria-expanded={open}
                  aria-controls={open ? bodyId : undefined}
                  onTapStart={() => setPressedId(list.id)}
                  onTap={() => setPressedId(null)}
                  onTapCancel={() => setPressedId(null)}
                  ref={(element) => {
                    if (element) headerRefs.current.set(list.id, element)
                    else headerRefs.current.delete(list.id)
                  }}
                  onFocus={(event) => {
                    if (event.target.matches(":focus-visible"))
                      setFanned(depth > 0)
                  }}
                  onPointerEnter={() => {
                    if (open) setFanned(false)
                  }}
                  onClick={(event) => {
                    if (depth && !fanned && event.detail !== 0) setFanned(true)
                    else select(list.id)
                  }}
                >
                  <span>{list.name}</span>
                  <span className={styles.people} aria-hidden="true">
                    {list.members.length > 1 && (
                      <span className={styles.invite}>
                        <Plus />
                      </span>
                    )}
                    {list.members.map((member) => (
                      <Avatar key={member} member={member} />
                    ))}
                  </span>
                </motion.button>
                <div inert={!open}>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={bodyId}
                        className={styles.details}
                        initial={false}
                        exit={{ opacity: 0.85 }}
                        transition={
                          reduceMotion ? { duration: 0 } : { duration: 0.38 }
                        }
                      >
                        <div
                          className={styles.paper}
                          onPointerEnter={() => setFanned(false)}
                        >
                          <motion.div
                            className={styles.recent}
                            initial={false}
                            aria-live="polite"
                            animate={{ height: recent ? 28 : 0 }}
                            transition={transition}
                          >
                            {recent && renderItem(grapes, list.id, 0, true)}
                          </motion.div>
                          {list.groups.map((section, i) => (
                            <ListSection
                              key={section.name}
                              section={section}
                              expanded={i === groupIndex}
                              onToggle={() =>
                                setGroupIndex(i === groupIndex ? null : i)
                              }
                              renderItem={(item) =>
                                renderItem(item, list.id, i)
                              }
                              transition={transition}
                            />
                          ))}
                        </div>
                        <form
                          className={styles.add}
                          onSubmit={(event) => {
                            event.preventDefault()
                            const name = String(
                              new FormData(event.currentTarget).get("item") ??
                                ""
                            ).trim()
                            if (!name) return
                            const item = {
                              id: crypto.randomUUID(),
                              name,
                              member: 4,
                            }
                            const target = groupIndex ?? 0
                            setLists((previous) =>
                              withItems(previous, list.id, target, (items) => [
                                ...items,
                                item,
                              ])
                            )
                            setGroupIndex(target)
                            event.currentTarget.reset()
                          }}
                          onPointerEnter={() => setFanned(false)}
                        >
                          <input
                            name="item"
                            placeholder="Add new item"
                            aria-label={`Add item to ${list.name}`}
                            autoComplete="off"
                            maxLength={60}
                          />
                          <button type="submit" aria-label="Add item">
                            <Plus size={16} />
                          </button>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {open && (
                  <button
                    type="button"
                    aria-label="Reveal stacked lists"
                    aria-expanded={fanned}
                    className={styles.peekEdge}
                    onClick={() => setFanned(previous => !previous)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setFanned(true)
                    }}
                  />
                )}
              </motion.div>
            )
          })}
        </div>
      </section>
    </LayoutGroup>
  )
}
