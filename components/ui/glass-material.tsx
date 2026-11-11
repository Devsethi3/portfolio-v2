/** Shared optical treatment for Glass Buttons and Glass Stack Picker. */
export function GlassMaterial({
    glass,
    rim,
    rimScale = 1,
}: {
    glass: string
    rim: string
    rimScale?: number
}) {
    return (
        <>
            <linearGradient id={glass} x1="0" y1="0" x2="0.25" y2="1">
                <stop
                    offset="0"
                    className="[stop-color:var(--card)] [stop-opacity:0.9]"
                />
                <stop
                    offset="0.24"
                    className="[stop-color:var(--card)] [stop-opacity:0.36]"
                />
                <stop
                    offset="0.48"
                    className="[stop-color:var(--card)] [stop-opacity:0.16]"
                />
                <stop
                    offset="1"
                    className="[stop-color:var(--card)] [stop-opacity:0.68]"
                />
            </linearGradient>
            <filter
                id={rim}
                x="-10%"
                y="-30%"
                width="120%"
                height="170%"
                colorInterpolationFilters="sRGB"
            >
                <feMorphology
                    in="SourceAlpha"
                    operator="erode"
                    radius={1.35 * rimScale}
                    result="inside"
                />
                <feComposite
                    in="SourceAlpha"
                    in2="inside"
                    operator="out"
                    result="edge"
                />
                <feFlood className="[flood-color:var(--foreground)] [flood-opacity:0.19]" />
                <feComposite in2="edge" operator="in" result="outline" />
                <feMorphology
                    in="inside"
                    operator="erode"
                    radius={1.2 * rimScale}
                    result="core"
                />
                <feComposite in="inside" in2="core" operator="out" result="innerEdge" />
                <feFlood className="[flood-color:var(--card)] [flood-opacity:0.8]" />
                <feComposite in2="innerEdge" operator="in" result="innerShine" />
                <feOffset in="SourceAlpha" dy={1.6 * rimScale} result="lower" />
                <feComposite in="SourceAlpha" in2="lower" operator="out" result="top" />
                <feFlood className="[flood-color:var(--card)]" />
                <feComposite in2="top" operator="in" result="shine" />
                <feMerge>
                    <feMergeNode in="outline" />
                    <feMergeNode in="innerShine" />
                    <feMergeNode in="shine" />
                </feMerge>
            </filter>
        </>
    )
}
