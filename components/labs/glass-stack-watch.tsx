import Image from "next/image"
import { GlassStackPicker } from "@/components/glass-stack-picker"
import styles from "./glass-stack-watch.module.css"

export function GlassStackWatch() {
  return (
    <div className={styles.stage}>
      <div className={styles.watch}>
        <Image
          src="/glass-stack-watch.webp"
          width={272}
          height={440}
          alt=""
          draggable={false}
          unoptimized
          className="pointer-events-none block size-full select-none"
        />
        <div className={styles.display}>
          <GlassStackPicker className="w-[156%] max-w-none shrink-0" />
        </div>
      </div>
    </div>
  )
}
