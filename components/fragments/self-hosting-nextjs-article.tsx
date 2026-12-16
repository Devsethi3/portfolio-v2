"use client"

import Image from "next/image"
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { BounceSidebar } from "@/components/ui/bounce-sidebar"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { useScrollFadeViewport } from "@/components/ui/scroll-fade-viewport"
import { ScrollProgressBackLink } from "@/components/ui/scroll-progress-back-link"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"

const sections = [
  { id: "choose-the-shape", label: "Choose the shape" },
  { id: "prepare-the-server", label: "Prepare the server" },
  { id: "build-for-production", label: "Build for production" },
  { id: "run-next-reliably", label: "Run Next reliably" },
  { id: "put-nginx-in-front", label: "Put Nginx in front" },
  { id: "release-without-surprises", label: "Release without surprises" },
  { id: "keep-it-healthy", label: "Keep it healthy" },
  { id: "know-when-to-scale", label: "Know when to scale" },
  { id: "resources", label: "Resources" },
] as const

const appPackage = `{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}`

const systemdUnit = `[Unit]
Description=Next.js web application
After=network.target

[Service]
Type=simple
User=nextjs
Group=nextjs
WorkingDirectory=/srv/my-next-app/current
EnvironmentFile=/etc/my-next-app/production.env
Environment=NODE_ENV=production
Environment=HOSTNAME=127.0.0.1
Environment=PORT=3000
ExecStart=/usr/bin/node /srv/my-next-app/current/node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3000
Restart=on-failure
RestartSec=5
TimeoutStopSec=30
KillSignal=SIGTERM
NoNewPrivileges=true
PrivateTmp=true
ProtectHome=true

[Install]
WantedBy=multi-user.target`

const nginxServer = `server {
    listen 80;
    listen [::]:80;
    server_name example.com www.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;

        # Preserve streaming responses from the App Router.
        proxy_buffering off;
        proxy_read_timeout 60s;
    }
}`

const nginxMap = `# Place inside the http { } block, for example in
# /etc/nginx/conf.d/websocket-map.conf.
map $http_upgrade $connection_upgrade {
    default upgrade;
    ''      close;
}`

const releaseCommands = `# On the build machine or deployment runner
pnpm install --frozen-lockfile
pnpm build

# Copy the complete runtime needed by this app to a new release directory.
# Keep the environment file outside the release and never copy .env into Git.
rsync -a --delete \
  --exclude=.git \
  --exclude='.env' \
  --exclude='.env.*' \
  --exclude=.next/cache \
  ./ deploy@server:/srv/my-next-app/releases/2026-11-22-1200/

# On the server, set release ownership and point the current symlink at it.
sudo chown -R nextjs:nextjs /srv/my-next-app/releases/2026-11-22-1200
ln -sfn /srv/my-next-app/releases/2026-11-22-1200 /srv/my-next-app/current
sudo systemctl restart my-next-app
sudo systemctl --no-pager --full status my-next-app`

function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.88em] text-foreground">
      {children}
    </code>
  )
}

function ArticleCodeBlock({
  filename,
  code,
  language,
}: {
  filename: string
  code: string
  language: string
}) {
  const highlightedCode = useHighlightedCode(code, language)

  return (
    <CodeBlock className="geist-portfolio-type">
      <CodeBlockHeader>
        <CodeBlockTitle className="font-medium">{filename}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent lineNumbers>
        {highlightedCode.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function ArticleSection({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20" aria-labelledby={`${id}-heading`}>
      <div className="space-y-6">
        <h2
          id={`${id}-heading`}
          className="font-medium text-base text-foreground"
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}

export function SelfHostingNextjsArticle() {
  const scrollViewport = useScrollFadeViewport()
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionIds = useMemo(() => sections.map((section) => section.id), [])
  const scrollLockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useLayoutEffect(() => {
    const viewport = scrollViewport?.current
    if (!viewport) return
    viewport.scrollTo({ top: 0, left: 0, behavior: "auto" })
  }, [scrollViewport])

  useEffect(() => {
    const viewport = scrollViewport?.current
    if (!viewport) return
    const sectionElements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    let animationFrame: number | null = null

    const updateActiveSection = () => {
      animationFrame = null
      if (scrollLockTimer.current || sectionElements.length === 0) return

      const anchor = Math.min(viewport.clientHeight * 0.35, 280)
      const atDocumentEnd =
        viewport.clientHeight + viewport.scrollTop >= viewport.scrollHeight - 2
      const nextIndex = atDocumentEnd
        ? sectionElements.length - 1
        : sectionElements.reduce(
            (currentIndex, section, index) =>
              section.getBoundingClientRect().top <= anchor
                ? index
                : currentIndex,
            0
          )

      setActiveIndex((currentIndex) =>
        currentIndex === nextIndex ? currentIndex : nextIndex
      )
    }

    const scheduleUpdate = () => {
      if (animationFrame !== null) return
      animationFrame = requestAnimationFrame(updateActiveSection)
    }

    scheduleUpdate()
    viewport.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)

    return () => {
      if (animationFrame !== null) cancelAnimationFrame(animationFrame)
      viewport.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
    }
  }, [scrollViewport, sectionIds])

  const scrollToSection = useCallback(
    (index: number) => {
      if (scrollLockTimer.current) clearTimeout(scrollLockTimer.current)
      scrollLockTimer.current = setTimeout(() => {
        scrollLockTimer.current = null
      }, 900)
      document.getElementById(sectionIds[index])?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      })
    },
    [sectionIds]
  )

  const selectMobileSection = useCallback(
    (id: string) => {
      const index = sections.findIndex((section) => section.id === id)
      if (index < 0) return
      setActiveIndex(index)
      scrollToSection(index)
    },
    [scrollToSection, sectionIds]
  )

  return (
    <main className="min-h-dvh bg-background px-3 py-16 geist-portfolio-type font-medium! text-foreground sm:px-10 sm:py-20 lg:px-16">
      <div className="mx-auto max-w-[1076px] lg:grid lg:grid-cols-[200px_minmax(0,688px)] lg:gap-x-[140px]">
        <aside className="mb-4 sm:mb-12 lg:sticky lg:top-20 lg:mb-0 lg:h-[calc(100dvh-10rem)]">
          <ScrollProgressBackLink
            href="/"
            className="mt-7 sm:m-7 font-medium"
          />
          <nav aria-label="On this page" className="hidden lg:block">
            <BounceSidebar
              items={sections.map((section) => section.label)}
              value={activeIndex}
              onChange={(index) => {
                setActiveIndex(index)
                scrollToSection(index)
              }}
              dotColor="var(--primary)"
              className="text-sm [&_button]:text-sm [&_button]:text-muted-foreground [&_button[aria-selected=true]]:text-foreground"
            />
          </nav>
        </aside>

        <article className="min-w-0 text-[15px] leading-normal text-foreground/65">
          <header className="my-5">
            <h1 className="text-xl font-medium tracking-normal text-foreground ">
              Self-Hosting Next.js on a VPS
            </h1>
          </header>

          <div className="overflow-hidden rounded-lg bg-muted p-2 border">
            <div className="relative aspect-video overflow-hidden rounded-md">
              <Image
                src="/vps-cover.png"
                alt="Cover image for self-hosting a Next.js application on a VPS"
                fill
                priority
                sizes="(max-width: 688px) calc(100vw - 72px), 656px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="mt-8 space-y-12 text-[15px] leading-normal text-foreground/65 sm:mt-10">
            <p>
              A VPS gives you a real Linux machine you control: install the
              runtime, run the app as a service, and put a web server in front
              of it. That control is useful, but it also means you own updates,
              TLS, logs, backups, and recovery. The goal is a small stack with
              clear boundaries so each part has one job.
            </p>

            <ArticleSection
              id={sections[0].id}
              title="Choose the shape of the deployment"
            >
              <p>
                For one app on one modest server, a Node.js process managed by
                <InlineCode>systemd</InlineCode> behind Nginx is a good starting
                point. Next.js runs its own production server; Nginx handles
                public traffic, TLS, request limits, and proxying. Keep Next.js
                bound to loopback so port <InlineCode>3000</InlineCode> is never
                directly reachable from the internet.
              </p>
              <div className="overflow-x-auto rounded-2xl bg-background">
                <table className="w-full min-w-[580px] border-separate border-spacing-1 text-left text-[15px]">
                  <thead className="text-xs text-foreground/50 uppercase">
                    <tr>
                      <th className="rounded-tl-xl bg-muted px-4 py-3 font-medium text-foreground">
                        Shape
                      </th>
                      <th className="bg-muted px-4 py-3 font-medium text-foreground">
                        Good fit
                      </th>
                      <th className="rounded-tr-xl bg-muted px-4 py-3 font-medium text-foreground">
                        Trade-off
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="bg-muted/30 px-4 py-3 font-medium text-foreground">
                        Node + systemd
                      </td>
                      <td className="bg-muted/30 px-4 py-3">
                        One app, one server, simplest operations
                      </td>
                      <td className="bg-muted/30 px-4 py-3">
                        Host packages and app releases need care
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-muted/30 px-4 py-3 font-medium text-foreground">
                        Docker Compose
                      </td>
                      <td className="bg-muted/30 px-4 py-3">
                        A repeatable app plus supporting services
                      </td>
                      <td className="bg-muted/30 px-4 py-3">
                        More moving parts and image maintenance
                      </td>
                    </tr>
                    <tr>
                      <td className="rounded-bl-xl bg-primary/10 px-4 py-3 font-medium text-foreground">
                        Static export
                      </td>
                      <td className="bg-primary/10 px-4 py-3">
                        Pages that need no server rendering
                      </td>
                      <td className="rounded-br-xl bg-primary/10 px-4 py-3">
                        Server features such as Server Actions are unavailable
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <aside className="rounded-xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">
                  Start with one process
                </p>
                <p className="mt-2">
                  A single <InlineCode>next start</InlineCode> process supports
                  the full Next.js server feature set. Add containers, a shared
                  cache, or multiple instances when a concrete need calls for
                  them—not as a prerequisite for deployment.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[1].id} title="Prepare the server">
              <p>
                Provision a supported Linux distribution, attach a domain, and
                create a non-root account for deployments. Start by applying
                security updates and installing only the packages you need. On a
                fresh Ubuntu host, the outline looks like this:
              </p>
              <ArticleCodeBlock
                filename="server setup · Ubuntu example"
                language="bash"
                code={`sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx ufw ca-certificates

# Create a dedicated, unprivileged account for the app.
sudo adduser --system --group --home /srv/my-next-app nextjs
sudo install -d -o nextjs -g nextjs /srv/my-next-app/releases
sudo install -d -o nextjs -g nextjs /srv/my-next-app/shared

# Allow SSH before enabling the firewall; keep your current SSH session open.
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
sudo ufw status verbose`}
              />
              <p>
                Allow SSH and web traffic in both the host firewall and the VPS
                provider&apos;s network firewall. Confirm SSH access before
                enabling firewall rules, and keep a recovery console available.
                Install an active Node.js LTS version supported by your app and
                package manager; avoid relying on an old distribution default.
                Pin the runtime version so local, CI, and server builds agree.
                For example, compare <InlineCode>node --version</InlineCode>
                and the package manager version on each machine before promoting
                a release.
              </p>
              <aside className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">DNS and ports</p>
                <p className="mt-2">
                  Point the domain&apos;s A record to the server&apos;s IPv4
                  address and add an AAAA record only when IPv6 is configured
                  end to end. Publicly expose SSH (or your chosen management
                  path), HTTP, and HTTPS. The app itself should listen only on
                  <InlineCode>127.0.0.1</InlineCode>.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[2].id} title="Build for production">
              <p>
                Use the package manager and lockfile already committed by the
                project. A production deployment installs locked dependencies,
                builds once, and starts the production server. The standard
                scripts are small and explicit:
              </p>
              <ArticleCodeBlock
                filename="package.json"
                language="json"
                code={appPackage}
              />
              <p>
                Run <InlineCode>next build</InlineCode> in CI or on the server,
                never <InlineCode>next dev</InlineCode> as the public process.
                Ensure the deployment target has the same Node major version,
                native libraries, and environment inputs used for the build.
                Keep secrets out of <InlineCode>NEXT_PUBLIC_*</InlineCode>
                variables: those values are bundled for the browser.
              </p>
              <ArticleCodeBlock
                filename=".env.production · example only"
                language="bash"
                code={`DATABASE_URL=postgresql://app_user:replace-me@db.internal:5432/app
AUTH_SECRET=replace-with-a-long-random-secret
NEXT_PUBLIC_SITE_URL=https://example.com`}
              />
              <p>
                Put the actual runtime secrets in a server-owned file with
                restrictive permissions, or inject them from your deployment
                system. Do not commit the file, bake production secrets into a
                container image, or print them in CI logs. If the app uses
                native Node dependencies, build on the target architecture or in
                a matching Linux build image.
              </p>
              <aside className="rounded-xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">
                  Standalone output is optional
                </p>
                <p className="mt-2">
                  <InlineCode>output: &quot;standalone&quot;</InlineCode> can
                  produce a smaller, self-contained runtime bundle, especially
                  for Docker. A regular Node deployment can run the normal
                  <InlineCode>.next</InlineCode> build with installed
                  dependencies. Choose one packaging path and document exactly
                  which files travel with each release.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[3].id} title="Run Next.js reliably">
              <p>
                A shell session is not a process manager: the app would stop
                when the session ends and would not return after a reboot.
                <InlineCode>systemd</InlineCode> starts the service on boot,
                restarts it after failures, and collects its standard output in
                the journal. Create an environment file readable only by the
                service account, then define a unit like this:
              </p>
              <ArticleCodeBlock
                filename="/etc/systemd/system/my-next-app.service"
                language="systemd"
                code={systemdUnit}
              />
              <p>
                The Node executable path can differ by installation method; use
                <InlineCode>command -v node</InlineCode> and update
                <InlineCode>ExecStart</InlineCode> to match. The app directory
                should be owned by the deploy account, while the environment
                file stays root-owned and readable by the service group. Give
                the app write access only to explicit persistent directories.
              </p>
              <ArticleCodeBlock
                filename="install and inspect the service"
                language="bash"
                code={`sudo chown root:nextjs /etc/my-next-app/production.env
sudo chmod 640 /etc/my-next-app/production.env

sudo systemctl daemon-reload
sudo systemctl enable --now my-next-app
sudo systemctl status my-next-app
sudo journalctl -u my-next-app -f`}
              />
              <p>
                Restart the service after changing its unit or environment file.
                Prefer graceful <InlineCode>SIGTERM</InlineCode> shutdown and
                allow enough stop time for in-flight requests to finish. Do not
                run two processes on the same port; for planned zero-downtime
                releases, use two ports behind a health-checked proxy or a
                deployment platform that supports rolling replacement.
              </p>
            </ArticleSection>

            <ArticleSection id={sections[4].id} title="Put Nginx in front">
              <p>
                Nginx accepts public connections and forwards requests to the
                private Next.js listener. Forward the original host and scheme
                so redirects and secure cookies see the public URL. The
                <InlineCode>map</InlineCode> belongs in Nginx&apos;s
                <InlineCode>http</InlineCode> context; the server block belongs
                in a site configuration included from that context.
              </p>
              <ArticleCodeBlock
                filename="/etc/nginx/conf.d/websocket-map.conf"
                language="nginx"
                code={nginxMap}
              />
              <ArticleCodeBlock
                filename="/etc/nginx/sites-available/my-next-app"
                language="nginx"
                code={nginxServer}
              />
              <p>
                Enable the site, check the configuration, and reload Nginx only
                after validation. This initial site is an HTTP proxy, so it
                works before certificate files exist. Once DNS resolves to the
                VPS, Certbot&apos;s Nginx plugin can obtain a certificate and
                add the HTTPS listener and redirect.
              </p>
              <ArticleCodeBlock
                filename="enable site and issue a certificate"
                language="bash"
                code={`sudo ln -s /etc/nginx/sites-available/my-next-app /etc/nginx/sites-enabled/my-next-app
sudo nginx -t
sudo systemctl reload nginx

# After installing Certbot and its Nginx plugin for your distribution:
sudo certbot --nginx --redirect -d example.com -d www.example.com
sudo certbot renew --dry-run`}
              />
              <p>
                Keep Nginx buffering disabled when the app depends on streaming
                responses. If you add a CDN or load balancer later, verify that
                every hop preserves streaming and forwards trusted proxy
                headers. Set body-size and timeout limits to match the
                application instead of leaving generous defaults everywhere.
              </p>
            </ArticleSection>

            <ArticleSection
              id={sections[5].id}
              title="Release without surprises"
            >
              <p>
                A release should be a known build, not a set of edits made
                directly inside the live directory. Build from a clean checkout,
                record the commit and runtime version, and copy the required
                output into a new versioned directory. Keep shared state such as
                uploads and environment files outside that directory.
              </p>
              <ArticleCodeBlock
                filename="release outline · adapt paths and package manager"
                language="bash"
                code={releaseCommands}
              />
              <p>
                Treat this snippet as a deployment outline: it assumes the
                target release directory already exists and that the copied
                files include the build output, package manifest, lockfile, and
                production dependencies. If a database schema changes, run a
                backward-compatible migration as a deliberate release step
                before switching traffic. Keep the previous release available so
                rollback means switching the symlink back and restarting.
              </p>
              <aside className="rounded-xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">
                  A safer release sequence
                </p>
                <p className="mt-2">
                  Build and inspect the artifact → copy to a new release path →
                  run migrations that are safe with the current version → switch
                  the active release → restart and check logs and HTTP responses
                  → remove old releases only after the rollback window closes.
                </p>
              </aside>
              <p>
                Avoid running <InlineCode>npm install</InlineCode> against the
                live directory while requests are being served. Never use
                <InlineCode>--force</InlineCode> or disable lockfile checks as
                an automatic fix for a failed deployment; resolve the dependency
                mismatch in the source branch and rebuild.
              </p>
            </ArticleSection>

            <ArticleSection id={sections[6].id} title="Keep the server healthy">
              <p>
                A deployment is finished only when you can tell whether it is
                serving correctly and recover when it is not. Confirm the app
                responds locally and through the public hostname, then inspect
                the service and proxy logs. Add an application health endpoint
                if your monitoring needs a reliable readiness signal.
              </p>
              <ArticleCodeBlock
                filename="basic post-deploy checks"
                language="bash"
                code={`curl --fail --show-error --head http://127.0.0.1:3000/
curl --fail --show-error --head https://example.com/
sudo systemctl --no-pager --full status my-next-app
sudo journalctl -u my-next-app --since "15 minutes ago" --no-pager
sudo tail -n 100 /var/log/nginx/error.log`}
              />
              <p>
                Patch the operating system and Node runtime on a regular
                schedule. Keep SSH key-based, disable password login after
                confirming key access, and restrict administrative access. Use
                provider snapshots or off-server backups for databases and
                uploaded files; a snapshot on the same disk is not a backup.
                Test restoration before you need it.
              </p>
              <p>
                Watch memory, disk space, CPU, restart counts, and response
                errors. A small VPS can run out of memory during a production
                build, so building in CI and transferring the artifact often
                makes deployment more predictable. Set log retention so journal
                and proxy logs cannot fill the disk unnoticed.
              </p>
              <aside className="rounded-xl border bg-muted/50 p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">
                  Keep state durable
                </p>
                <p className="mt-2">
                  Local disk is suitable for the release and disposable build
                  cache. Put user uploads and important data in a database or
                  object store with a backup and restore plan. Do not assume an
                  instance-local file survives rebuilds or replacement.
                </p>
              </aside>
            </ArticleSection>

            <ArticleSection id={sections[7].id} title="Know when to scale">
              <p>
                One VPS is a useful first production setup, not an architecture
                that must last forever. Scale when measurements show a limit:
                CPU-bound rendering, memory pressure, slow database queries, or
                traffic that a single process cannot serve comfortably. First
                profile the app and database; then add capacity where the
                bottleneck actually is.
              </p>
              <p>
                Multiple Next.js instances introduce coordination work. Build
                the same artifact for every instance, share cache storage when
                the app needs consistent caching, coordinate tag invalidation,
                and use the same Server Actions encryption key across instances
                when required. Configure a deployment ID for rolling deployments
                so clients can recover cleanly from version skew. Put uploads
                and session state in shared services, not instance-local memory
                or disk.
              </p>
              <div className="rounded-2xl bg-muted p-5 text-[15px] leading-normal">
                <p className="font-medium text-foreground">
                  A practical progression
                </p>
                <ol className="mt-3 list-decimal space-y-2 ps-5">
                  <li>
                    Measure the app and database before changing topology.
                  </li>
                  <li>Move builds to CI and make releases reproducible.</li>
                  <li>
                    Externalize uploads, sessions, and shared cache as needed.
                  </li>
                  <li>
                    Add a second instance behind a load balancer with health
                    checks.
                  </li>
                  <li>
                    Test deploy, rollback, backup, and restore procedures.
                  </li>
                </ol>
              </div>
            </ArticleSection>

            <ArticleSection id={sections[8].id} title="Resources">
              <p>
                Use the current framework and runtime documentation when
                choosing versions or turning on advanced features; self-hosted
                behavior can change between major releases.
              </p>
              <ul className="space-y-3 text-[15px] leading-normal">
                <li>
                  <a
                    className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                    href="https://nextjs.org/docs/app/guides/self-hosting"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Next.js self-hosting guide
                  </a>
                  <span>
                    {" "}
                    — reverse proxies, caching, streaming, and multiple
                    instances.
                  </span>
                </li>
                <li>
                  <a
                    className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                    href="https://nextjs.org/docs/app/getting-started/deploying"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Next.js deployment guide
                  </a>
                  <span>
                    {" "}
                    — Node.js server, Docker, and static export options.
                  </span>
                </li>
                <li>
                  <a
                    className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                    href="https://nodejs.org/en/about/previous-releases"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Node.js release schedule
                  </a>
                  <span> — select an actively supported LTS line.</span>
                </li>
                <li>
                  <a
                    className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                    href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Nginx proxy module reference
                  </a>
                  <span>
                    {" "}
                    — proxy headers, buffering, and connection behavior.
                  </span>
                </li>
              </ul>
            </ArticleSection>
          </div>
        </article>
      </div>

      <ScrollProgress
        backHref="/"
        sections={sections}
        activeId={sections[activeIndex]?.id ?? sections[0].id}
        onSelect={selectMobileSection}
      />
    </main>
  )
}
