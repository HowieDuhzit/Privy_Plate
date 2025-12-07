import { Component, type ReactNode } from "react"
import { PrivyProvider, type PrivyProviderConfig } from "@privy-io/react-auth"

const PRIVY_APP_ID = import.meta.env.VITE_PRIVY_APP_ID
const trimmedAppId = PRIVY_APP_ID?.trim()

const isLikelyPlaceholder = (value: string | undefined) =>
  !value || value.toLowerCase().includes("your-privy-app-id")
const isLikelyMalformed = (value: string | undefined) =>
  !value || value.length < 8 || /\s/.test(value)

const defaultPrivyConfig: PrivyProviderConfig = {
  appearance: {
    theme: "light",
    accentColor: "#2563eb",
    logo: "/vite.svg",
  },
  loginMethods: ["wallet", "email", "sms"],
  embeddedWallets: {
    createOnLogin: "users-without-wallets",
  },
}

type PrivyAuthProviderProps = {
  children: ReactNode
  config?: PrivyProviderConfig
}

export function PrivyAuthProvider({ children, config }: PrivyAuthProviderProps) {
  if (isLikelyPlaceholder(trimmedAppId)) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="container py-10">
          <div className="rounded-lg border bg-card p-6 shadow">
            <h1 className="text-xl font-semibold">Missing Privy configuration</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Set <code>VITE_PRIVY_APP_ID</code> in your environment (see <code>env.example</code>).
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (isLikelyMalformed(trimmedAppId)) {
    return (
      <InvalidAppId message="The Privy app ID looks malformed. Double-check it in .env.local." />
    )
  }

  return (
    <PrivyErrorBoundary appId={trimmedAppId!}>
      <PrivyProvider appId={trimmedAppId!} config={{ ...defaultPrivyConfig, ...config }}>
        {children}
      </PrivyProvider>
    </PrivyErrorBoundary>
  )
}

class PrivyErrorBoundary extends Component<{ appId: string; children: ReactNode }, { hasError: boolean; error?: unknown }> {
  constructor(props: { appId: string; children: ReactNode }) {
    super(props)
    this.state = { hasError: false, error: undefined }
  }

  static getDerivedStateFromError(error: unknown) {
    return { hasError: true, error }
  }

  componentDidCatch(error: unknown) {
    console.error("Privy init failed", error)
  }

  render() {
    if (this.state.hasError) {
      const message =
        this.state.error instanceof Error
          ? this.state.error.message
          : "Unknown Privy initialization error"
      return (
        <InvalidAppId
          message={message}
          appId={this.props.appId}
          hint="Check .env.local and restart the dev server."
        />
      )
    }
    return this.props.children
  }
}

function InvalidAppId({
  message,
  appId,
  hint,
}: {
  message: string
  appId?: string
  hint?: string
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container py-10">
        <div className="rounded-lg border bg-card p-6 shadow">
          <h1 className="text-xl font-semibold">Privy failed to initialize</h1>
          <p className="mt-2 text-sm text-muted-foreground">{message}</p>
          {appId ? (
            <p className="mt-2 text-xs text-muted-foreground">
              App ID detected: <code>{appId}</code>
            </p>
          ) : null}
          {hint ? (
            <p className="mt-4 text-sm text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  )
}

